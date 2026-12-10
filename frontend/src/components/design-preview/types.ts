import { Medicine, PriceType, VerificationStatus } from '@/types/medicine';

export type PreviewLocale = 'bn' | 'en';
export type SearchScope = 'all' | 'brand' | 'generic' | 'manufacturer';

export function normalizeToken(value?: string | null): string {
  return (value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeGenericKey(med: Medicine): string {
  // Prefer normalized generic INN name so records from both primary and expanded
  // datasets with identical generic names group accurately.
  const inn = normalizeToken(med.genericName);
  if (inn) return inn;
  return normalizeToken(med.genericId);
}

export function hasValidPrice(value?: number | null): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

/**
 * Exact formulation match requires identical:
 * 1. Active generic composition
 * 2. Strength
 * 3. Dosage form
 * 4. Route of administration (when present)
 * 5. Release mechanism (when present)
 */
export function isExactFormulationMatch(target: Medicine, candidate: Medicine): boolean {
  if (normalizeGenericKey(target) !== normalizeGenericKey(candidate)) return false;
  if (normalizeToken(target.strength) !== normalizeToken(candidate.strength)) return false;
  if (normalizeToken(target.dosageForm) !== normalizeToken(candidate.dosageForm)) return false;

  const targetRoute = normalizeToken(target.route);
  const candRoute = normalizeToken(candidate.route);
  if (targetRoute && candRoute && targetRoute !== candRoute) return false;
  if ((targetRoute && !candRoute) || (!targetRoute && candRoute)) return false;

  const targetRelease = normalizeToken(target.releaseMechanism);
  const candRelease = normalizeToken(candidate.releaseMechanism);
  if (targetRelease && candRelease && targetRelease !== candRelease) return false;
  if ((targetRelease && !candRelease) || (!targetRelease && candRelease)) return false;

  return true;
}

export function describeFormulationDifference(
  target: Medicine,
  candidate: Medicine,
  locale: PreviewLocale
): string[] {
  const diffs: string[] = [];

  if (normalizeToken(target.strength) !== normalizeToken(candidate.strength)) {
    diffs.push(locale === 'bn' ? 'ভিন্ন মাত্রা' : 'Different strength');
  }
  if (normalizeToken(target.dosageForm) !== normalizeToken(candidate.dosageForm)) {
    diffs.push(locale === 'bn' ? 'ভিন্ন ডোজেজ ফর্ম' : 'Different dosage form');
  }
  if (normalizeToken(target.route) !== normalizeToken(candidate.route)) {
    diffs.push(locale === 'bn' ? 'ভিন্ন প্রয়োগপথ (Route)' : 'Different route');
  }
  if (normalizeToken(target.releaseMechanism) !== normalizeToken(candidate.releaseMechanism)) {
    diffs.push(locale === 'bn' ? 'ভিন্ন রিলিজ মেকানিজম' : 'Different release mechanism');
  }

  return diffs;
}

export function formatVerificationLabel(
  status: VerificationStatus | undefined,
  locale: PreviewLocale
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
  locale: PreviewLocale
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
  locale: PreviewLocale
): string {
  if (!dosageForm) return '';
  if (locale !== 'bn') return dosageForm;
  if (dosageFormBn && dosageFormBn.toLowerCase() !== dosageForm.toLowerCase()) {
    return dosageFormBn;
  }
  return DOSAGE_FORM_BN_MAP[normalizeToken(dosageForm)] || dosageForm;
}

/**
 * Formats raw packUnit strings cleanly for display without altering or fabricating values.
 * Example: "Unit Price: ৳ 1.50,(100's pack: ৳ 150.00)," -> "100's pack: ৳ 150.00"
 */
export function formatPackUnitDisplay(packUnit?: string | null, packSize?: number): string {
  if (!packUnit || !packUnit.trim()) {
    return packSize ? `${packSize} units` : '—';
  }

  let cleaned = packUnit.trim().replace(/,+\s*$/, '');

  // Strip redundant leading "Unit Price: ৳ X," when pack details follow in parentheses
  const parenPackMatch = cleaned.match(/Unit\s*Price\s*:[^,(]+,\s*\(([^)]+)\)/i);
  if (parenPackMatch && parenPackMatch[1]) {
    cleaned = parenPackMatch[1].trim();
  } else {
    cleaned = cleaned.replace(/,\s*/g, ', ').replace(/\s+/g, ' ').trim();
  }

  return cleaned || '—';
}
