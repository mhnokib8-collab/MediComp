'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Medicine } from '@/types/medicine';
import { formatBDT, formatNumberBn } from '@/lib/utils';
import styles from '@/styles/editorial.module.css';
import {
  EditorialLocale,
  ResolvedMedicinePricing,
  describeFormulationDifference,
  formatDosageFormLabel,
  formatPriceTypeLabel,
  formatVerificationLabel,
  isExactFormulationMatch,
  normalizeGenericKey,
  resolveMedicinePricing,
} from '@/lib/medicinePricing';

interface FormulationComparisonLedgerProps {
  locale: EditorialLocale;
  medicines: Medicine[];
  selectedMedicine: Medicine;
  onSelectMedicine: (medicine: Medicine) => void;
  onViewDetails?: (medicine: Medicine) => void;
  onOpenCalculator?: (medicine: Medicine) => void;
}

type LedgerTab = 'exact' | 'other';
type SortMode = 'unit_asc' | 'unit_desc' | 'brand_asc';

interface LedgerRowItem {
  med: Medicine;
  pricing: ResolvedMedicinePricing;
}

export function FormulationComparisonLedger({
  locale,
  medicines,
  selectedMedicine,
  onSelectMedicine,
  onViewDetails,
  onOpenCalculator,
}: FormulationComparisonLedgerProps) {
  const isBn = locale === 'bn';
  const [activeTab, setActiveTab] = useState<LedgerTab>('exact');
  const [sortMode, setSortMode] = useState<SortMode>('unit_asc');

  const selectedPricing = useMemo(
    () => resolveMedicinePricing(selectedMedicine, locale),
    [selectedMedicine, locale]
  );

  const { exactMatches, otherFormulations } = useMemo(() => {
    const targetGenericKey = normalizeGenericKey(selectedMedicine);
    const exact: LedgerRowItem[] = [];
    const other: LedgerRowItem[] = [];

    for (const med of medicines) {
      if (normalizeGenericKey(med) !== targetGenericKey) continue;
      const item: LedgerRowItem = {
        med,
        pricing: resolveMedicinePricing(med, locale),
      };
      if (isExactFormulationMatch(selectedMedicine, med)) {
        exact.push(item);
      } else {
        other.push(item);
      }
    }

    const sortList = (list: LedgerRowItem[]) => {
      const copy = [...list];
      copy.sort((a, b) => {
        if (sortMode === 'brand_asc') {
          return a.med.brandName.localeCompare(b.med.brandName);
        }
        const aHas = a.pricing.unitPrice !== null;
        const bHas = b.pricing.unitPrice !== null;
        if (!aHas && !bHas) return a.med.brandName.localeCompare(b.med.brandName);
        if (!aHas) return 1;
        if (!bHas) return -1;

        const aPrice = a.pricing.unitPrice as number;
        const bPrice = b.pricing.unitPrice as number;
        if (sortMode === 'unit_desc') {
          if (bPrice !== aPrice) return bPrice - aPrice;
          return a.med.brandName.localeCompare(b.med.brandName);
        }
        if (aPrice !== bPrice) return aPrice - bPrice;
        return a.med.brandName.localeCompare(b.med.brandName);
      });
      return copy;
    };

    return {
      exactMatches: sortList(exact),
      otherFormulations: sortList(other),
    };
  }, [medicines, selectedMedicine, sortMode, locale]);

  const rows = activeTab === 'exact' ? exactMatches : otherFormulations;
  const refUnitPrice = selectedPricing.unitPrice;

  const renderPriceDifference = (item: LedgerRowItem) => {
    const { med, pricing } = item;
    if (med.id === selectedMedicine.id) {
      return (
        <span className="text-xs font-semibold" style={{ color: 'var(--mc-accent)' }}>
          {isBn ? 'নির্বাচিত' : 'Selected'}
        </span>
      );
    }
    if (activeTab !== 'exact') {
      return (
        <span className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
          {isBn ? 'ভিন্ন ফর্মুলেশন' : 'Different form'}
        </span>
      );
    }
    if (refUnitPrice === null || pricing.unitPrice === null) {
      return <span style={{ color: 'var(--mc-ink-muted)' }}>—</span>;
    }

    const diff = pricing.unitPrice - refUnitPrice;
    if (Math.abs(diff) < 0.005) {
      return (
        <span className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
          {isBn ? 'একই দাম' : 'Same price'}
        </span>
      );
    }

    const absFormatted = formatBDT(Math.abs(diff), locale);
    if (diff < 0) {
      return (
        <span className={`${styles.tabularNum} text-xs font-semibold`} style={{ color: '#1F6A4A' }}>
          −{absFormatted}/{pricing.unitShortLabel}
        </span>
      );
    }
    return (
      <span className={`${styles.tabularNum} text-xs`} style={{ color: 'var(--mc-ink-muted)' }}>
        +{absFormatted}/{pricing.unitShortLabel}
      </span>
    );
  };

  const renderFormulationSummary = (med: Medicine) => {
    const parts = [
      med.genericName,
      med.strength,
      formatDosageFormLabel(med.dosageForm, med.dosageFormBn, locale),
    ].filter(Boolean);
    return parts.join(' · ');
  };

  const renderFormulationShort = (med: Medicine) => {
    const parts = [
      med.strength,
      formatDosageFormLabel(med.dosageForm, med.dosageFormBn, locale),
    ].filter(Boolean);
    return parts.join(' · ');
  };

  return (
    <section id="comparison-ledger" className={styles.ledgerBand}>
      <div className="mx-auto max-w-6xl px-3.5 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              className={`${styles.serifHeading} text-2xl sm:text-3xl`}
              style={{ color: 'var(--mc-ink)' }}
            >
              {isBn
                ? 'একই ফর্মুলেশনের প্রতি পিস দাম তুলনা'
                : 'Compare per-piece prices across matching formulations'}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base" style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'প্রতিটি প্রস্তুতকারকের প্রতি পিস দাম (৳/পিস) কম থেকে বেশি ক্রমে সাজানো। প্যাক MRP সহায়ক তথ্য হিসেবে আলাদাভাবে দেখানো হয়েছে।'
                : 'Ordered by per-piece price from lowest to highest, with full pack MRP shown separately as supporting context.'}
            </p>
          </div>

          <div
            className="flex items-center justify-between gap-4 rounded-lg px-3.5 py-2.5 lg:min-w-[350px]"
            style={{
              backgroundColor: 'var(--mc-lavender-tint)',
              border: '1px solid var(--mc-hairline)',
            }}
          >
            <div className="min-w-0">
              <div
                className="truncate text-[11px] font-medium"
                style={{ color: 'var(--mc-ink-muted)' }}
              >
                {isBn
                  ? selectedMedicine.manufacturerBn || selectedMedicine.manufacturer || '—'
                  : selectedMedicine.manufacturer || '—'}
              </div>
              <div className="truncate text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {selectedMedicine.brandName}
              </div>
              <div className="truncate text-xs" style={{ color: 'var(--mc-ink-secondary)' }}>
                {renderFormulationSummary(selectedMedicine)}
              </div>
            </div>
            <div className={`${styles.tabularNum} shrink-0 text-right`}>
              <div
                className="text-lg font-bold leading-tight"
                style={{ color: 'var(--mc-accent)' }}
              >
                {selectedPricing.unitPrice !== null
                  ? `${formatBDT(selectedPricing.unitPrice, locale)} / ${selectedPricing.unitShortLabel}`
                  : '—'}
              </div>
              <div className="text-[11px] font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                {selectedPricing.unitPrice !== null
                  ? selectedPricing.unitLongLabel
                  : isBn
                    ? 'তথ্য নেই'
                    : 'Unavailable'}
              </div>
            </div>
          </div>
        </div>

        <div
          className="mt-5 flex flex-col gap-3 pt-5 md:flex-row md:items-center md:justify-between"
          style={{ borderTop: '1px solid var(--mc-hairline)' }}
        >
          <div
            role="tablist"
            aria-label={isBn ? 'ফর্মুলেশন শ্রেণিবিভাগ' : 'Formulation match categories'}
            className="grid w-full grid-cols-2 gap-1 rounded-lg p-1 md:inline-flex md:w-auto"
            style={{
              backgroundColor: 'var(--mc-lavender-tint)',
              border: '1px solid var(--mc-hairline)',
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'exact'}
              onClick={() => setActiveTab('exact')}
              className={`${styles.focusRing} min-h-[38px] cursor-pointer rounded-md px-3 text-xs font-medium transition-colors sm:px-4 sm:text-sm`}
              style={
                activeTab === 'exact'
                  ? {
                      backgroundColor: 'var(--mc-paper)',
                      color: 'var(--mc-ink)',
                      boxShadow: '0 1px 2px rgba(25, 32, 56, 0.08)',
                    }
                  : {
                      color: 'var(--mc-ink-muted)',
                    }
              }
            >
              {isBn
                ? `একই ফর্মুলেশন (${formatNumberBn(exactMatches.length)})`
                : `Exact match (${exactMatches.length})`}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'other'}
              onClick={() => setActiveTab('other')}
              className={`${styles.focusRing} min-h-[38px] cursor-pointer rounded-md px-3 text-xs font-medium transition-colors sm:px-4 sm:text-sm`}
              style={
                activeTab === 'other'
                  ? {
                      backgroundColor: 'var(--mc-paper)',
                      color: 'var(--mc-ink)',
                      boxShadow: '0 1px 2px rgba(25, 32, 56, 0.08)',
                    }
                  : {
                      color: 'var(--mc-ink-muted)',
                    }
              }
            >
              {isBn
                ? `অন্যান্য মাত্রা/ফর্ম (${formatNumberBn(otherFormulations.length)})`
                : `Other forms (${otherFormulations.length})`}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 md:justify-end">
            <label
              htmlFor="ledger-sort"
              className="text-xs font-medium"
              style={{ color: 'var(--mc-ink-muted)' }}
            >
              {isBn ? 'সাজান:' : 'Sort:'}
            </label>
            <div className="relative">
              <select
                id="ledger-sort"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className={`${styles.focusRing} cursor-pointer appearance-none rounded-md py-2 pl-3 pr-8 text-xs leading-snug sm:py-2 sm:text-sm`}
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

        <p
          className="mt-3.5 rounded-md px-3 py-2 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--mc-ice-tint)',
            borderLeft: '2px solid var(--mc-accent)',
            color: 'var(--mc-ink-secondary)',
          }}
        >
          {activeTab === 'exact'
            ? isBn
              ? 'দ্রষ্টব্য: একই জেনেরিক ও ফর্মুলেশন থাকার অর্থ স্বয়ংক্রিয়ভাবে ক্লিনিক্যাল সমতুল্যতা (bioequivalence) নয়। ওষুধ পরিবর্তনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।'
              : 'Note: Matching active ingredients and formulations do not automatically imply clinical bioequivalence. Consult a registered physician before changing a prescribed brand.'
            : isBn
              ? 'দ্রষ্টব্য: নিচের ওষুধগুলোর জেনেরিক এক হলেও মাত্রা, ডোজেজ ফর্ম, প্রয়োগপথ বা রিলিজ মেকানিজম ভিন্ন—এগুলো সরাসরি বিকল্প নয়।'
              : 'Note: These entries share the generic molecule but differ in strength, dosage form, route, or release mechanism and are not direct substitutes.'}
        </p>

        {rows.length === 0 ? (
          <div
            className={`${styles.ledgerSurface} mt-5 rounded-xl py-10 text-center text-sm`}
            style={{ color: 'var(--mc-ink-muted)' }}
          >
            {activeTab === 'exact'
              ? isBn
                ? 'বর্তমান ডেটাসেটে এই ফর্মুলেশনের অতিরিক্ত কোনো রেকর্ড নেই।'
                : 'No additional exact formulation records found in the current dataset.'
              : isBn
                ? 'বর্তমান ডেটাসেটে এই জেনেরিকের ভিন্ন মাত্রা বা ডোজেজ ফর্মের কোনো রেকর্ড নেই।'
                : 'No alternative strengths, dosage forms, routes, or release mechanisms found for this generic.'}
          </div>
        ) : (
          <>
            <div className={`${styles.ledgerSurface} mt-5 hidden overflow-hidden rounded-xl md:block`}>
              <div className="overflow-x-auto">
                <table className={styles.ledgerTable}>
                  <thead>
                    <tr>
                      <th scope="col">
                        {isBn ? 'প্রস্তুতকারক ও ব্র্যান্ড' : 'Manufacturer & Brand'}
                      </th>
                      <th scope="col" className="text-right">
                        {isBn ? 'প্রতি পিস দাম (৳/পিস)' : 'Unit Price (৳/piece)'}
                      </th>
                      <th scope="col" className="text-right">
                        {isBn ? 'প্যাক MRP ও সাইজ' : 'Pack MRP & Size'}
                      </th>
                      <th scope="col" className="text-right">
                        {isBn ? 'পার্থক্য' : 'Difference'}
                      </th>
                      <th scope="col">{isBn ? 'তথ্যসূত্র' : 'Source'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((item) => {
                      const { med, pricing } = item;
                      const isSelected = med.id === selectedMedicine.id;
                      const verificationLabel = formatVerificationLabel(
                        med.verificationStatus,
                        locale
                      );
                      const priceTypeLabel = formatPriceTypeLabel(med.priceType, locale);
                      const diffs =
                        activeTab === 'other'
                          ? describeFormulationDifference(selectedMedicine, med, locale)
                          : [];

                      return (
                        <tr
                          key={med.id}
                          className={isSelected ? styles.ledgerRowSelected : undefined}
                        >
                          <td>
                            <div
                              className="text-xs font-semibold leading-snug"
                              style={{ color: 'var(--mc-ink-secondary)' }}
                            >
                              {isBn
                                ? med.manufacturerBn || med.manufacturer || '—'
                                : med.manufacturer || '—'}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                              <button
                                type="button"
                                onClick={() => onSelectMedicine(med)}
                                className={`${styles.focusRing} cursor-pointer text-left text-base font-semibold hover:underline`}
                                style={{ color: 'var(--mc-ink)' }}
                              >
                                {med.brandName}
                              </button>
                              {isBn && med.brandNameBn && med.brandNameBn !== med.brandName && (
                                <span className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                                  ({med.brandNameBn})
                                </span>
                              )}
                            </div>
                            <div
                              className="mt-1 text-xs leading-snug"
                              style={{ color: 'var(--mc-ink-muted)' }}
                            >
                              {renderFormulationSummary(med)}
                            </div>
                            {(med.route || med.releaseMechanism) && (
                              <div
                                className="mt-0.5 text-[11px]"
                                style={{ color: 'var(--mc-ink-muted)' }}
                              >
                                {[med.route, med.releaseMechanism].filter(Boolean).join(' · ')}
                              </div>
                            )}
                            {diffs.length > 0 && (
                              <div
                                className="mt-1.5 text-xs font-medium"
                                style={{ color: 'var(--mc-accent)' }}
                              >
                                {diffs.join(', ')}
                              </div>
                            )}
                          </td>

                          <td className={`${styles.tabularNum} whitespace-nowrap text-right`}>
                            {pricing.unitPrice !== null ? (
                              <>
                                <div
                                  className="text-xl font-bold leading-tight"
                                  style={{ color: 'var(--mc-ink)' }}
                                >
                                  {formatBDT(pricing.unitPrice, locale)}
                                  <span
                                    className="ml-1 text-xs font-semibold"
                                    style={{ color: 'var(--mc-accent)' }}
                                  >
                                    / {pricing.unitShortLabel}
                                  </span>
                                </div>
                                <div
                                  className="mt-1 text-xs font-medium"
                                  style={{ color: 'var(--mc-ink-muted)' }}
                                >
                                  {pricing.unitLongLabel}
                                </div>
                              </>
                            ) : (
                              <div className="text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                                {isBn ? 'তথ্য নেই' : 'Unavailable'}
                              </div>
                            )}
                          </td>

                          <td className={`${styles.tabularNum} whitespace-nowrap text-right`}>
                            <div className="text-xs" style={{ color: 'var(--mc-ink-secondary)' }}>
                              <span style={{ color: 'var(--mc-ink-muted)' }}>
                                {isBn ? 'প্যাক MRP: ' : 'Pack MRP: '}
                              </span>
                              <span className="font-medium" style={{ color: 'var(--mc-ink)' }}>
                                {pricing.packMrp !== null
                                  ? formatBDT(pricing.packMrp, locale)
                                  : '—'}
                              </span>
                            </div>
                            {pricing.packSizeLabel && (
                              <div
                                className="mt-1 text-xs"
                                style={{ color: 'var(--mc-ink-muted)' }}
                              >
                                {isBn ? 'প্যাক সাইজ: ' : 'Pack size: '}
                                {pricing.packSizeLabel}
                              </div>
                            )}
                          </td>

                          <td className="whitespace-nowrap text-right">
                            {renderPriceDifference(item)}
                          </td>

                          <td className="max-w-[230px]">
                            <div
                              className="text-xs font-medium leading-snug"
                              style={{ color: 'var(--mc-ink-secondary)' }}
                            >
                              {med.dataSource || '—'}
                            </div>
                            <div
                              className="mt-1 text-[11px] leading-snug"
                              style={{ color: 'var(--mc-ink-muted)' }}
                            >
                              {[priceTypeLabel, verificationLabel, med.registrationNumber]
                                .filter(Boolean)
                                .join(' · ') || '—'}
                            </div>
                            {(onViewDetails || onOpenCalculator) && (
                              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                                {onOpenCalculator && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenCalculator(med)}
                                    className={`${styles.focusRing} cursor-pointer border-b pb-0.5 text-xs font-medium`}
                                    style={{
                                      color: 'var(--mc-accent)',
                                      borderColor: 'var(--mc-hairline-strong)',
                                    }}
                                  >
                                    {isBn ? 'খরচ হিসাব করুন' : 'Calculate Cost'}
                                  </button>
                                )}
                                {onViewDetails && (
                                  <button
                                    type="button"
                                    onClick={() => onViewDetails(med)}
                                    className={`${styles.focusRing} cursor-pointer border-b pb-0.5 text-xs font-medium`}
                                    style={{
                                      color: 'var(--mc-ink-secondary)',
                                      borderColor: 'var(--mc-hairline-strong)',
                                    }}
                                  >
                                    {isBn ? 'বিস্তারিত দেখুন' : 'View Details'}
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 md:hidden">
              {rows.map((item) => {
                const { med, pricing } = item;
                const isSelected = med.id === selectedMedicine.id;
                const verificationLabel = formatVerificationLabel(med.verificationStatus, locale);
                const priceTypeLabel = formatPriceTypeLabel(med.priceType, locale);
                const diffs =
                  activeTab === 'other'
                    ? describeFormulationDifference(selectedMedicine, med, locale)
                    : [];

                return (
                  <article
                    key={med.id}
                    className={`${styles.mobileLedgerCard} ${
                      isSelected ? styles.mobileLedgerCardSelected : ''
                    } rounded-lg px-3.5 py-3.5`}
                  >
                    <div>
                      <p
                        className="text-xs font-semibold leading-snug"
                        style={{ color: 'var(--mc-ink-secondary)' }}
                      >
                        {isBn
                          ? med.manufacturerBn || med.manufacturer || '—'
                          : med.manufacturer || '—'}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectMedicine(med)}
                        className={`${styles.focusRing} mt-0.5 cursor-pointer text-left text-base font-bold leading-snug`}
                        style={{ color: 'var(--mc-ink)' }}
                      >
                        {med.brandName}
                      </button>
                      <p
                        className="mt-0.5 text-xs leading-snug"
                        style={{ color: 'var(--mc-ink-muted)' }}
                      >
                        {renderFormulationSummary(med)}
                      </p>
                    </div>

                    <div
                      className="mt-3 flex items-baseline justify-between gap-2 pt-2.5"
                      style={{ borderTop: '1px solid var(--mc-hairline)' }}
                    >
                      <div className={styles.tabularNum}>
                        {pricing.unitPrice !== null ? (
                          <div className="flex flex-wrap items-baseline gap-x-1.5">
                            <span
                              className="text-xl font-bold leading-none"
                              style={{ color: 'var(--mc-ink)' }}
                            >
                              {formatBDT(pricing.unitPrice, locale)}
                            </span>
                            <span
                              className="text-xs font-semibold"
                              style={{ color: 'var(--mc-accent)' }}
                            >
                              / {pricing.unitShortLabel} ({pricing.unitLongLabel})
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                            {isBn ? 'প্রতি পিস দাম নেই' : 'Per-piece price unavailable'}
                          </span>
                        )}
                      </div>

                      <div className="shrink-0">{renderPriceDifference(item)}</div>
                    </div>

                    <div
                      className={`${styles.tabularNum} mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs`}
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

                    {(med.route || med.releaseMechanism || diffs.length > 0) && (
                      <div className="mt-1.5 text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                        <span>
                          {[renderFormulationShort(med), med.route, med.releaseMechanism]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                        {diffs.length > 0 && (
                          <span
                            className="ml-1.5 font-medium"
                            style={{ color: 'var(--mc-accent)' }}
                          >
                            ({diffs.join(', ')})
                          </span>
                        )}
                      </div>
                    )}

                    {(med.dataSource ||
                      verificationLabel ||
                      priceTypeLabel ||
                      onViewDetails ||
                      onOpenCalculator) && (
                      <div
                        className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] leading-snug"
                        style={{
                          borderTop: '1px solid var(--mc-hairline)',
                          color: 'var(--mc-ink-muted)',
                        }}
                      >
                        <div className="min-w-0">
                          <span style={{ color: 'var(--mc-ink-secondary)' }}>
                            {med.dataSource || ''}
                          </span>
                          {[priceTypeLabel, verificationLabel].filter(Boolean).length > 0 && (
                            <span>
                              {med.dataSource ? ' · ' : ''}
                              {[priceTypeLabel, verificationLabel].filter(Boolean).join(' · ')}
                            </span>
                          )}
                        </div>
                        {(onOpenCalculator || onViewDetails) && (
                          <div className="flex shrink-0 items-center gap-3">
                            {onOpenCalculator && (
                              <button
                                type="button"
                                onClick={() => onOpenCalculator(med)}
                                className={`${styles.focusRing} cursor-pointer border-b pb-0.5 text-xs font-medium`}
                                style={{
                                  color: 'var(--mc-accent)',
                                  borderColor: 'var(--mc-hairline-strong)',
                                }}
                              >
                                {isBn ? 'খরচ হিসাব করুন' : 'Calculate Cost'}
                              </button>
                            )}
                            {onViewDetails && (
                              <button
                                type="button"
                                onClick={() => onViewDetails(med)}
                                className={`${styles.focusRing} cursor-pointer border-b pb-0.5 text-xs font-medium`}
                                style={{
                                  color: 'var(--mc-ink-secondary)',
                                  borderColor: 'var(--mc-hairline-strong)',
                                }}
                              >
                                {isBn ? 'বিস্তারিত দেখুন' : 'View Details'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
