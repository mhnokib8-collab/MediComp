import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  checkApiRateLimit,
  getLocalSQLite,
  mapSqliteRowToMedicine,
  mapSupabaseRowToMedicine,
  methodNotAllowedResponse,
  parseBoundedInt,
  rateLimitedResponse,
  sanitizePostgrestTerm,
} from '@/lib/apiHelpers';
import { MEDICINES } from '@/data/bangladeshMedicines';
import { executeMedicineSearch, sortByUnitPrice } from '@/lib/medicineSearch';
import { SearchScope } from '@/lib/medicinePricing';

const VALID_TYPES = new Set(['all', 'brand', 'generic', 'mfr', 'manufacturer']);

export async function GET(request: NextRequest) {
  const rate = checkApiRateLimit(request);
  if (!rate.allowed) {
    return rateLimitedResponse(rate.retryAfterSeconds);
  }

  const { searchParams } = new URL(request.url);
  const rawQ = (searchParams.get('q') || '').trim();
  const rawType = (searchParams.get('type') || 'all').toLowerCase().trim();
  const type = VALID_TYPES.has(rawType) ? rawType : 'all';
  const dosageForm = (
    searchParams.get('dosage_form') ||
    searchParams.get('dosage') ||
    'all'
  ).trim();
  const limit = parseBoundedInt(searchParams.get('limit'), 25, 1, 100);
  const offset = parseBoundedInt(searchParams.get('offset'), 0, 0, 10000);

  if (rawQ.length > 120) {
    return NextResponse.json(
      { error: 'Search query exceeds maximum allowed length (120 characters).' },
      { status: 400 }
    );
  }

  // 1. Primary: Supabase PostgreSQL (only when configured)
  if (isSupabaseConfigured) {
    try {
      let query = supabase
        .from('view_medicine_full')
        .select('*', { count: 'exact' });

      const safeQ = sanitizePostgrestTerm(rawQ);
      if (safeQ) {
        if (type === 'brand') {
          query = query.or(`brand_name.ilike.%${safeQ}%,brand_name_bn.ilike.%${safeQ}%`);
        } else if (type === 'generic') {
          query = query.or(`generic_name.ilike.%${safeQ}%,generic_name_bn.ilike.%${safeQ}%`);
        } else if (type === 'mfr' || type === 'manufacturer') {
          query = query.or(
            `manufacturer_name.ilike.%${safeQ}%,manufacturer_name_bn.ilike.%${safeQ}%`
          );
        } else {
          // Support multi-term partial matching in Supabase
          const terms = safeQ.split(' ').filter(Boolean).slice(0, 5);
          for (const term of terms) {
            query = query.or(
              `brand_name.ilike.%${term}%,brand_name_bn.ilike.%${term}%,generic_name.ilike.%${term}%,generic_name_bn.ilike.%${term}%,manufacturer_name.ilike.%${term}%`
            );
          }
        }
      }

      if (dosageForm && dosageForm.toLowerCase() !== 'all') {
        const safeForm = sanitizePostgrestTerm(dosageForm);
        if (safeForm) {
          query = query.ilike('dosage_form', safeForm);
        }
      }

      query = query
        .range(offset, offset + limit - 1)
        .order('unit_price', { ascending: true })
        .order('brand_name', { ascending: true });

      const { data, count, error } = await query;

      // Return Supabase result cleanly even when 0 rows match (do not silently fall through on empty matches)
      if (!error && Array.isArray(data)) {
        const results = data.map(mapSupabaseRowToMedicine);
        return NextResponse.json({
          total_matches: count ?? results.length,
          offset,
          limit,
          source: 'supabase_postgresql',
          isFallback: false,
          isPartialDataset: false,
          results,
        });
      }

      if (error) {
        console.warn('Supabase search failed, falling back:', error.message);
      }
    } catch (supaErr) {
      console.warn('Supabase search exception, falling back:', supaErr);
    }
  }

  // 2. Secondary Fallback: Local SQLite database (full 21,646-record mirror when available)
  const db = getLocalSQLite();
  if (db) {
    try {
      const whereClauses: string[] = [];
      const params: unknown[] = [];

      if (dosageForm && dosageForm.toLowerCase() !== 'all') {
        whereClauses.push('LOWER(m.dosage_form) = LOWER(?)');
        params.push(dosageForm);
      }

      if (rawQ) {
        if (type === 'brand') {
          whereClauses.push(
            '(LOWER(m.brand_name) LIKE LOWER(?) OR LOWER(m.brand_name_bn) LIKE LOWER(?))'
          );
          params.push(`%${rawQ}%`, `%${rawQ}%`);
        } else if (type === 'generic') {
          whereClauses.push(
            '(LOWER(g.inn_name) LIKE LOWER(?) OR LOWER(g.inn_name_bn) LIKE LOWER(?))'
          );
          params.push(`%${rawQ}%`, `%${rawQ}%`);
        } else if (type === 'mfr' || type === 'manufacturer') {
          whereClauses.push(
            '(LOWER(mfr.name) LIKE LOWER(?) OR LOWER(mfr.name_bn) LIKE LOWER(?))'
          );
          params.push(`%${rawQ}%`, `%${rawQ}%`);
        } else {
          const terms = rawQ.split(/\s+/).filter(Boolean).slice(0, 6);
          for (const term of terms) {
            whereClauses.push(`(
              LOWER(m.brand_name) LIKE LOWER(?) OR
              LOWER(m.brand_name_bn) LIKE LOWER(?) OR
              LOWER(g.inn_name) LIKE LOWER(?) OR
              LOWER(g.inn_name_bn) LIKE LOWER(?) OR
              LOWER(mfr.name) LIKE LOWER(?)
            )`);
            params.push(`%${term}%`, `%${term}%`, `%${term}%`, `%${term}%`, `%${term}%`);
          }
        }
      }

      const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
      const countSql = `
        SELECT COUNT(*) as total
        FROM medicines m
        JOIN generics g ON m.generic_id = g.id
        JOIN manufacturers mfr ON m.manufacturer_id = mfr.id
        ${whereSql}
      `;
      const countRow = db.prepare(countSql).get(...params);
      const total = countRow ? Number(countRow.total) : 0;

      const dataSql = `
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
        ${whereSql}
        ORDER BY CASE WHEN m.unit_price IS NULL OR m.unit_price <= 0 THEN 1 ELSE 0 END,
                 m.unit_price ASC,
                 m.brand_name ASC
        LIMIT ? OFFSET ?
      `;

      const rows = db.prepare(dataSql).all(...params, limit, offset);
      const results = rows.map(mapSqliteRowToMedicine);

      return NextResponse.json({
        total_matches: total,
        offset,
        limit,
        source: 'sqlite_local_fallback',
        isFallback: true,
        isPartialDataset: false,
        results,
      });
    } catch (error) {
      console.error('SQLite search fallback failed:', error);
    }
  }

  // 3. Last-Resort Fallback: Bundled subset dataset (explicitly flagged as partial fallback)
  const scope: SearchScope =
    type === 'brand'
      ? 'brand'
      : type === 'generic'
        ? 'generic'
        : type === 'mfr' || type === 'manufacturer'
          ? 'manufacturer'
          : 'all';

  const res = executeMedicineSearch(MEDICINES, rawQ, scope, dosageForm, 'en');
  const sorted = sortByUnitPrice(res.items, 'unit_asc');
  const paged = sorted.slice(offset, offset + limit).map((item) => item.med);

  return NextResponse.json(
    {
      total_matches: res.totalCount,
      offset,
      limit,
      source: 'bundled_subset_fallback',
      isFallback: true,
      isPartialDataset: true,
      results: paged,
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
