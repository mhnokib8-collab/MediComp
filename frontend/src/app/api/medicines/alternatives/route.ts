import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  checkApiRateLimit,
  getLocalSQLite,
  mapSqliteRowToMedicine,
  mapSupabaseRowToMedicine,
  methodNotAllowedResponse,
  rateLimitedResponse,
} from '@/lib/apiHelpers';
import { MEDICINES } from '@/data/bangladeshMedicines';
import { Medicine } from '@/types/medicine';
import { isExactFormulationMatch, normalizeGenericKey, resolveMedicinePricing } from '@/lib/medicinePricing';

const SAFETY_NOTICE =
  'Exact formulation matches share active ingredients, strength, dosage form, route, and release mechanism. This does not imply clinical bioequivalence—consult a registered physician before altering any prescribed medication.';

function sortByReliableUnitPrice(list: Medicine[]): Medicine[] {
  return [...list].sort((a, b) => {
    const aPrice = resolveMedicinePricing(a, 'en').unitPrice ?? Number.POSITIVE_INFINITY;
    const bPrice = resolveMedicinePricing(b, 'en').unitPrice ?? Number.POSITIVE_INFINITY;
    if (aPrice !== bPrice) return aPrice - bPrice;
    return a.brandName.localeCompare(b.brandName);
  });
}

function buildAlternativesPayload(
  target: Medicine,
  sameGenericCandidates: Medicine[],
  source: string,
  isFallback: boolean,
  isPartialDataset: boolean
) {
  const exactMatches: Medicine[] = [];
  const alternativeFormulations: Medicine[] = [];

  for (const cand of sameGenericCandidates) {
    if (isExactFormulationMatch(target, cand)) {
      exactMatches.push(cand);
    } else {
      alternativeFormulations.push(cand);
    }
  }

  const sortedExact = sortByReliableUnitPrice(exactMatches);
  const sortedAlt = sortByReliableUnitPrice(alternativeFormulations).slice(0, 50);

  return {
    source,
    isFallback,
    isPartialDataset,
    reference_medicine: target,
    exactMatches: sortedExact,
    exact_composition_matches: sortedExact,
    total_exact_matches: sortedExact.length,
    alternativeFormulations: sortedAlt,
    alternative_formulations_count: sortedAlt.length,
    alternative_formulations_sample: sortedAlt,
    medical_safety_notice: SAFETY_NOTICE,
  };
}

export async function GET(request: NextRequest) {
  const rate = checkApiRateLimit(request);
  if (!rate.allowed) {
    return rateLimitedResponse(rate.retryAfterSeconds);
  }

  const { searchParams } = new URL(request.url);
  const medicineId = (searchParams.get('id') || '').trim();

  if (!medicineId || medicineId.length > 100) {
    return NextResponse.json({ error: 'Missing or invalid medicine id' }, { status: 400 });
  }

  // 1. Primary: Supabase PostgreSQL
  if (isSupabaseConfigured) {
    try {
      const { data: targetRow, error: targetErr } = await supabase
        .from('view_medicine_full')
        .select('*')
        .eq('id', medicineId)
        .maybeSingle();

      if (!targetErr) {
        if (!targetRow) {
          return NextResponse.json({ error: 'Reference medicine not found' }, { status: 404 });
        }

        const target = mapSupabaseRowToMedicine(targetRow);
        const { data: peerRows, error: peerErr } = await supabase
          .from('view_medicine_full')
          .select('*')
          .eq('generic_id', target.genericId)
          .limit(250);

        if (!peerErr && Array.isArray(peerRows)) {
          const peers = peerRows.map(mapSupabaseRowToMedicine);
          return NextResponse.json(
            buildAlternativesPayload(target, peers, 'supabase_postgresql', false, false)
          );
        }
      }
    } catch (supaErr) {
      console.warn('Supabase alternatives lookup failed, falling back:', supaErr);
    }
  }

  // 2. Secondary Fallback: Local SQLite
  const db = getLocalSQLite();
  if (db) {
    try {
      const targetSql = `
        SELECT m.id, m.brand_name as brandName, m.brand_name_bn as brandNameBn,
               g.inn_name as genericName, g.inn_name_bn as genericNameBn,
               m.generic_id as genericId, m.strength, m.dosage_form as dosageForm,
               m.dosage_form_bn as dosageFormBn, m.route, m.release_mechanism as releaseMechanism,
               mfr.name as manufacturer, mfr.name_bn as manufacturerBn, m.manufacturer_id as manufacturerId,
               m.unit_price as unitPrice, m.mrp, m.pack_size as packSize, m.pack_unit as packUnit,
               m.price_type as priceType, m.registration_number as registrationNumber,
               m.verification_status as verificationStatus, m.is_prescription_required as isPrescriptionRequired,
               m.data_source as dataSource, m.last_verified_at as lastVerifiedDate,
               g.therapeutic_class as therapeuticClass, g.therapeutic_class_bn as therapeuticClassBn,
               m.indications_summary as indicationsSummary, m.safety_advice as safetyAdvice
        FROM medicines m
        JOIN generics g ON m.generic_id = g.id
        JOIN manufacturers mfr ON m.manufacturer_id = mfr.id
        WHERE m.id = ?
      `;
      const targetRaw = db.prepare(targetSql).get(medicineId);
      if (targetRaw) {
        const target = mapSqliteRowToMedicine(targetRaw);
        const peersSql = `
          SELECT m.id, m.brand_name as brandName, m.brand_name_bn as brandNameBn,
                 g.inn_name as genericName, g.inn_name_bn as genericNameBn,
                 m.generic_id as genericId, m.strength, m.dosage_form as dosageForm,
                 m.dosage_form_bn as dosageFormBn, m.route, m.release_mechanism as releaseMechanism,
                 mfr.name as manufacturer, mfr.name_bn as manufacturerBn, m.manufacturer_id as manufacturerId,
                 m.unit_price as unitPrice, m.mrp, m.pack_size as packSize, m.pack_unit as packUnit,
                 m.price_type as priceType, m.registration_number as registrationNumber,
                 m.verification_status as verificationStatus, m.is_prescription_required as isPrescriptionRequired,
                 m.data_source as dataSource, m.last_verified_at as lastVerifiedDate,
                 g.therapeutic_class as therapeuticClass, g.therapeutic_class_bn as therapeuticClassBn,
                 m.indications_summary as indicationsSummary, m.safety_advice as safetyAdvice
          FROM medicines m
          JOIN generics g ON m.generic_id = g.id
          JOIN manufacturers mfr ON m.manufacturer_id = mfr.id
          WHERE m.generic_id = ?
          LIMIT 250
        `;
        const peerRows = db.prepare(peersSql).all(target.genericId);
        const peers = peerRows.map(mapSqliteRowToMedicine);
        return NextResponse.json(
          buildAlternativesPayload(target, peers, 'sqlite_local_fallback', true, false)
        );
      }
    } catch (error) {
      console.error('SQLite alternatives lookup failed:', error);
    }
  }

  // 3. Last-Resort Fallback: Bundled subset dataset (explicitly flagged)
  const bundledTarget = MEDICINES.find((m) => m.id === medicineId);
  if (!bundledTarget) {
    return NextResponse.json({ error: 'Reference medicine not found' }, { status: 404 });
  }

  const targetGenericKey = normalizeGenericKey(bundledTarget);
  const bundledPeers = MEDICINES.filter((m) => normalizeGenericKey(m) === targetGenericKey);

  return NextResponse.json(
    buildAlternativesPayload(bundledTarget, bundledPeers, 'bundled_subset_fallback', true, true),
    {
      headers: {
        'Cache-Control': 'private, no-cache',
        'X-RateLimit-Remaining': String(rate.remaining),
      },
    }
  );
}

export async function POST() {
  return methodNotAllowedResponse();
}
export async function PUT() {
  return methodNotAllowedResponse();
}
export async function PATCH() {
  return methodNotAllowedResponse();
}
export async function DELETE() {
  return methodNotAllowedResponse();
}
