import path from 'path';
import fs from 'fs';
import { NextRequest, NextResponse } from 'next/server';
import { Medicine } from '@/types/medicine';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();
const MAX_RATE_LIMIT_KEYS = 2000;

/**
 * Lightweight per-IP sliding-window rate limiter for public read-only medicine APIs.
 * Protects against automated scraping/abuse without adding CAPTCHAs or login barriers.
 */
export function checkApiRateLimit(
  request: NextRequest,
  options: { maxRequests?: number; windowMs?: number } = {}
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const maxRequests = options.maxRequests ?? 90;
  const windowMs = options.windowMs ?? 60_000;
  const now = Date.now();

  const forwarded = request.headers.get('x-forwarded-for');
  const clientIp =
    (forwarded ? forwarded.split(',')[0].trim() : '') ||
    request.headers.get('x-real-ip') ||
    'local';

  // Opportunistic cleanup to keep memory bounded
  if (rateLimitStore.size > MAX_RATE_LIMIT_KEYS) {
    rateLimitStore.forEach((bucket, key) => {
      if (bucket.resetAt <= now) rateLimitStore.delete(key);
    });
  }

  const existing = rateLimitStore.get(clientIp);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(clientIp, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function rateLimitedResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { error: 'Too many requests. Please try again shortly.' },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
        'Cache-Control': 'no-store',
      },
    }
  );
}

export function methodNotAllowedResponse(): NextResponse {
  return NextResponse.json(
    { error: 'Method not allowed. This endpoint is read-only (GET).' },
    {
      status: 405,
      headers: {
        Allow: 'GET',
        'Cache-Control': 'no-store',
      },
    }
  );
}

/**
 * Removes PostgREST filter syntax metacharacters so user search input
 * cannot break or alter `.or(...)` filter expressions.
 */
export function sanitizePostgrestTerm(raw: string): string {
  return raw
    .replace(/[,()*%\\"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseBoundedInt(
  raw: string | null,
  fallback: number,
  min: number,
  max: number
): number {
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

export function parseActiveIngredientsFromGeneric(
  genericName: string,
  strength: string
): Array<{ name: string; strength: string }> {
  const gName = (genericName || '').trim();
  if (!gName) return [];
  if (gName.includes('+')) {
    const names = gName.split('+').map((p) => p.trim()).filter(Boolean);
    const strengths = (strength || '').includes('+')
      ? (strength || '').split('+').map((s) => s.trim())
      : [];
    return names.map((name, idx) => ({
      name,
      strength: strengths[idx] || strength || '',
    }));
  }
  return [{ name: gName, strength: strength || '' }];
}

let cachedSqliteInstance: any = null;

export function getLocalSQLite(): any | null {
  if (cachedSqliteInstance) return cachedSqliteInstance;
  try {
    const { DatabaseSync } = require('node:sqlite');
    const candidatePaths = [
      path.resolve(process.cwd(), '../backend/medicompare.db'),
      path.resolve(process.cwd(), 'medicompare.db'),
      path.resolve(process.cwd(), '../medicompare.db'),
    ];
    for (const dbPath of candidatePaths) {
      if (fs.existsSync(dbPath)) {
        cachedSqliteInstance = new DatabaseSync(dbPath);
        return cachedSqliteInstance;
      }
    }
  } catch (err) {
    console.warn('Local SQLite fallback unavailable:', err);
  }
  return null;
}

export function mapSupabaseRowToMedicine(r: any): Medicine {
  const genericName = r.generic_name || '';
  const strength = r.strength || '';
  return {
    id: String(r.id),
    brandName: r.brand_name || '',
    brandNameBn: r.brand_name_bn || r.brand_name || '',
    genericName,
    genericNameBn: r.generic_name_bn || genericName,
    genericId: r.generic_id || '',
    strength,
    dosageForm: r.dosage_form || '',
    dosageFormBn: r.dosage_form_bn || r.dosage_form || '',
    route: r.route || '',
    releaseMechanism: r.release_mechanism || '',
    manufacturer: r.manufacturer_name || '',
    manufacturerBn: r.manufacturer_name_bn || r.manufacturer_name || '',
    manufacturerId: r.manufacturer_id || '',
    unitPrice: Number.isFinite(Number(r.unit_price)) ? Number(r.unit_price) : 0,
    mrp: Number.isFinite(Number(r.mrp)) ? Number(r.mrp) : 0,
    packSize: Number.isFinite(Number(r.pack_size)) ? Number(r.pack_size) : 0,
    packUnit: r.pack_unit || '',
    priceType: r.price_type || 'OFFICIAL_MRP',
    registrationNumber: r.registration_number || '',
    verificationStatus: r.verification_status || 'PENDING_REVIEW',
    isPrescriptionRequired: Boolean(r.is_prescription_required),
    dataSource: r.data_source || '',
    lastVerifiedDate: r.last_verified_at || '',
    therapeuticClass: r.therapeutic_class || '',
    therapeuticClassBn: r.therapeutic_class_bn || r.therapeutic_class || '',
    indicationsSummary: r.indications_summary || '',
    indicationsSummaryBn: r.indications_summary_bn || r.indications_summary || '',
    safetyAdvice: r.safety_advice || '',
    safetyAdviceBn: r.safety_advice_bn || r.safety_advice || '',
    activeIngredients: parseActiveIngredientsFromGeneric(genericName, strength),
  };
}

export function mapSqliteRowToMedicine(r: any): Medicine {
  const genericName = r.genericName || '';
  const strength = r.strength || '';
  return {
    id: String(r.id),
    brandName: r.brandName || '',
    brandNameBn: r.brandNameBn || r.brandName || '',
    genericName,
    genericNameBn: r.genericNameBn || genericName,
    genericId: r.genericId || '',
    strength,
    dosageForm: r.dosageForm || '',
    dosageFormBn: r.dosageFormBn || r.dosageForm || '',
    route: r.route || '',
    releaseMechanism: r.releaseMechanism || '',
    manufacturer: r.manufacturer || '',
    manufacturerBn: r.manufacturerBn || r.manufacturer || '',
    manufacturerId: r.manufacturerId || '',
    unitPrice: Number.isFinite(Number(r.unitPrice)) ? Number(r.unitPrice) : 0,
    mrp: Number.isFinite(Number(r.mrp)) ? Number(r.mrp) : 0,
    packSize: Number.isFinite(Number(r.packSize)) ? Number(r.packSize) : 0,
    packUnit: r.packUnit || '',
    priceType: r.priceType || 'OFFICIAL_MRP',
    registrationNumber: r.registrationNumber || '',
    verificationStatus: r.verificationStatus || 'PENDING_REVIEW',
    isPrescriptionRequired: Boolean(r.isPrescriptionRequired),
    dataSource: r.dataSource || '',
    lastVerifiedDate: r.lastVerifiedDate || '',
    therapeuticClass: r.therapeuticClass || '',
    therapeuticClassBn: r.therapeuticClassBn || r.therapeuticClass || '',
    indicationsSummary: r.indicationsSummary || '',
    indicationsSummaryBn: r.indicationsSummaryBn || r.indicationsSummary || '',
    safetyAdvice: r.safetyAdvice || '',
    safetyAdviceBn: r.safetyAdviceBn || r.safetyAdvice || '',
    activeIngredients: parseActiveIngredientsFromGeneric(genericName, strength),
  };
}
