'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ChevronDown, Loader2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { MEDICINES } from '@/data/bangladeshMedicines';
import { Medicine } from '@/types/medicine';
import { formatBDT, formatNumberBn } from '@/lib/utils';
import styles from '@/styles/editorial.module.css';
import {
  SearchScope,
  describeFormulationDifference,
  formatDosageFormLabel,
  formatPriceTypeLabel,
  formatVerificationLabel,
  resolveMedicinePricing,
} from '@/lib/medicinePricing';
import {
  SearchResultItem,
  buildSearchUrl,
  executeMedicineSearch,
  partitionByReferenceFormulation,
  sortByUnitPrice,
} from '@/lib/medicineSearch';
import { MedicineSearchBar } from '@/components/editorial/MedicineSearchBar';
import { EditorialHeader } from '@/components/editorial/EditorialHeader';
import { EditorialFooter } from '@/components/editorial/EditorialFooter';
import { EditorialMedicineDetailModal } from '@/components/editorial/EditorialMedicineDetailModal';
import { EditorialSavingsCalculator } from '@/components/editorial/EditorialSavingsCalculator';

type SortMode = 'unit_asc' | 'unit_desc' | 'brand_asc';

export function SearchResultsView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQ = (searchParams.get('q') || '').trim();
  const urlScopeParam = searchParams.get('scope') || 'all';
  const urlScope: SearchScope =
    urlScopeParam === 'brand' ||
    urlScopeParam === 'generic' ||
    urlScopeParam === 'manufacturer'
      ? urlScopeParam
      : 'all';
  const urlForm = searchParams.get('form') || 'all';
  const urlId = searchParams.get('id') || '';
  const urlLangParam = searchParams.get('lang');

  // Single source of truth for language via LanguageContext (persisted in localStorage)
  const { locale, setLocale } = useLanguage();
  const [sortMode, setSortMode] = useState<SortMode>('unit_asc');
  const [detailMedicineId, setDetailMedicineId] = useState<string | null>(null);
  const [calculatorMedicineId, setCalculatorMedicineId] = useState<string | null>(null);
  const [apiRecords, setApiRecords] = useState<Medicine[]>([]);
  const [isLoadingApi, setIsLoadingApi] = useState(false);

  // Honor explicit ?lang=en|bn in shared URLs if provided
  useEffect(() => {
    if (urlLangParam === 'en' || urlLangParam === 'bn') {
      setLocale(urlLangParam);
    }
  }, [urlLangParam, setLocale]);

  // Fetch matching records & exact-formulation alternatives from the full 21,646-medicine database API
  useEffect(() => {
    if (!urlQ && !urlId) {
      setApiRecords([]);
      setIsLoadingApi(false);
      return;
    }

    const controller = new AbortController();
    let active = true;
    setIsLoadingApi(true);

    async function loadFromDatabase() {
      const collected = new Map<string, Medicine>();
      const addAll = (list?: Medicine[] | null) => {
        if (!Array.isArray(list)) return;
        for (const m of list) {
          if (m && m.id) collected.set(m.id, m);
        }
      };

      try {
        let primaryRefId = urlId;

        if (urlId) {
          const altRes = await fetch(
            `/api/medicines/alternatives?id=${encodeURIComponent(urlId)}`,
            { signal: controller.signal }
          );
          if (altRes.ok) {
            const altData = await altRes.json();
            if (altData?.reference_medicine?.id) {
              collected.set(altData.reference_medicine.id, altData.reference_medicine);
            }
            addAll(altData?.exactMatches);
            addAll(altData?.alternativeFormulations);
          } else {
            const singleRes = await fetch(
              `/api/medicines/${encodeURIComponent(urlId)}`,
              { signal: controller.signal }
            );
            if (singleRes.ok) {
              const singleData = await singleRes.json();
              if (singleData?.id) collected.set(singleData.id, singleData);
            }
          }
        }

        if (urlQ) {
          const params = new URLSearchParams({
            q: urlQ,
            type: urlScope,
            limit: '100',
          });
          const searchRes = await fetch(`/api/medicines/search?${params.toString()}`, {
            signal: controller.signal,
          });
          if (searchRes.ok) {
            const searchData = await searchRes.json();
            addAll(searchData?.results);
            if (!primaryRefId && Array.isArray(searchData?.results) && searchData.results.length > 0) {
              primaryRefId = searchData.results[0].id;
            }
          }
        }

        // Also load all exact-formulation alternatives for the top search match so comparison & savings calculator cover the full database
        if (!urlId && primaryRefId && urlScope !== 'manufacturer') {
          const altRes = await fetch(
            `/api/medicines/alternatives?id=${encodeURIComponent(primaryRefId)}`,
            { signal: controller.signal }
          );
          if (altRes.ok) {
            const altData = await altRes.json();
            if (altData?.reference_medicine?.id) {
              collected.set(altData.reference_medicine.id, altData.reference_medicine);
            }
            addAll(altData?.exactMatches);
            addAll(altData?.alternativeFormulations);
          }
        }

        if (active) {
          setApiRecords(Array.from(collected.values()));
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError' && active) {
          setApiRecords([]);
        }
      } finally {
        if (active) setIsLoadingApi(false);
      }
    }

    loadFromDatabase();
    return () => {
      active = false;
      controller.abort();
    };
  }, [urlQ, urlScope, urlId]);

  // Unified deduplicated catalog: live DB results prioritized + bundled fallback
  const activeCatalog = useMemo(() => {
    const byId = new Map<string, Medicine>();
    for (const m of apiRecords) {
      byId.set(m.id, m);
    }
    for (const m of MEDICINES) {
      if (!byId.has(m.id)) {
        byId.set(m.id, m);
      }
    }
    return Array.from(byId.values());
  }, [apiRecords]);

  const isBn = locale === 'bn';

  const detailMedicine = useMemo(() => {
    if (!detailMedicineId) return null;
    return activeCatalog.find((m) => m.id === detailMedicineId) || null;
  }, [detailMedicineId, activeCatalog]);

  const calculatorMedicine = useMemo(() => {
    if (!calculatorMedicineId) return null;
    return activeCatalog.find((m) => m.id === calculatorMedicineId) || null;
  }, [calculatorMedicineId, activeCatalog]);

  const handleChangeLocale = (nextLocale: 'bn' | 'en') => {
    setLocale(nextLocale);
    // If the current URL carried an explicit ?lang= override, clear it so the new choice persists on reload
    if (urlLangParam) {
      router.replace(
        buildSearchUrl({
          q: urlQ,
          scope: urlScope,
          form: urlForm,
          id: urlId || undefined,
        })
      );
    }
  };

  const explicitReference = useMemo(() => {
    if (!urlId) return null;
    return activeCatalog.find((m) => m.id === urlId) || null;
  }, [urlId, activeCatalog]);

  const searchOutcome = useMemo(() => {
    if (!urlQ && urlForm === 'all' && !explicitReference) {
      return { items: [] as SearchResultItem[], totalCount: 0 };
    }
    const res = executeMedicineSearch(activeCatalog, urlQ, urlScope, urlForm, locale);
    return {
      items: sortByUnitPrice(res.items, sortMode),
      totalCount: res.totalCount,
    };
  }, [activeCatalog, urlQ, urlScope, urlForm, locale, sortMode, explicitReference]);

  const { referenceMed, exactMatches, otherResults } = useMemo(() => {
    if (explicitReference) {
      const partitioned = partitionByReferenceFormulation(
        explicitReference,
        activeCatalog,
        locale
      );
      return {
        referenceMed: explicitReference,
        exactMatches: sortByUnitPrice(partitioned.exactMatches, sortMode),
        otherResults: sortByUnitPrice(partitioned.otherSameGeneric, sortMode),
      };
    }

    if (searchOutcome.items.length > 0 && urlScope !== 'manufacturer') {
      const ranked = executeMedicineSearch(activeCatalog, urlQ, urlScope, urlForm, locale).items;
      ranked.sort((a, b) => b.relevanceScore - a.relevanceScore);
      const top = ranked[0];
      if (top && top.relevanceScore >= 80) {
        const partitioned = partitionByReferenceFormulation(top.med, activeCatalog, locale);
        const exactIds = new Set(partitioned.exactMatches.map((x) => x.med.id));
        const remaining = searchOutcome.items.filter((x) => !exactIds.has(x.med.id));
        return {
          referenceMed: top.med,
          exactMatches: sortByUnitPrice(partitioned.exactMatches, sortMode),
          otherResults: sortByUnitPrice(remaining, sortMode),
        };
      }
    }

    return {
      referenceMed: null,
      exactMatches: [] as SearchResultItem[],
      otherResults: searchOutcome.items,
    };
  }, [activeCatalog, explicitReference, searchOutcome.items, urlQ, urlScope, urlForm, locale, sortMode]);

  const totalDisplayed = exactMatches.length + otherResults.length;

  const renderResultCard = (
    item: SearchResultItem,
    options: { isExactGroup: boolean; refMed: typeof referenceMed }
  ) => {
    const { med, pricing } = item;
    const isSelectedRef = options.refMed?.id === med.id;
    const verificationLabel = formatVerificationLabel(med.verificationStatus, locale);
    const priceTypeLabel = formatPriceTypeLabel(med.priceType, locale);
    const mfrName = isBn
      ? med.manufacturerBn || med.manufacturer || '—'
      : med.manufacturer || '—';
    const strengthForm = [
      med.strength,
      formatDosageFormLabel(med.dosageForm, med.dosageFormBn, locale),
    ]
      .filter(Boolean)
      .join(' · ');

    const diffs =
      !options.isExactGroup &&
      options.refMed &&
      med.genericName.toLowerCase() === options.refMed.genericName.toLowerCase()
        ? describeFormulationDifference(options.refMed, med, locale)
        : [];

    return (
      <article
        key={med.id}
        className={`${styles.mobileLedgerCard} ${
          isSelectedRef ? styles.mobileLedgerCardSelected : ''
        } rounded-xl px-4 py-4 sm:px-5 sm:py-4`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0 flex-1">
            <h3
              className="text-base font-bold leading-snug sm:text-[1.0625rem]"
              style={{ color: 'var(--mc-ink)' }}
            >
              {mfrName}
            </h3>

            <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
              <span
                className="text-sm font-semibold sm:text-base"
                style={{ color: 'var(--mc-accent)' }}
              >
                {med.brandName}
              </span>
              {isBn && med.brandNameBn && med.brandNameBn !== med.brandName && (
                <span className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                  ({med.brandNameBn})
                </span>
              )}
              {isSelectedRef && (
                <span
                  className="rounded px-1.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--mc-lavender-soft)',
                    color: 'var(--mc-accent)',
                  }}
                >
                  {isBn ? 'নির্বাচিত' : 'Selected'}
                </span>
              )}
            </div>

            <div className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--mc-ink-secondary)' }}>
              <span style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn ? 'জেনেরিক: ' : 'Generic: '}
              </span>
              <span className="font-medium">{med.genericName || '—'}</span>
            </div>

            <div className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
              {strengthForm || '—'}
              {med.route || med.releaseMechanism
                ? ` · ${[med.route, med.releaseMechanism].filter(Boolean).join(' · ')}`
                : ''}
            </div>

            {diffs.length > 0 && (
              <div className="mt-1.5 text-xs font-medium" style={{ color: 'var(--mc-accent)' }}>
                {diffs.join(', ')}
              </div>
            )}
          </div>

          <div className={`${styles.tabularNum} shrink-0 sm:min-w-[210px] sm:text-right`}>
            <div
              className="border-t pt-3 sm:border-t-0 sm:pt-0"
              style={{ borderColor: 'var(--mc-hairline)' }}
            >
              {pricing.unitPrice !== null ? (
                <>
                  <div
                    className="text-xl font-bold leading-tight sm:text-2xl"
                    style={{ color: 'var(--mc-ink)' }}
                  >
                    {formatBDT(pricing.unitPrice, locale)}
                    <span
                      className="ml-1 text-xs font-semibold sm:text-sm"
                      style={{ color: 'var(--mc-accent)' }}
                    >
                      / {pricing.unitShortLabel}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                    {pricing.unitLongLabel}
                  </div>
                </>
              ) : (
                <div className="text-sm font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                  {isBn ? 'প্রতি পিস দাম নেই' : 'Per-piece price unavailable'}
                </div>
              )}

              <div
                className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-xs sm:justify-end"
                style={{ color: 'var(--mc-ink-muted)' }}
              >
                <span>
                  {isBn ? 'প্যাক MRP: ' : 'Pack MRP: '}
                  <strong className="font-medium" style={{ color: 'var(--mc-ink-secondary)' }}>
                    {pricing.packMrp !== null ? formatBDT(pricing.packMrp, locale) : '—'}
                  </strong>
                </span>
                {pricing.packSizeLabel && (
                  <span>
                    {isBn ? 'প্যাক সাইজ: ' : 'Pack size: '}
                    {pricing.packSizeLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div
          className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 text-[11px]"
          style={{
            borderTop: '1px solid var(--mc-hairline)',
            color: 'var(--mc-ink-muted)',
          }}
        >
          <div className="min-w-0">
            <span style={{ color: 'var(--mc-ink-secondary)' }}>{med.dataSource || '—'}</span>
            {[priceTypeLabel, verificationLabel, med.registrationNumber].filter(Boolean).length >
              0 && (
              <span>
                {' · '}
                {[priceTypeLabel, verificationLabel, med.registrationNumber]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            )}
          </div>

          <div className="flex flex-wrap shrink-0 items-center gap-x-4 gap-y-1.5">
            <button
              type="button"
              onClick={() => setCalculatorMedicineId(med.id)}
              className={`${styles.focusRing} cursor-pointer border-b pb-0.5 text-xs font-medium`}
              style={{
                color: 'var(--mc-accent)',
                borderColor: 'var(--mc-hairline-strong)',
              }}
            >
              {isBn ? 'খরচ হিসাব করুন' : 'Calculate Cost'}
            </button>

            <button
              type="button"
              onClick={() => setDetailMedicineId(med.id)}
              className={`${styles.focusRing} cursor-pointer border-b pb-0.5 text-xs font-medium`}
              style={{
                color: 'var(--mc-ink-secondary)',
                borderColor: 'var(--mc-hairline-strong)',
              }}
            >
              {isBn ? 'বিস্তারিত দেখুন' : 'View Details'}
            </button>

            {!isSelectedRef && (
              <button
                type="button"
                onClick={() => {
                  router.push(
                    buildSearchUrl({
                      q: med.brandName,
                      id: med.id,
                    })
                  );
                }}
                className={`${styles.focusRing} cursor-pointer border-b pb-0.5 text-xs font-medium`}
                style={{
                  color: 'var(--mc-accent)',
                  borderColor: 'var(--mc-hairline-strong)',
                }}
              >
                {isBn ? 'এই ফর্মুলেশন তুলনা করুন' : 'Compare this formulation'}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div lang={locale} className={locale === 'bn' ? styles.langBn : undefined}>
      <EditorialHeader locale={locale} onChangeLocale={handleChangeLocale} />

      <main className="min-h-[72vh]">
        <section className={styles.heroBand}>
          <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
            <div className="mb-3">
              <Link
                href="/"
                className={`${styles.focusRing} inline-flex items-center gap-1.5 text-xs font-medium sm:text-sm`}
                style={{ color: 'var(--mc-ink-secondary)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {isBn ? 'হোমপেজে ফিরে যান' : 'Back to Home'}
              </Link>
            </div>
            <MedicineSearchBar
              locale={locale}
              medicines={MEDICINES}
              initialQuery={urlQ}
              initialScope={urlScope}
              initialDosageForm={urlForm}
              compact
              onClear={() => {
                router.push('/search');
              }}
            />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-3.5 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div
            className="flex flex-col gap-3 pb-5 sm:flex-row sm:items-end sm:justify-between"
            style={{ borderBottom: '1px solid var(--mc-hairline)' }}
          >
            <div>
              <h1
                className={`${styles.serifHeading} text-2xl sm:text-3xl`}
                style={{ color: 'var(--mc-ink)' }}
              >
                {urlQ
                  ? isBn
                    ? `“${urlQ}” এর অনুসন্ধান ফলাফল`
                    : `Search results for “${urlQ}”`
                  : isBn
                    ? 'ওষুধ অনুসন্ধান ফলাফল'
                    : 'Medicine search results'}
              </h1>
              <p className="mt-1 text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                {isLoadingApi && totalDisplayed === 0
                  ? isBn
                    ? 'সম্পূর্ণ ডেটাবেস থেকে খোঁজা হচ্ছে...'
                    : 'Searching full database...'
                  : isBn
                    ? `মোট ${formatNumberBn(totalDisplayed)}টি রেকর্ড পাওয়া গেছে — প্রতি পিস কম দাম অনুযায়ী সাজানো`
                    : `${totalDisplayed.toLocaleString()} records found — ordered by lowest per-piece price`}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <label
                htmlFor="results-sort"
                className="text-xs font-medium"
                style={{ color: 'var(--mc-ink-muted)' }}
              >
                {isBn ? 'সাজান:' : 'Sort:'}
              </label>
              <div className="relative">
                <select
                  id="results-sort"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className={`${styles.focusRing} cursor-pointer appearance-none rounded-md py-2 pl-3 pr-8 text-xs leading-snug sm:text-sm`}
                  style={{
                    backgroundColor: 'var(--mc-paper)',
                    color: 'var(--mc-ink)',
                    border: '1px solid var(--mc-hairline-strong)',
                  }}
                >
                  <option value="unit_asc">
                    {isBn ? 'প্রতি পিস দাম (কম থেকে বেশি)' : 'Per-piece price (low to high)'}
                  </option>
                  <option value="unit_desc">
                    {isBn ? 'প্রতি পিস দাম (বেশি থেকে কম)' : 'Per-piece price (high to low)'}
                  </option>
                  <option value="brand_asc">
                    {isBn ? 'ব্র্যান্ড নাম (A–Z)' : 'Brand name (A–Z)'}
                  </option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: 'var(--mc-ink-muted)' }}
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {isLoadingApi && totalDisplayed === 0 ? (
            <div className={`${styles.ledgerSurface} mt-6 flex items-center justify-center gap-2.5 rounded-xl px-6 py-12 text-center`}>
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--mc-accent)' }} aria-hidden="true" />
              <p className="text-sm font-medium" style={{ color: 'var(--mc-ink-secondary)' }}>
                {isBn ? 'সম্পূর্ণ ওষুধের ডেটাবেস থেকে খোঁজা হচ্ছে...' : 'Searching full medicine database...'}
              </p>
            </div>
          ) : totalDisplayed === 0 ? (
            <div className={`${styles.ledgerSurface} mt-6 rounded-xl px-6 py-12 text-center`}>
              <p className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {urlQ
                  ? isBn
                    ? `“${urlQ}” এর জন্য কোনো ওষুধের রেকর্ড পাওয়া যায়নি।`
                    : `No medicine records found for “${urlQ}”.`
                  : isBn
                    ? 'ওষুধ খুঁজতে উপরের সার্চ বক্সে ব্র্যান্ড, জেনেরিক বা কোম্পানির নাম লিখুন।'
                    : 'Enter a brand name, generic INN, or manufacturer in the search bar above.'}
              </p>
              <p className="mt-2 text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn
                  ? 'অনুসন্ধান শুরু করতে উপরের সার্চ বক্সে ব্র্যান্ড, জেনেরিক বা প্রস্তুতকারকের নাম লিখুন।'
                  : 'Enter a brand name, generic INN, or manufacturer in the search bar above to begin.'}
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-10">
              {referenceMed && (() => {
                const searchedPricing = resolveMedicinePricing(referenceMed, locale);
                const searchedMfr = isBn
                  ? referenceMed.manufacturerBn || referenceMed.manufacturer || '—'
                  : referenceMed.manufacturer || '—';
                const searchedFormLabel = formatDosageFormLabel(
                  referenceMed.dosageForm,
                  referenceMed.dosageFormBn,
                  locale
                );
                const searchedIndications = isBn
                  ? referenceMed.indicationsSummaryBn || referenceMed.indicationsSummary
                  : referenceMed.indicationsSummary;
                const searchedSafety = isBn
                  ? referenceMed.safetyAdviceBn || referenceMed.safetyAdvice
                  : referenceMed.safetyAdvice;

                return (
                  <section
                    aria-label={isBn ? 'আপনার অনুসন্ধানকৃত ওষুধ' : 'Searched medicine details'}
                    className={`${styles.mobileLedgerCardSelected} rounded-xl p-4 sm:p-6`}
                    style={{ border: '1px solid var(--mc-hairline-strong)' }}
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className={styles.eyebrow}>
                        {isBn ? 'আপনার অনুসন্ধানকৃত ওষুধ' : 'SEARCHED MEDICINE'}
                      </span>
                      {referenceMed.therapeuticClass && (
                        <span
                          className="rounded px-2 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--mc-lavender-mist)',
                            color: 'var(--mc-ink-secondary)',
                            border: '1px solid var(--mc-hairline)',
                          }}
                        >
                          {isBn
                            ? referenceMed.therapeuticClassBn || referenceMed.therapeuticClass
                            : referenceMed.therapeuticClass}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p
                          className="text-sm font-semibold sm:text-base"
                          style={{ color: 'var(--mc-ink-secondary)' }}
                        >
                          {searchedMfr}
                        </p>
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <h2
                            className={`${styles.serifHeading} text-xl font-bold sm:text-2xl`}
                            style={{ color: 'var(--mc-ink)' }}
                          >
                            {referenceMed.brandName}
                          </h2>
                          {isBn &&
                            referenceMed.brandNameBn &&
                            referenceMed.brandNameBn !== referenceMed.brandName && (
                              <span className="text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                                ({referenceMed.brandNameBn})
                              </span>
                            )}
                        </div>
                        <p className="text-sm font-medium" style={{ color: 'var(--mc-accent)' }}>
                          {[referenceMed.genericName, referenceMed.strength, searchedFormLabel]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        {(referenceMed.route || referenceMed.releaseMechanism || referenceMed.registrationNumber) && (
                          <p className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                            {[
                              referenceMed.route,
                              referenceMed.releaseMechanism,
                              referenceMed.registrationNumber,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </div>

                      <div
                        className={`${styles.tabularNum} shrink-0 border-t pt-3 sm:border-t-0 sm:pt-0 sm:text-right`}
                        style={{ borderColor: 'var(--mc-hairline)' }}
                      >
                        {searchedPricing.unitPrice !== null ? (
                          <>
                            <div
                              className="text-2xl font-bold leading-tight sm:text-3xl"
                              style={{ color: 'var(--mc-ink)' }}
                            >
                              {formatBDT(searchedPricing.unitPrice, locale)}
                              <span
                                className="ml-1 text-sm font-semibold"
                                style={{ color: 'var(--mc-accent)' }}
                              >
                                / {searchedPricing.unitShortLabel}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                              {searchedPricing.unitLongLabel}
                            </div>
                          </>
                        ) : (
                          <div className="text-sm font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                            {isBn ? 'প্রতি পিস দাম নেই' : 'Per-piece price unavailable'}
                          </div>
                        )}
                        <div className="mt-1.5 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                          {isBn ? 'প্যাক MRP: ' : 'Pack MRP: '}
                          <strong className="font-semibold" style={{ color: 'var(--mc-ink-secondary)' }}>
                            {searchedPricing.packMrp !== null
                              ? formatBDT(searchedPricing.packMrp, locale)
                              : '—'}
                          </strong>
                          {searchedPricing.packSizeLabel ? ` · ${searchedPricing.packSizeLabel}` : ''}
                        </div>
                      </div>
                    </div>

                    {(searchedIndications || searchedSafety) && (
                      <div
                        className="mt-4 grid gap-3 border-t pt-3.5 text-xs leading-relaxed sm:grid-cols-2"
                        style={{ borderColor: 'var(--mc-hairline)', color: 'var(--mc-ink-secondary)' }}
                      >
                        {searchedIndications && (
                          <div>
                            <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                              {isBn ? 'ব্যবহারের ক্ষেত্র: ' : 'Indications: '}
                            </span>
                            {searchedIndications}
                          </div>
                        )}
                        {searchedSafety && (
                          <div>
                            <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                              {isBn ? 'সতর্কতা: ' : 'Safety note: '}
                            </span>
                            {searchedSafety}
                          </div>
                        )}
                      </div>
                    )}

                    <div
                      className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3"
                      style={{ borderColor: 'var(--mc-hairline)' }}
                    >
                      <span className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                        {referenceMed.dataSource || '—'}
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setCalculatorMedicineId(referenceMed.id)}
                          className={`${styles.focusRing} inline-flex min-h-[36px] cursor-pointer items-center rounded-md px-3.5 text-xs font-semibold text-white`}
                          style={{ backgroundColor: 'var(--mc-accent)' }}
                        >
                          {isBn ? 'খরচ হিসাব করুন' : 'Calculate Cost'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailMedicineId(referenceMed.id)}
                          className={`${styles.focusRing} inline-flex min-h-[36px] cursor-pointer items-center rounded-md px-3.5 text-xs font-medium`}
                          style={{
                            backgroundColor: 'var(--mc-paper)',
                            color: 'var(--mc-ink)',
                            border: '1px solid var(--mc-hairline-strong)',
                          }}
                        >
                          {isBn ? 'সম্পূর্ণ বিস্তারিত দেখুন' : 'View Full Details'}
                        </button>
                      </div>
                    </div>
                  </section>
                );
              })()}

              {referenceMed && exactMatches.length > 0 && (
                <div>
                  <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h2
                      className="text-base font-semibold sm:text-lg"
                      style={{ color: 'var(--mc-ink)' }}
                    >
                      {isBn
                        ? `একই ফর্মুলেশনের তুলনা (${formatNumberBn(exactMatches.length)})`
                        : `Exact formulation matches (${exactMatches.length})`}
                    </h2>
                    <span className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                      {[
                        referenceMed.genericName,
                        referenceMed.strength,
                        formatDosageFormLabel(
                          referenceMed.dosageForm,
                          referenceMed.dosageFormBn,
                          locale
                        ),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>

                  <p
                    className="mb-4 rounded-md px-3 py-2 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--mc-ice-tint)',
                      borderLeft: '2px solid var(--mc-accent)',
                      color: 'var(--mc-ink-secondary)',
                    }}
                  >
                    {isBn
                      ? 'দ্রষ্টব্য: নিচের ওষুধগুলোর জেনেরিক উপাদান, মাত্রা, ডোজেজ ফর্ম, প্রয়োগপথ ও রিলিজ মেকানিজম এক। তবে ওষুধ পরিবর্তনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।'
                      : 'Note: These entries share the exact generic molecule, strength, dosage form, route, and release mechanism. Always consult a registered doctor before changing a prescribed brand.'}
                  </p>

                  <div className="space-y-3">
                    {exactMatches.map((item) =>
                      renderResultCard(item, { isExactGroup: true, refMed: referenceMed })
                    )}
                  </div>
                </div>
              )}

              {otherResults.length > 0 && (
                <div>
                  <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h2
                      className="text-base font-semibold sm:text-lg"
                      style={{ color: 'var(--mc-ink)' }}
                    >
                      {referenceMed
                        ? isBn
                          ? `অন্যান্য মাত্রা, ডোজেজ ফর্ম বা মিল পাওয়া রেকর্ড (${formatNumberBn(otherResults.length)})`
                          : `Other strengths, forms, or matching records (${otherResults.length})`
                        : isBn
                          ? `মিল পাওয়া ওষুধের তালিকা (${formatNumberBn(otherResults.length)})`
                          : `Matching medicines (${otherResults.length})`}
                    </h2>
                    {referenceMed && (
                      <span className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                        {isBn
                          ? 'এগুলো সরাসরি একই ফর্মুলেশন নয়'
                          : 'Not direct exact-formulation matches'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {otherResults.map((item) =>
                      renderResultCard(item, { isExactGroup: false, refMed: referenceMed })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <EditorialFooter locale={locale} />

      <EditorialMedicineDetailModal
        medicine={detailMedicine}
        onClose={() => setDetailMedicineId(null)}
        onCompareWithThis={(med) => {
          router.push(
            buildSearchUrl({
              q: med.brandName,
              id: med.id,
            })
          );
        }}
      />

      <EditorialSavingsCalculator
        medicine={calculatorMedicine}
        medicines={activeCatalog}
        onClose={() => setCalculatorMedicineId(null)}
      />
    </div>
  );
}
