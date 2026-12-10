'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Medicine } from '@/types/medicine';
import { formatBDT, formatNumberBn } from '@/lib/utils';
import styles from '@/app/design-preview/preview.module.css';
import {
  PreviewLocale,
  describeFormulationDifference,
  formatDosageFormLabel,
  formatPackUnitDisplay,
  formatPriceTypeLabel,
  formatVerificationLabel,
  hasValidPrice,
  isExactFormulationMatch,
  normalizeGenericKey,
} from './types';

interface FormulationComparisonLedgerProps {
  locale: PreviewLocale;
  medicines: Medicine[];
  selectedMedicine: Medicine;
  onSelectMedicine: (medicine: Medicine) => void;
}

type LedgerTab = 'exact' | 'other';
type SortMode = 'unit_asc' | 'unit_desc' | 'brand_asc';

export function FormulationComparisonLedger({
  locale,
  medicines,
  selectedMedicine,
  onSelectMedicine,
}: FormulationComparisonLedgerProps) {
  const isBn = locale === 'bn';
  const [activeTab, setActiveTab] = useState<LedgerTab>('exact');
  const [sortMode, setSortMode] = useState<SortMode>('unit_asc');

  const { exactMatches, otherFormulations } = useMemo(() => {
    const targetGenericKey = normalizeGenericKey(selectedMedicine);
    const exact: Medicine[] = [];
    const other: Medicine[] = [];

    for (const med of medicines) {
      if (normalizeGenericKey(med) !== targetGenericKey) continue;
      if (isExactFormulationMatch(selectedMedicine, med)) {
        exact.push(med);
      } else {
        other.push(med);
      }
    }

    const sortList = (list: Medicine[]) => {
      const copy = [...list];
      copy.sort((a, b) => {
        if (sortMode === 'brand_asc') {
          return a.brandName.localeCompare(b.brandName);
        }
        const aPrice = hasValidPrice(a.unitPrice) ? a.unitPrice : Number.POSITIVE_INFINITY;
        const bPrice = hasValidPrice(b.unitPrice) ? b.unitPrice : Number.POSITIVE_INFINITY;
        if (sortMode === 'unit_desc') {
          if (!hasValidPrice(a.unitPrice) && !hasValidPrice(b.unitPrice)) {
            return a.brandName.localeCompare(b.brandName);
          }
          if (!hasValidPrice(a.unitPrice)) return 1;
          if (!hasValidPrice(b.unitPrice)) return -1;
          return bPrice - aPrice;
        }
        if (aPrice !== bPrice) return aPrice - bPrice;
        return a.brandName.localeCompare(b.brandName);
      });
      return copy;
    };

    return {
      exactMatches: sortList(exact),
      otherFormulations: sortList(other),
    };
  }, [medicines, selectedMedicine, sortMode]);

  const rows = activeTab === 'exact' ? exactMatches : otherFormulations;
  const refUnitPrice = hasValidPrice(selectedMedicine.unitPrice)
    ? selectedMedicine.unitPrice
    : null;

  const renderPriceDifference = (med: Medicine) => {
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
    if (refUnitPrice === null || !hasValidPrice(med.unitPrice)) {
      return <span style={{ color: 'var(--mc-ink-muted)' }}>—</span>;
    }

    const diff = med.unitPrice - refUnitPrice;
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
          −{absFormatted}
        </span>
      );
    }
    return (
      <span className={`${styles.tabularNum} text-xs`} style={{ color: 'var(--mc-ink-muted)' }}>
        +{absFormatted}
      </span>
    );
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
        {/* Band Header + Compact Selected Medicine Summary Strip */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              className={`${styles.serifHeading} text-2xl sm:text-3xl`}
              style={{ color: 'var(--mc-ink)' }}
            >
              {isBn
                ? 'একই ফর্মুলেশনের ব্র্যান্ড তুলনা'
                : 'Brands with matching formulations'}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base" style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'সক্রিয় উপাদান (Generic INN), মাত্রা, ডোজেজ ফর্ম, প্রয়োগপথ ও রিলিজ মেকানিজম অনুযায়ী তালিকাভুক্ত।'
                : 'Grouped strictly by generic INN, strength, dosage form, route, and release mechanism.'}
            </p>
          </div>

          {/* Compact Selected Medicine Strip */}
          <div
            className="flex items-center justify-between gap-4 rounded-lg px-3.5 py-2.5 lg:min-w-[330px]"
            style={{
              backgroundColor: 'rgba(239, 236, 248, 0.85)',
              border: '1px solid var(--mc-hairline)',
            }}
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {selectedMedicine.brandName}
                <span
                  className="ml-1.5 text-xs font-normal"
                  style={{ color: 'var(--mc-ink-secondary)' }}
                >
                  · {selectedMedicine.genericName}
                </span>
              </div>
              <div className="truncate text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                {renderFormulationShort(selectedMedicine)}
              </div>
            </div>
            <div className={`${styles.tabularNum} shrink-0 text-right`}>
              <div className="text-base font-semibold" style={{ color: 'var(--mc-accent)' }}>
                {hasValidPrice(selectedMedicine.unitPrice)
                  ? formatBDT(selectedMedicine.unitPrice, locale)
                  : '—'}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn ? 'প্রতি একক' : 'per unit'}
              </div>
            </div>
          </div>
        </div>

        {/* Compact Segmented Comparison Tabs + Sort Control */}
        <div
          className="mt-5 flex flex-col gap-3 pt-5 md:flex-row md:items-center md:justify-between"
          style={{ borderTop: '1px solid var(--mc-hairline)' }}
        >
          <div
            role="tablist"
            aria-label={isBn ? 'ফর্মুলেশন শ্রেণিবিভাগ' : 'Formulation match categories'}
            className="grid w-full grid-cols-2 gap-1 rounded-lg p-1 md:inline-flex md:w-auto"
            style={{
              backgroundColor: 'rgba(239, 236, 248, 0.72)',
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
                className={`${styles.focusRing} cursor-pointer appearance-none rounded-md bg-white py-2 pl-3 pr-8 text-xs leading-snug sm:py-2 sm:text-sm`}
                style={{
                  color: 'var(--mc-ink)',
                  border: '1px solid var(--mc-hairline-strong)',
                }}
              >
                <option value="unit_asc">
                  {isBn ? 'প্রতি একক দাম (কম থেকে বেশি)' : 'Unit price (low to high)'}
                </option>
                <option value="unit_desc">
                  {isBn ? 'প্রতি একক দাম (বেশি থেকে কম)' : 'Unit price (high to low)'}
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

        {/* Restrained Clinical Non-Equivalence Notice */}
        <p
          className="mt-3.5 rounded-md px-3 py-2 text-xs leading-relaxed"
          style={{
            backgroundColor: 'rgba(243, 247, 252, 0.9)',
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

        {/* Empty State */}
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
            {/* DESKTOP EDITORIAL LEDGER TABLE (md and above) */}
            <div className={`${styles.ledgerSurface} mt-5 hidden overflow-hidden rounded-xl md:block`}>
              <div className="overflow-x-auto">
                <table className={styles.ledgerTable}>
                  <thead>
                    <tr>
                      <th scope="col">{isBn ? 'ব্র্যান্ড ও প্রস্তুতকারক' : 'Brand & Manufacturer'}</th>
                      <th scope="col">
                        {isBn ? 'ফর্মুলেশন' : 'Formulation'}
                      </th>
                      <th scope="col" className="text-right">
                        {isBn ? 'প্যাক MRP' : 'Pack MRP'}
                      </th>
                      <th scope="col" className="text-right">
                        {isBn ? 'প্রতি একক দাম' : 'Unit Price'}
                      </th>
                      <th scope="col" className="text-right">
                        {isBn ? 'তুলনা' : 'Difference'}
                      </th>
                      <th scope="col">{isBn ? 'তথ্যসূত্র' : 'Source'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((med) => {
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
                            <button
                              type="button"
                              onClick={() => onSelectMedicine(med)}
                              className={`${styles.focusRing} cursor-pointer text-left text-[0.95rem] font-semibold hover:underline`}
                              style={{ color: 'var(--mc-ink)' }}
                            >
                              {med.brandName}
                            </button>
                            {isBn && med.brandNameBn && med.brandNameBn !== med.brandName && (
                              <span
                                className="ml-1.5 text-xs"
                                style={{ color: 'var(--mc-ink-muted)' }}
                              >
                                ({med.brandNameBn})
                              </span>
                            )}
                            <div
                              className="mt-1 text-xs leading-snug"
                              style={{ color: 'var(--mc-ink-secondary)' }}
                            >
                              {isBn
                                ? med.manufacturerBn || med.manufacturer || '—'
                                : med.manufacturer || '—'}
                            </div>
                          </td>

                          <td>
                            <div className="text-sm font-medium" style={{ color: 'var(--mc-ink)' }}>
                              {renderFormulationShort(med) || '—'}
                            </div>
                            <div className="mt-1 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                              {[med.route, med.releaseMechanism].filter(Boolean).join(' · ') || '—'}
                            </div>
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
                            <div className="text-sm font-medium" style={{ color: 'var(--mc-ink)' }}>
                              {hasValidPrice(med.mrp) ? formatBDT(med.mrp, locale) : '—'}
                            </div>
                            <div className="mt-1 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                              {formatPackUnitDisplay(med.packUnit, med.packSize)}
                            </div>
                          </td>

                          <td className={`${styles.tabularNum} whitespace-nowrap text-right`}>
                            <div
                              className="text-[1.0625rem] font-semibold"
                              style={{ color: 'var(--mc-ink)' }}
                            >
                              {hasValidPrice(med.unitPrice)
                                ? formatBDT(med.unitPrice, locale)
                                : '—'}
                            </div>
                            <div className="mt-0.5 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                              {priceTypeLabel || (isBn ? 'প্রতি একক' : 'per unit')}
                            </div>
                          </td>

                          <td className="whitespace-nowrap text-right">
                            {renderPriceDifference(med)}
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
                              {[verificationLabel, med.registrationNumber]
                                .filter(Boolean)
                                .join(' · ') || '—'}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MOBILE STRUCTURED COMPARISON ROWS (< 768px, crafted for 375px & 390px) */}
            <div className="mt-4 space-y-2.5 md:hidden">
              {rows.map((med) => {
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
                    } rounded-lg px-3.5 py-3`}
                  >
                    {/* Row 1: Brand & Manufacturer (left) | Prominent Unit Price (right) */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onSelectMedicine(med)}
                          className={`${styles.focusRing} cursor-pointer text-left text-[0.95rem] font-semibold leading-snug`}
                          style={{ color: 'var(--mc-ink)' }}
                        >
                          {med.brandName}
                        </button>
                        <p
                          className="mt-0.5 truncate text-xs"
                          style={{ color: 'var(--mc-ink-secondary)' }}
                        >
                          {isBn
                            ? med.manufacturerBn || med.manufacturer || '—'
                            : med.manufacturer || '—'}
                        </p>
                      </div>

                      <div className={`${styles.tabularNum} shrink-0 text-right`}>
                        <div
                          className="text-lg font-semibold leading-tight"
                          style={{ color: 'var(--mc-ink)' }}
                        >
                          {hasValidPrice(med.unitPrice) ? formatBDT(med.unitPrice, locale) : '—'}
                        </div>
                        <div className="mt-0.5 flex items-center justify-end gap-1.5 text-[11px]">
                          <span style={{ color: 'var(--mc-ink-muted)' }}>
                            {isBn ? 'প্রতি একক' : 'per unit'}
                          </span>
                          <span>·</span>
                          {renderPriceDifference(med)}
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Structured 2-Column Metadata (Pack MRP & Strength/Form) */}
                    <div
                      className="mt-2.5 grid grid-cols-2 gap-3 pt-2.5 text-xs"
                      style={{ borderTop: '1px solid var(--mc-hairline)' }}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                          {isBn ? 'প্যাক MRP' : 'Pack MRP'}
                        </div>
                        <div
                          className={`${styles.tabularNum} mt-0.5 font-medium`}
                          style={{ color: 'var(--mc-ink)' }}
                        >
                          {hasValidPrice(med.mrp) ? formatBDT(med.mrp, locale) : '—'}
                        </div>
                        <div
                          className="truncate text-[11px]"
                          style={{ color: 'var(--mc-ink-muted)' }}
                        >
                          {formatPackUnitDisplay(med.packUnit, med.packSize)}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                          {isBn ? 'মাত্রা ও ফর্ম' : 'Strength & Form'}
                        </div>
                        <div className="mt-0.5 font-medium" style={{ color: 'var(--mc-ink)' }}>
                          {renderFormulationShort(med) || '—'}
                        </div>
                        <div
                          className="truncate text-[11px]"
                          style={{ color: 'var(--mc-ink-muted)' }}
                        >
                          {[med.route, med.releaseMechanism].filter(Boolean).join(' · ') || '—'}
                        </div>
                      </div>
                    </div>

                    {diffs.length > 0 && (
                      <div
                        className="mt-2 text-xs font-medium"
                        style={{ color: 'var(--mc-accent)' }}
                      >
                        {diffs.join(', ')}
                      </div>
                    )}

                    {/* Row 3: Source Attribution */}
                    {(med.dataSource || verificationLabel || priceTypeLabel) && (
                      <div
                        className="mt-2 pt-2 text-[11px] leading-snug"
                        style={{
                          borderTop: '1px solid var(--mc-hairline)',
                          color: 'var(--mc-ink-muted)',
                        }}
                      >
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
