import { Medicine, PriceType, VerificationStatus } from '@/types/medicine';
import { formatNumberBn } from '@/lib/utils';

export type EditorialLocale = 'bn' | 'en';
export type SearchScope = 'all' | 'brand' | 'generic' | 'manufacturer';

export function normalizeToken(value?: string | null): string {
  return (value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeStrength(value?: string | null): string {
  return normalizeToken(value)
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s*\+\s*/g, '+')
    .replace(/(\d)\s+(mg|mcg|gm|g|ml|iu|%)\b/g, '$1$2');
}

export function normalizeGenericKey(med: Medicine): string {
  const inn = normalizeToken(med.genericName);
  if (inn) return inn;
  return normalizeToken(med.genericId);
}

export function hasValidPrice(value?: number | null): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

/**
 * Infers normalized release mechanism without mutating stored values.
 * Protects against ingested records where dosageForm explicitly specifies
 * Extended/Delayed/Sustained/Enteric Release while releaseMechanism defaulted to Immediate Release.
 */
export function inferEffectiveReleaseMechanism(med: Medicine): string {
  const form = normalizeToken(med.dosageForm);
  const rel = normalizeToken(med.releaseMechanism);

  if (form.includes('extended release') || /\bxr\b|\ber\b/.test(form)) return 'extended release';
  if (form.includes('sustained release') || /\bsr\b/.test(form)) return 'sustained release';
  if (form.includes('delayed release') || /\bdr\b/.test(form)) return 'delayed release';
  if (form.includes('enteric coated') || form.includes('enteric')) return 'enteric coated';

  if (rel.includes('extended') || /\bxr\b|\ber\b/.test(rel)) return 'extended release';
  if (rel.includes('sustained') || /\bsr\b/.test(rel)) return 'sustained release';
  if (rel.includes('delayed') || /\bdr\b/.test(rel)) return 'delayed release';
  if (rel.includes('enteric')) return 'enteric coated';
  if (rel.includes('immediate')) return 'immediate release';

  return rel;
}

/**
 * Infers normalized route of administration without mutating stored values.
 * Protects against ingested records where Oral Suspension/Solution was mislabeled External/Parenteral.
 */
export function inferEffectiveRoute(med: Medicine): string {
  const form = normalizeToken(med.dosageForm);
  const route = normalizeToken(med.route);

  if (
    form.includes('oral') ||
    form.includes('tablet') ||
    form.includes('capsule') ||
    form.includes('syrup') ||
    form.includes('lozenge')
  ) {
    if (!route || route.includes('external') || route.includes('parenteral')) {
      return 'oral';
    }
  }

  return route;
}

/**
 * Extracts normalized sorted active-ingredient signatures for single & combination products.
 */
export function extractNormalizedIngredientSignature(med: Medicine): string[] {
  if (Array.isArray(med.activeIngredients) && med.activeIngredients.length > 0) {
    const sigs = med.activeIngredients
      .filter((ing) => ing && normalizeToken(ing.name))
      .map((ing) => `${normalizeToken(ing.name)}::${normalizeStrength(ing.strength)}`)
      .sort();
    if (sigs.length > 0) return sigs;
  }

  const gName = normalizeToken(med.genericName);
  if (!gName) return [];
  const names = gName.split('+').map((p) => p.trim()).filter(Boolean);
  const rawStrength = normalizeStrength(med.strength);
  const strengths = rawStrength.includes('+') ? rawStrength.split('+') : [];

  return names
    .map((name, idx) => `${name}::${strengths[idx] || rawStrength}`)
    .sort();
}

/**
 * Exact formulation match requires ALL essential attributes to be present and identical:
 * 1. Non-empty generic INN (or genericId), strength, and dosage form on both records
 * 2. Every active ingredient and strength (including combination products)
 * 3. Normalized dosage form
 * 4. Effective route of administration (when present on either record)
 * 5. Effective release mechanism (when present on either record)
 */
export function isExactFormulationMatch(target: Medicine, candidate: Medicine): boolean {
  const targetGeneric = normalizeGenericKey(target);
  const candGeneric = normalizeGenericKey(candidate);
  const targetStrength = normalizeStrength(target.strength);
  const candStrength = normalizeStrength(candidate.strength);
  const targetForm = normalizeToken(target.dosageForm);
  const candForm = normalizeToken(candidate.dosageForm);

  // Never classify incomplete records as exact matches
  if (!targetGeneric || !candGeneric || !targetStrength || !candStrength || !targetForm || !candForm) {
    return false;
  }

  if (targetGeneric !== candGeneric) return false;
  if (targetStrength !== candStrength) return false;
  if (targetForm !== candForm) return false;

  // Combination & multi-API strict check
  const targetIngs = extractNormalizedIngredientSignature(target);
  const candIngs = extractNormalizedIngredientSignature(candidate);
  if (targetIngs.length > 0 && candIngs.length > 0) {
    if (targetIngs.length !== candIngs.length) return false;
    for (let i = 0; i < targetIngs.length; i += 1) {
      if (targetIngs[i] !== candIngs[i]) return false;
    }
  }

  const targetRoute = inferEffectiveRoute(target);
  const candRoute = inferEffectiveRoute(candidate);
  if ((targetRoute || candRoute) && targetRoute !== candRoute) return false;

  const targetRelease = inferEffectiveReleaseMechanism(target);
  const candRelease = inferEffectiveReleaseMechanism(candidate);
  if ((targetRelease || candRelease) && targetRelease !== candRelease) return false;

  return true;
}

export function describeFormulationDifference(
  target: Medicine,
  candidate: Medicine,
  locale: EditorialLocale
): string[] {
  const diffs: string[] = [];

  if (normalizeStrength(target.strength) !== normalizeStrength(candidate.strength)) {
    diffs.push(locale === 'bn' ? 'ভিন্ন মাত্রা' : 'Different strength');
  }
  if (normalizeToken(target.dosageForm) !== normalizeToken(candidate.dosageForm)) {
    diffs.push(locale === 'bn' ? 'ভিন্ন ডোজেজ ফর্ম' : 'Different dosage form');
  }
  if (inferEffectiveRoute(target) !== inferEffectiveRoute(candidate)) {
    diffs.push(locale === 'bn' ? 'ভিন্ন প্রয়োগপথ (Route)' : 'Different route');
  }
  if (inferEffectiveReleaseMechanism(target) !== inferEffectiveReleaseMechanism(candidate)) {
    diffs.push(locale === 'bn' ? 'ভিন্ন রিলিজ মেকানিজম' : 'Different release mechanism');
  }

  return diffs;
}

export function formatVerificationLabel(
  status: VerificationStatus | undefined,
  locale: EditorialLocale
): string | null {
  if (status === 'OFFICIAL_VERIFIED') {
    return locale === 'bn' ? 'তালিকাভুক্ত (Official)' : 'Official record';
  }
  if (status === 'SECONDARY_VERIFIED') {
    return locale === 'bn' ? 'সেকেন্ডারি তথ্যসূত্র' : 'Secondary record';
  }
  return null;
}

export function formatPriceTypeLabel(
  priceType: PriceType | undefined,
  locale: EditorialLocale
): string | null {
  if (priceType === 'OFFICIAL_MRP') {
    return locale === 'bn' ? 'নির্ধারিত MRP' : 'Official MRP';
  }
  if (priceType === 'MANUFACTURER_LISTED') {
    return locale === 'bn' ? 'প্রস্তুতকারক তালিকা' : 'Manufacturer listed';
  }
  if (priceType === 'VERIFIED_PHARMACY') {
    return locale === 'bn' ? 'ফার্মেসি তথ্যসূত্র' : 'Pharmacy record';
  }
  return null;
}

const DOSAGE_FORM_BN_MAP: Record<string, string> = {
  tablet: 'ট্যাবলেট',
  capsule: 'ক্যাপসুল',
  syrup: 'সিরাপ',
  suspension: 'সাসপেনশন',
  'oral suspension': 'ওরাল সাসপেনশন',
  'powder for suspension': 'সাসপেনশন পাউডার',
  'chewable tablet': 'চিউয়েবল ট্যাবলেট',
  'tablet (extended release)': 'এক্সটেন্ডেড রিলিজ ট্যাবলেট',
  'pediatric drops': 'পেডিয়াট্রিক ড্রপস',
  injection: 'ইনজেকশন',
  'eye drops': 'আই ড্রপস',
  'oral solution': 'ওরাল সলিউশন',
  inhaler: 'ইনহেলার',
  cream: 'ক্রিম',
  ointment: 'অয়েন্টমেন্ট',
  gel: 'জেল',
  suppository: 'সাপোজিটরি',
};

export function formatDosageFormLabel(
  dosageForm: string | undefined,
  dosageFormBn: string | undefined,
  locale: EditorialLocale
): string {
  if (!dosageForm) return '';
  if (locale !== 'bn') return dosageForm;
  if (dosageFormBn && dosageFormBn.toLowerCase() !== dosageForm.toLowerCase()) {
    return dosageFormBn;
  }
  return DOSAGE_FORM_BN_MAP[normalizeToken(dosageForm)] || dosageForm;
}

export function formatPackUnitDisplay(packUnit?: string | null, packSize?: number): string {
  if (!packUnit || !packUnit.trim()) {
    return packSize && packSize > 0 ? `${packSize} units` : '—';
  }

  let cleaned = packUnit.trim().replace(/,+\s*$/, '');
  const parenPackMatch = cleaned.match(/Unit\s*Price\s*:[^,(]+,\s*\(([^)]+)\)/i);
  if (parenPackMatch && parenPackMatch[1]) {
    cleaned = parenPackMatch[1].trim();
  } else {
    cleaned = cleaned.replace(/,\s*/g, ', ').replace(/\s+/g, ' ').trim();
  }

  return cleaned || '—';
}

export interface ResolvedMedicinePricing {
  unitPrice: number | null;
  unitShortLabel: string;
  unitLongLabel: string;
  packMrp: number | null;
  packSizeLabel: string | null;
}

const LIQUID_OR_BOTTLE_FORMS = new Set([
  'syrup',
  'suspension',
  'oral suspension',
  'powder for suspension',
  'pediatric drops',
  'eye drops',
  'oral solution',
]);

const TOPICAL_FORMS = new Set(['cream', 'ointment', 'gel']);

/**
 * Resolves reliable per-unit price and pack MRP strictly from existing Medicine fields.
 * - Handles strips, boxes, bottles, vials, tubes, and inhalers without assuming 10 tablets
 * - Protects against bottle ml-volume MRP parsing bugs (e.g., "60 ml bottle: ৳ 18.00")
 * - Cross-checks explicit "(N's pack: ৳ P)" metadata when available
 * - Never invents a unit price when pack quantity or source price is missing/unreliable
 */
export function resolveMedicinePricing(
  med: Medicine,
  locale: EditorialLocale
): ResolvedMedicinePricing {
  const isBn = locale === 'bn';
  const formKey = normalizeToken(med.dosageForm);
  const rawPack = (med.packUnit || '').trim();

  let unitShortLabel = isBn ? 'পিস' : 'piece';
  let unitLongLabel = isBn ? 'প্রতি পিস' : 'per piece';

  if (LIQUID_OR_BOTTLE_FORMS.has(formKey) || /\bbottle\b/i.test(rawPack)) {
    unitShortLabel = isBn ? 'বোতল' : 'bottle';
    unitLongLabel = isBn ? 'প্রতি বোতল' : 'per bottle';
  } else if (formKey === 'inhaler' || /\binhaler\b/i.test(rawPack)) {
    unitShortLabel = isBn ? 'ইনহেলার' : 'inhaler';
    unitLongLabel = isBn ? 'প্রতি ইনহেলার' : 'per inhaler';
  } else if (TOPICAL_FORMS.has(formKey) || /\btube\b/i.test(rawPack)) {
    unitShortLabel = isBn ? 'টিউব' : 'tube';
    unitLongLabel = isBn ? 'প্রতি টিউব' : 'per tube';
  } else if (formKey === 'injection' || /\bvial\b|\bampoule\b/i.test(rawPack)) {
    unitShortLabel = isBn ? 'ভায়াল/পিস' : 'vial/unit';
    unitLongLabel = isBn ? 'প্রতি ভায়াল/পিস' : 'per vial/unit';
  }

  // 1. Handle bottle / tube / vial single-container strings like "60 ml bottle: ৳ 18.00"
  const containerPriceMatch = rawPack.match(
    /(\d+(?:\.\d+)?\s*(?:ml|gm|g)\s*(?:bottle|tube|vial|dropper))\s*:\s*৳?\s*([\d,.]+)/i
  );
  if (containerPriceMatch) {
    const parsedPrice = Number(containerPriceMatch[2].replace(/,/g, ''));
    const reliablePrice = hasValidPrice(med.unitPrice)
      ? med.unitPrice
      : hasValidPrice(parsedPrice)
        ? parsedPrice
        : null;

    return {
      unitPrice: reliablePrice,
      unitShortLabel,
      unitLongLabel,
      packMrp: reliablePrice,
      packSizeLabel: containerPriceMatch[1].trim(),
    };
  }

  // 2. Parse explicit pack count & pack MRP when present (e.g. "(100's pack: ৳ 150.00)")
  const explicitPackMatch = rawPack.match(/\((\d+)'s\s*pack\s*:\s*৳?\s*([\d,.]+)\)/i);
  const hasExplicitUnitPriceInPack = /Unit\s*Price\s*:\s*৳?\s*[\d,.]+/i.test(rawPack);

  let packSizeNum: number | null =
    typeof med.packSize === 'number' && Number.isFinite(med.packSize) && med.packSize > 0
      ? med.packSize
      : null;

  let packMrp: number | null = hasValidPrice(med.mrp) ? med.mrp : null;

  if (explicitPackMatch) {
    const parsedCount = Number(explicitPackMatch[1]);
    const parsedPackPrice = Number(explicitPackMatch[2].replace(/,/g, ''));
    if (Number.isFinite(parsedCount) && parsedCount > 0) {
      packSizeNum = parsedCount;
    }
    if (hasValidPrice(parsedPackPrice)) {
      packMrp = parsedPackPrice;
    }
  }

  // 3. Determine reliable per-piece price without inventing missing values
  let unitPrice: number | null = null;
  if (hasValidPrice(med.unitPrice)) {
    if (
      packSizeNum !== null ||
      hasExplicitUnitPriceInPack ||
      LIQUID_OR_BOTTLE_FORMS.has(formKey) ||
      TOPICAL_FORMS.has(formKey)
    ) {
      unitPrice = med.unitPrice;
    }
  } else if (packMrp !== null && packSizeNum !== null) {
    unitPrice = Number((packMrp / packSizeNum).toFixed(2));
  }

  // 4. Build honest pack size label
  let packSizeLabel: string | null = null;
  if (explicitPackMatch) {
    const count = explicitPackMatch[1];
    packSizeLabel = isBn ? `${formatNumberBn(count)} পিসের প্যাক` : `${count}'s pack`;
  } else if (rawPack && !/^Unit\s*Price/i.test(rawPack)) {
    packSizeLabel = formatPackUnitDisplay(rawPack, packSizeNum ?? undefined);
  } else if (packSizeNum !== null) {
    const formWord = formatDosageFormLabel(med.dosageForm, med.dosageFormBn, locale);
    const numStr = isBn ? formatNumberBn(packSizeNum) : String(packSizeNum);
    packSizeLabel = formWord ? `${numStr} ${formWord}` : numStr;
  }

  return {
    unitPrice,
    unitShortLabel,
    unitLongLabel,
    packMrp,
    packSizeLabel,
  };
}
