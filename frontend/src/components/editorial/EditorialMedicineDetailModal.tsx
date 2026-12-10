'use client';

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Medicine, PriceType, VerificationStatus } from '@/types/medicine';
import { formatBDT } from '@/lib/utils';
import styles from '@/styles/editorial.module.css';
import {
  formatDosageFormLabel,
  resolveMedicinePricing,
} from '@/lib/medicinePricing';

interface EditorialMedicineDetailModalProps {
  medicine: Medicine | null;
  onClose: () => void;
  onCompareWithThis?: (medicine: Medicine) => void;
}

function getConsumerPriceType(priceType: PriceType | undefined, isBn: boolean): string | null {
  if (priceType === 'OFFICIAL_MRP') {
    return isBn ? 'নির্ধারিত খুচরা মূল্য (MRP)' : 'Maximum Retail Price (MRP)';
  }
  if (priceType === 'MANUFACTURER_LISTED') {
    return isBn ? 'প্রস্তুতকারকের তালিকাভুক্ত মূল্য' : 'Manufacturer-listed price';
  }
  if (priceType === 'VERIFIED_PHARMACY') {
    return isBn ? 'ফার্মেসি তথ্যসূত্র' : 'Pharmacy reference price';
  }
  return null;
}

function getConsumerRecordStatus(
  status: VerificationStatus | undefined,
  isBn: boolean
): string | null {
  if (status === 'OFFICIAL_VERIFIED') {
    return isBn ? 'সরকারি তালিকা থেকে সংগৃহীত' : 'Sourced from official registry';
  }
  if (status === 'SECONDARY_VERIFIED') {
    return isBn ? 'সেকেন্ডারি তালিকা থেকে সংগৃহীত' : 'Sourced from secondary catalog';
  }
  return null;
}

export function EditorialMedicineDetailModal({
  medicine,
  onClose,
  onCompareWithThis,
}: EditorialMedicineDetailModalProps) {
  const { locale } = useLanguage();
  const isBn = locale === 'bn';
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Close on Escape, lock background scroll, and contain Tab/Shift+Tab focus inside dialog
  useEffect(() => {
    if (!medicine) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [medicine, onClose]);

  if (!medicine) return null;

  const pricing = resolveMedicinePricing(medicine, locale);
  const mfrName = isBn
    ? medicine.manufacturerBn || medicine.manufacturer || null
    : medicine.manufacturer || null;
  const dosageLabel = formatDosageFormLabel(
    medicine.dosageForm,
    medicine.dosageFormBn,
    locale
  );
  const therapeuticLabel = isBn
    ? medicine.therapeuticClassBn || medicine.therapeuticClass || null
    : medicine.therapeuticClass || null;

  const indicationsText = isBn
    ? medicine.indicationsSummaryBn || medicine.indicationsSummary || null
    : medicine.indicationsSummary || medicine.indicationsSummaryBn || null;

  const safetyText = isBn
    ? medicine.safetyAdviceBn || medicine.safetyAdvice || null
    : medicine.safetyAdvice || medicine.safetyAdviceBn || null;

  const priceTypeLabel = getConsumerPriceType(medicine.priceType, isBn);
  const recordStatusLabel = getConsumerRecordStatus(medicine.verificationStatus, isBn);

  const validIngredients = Array.isArray(medicine.activeIngredients)
    ? medicine.activeIngredients.filter((ing) => ing && (ing.name || ing.banglaName))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{
        backgroundColor: 'rgba(25, 32, 56, 0.42)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="editorial-medicine-detail-title"
    >
      <div
        ref={dialogRef}
        lang={locale}
        className={`${styles.editorialRoot} ${
          isBn ? styles.langBn : ''
        } flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:max-h-[88vh] sm:rounded-2xl`}
        style={{
          minHeight: 'auto',
          backgroundColor: '#f8fafd',
          backgroundImage: 'linear-gradient(180deg, #f3f7fc 0%, #f8fafd 45%, #f5f3fa 100%)',
          border: '1px solid var(--mc-hairline-strong)',
          boxShadow: '0 24px 56px -16px rgba(25, 32, 56, 0.22)',
        }}
      >
        {/* Sticky Editorial Header */}
        <div
          className="flex items-start justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.86)',
            borderBottom: '1px solid var(--mc-hairline)',
          }}
        >
          <div className="min-w-0 flex-1">
            {mfrName && (
              <p
                className="text-xs font-semibold leading-snug"
                style={{ color: 'var(--mc-ink-secondary)' }}
              >
                {mfrName}
              </p>
            )}

            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h2
                id="editorial-medicine-detail-title"
                className={`${styles.serifHeading} text-xl sm:text-2xl`}
                style={{ color: 'var(--mc-ink)' }}
              >
                {medicine.brandName}
              </h2>
              {isBn && medicine.brandNameBn && medicine.brandNameBn !== medicine.brandName && (
                <span className="text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                  ({medicine.brandNameBn})
                </span>
              )}
            </div>

            <div
              className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm"
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              <span>{medicine.genericName || '—'}</span>
              {medicine.strength && (
                <>
                  <span style={{ color: 'var(--mc-ink-muted)' }}>·</span>
                  <span>{medicine.strength}</span>
                </>
              )}
              {dosageLabel && (
                <>
                  <span style={{ color: 'var(--mc-ink-muted)' }}>·</span>
                  <span>{dosageLabel}</span>
                </>
              )}
            </div>

            {(therapeuticLabel || typeof medicine.isPrescriptionRequired === 'boolean') && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                {therapeuticLabel && (
                  <span
                    className="rounded px-2 py-0.5 font-medium"
                    style={{
                      backgroundColor: 'var(--mc-lavender-mist)',
                      color: 'var(--mc-ink-secondary)',
                      border: '1px solid var(--mc-hairline)',
                    }}
                  >
                    {therapeuticLabel}
                  </span>
                )}
                {typeof medicine.isPrescriptionRequired === 'boolean' && (
                  <span
                    className="rounded px-2 py-0.5 font-medium"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.85)',
                      color: 'var(--mc-ink-muted)',
                      border: '1px solid var(--mc-hairline)',
                    }}
                  >
                    {medicine.isPrescriptionRequired
                      ? isBn
                        ? 'প্রেসক্রিপশন প্রয়োজন (Rx)'
                        : 'Prescription required (Rx)'
                      : isBn
                        ? 'সাধারণ বিক্রয়যোগ্য (OTC)'
                        : 'Over-the-counter (OTC)'}
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
            className={`${styles.focusRing} flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors`}
            style={{
              backgroundColor: 'var(--mc-ice)',
              color: 'var(--mc-ink-secondary)',
              border: '1px solid var(--mc-hairline)',
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
          {/* 1. Primary Per-Piece Price & Secondary Pack MRP */}
          <div
            className={`${styles.provenanceSurface} flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between`}
          >
            <div className={styles.tabularNum}>
              <div className="text-xs font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                {pricing.unitLongLabel}
              </div>
              <div
                className="mt-0.5 text-2xl font-bold leading-tight"
                style={{ color: 'var(--mc-ink)' }}
              >
                {pricing.unitPrice !== null ? (
                  <>
                    {formatBDT(pricing.unitPrice, locale)}
                    <span
                      className="ml-1.5 text-sm font-semibold"
                      style={{ color: 'var(--mc-accent)' }}
                    >
                      / {pricing.unitShortLabel}
                    </span>
                  </>
                ) : (
                  <span className="text-base font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'প্রতি পিস দাম নেই' : 'Per-piece price unavailable'}
                  </span>
                )}
              </div>
            </div>

            <div
              className={`${styles.tabularNum} border-t pt-2.5 text-xs sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 sm:text-right`}
              style={{ borderColor: 'var(--mc-hairline)', color: 'var(--mc-ink-muted)' }}
            >
              <div>
                {isBn ? 'প্যাক MRP: ' : 'Pack MRP: '}
                <strong className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                  {pricing.packMrp !== null ? formatBDT(pricing.packMrp, locale) : '—'}
                </strong>
              </div>
              {pricing.packSizeLabel && (
                <div className="mt-0.5">
                  {isBn ? 'প্যাক সাইজ: ' : 'Pack size: '}
                  <span>{pricing.packSizeLabel}</span>
                </div>
              )}
            </div>
          </div>

          {/* 2. Formulation Profile */}
          <div className={`${styles.provenanceSurface} rounded-xl p-4`}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? 'ফর্মুলেশন ও ডোজেজ তথ্য' : 'Formulation & dosage profile'}
            </h3>
            <dl
              className="mt-2.5 divide-y text-xs sm:text-sm"
              style={{ borderColor: 'var(--mc-hairline)' }}
            >
              <div className="flex items-baseline justify-between gap-4 py-2">
                <dt style={{ color: 'var(--mc-ink-muted)' }}>
                  {isBn ? 'জেনেরিক নাম (INN)' : 'Generic name (INN)'}
                </dt>
                <dd className="text-right font-medium" style={{ color: 'var(--mc-ink)' }}>
                  {medicine.genericName || '—'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2">
                <dt style={{ color: 'var(--mc-ink-muted)' }}>
                  {isBn ? 'মাত্রা (Strength)' : 'Strength'}
                </dt>
                <dd className="text-right font-medium" style={{ color: 'var(--mc-ink)' }}>
                  {medicine.strength || '—'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2">
                <dt style={{ color: 'var(--mc-ink-muted)' }}>
                  {isBn ? 'ডোজেজ ফর্ম' : 'Dosage form'}
                </dt>
                <dd className="text-right font-medium" style={{ color: 'var(--mc-ink)' }}>
                  {dosageLabel || '—'}
                </dd>
              </div>
              {medicine.route && (
                <div className="flex items-baseline justify-between gap-4 py-2">
                  <dt style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'প্রয়োগপথ (Route)' : 'Route'}
                  </dt>
                  <dd className="text-right font-medium" style={{ color: 'var(--mc-ink)' }}>
                    {medicine.route}
                  </dd>
                </div>
              )}
              {medicine.releaseMechanism && (
                <div className="flex items-baseline justify-between gap-4 py-2">
                  <dt style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'রিলিজ মেকানিজম' : 'Release mechanism'}
                  </dt>
                  <dd className="text-right font-medium" style={{ color: 'var(--mc-ink)' }}>
                    {medicine.releaseMechanism}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* 3. Active Ingredients (only if present in record) */}
          {validIngredients.length > 0 && (
            <div className={`${styles.provenanceSurface} overflow-hidden rounded-xl`}>
              <div
                className="px-4 py-3 text-sm font-semibold"
                style={{
                  borderBottom: '1px solid var(--mc-hairline)',
                  color: 'var(--mc-ink)',
                }}
              >
                {isBn ? 'সক্রিয় উপাদান (Active Ingredients)' : 'Active ingredients (API)'}
              </div>
              <table className="w-full border-collapse text-xs sm:text-sm">
                <thead>
                  <tr
                    style={{
                      backgroundColor: 'rgba(243, 247, 252, 0.72)',
                      borderBottom: '1px solid var(--mc-hairline)',
                      color: 'var(--mc-ink-muted)',
                    }}
                  >
                    <th className="px-4 py-2 text-left font-medium">
                      {isBn ? 'উপাদান' : 'Ingredient'}
                    </th>
                    <th className="px-4 py-2 text-right font-medium">
                      {isBn ? 'মাত্রা' : 'Strength'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--mc-hairline)' }}>
                  {validIngredients.map((ing, idx) => (
                    <tr key={`${ing.name}-${idx}`}>
                      <td className="px-4 py-2.5 font-medium" style={{ color: 'var(--mc-ink)' }}>
                        {isBn && ing.banglaName ? `${ing.banglaName} (${ing.name})` : ing.name}
                      </td>
                      <td
                        className="px-4 py-2.5 text-right"
                        style={{ color: 'var(--mc-ink-secondary)' }}
                      >
                        {ing.strength || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. Indications Summary (only when available) */}
          {indicationsText && (
            <div className={`${styles.provenanceSurface} rounded-xl p-4`}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn ? 'ব্যবহারের ক্ষেত্র (Indications)' : 'Indications summary'}
              </h3>
              <p
                className="mt-1.5 text-xs leading-relaxed sm:text-sm"
                style={{ color: 'var(--mc-ink-secondary)' }}
              >
                {indicationsText}
              </p>
            </div>
          )}

          {/* 5. Safety Advice (only when available) */}
          {safetyText && (
            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor: 'rgba(239, 236, 248, 0.72)',
                borderLeft: '3px solid var(--mc-accent)',
                borderTop: '1px solid var(--mc-hairline)',
                borderRight: '1px solid var(--mc-hairline)',
                borderBottom: '1px solid var(--mc-hairline)',
              }}
            >
              <h3 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn ? 'সতর্কতা ও নিরাপত্তা নির্দেশনা' : 'Safety advice & precautions'}
              </h3>
              <p
                className="mt-1.5 text-xs leading-relaxed sm:text-sm"
                style={{ color: 'var(--mc-ink-secondary)' }}
              >
                {safetyText}
              </p>
            </div>
          )}

          {/* 6. Source & Registration Metadata (only available fields) */}
          {(medicine.dataSource ||
            priceTypeLabel ||
            recordStatusLabel ||
            medicine.registrationNumber ||
            medicine.lastVerifiedDate) && (
            <div className={`${styles.provenanceSurface} rounded-xl p-4`}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn ? 'দামের তথ্যসূত্র ও নিবন্ধন তথ্য' : 'Price source & registration details'}
              </h3>
              <dl
                className="mt-2 divide-y text-xs sm:text-sm"
                style={{ borderColor: 'var(--mc-hairline)' }}
              >
                {medicine.dataSource && (
                  <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
                    <dt style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'তথ্যসূত্র' : 'Data source'}
                    </dt>
                    <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                      {medicine.dataSource}
                    </dd>
                  </div>
                )}
                {priceTypeLabel && (
                  <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
                    <dt style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'মূল্যের ধরন' : 'Price type'}
                    </dt>
                    <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                      {priceTypeLabel}
                    </dd>
                  </div>
                )}
                {recordStatusLabel && (
                  <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
                    <dt style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'তথ্যের অবস্থা' : 'Record status'}
                    </dt>
                    <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                      {recordStatusLabel}
                    </dd>
                  </div>
                )}
                {medicine.registrationNumber && (
                  <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
                    <dt style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'নিবন্ধন নম্বর (DAR)' : 'Registration (DAR)'}
                    </dt>
                    <dd
                      className={`${styles.tabularNum} font-medium sm:text-right`}
                      style={{ color: 'var(--mc-ink)' }}
                    >
                      {medicine.registrationNumber}
                    </dd>
                  </div>
                )}
                {medicine.lastVerifiedDate && (
                  <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4">
                    <dt style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'সর্বশেষ তথ্য যাচাই' : 'Last checked'}
                    </dt>
                    <dd
                      className={`${styles.tabularNum} font-medium sm:text-right`}
                      style={{ color: 'var(--mc-ink)' }}
                    >
                      {medicine.lastVerifiedDate}
                    </dd>
                  </div>
                )}
              </dl>
              <p className="mt-2.5 text-[11px] leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn
                  ? 'MediCompare BD নিজে কোনো ওষুধের মান বা সরকারি অনুমোদন যাচাই করে না; যেকোনো ওষুধ পরিবর্তনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।'
                  : 'MediCompare BD does not independently certify regulatory approval. Consult a registered physician before altering any prescribed medication.'}
              </p>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderTop: '1px solid var(--mc-hairline)',
          }}
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className={`${styles.focusRing} min-h-[40px] cursor-pointer rounded-lg px-4 text-xs font-medium sm:text-sm`}
            style={{
              backgroundColor: 'var(--mc-ice)',
              color: 'var(--mc-ink-secondary)',
              border: '1px solid var(--mc-hairline-strong)',
            }}
          >
            {isBn ? 'বন্ধ করুন' : 'Close'}
          </button>

          {onCompareWithThis && (
            <button
              type="button"
              onClick={() => {
                onCompareWithThis(medicine);
                onClose();
              }}
              className={`${styles.focusRing} min-h-[40px] cursor-pointer rounded-lg px-4 text-xs font-semibold text-white sm:text-sm`}
              style={{ backgroundColor: 'var(--mc-accent)' }}
            >
              {isBn ? 'এই ফর্মুলেশন তুলনা করুন' : 'Compare this formulation'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
