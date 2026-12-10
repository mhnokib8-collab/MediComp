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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const rate = checkApiRateLimit(request);
  if (!rate.allowed) {
    return rateLimitedResponse(rate.retryAfterSeconds);
  }

  const medicineId = (params?.id || '').trim();
  if (!medicineId || medicineId.length > 100) {
    return NextResponse.json({ error: 'Invalid medicine id' }, { status: 400 });
  }

  // 1. Primary: Supabase PostgreSQL
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('view_medicine_full')
        .select('*')
        .eq('id', medicineId)
        .maybeSingle();

      if (!error) {
        if (!data) {
          return NextResponse.json({ error: 'Medicine not found' }, { status: 404 });
        }
        return NextResponse.json({
          ...mapSupabaseRowToMedicine(data),
          source: 'supabase_postgresql',
          isFallback: false,
        });
      }
    } catch (supaErr) {
      console.warn('Supabase detail lookup failed, falling back:', supaErr);
    }
  }

  // 2. Secondary Fallback: Local SQLite
  const db = getLocalSQLite();
  if (db) {
    try {
      const sql = `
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

      const row = db.prepare(sql).get(medicineId);
      if (row) {
        return NextResponse.json({
          ...mapSqliteRowToMedicine(row),
          source: 'sqlite_local_fallback',
          isFallback: true,
        });
      }
    } catch (error) {
      console.error('SQLite detail lookup failed:', error);
    }
  }

  // 3. Last-Resort Fallback: Bundled subset dataset
  const bundled = MEDICINES.find((m) => m.id === medicineId);
  if (!bundled) {
    return NextResponse.json({ error: 'Medicine not found' }, { status: 404 });
  }

  return NextResponse.json(
    {
      ...bundled,
      source: 'bundled_subset_fallback',
      isFallback: true,
    },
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
