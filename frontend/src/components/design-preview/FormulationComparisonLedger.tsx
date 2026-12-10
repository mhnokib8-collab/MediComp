'use client';

import React, { useMemo, useState } from 'react';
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
        <span className="text-xs font-medium" style={{ color: 'var(--mc-accent)' }}>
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
        <span className={`${styles.tabularNum} text-xs font-medium`} style={{ color: '#1F6A4A' }}>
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

  const renderFormulationMeta = (med: Medicine) => {
    const parts = [
      med.strength,
      formatDosageFormLabel(med.dosageForm, med.dosageFormBn, locale),
      med.route,
      med.releaseMechanism,
    ].filter(Boolean);
    return parts.join(' / ');
  };

  return (
    <section id="comparison-ledger" className={styles.ledgerBand}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        {/* Band Header: Editorial Summary + Selected Formulation Context */}
        <div
          className="flex flex-col gap-6 pb-8 lg:flex-row lg:items-end lg:justify-between"
          style={{ borderBottom: '1px solid var(--mc-hairline)' }}
        >
          <div className="max-w-2xl">
            <h2
              className={`${styles.serifHeading} text-2xl sm:text-3xl`}
              style={{ color: 'var(--mc-ink)' }}
            >
              {isBn
                ? 'একই ফর্মুলেশনের ব্র্যান্ড তুলনা'
                : 'Brands with matching formulations'}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base" style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'নির্বাচিত ওষুধের সাথে সক্রিয় উপাদান (Generic INN), মাত্রা, ডোজেজ ফর্ম, প্রয়োগপথ (Route) এবং রিলিজ মেকানিজম মিলিয়ে আলাদাভাবে দেখানো হয়েছে।'
                : 'Exact matches share the same generic INN, strength, dosage form, route, and release mechanism. Other variants are separated below.'}
            </p>
          </div>

          {/* Selected Medicine Reference Readout */}
          <div
            className="rounded-lg px-4 py-3 text-sm lg:min-w-[300px]"
            style={{
              backgroundColor: 'var(--mc-lavender-mist)',
              border: '1px solid var(--mc-hairline)',
            }}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {selectedMedicine.brandName}
              </span>
              <span
                className={`${styles.tabularNum} text-sm font-semibold`}
                style={{ color: 'var(--mc-accent)' }}
              >
                {hasValidPrice(selectedMedicine.unitPrice)
                  ? `${formatBDT(selectedMedicine.unitPrice, locale)} / ${
                      isBn ? 'একক' : 'unit'
                    }`
                  : '—'}
              </span>
            </div>
            <div className="mt-1 text-xs" style={{ color: 'var(--mc-ink-secondary)' }}>
              {selectedMedicine.genericName}
              {selectedMedicine.manufacturer ? ` — ${selectedMedicine.manufacturer}` : ''}
            </div>
            <div className="mt-1 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
              {renderFormulationMeta(selectedMedicine)}
            </div>
          </div>
        </div>

        {/* Ledger Controls: Strict Separation Tabs + Sort */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label={isBn ? 'ফর্মুলেশন শ্রেণিবিভাগ' : 'Formulation match categories'}
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'exact'}
              onClick={() => setActiveTab('exact')}
              className={`${styles.focusRing} min-h-[44px] cursor-pointer rounded-md px-4 text-sm font-medium transition-colors`}
              style={
                activeTab === 'exact'
                  ? {
                      backgroundColor: 'var(--mc-ink)',
                      color: '#ffffff',
                    }
                  : {
                      backgroundColor: 'var(--mc-ice)',
                      color: 'var(--mc-ink-secondary)',
                      border: '1px solid var(--mc-hairline)',
                    }
              }
            >
              {isBn
                ? `একই ফর্মুলেশন (${formatNumberBn(exactMatches.length)})`
                : `Exact formulation (${exactMatches.length})`}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'other'}
              onClick={() => setActiveTab('other')}
              className={`${styles.focusRing} min-h-[44px] cursor-pointer rounded-md px-4 text-sm font-medium transition-colors`}
              style={
                activeTab === 'other'
                  ? {
                      backgroundColor: 'var(--mc-ink)',
                      color: '#ffffff',
                    }
                  : {
                      backgroundColor: 'var(--mc-ice)',
                      color: 'var(--mc-ink-secondary)',
                      border: '1px solid var(--mc-hairline)',
                    }
              }
            >
              {isBn
                ? `অন্যান্য মাত্রা, ধরন বা রিলিজ (${formatNumberBn(otherFormulations.length)})`
                : `Other strengths, forms or release (${otherFormulations.length})`}
            </button>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <label
              htmlFor="ledger-sort"
              className="text-xs font-medium"
              style={{ color: 'var(--mc-ink-muted)' }}
            >
              {isBn ? 'সাজান:' : 'Sort:'}
            </label>
            <select
              id="ledger-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className={`${styles.focusRing} h-10 cursor-pointer rounded-md bg-white px-3 py-0 text-sm leading-normal`}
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
          </div>
        </div>

        {/* Non-equivalence Clinical Distinction Notice */}
        <div
          className="mt-5 rounded-lg px-4 py-3 text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--mc-ice)',
            borderLeft: '3px solid var(--mc-accent)',
            color: 'var(--mc-ink-secondary)',
          }}
        >
          {activeTab === 'exact'
            ? isBn
              ? 'সতর্কতা: একই জেনেরিক উপাদান, মাত্রা ও ডোজেজ ফর্ম থাকার অর্থ স্বয়ংক্রিয়ভাবে ক্লিনিক্যাল সমতুল্যতা (bioequivalence) নয়। নির্ধারিত ব্র্যান্ড পরিবর্তনের আগে অবশ্যই রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।'
              : 'Clinical notice: Sharing the same active ingredient, strength, and dosage form does not automatically imply clinical bioequivalence. Always consult a registered physician before changing a prescribed brand.'
            : isBn
              ? 'সতর্কতা: নিচের ওষুধগুলোর জেনেরিক উপাদান এক হলেও মাত্রা, ডোজেজ ফর্ম, প্রয়োগপথ বা রিলিজ মেকানিজম ভিন্ন। এগুলো সরাসরি বিকল্প হিসেবে বিবেচনা করবেন না।'
              : 'Notice: These entries share the same generic molecule but differ in strength, dosage form, route, or release mechanism. They are not direct formulation substitutes.'}
        </div>

        {/* Empty State */}
        {rows.length === 0 ? (
          <div
            className="mt-8 py-12 text-center text-sm"
            style={{
              borderTop: '1px solid var(--mc-hairline)',
              borderBottom: '1px solid var(--mc-hairline)',
              color: 'var(--mc-ink-muted)',
            }}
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
            <div className="mt-6 hidden overflow-x-auto md:block">
              <table className={styles.ledgerTable}>
                <thead>
                  <tr>
                    <th scope="col">{isBn ? 'ব্র্যান্ড ও প্রস্তুতকারক' : 'Brand & Manufacturer'}</th>
                    <th scope="col">
                      {isBn ? 'ফর্মুলেশন (মাত্রা / ধরন / রিলিজ)' : 'Formulation'}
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
                    <th scope="col">{isBn ? 'তথ্যসূত্র ও রেকর্ড' : 'Source Metadata'}</th>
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
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <button
                                type="button"
                                onClick={() => onSelectMedicine(med)}
                                className={`${styles.focusRing} cursor-pointer text-left text-base font-semibold hover:underline`}
                                style={{ color: 'var(--mc-ink)' }}
                              >
                                {med.brandName}
                              </button>
                              {isBn && med.brandNameBn && med.brandNameBn !== med.brandName && (
                                <span
                                  className="ml-2 text-xs"
                                  style={{ color: 'var(--mc-ink-muted)' }}
                                >
                                  ({med.brandNameBn})
                                </span>
                              )}
                              <div
                                className="mt-0.5 text-xs"
                                style={{ color: 'var(--mc-ink-secondary)' }}
                              >
                                {isBn
                                  ? med.manufacturerBn || med.manufacturer || '—'
                                  : med.manufacturer || '—'}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="text-sm" style={{ color: 'var(--mc-ink)' }}>
                            {med.strength || '—'}
                            {med.dosageForm
                              ? ` · ${formatDosageFormLabel(med.dosageForm, med.dosageFormBn, locale)}`
                              : ''}
                          </div>
                          <div className="mt-0.5 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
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
                          <div className="mt-0.5 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                            {formatPackUnitDisplay(med.packUnit, med.packSize)}
                          </div>
                        </td>

                        <td className={`${styles.tabularNum} whitespace-nowrap text-right`}>
                          <div className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                            {hasValidPrice(med.unitPrice) ? formatBDT(med.unitPrice, locale) : '—'}
                          </div>
                          <div className="mt-0.5 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                            {priceTypeLabel || (isBn ? 'প্রতি একক' : 'per unit')}
                          </div>
                        </td>

                        <td className="whitespace-nowrap text-right">{renderPriceDifference(med)}</td>

                        <td>
                          <div className="text-xs" style={{ color: 'var(--mc-ink-secondary)' }}>
                            {med.dataSource || '—'}
                          </div>
                          <div className="mt-0.5 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                            {[verificationLabel, med.registrationNumber].filter(Boolean).join(' · ') ||
                              '—'}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* GENUINELY DESIGNED MOBILE EDITORIAL LEDGER (< 768px, 375px-ready) */}
            <div
              className="mt-6 divide-y md:hidden"
              style={{
                borderTop: '1px solid var(--mc-hairline-strong)',
                borderBottom: '1px solid var(--mc-hairline-strong)',
                borderColor: 'var(--mc-hairline)',
              }}
            >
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
                    className="py-4 transition-colors"
                    style={
                      isSelected
                        ? {
                            backgroundColor: 'var(--mc-lavender-mist)',
                            marginLeft: '-1rem',
                            marginRight: '-1rem',
                            paddingLeft: '1rem',
                            paddingRight: '1rem',
                            borderLeft: '3px solid var(--mc-accent)',
                          }
                        : undefined
                    }
                  >
                    {/* Top Line: Brand + Unit Price */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onSelectMedicine(med)}
                          className={`${styles.focusRing} cursor-pointer text-left text-base font-semibold`}
                          style={{ color: 'var(--mc-ink)' }}
                        >
                          {med.brandName}
                        </button>
                        <p
                          className="mt-0.5 text-xs"
                          style={{ color: 'var(--mc-ink-secondary)' }}
                        >
                          {isBn
                            ? med.manufacturerBn || med.manufacturer || '—'
                            : med.manufacturer || '—'}
                        </p>
                      </div>

                      <div className={`${styles.tabularNum} shrink-0 text-right`}>
                        <div className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                          {hasValidPrice(med.unitPrice) ? formatBDT(med.unitPrice, locale) : '—'}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                          {isBn ? 'প্রতি একক' : 'per unit'}
                        </div>
                      </div>
                    </div>

                    {/* Middle Line: Pack MRP & Difference */}
                    <div
                      className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 text-xs"
                      style={{ borderTop: '1px solid var(--mc-hairline)' }}
                    >
                      <div className={styles.tabularNum} style={{ color: 'var(--mc-ink-secondary)' }}>
                        <span style={{ color: 'var(--mc-ink-muted)' }}>
                          {isBn ? 'প্যাক MRP: ' : 'Pack MRP: '}
                        </span>
                        <span className="font-medium" style={{ color: 'var(--mc-ink)' }}>
                          {hasValidPrice(med.mrp) ? formatBDT(med.mrp, locale) : '—'}
                        </span>
                        {med.packUnit
                          ? ` (${formatPackUnitDisplay(med.packUnit, med.packSize)})`
                          : ''}
                      </div>
                      <div>{renderPriceDifference(med)}</div>
                    </div>

                    {/* Bottom Line: Formulation & Provenance Metadata */}
                    <div
                      className="mt-2 space-y-1 text-xs"
                      style={{ color: 'var(--mc-ink-muted)' }}
                    >
                      <div>{renderFormulationMeta(med) || '—'}</div>
                      {diffs.length > 0 && (
                        <div className="font-medium" style={{ color: 'var(--mc-accent)' }}>
                          {diffs.join(', ')}
                        </div>
                      )}
                      {(med.dataSource || verificationLabel || priceTypeLabel) && (
                        <div className="break-words">
                          {[med.dataSource, priceTypeLabel, verificationLabel]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      )}
                    </div>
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
