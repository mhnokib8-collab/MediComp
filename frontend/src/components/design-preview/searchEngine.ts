import { Medicine } from '@/types/medicine';
import {
  PreviewLocale,
  ResolvedMedicinePricing,
  SearchScope,
  isExactFormulationMatch,
  normalizeToken,
  resolveMedicinePricing,
} from './types';

export interface SearchResultItem {
  med: Medicine;
  pricing: ResolvedMedicinePricing;
  relevanceScore: number;
}

export interface SearchExecutionResult {
  items: SearchResultItem[];
  totalCount: number;
}

/**
 * Relevance-ranked search strictly over the existing MEDICINES dataset.
 * Searches across brand name, generic INN, manufacturer name, and strength/form.
 * Never fabricates records or prices.
 */
export function executeMedicineSearch(
  medicines: Medicine[],
  rawQuery: string,
  scope: SearchScope = 'all',
  dosageFilter: string = 'all',
  locale: PreviewLocale = 'bn'
): SearchExecutionResult {
  const cleanQuery = normalizeToken(rawQuery);
  const terms = cleanQuery ? cleanQuery.split(' ').filter(Boolean) : [];
  const normalizedDosage = normalizeToken(dosageFilter);

  const scored: SearchResultItem[] = [];

  for (const med of medicines) {
    if (normalizedDosage && normalizedDosage !== 'all') {
      if (normalizeToken(med.dosageForm) !== normalizedDosage) continue;
    }

    const brandEn = normalizeToken(med.brandName);
    const brandBn = normalizeToken(med.brandNameBn);
    const genericEn = normalizeToken(med.genericName);
    const genericBn = normalizeToken(med.genericNameBn);
    const mfrEn = normalizeToken(med.manufacturer);
    const mfrBn = normalizeToken(med.manufacturerBn);
    const strengthStr = normalizeToken(med.strength);
    const formStr = normalizeToken(med.dosageForm);

    let relevanceScore = 0;

    if (terms.length > 0) {
      let allTermsMatched = true;

      for (const term of terms) {
        const hitBrand = brandEn.includes(term) || brandBn.includes(term);
        const hitGeneric = genericEn.includes(term) || genericBn.includes(term);
        const hitMfr = mfrEn.includes(term) || mfrBn.includes(term);
        const hitMeta = strengthStr.includes(term) || formStr.includes(term);

        if (scope === 'brand' && !hitBrand) {
          allTermsMatched = false;
          break;
        }
        if (scope === 'generic' && !hitGeneric) {
          allTermsMatched = false;
          break;
        }
        if (scope === 'manufacturer' && !hitMfr) {
          allTermsMatched = false;
          break;
        }
        if (scope === 'all' && !(hitBrand || hitGeneric || hitMfr || hitMeta)) {
          allTermsMatched = false;
          break;
        }

        // Weighted relevance scoring so exact/prefix matches surface first
        if (brandEn === term || brandBn === term) relevanceScore += 120;
        else if (brandEn.startsWith(term) || brandBn.startsWith(term)) relevanceScore += 80;
        else if (hitBrand) relevanceScore += 35;

        if (genericEn === term || genericBn === term) relevanceScore += 110;
        else if (genericEn.startsWith(term) || genericBn.startsWith(term)) relevanceScore += 75;
        else if (hitGeneric) relevanceScore += 30;

        if (mfrEn.startsWith(term) || mfrBn.startsWith(term)) relevanceScore += 50;
        else if (hitMfr) relevanceScore += 20;

        if (hitMeta) relevanceScore += 10;
      }

      if (!allTermsMatched) continue;

      // Phrase-level bonus for full query prefix
      if (brandEn.startsWith(cleanQuery) || brandBn.startsWith(cleanQuery)) {
        relevanceScore += 60;
      } else if (genericEn.startsWith(cleanQuery) || genericBn.startsWith(cleanQuery)) {
        relevanceScore += 50;
      }
    }

    scored.push({
      med,
      pricing: resolveMedicinePricing(med, locale),
      relevanceScore,
    });
  }

  return {
    items: scored,
    totalCount: scored.length,
  };
}

export function sortForAutocomplete(items: SearchResultItem[]): SearchResultItem[] {
  return [...items].sort((a, b) => {
    if (b.relevanceScore !== a.relevanceScore) {
      return b.relevanceScore - a.relevanceScore;
    }
    const aPrice = a.pricing.unitPrice ?? Number.POSITIVE_INFINITY;
    const bPrice = b.pricing.unitPrice ?? Number.POSITIVE_INFINITY;
    if (aPrice !== bPrice) return aPrice - bPrice;
    return a.med.brandName.localeCompare(b.med.brandName);
  });
}

export function sortByUnitPrice(
  items: SearchResultItem[],
  mode: 'unit_asc' | 'unit_desc' | 'brand_asc' = 'unit_asc'
): SearchResultItem[] {
  return [...items].sort((a, b) => {
    if (mode === 'brand_asc') {
      return a.med.brandName.localeCompare(b.med.brandName);
    }
    const aHas = a.pricing.unitPrice !== null;
    const bHas = b.pricing.unitPrice !== null;
    if (!aHas && !bHas) return a.med.brandName.localeCompare(b.med.brandName);
    if (!aHas) return 1;
    if (!bHas) return -1;

    const aPrice = a.pricing.unitPrice as number;
    const bPrice = b.pricing.unitPrice as number;
    if (mode === 'unit_desc') {
      if (bPrice !== aPrice) return bPrice - aPrice;
      return a.med.brandName.localeCompare(b.med.brandName);
    }
    if (aPrice !== bPrice) return aPrice - bPrice;
    return a.med.brandName.localeCompare(b.med.brandName);
  });
}

export function buildSearchUrl(params: {
  q?: string;
  scope?: SearchScope;
  form?: string;
  id?: string;
  lang?: PreviewLocale;
}): string {
  const sp = new URLSearchParams();
  if (params.q && params.q.trim()) sp.set('q', params.q.trim());
  if (params.scope && params.scope !== 'all') sp.set('scope', params.scope);
  if (params.form && params.form !== 'all') sp.set('form', params.form);
  if (params.id) sp.set('id', params.id);
  if (params.lang && params.lang !== 'bn') sp.set('lang', params.lang);
  const qs = sp.toString();
  return qs ? `/search?${qs}` : '/search';
}

export function partitionByReferenceFormulation(
  reference: Medicine,
  medicines: Medicine[],
  locale: PreviewLocale
): {
  exactMatches: SearchResultItem[];
  otherSameGeneric: SearchResultItem[];
} {
  const refGen = normalizeToken(reference.genericName) || normalizeToken(reference.genericId);
  const exact: SearchResultItem[] = [];
  const other: SearchResultItem[] = [];

  for (const med of medicines) {
    const candGen = normalizeToken(med.genericName) || normalizeToken(med.genericId);
    if (candGen !== refGen) continue;
    const item: SearchResultItem = {
      med,
      pricing: resolveMedicinePricing(med, locale),
      relevanceScore: 0,
    };
    if (isExactFormulationMatch(reference, med)) {
      exact.push(item);
    } else {
      other.push(item);
    }
  }

  return {
    exactMatches: sortByUnitPrice(exact, 'unit_asc'),
    otherSameGeneric: sortByUnitPrice(other, 'unit_asc'),
  };
}
