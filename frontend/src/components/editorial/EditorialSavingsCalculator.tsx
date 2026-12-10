'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Medicine } from '@/types/medicine';
import { formatBDT, formatNumberBn } from '@/lib/utils';
import styles from '@/styles/editorial.module.css';
import {
  ResolvedMedicinePricing,
  formatDosageFormLabel,
  isExactFormulationMatch,
  normalizeToken,
  resolveMedicinePricing,
} from '@/lib/medicinePricing';

interface EditorialSavingsCalculatorProps {
  medicine: Medicine | null;
  medicines: Medicine[];
  onClose: () => void;
}

interface EligibleAlternative {
  med: Medicine;
  pricing: ResolvedMedicinePricing;
  unitPrice: number;
}

function buildIngredientSignature(med: Medicine): string[] {
  if (!Array.isArray(med.activeIngredients) || med.activeIngredients.length === 0) {
    return [];
  }
  return med.activeIngredients
    .filter((ing) => ing && normalizeToken(ing.name))
    .map((ing) => `${normalizeToken(ing.name)}::${normalizeToken(ing.strength)}`)
    .sort();
}

/**
 * Strict exact formulation matching for cost comparison:
 * - Same generic INN, strength, dosage form, route, and release mechanism
 * - For combination drugs, every active ingredient name + strength must match
 * - Both records must have a reliable positive per-piece price
 */
function isEligibleExactAlternative(target: Medicine, candidate: Medicine): boolean {
  if (target.id === candidate.id) return false;
  if (!isExactFormulationMatch(target, candidate)) return false;

  const targetIngs = buildIngredientSignature(target);
  const candIngs = buildIngredientSignature(candidate);
  if (targetIngs.length > 0 && candIngs.length > 0) {
    if (targetIngs.length !== candIngs.length) return false;
    for (let i = 0; i < targetIngs.length; i += 1) {
      if (targetIngs[i] !== candIngs[i]) return false;
    }
  }

  return true;
}

export function EditorialSavingsCalculator({
  medicine,
  medicines,
  onClose,
}: EditorialSavingsCalculatorProps) {
  const { locale } = useLanguage();
  const isBn = locale === 'bn';

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Do not invent or pre-fill a recommended dosage; let the user enter their clinician's prescription
  const [dailyInput, setDailyInput] = useState<string>('');
  const [daysInput, setDaysInput] = useState<string>('');
  const [chosenAltId, setChosenAltId] = useState<string | null>(null);

  // Reset chosen alternative when switching target medicine
  useEffect(() => {
    setChosenAltId(null);
  }, [medicine?.id]);

  // Escape close, body scroll lock, and Tab/Shift+Tab focus containment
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
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (
            document.activeElement === last ||
            !dialogRef.current.contains(document.activeElement)
          ) {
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

  const selectedPricing = useMemo(
    () => (medicine ? resolveMedicinePricing(medicine, locale) : null),
    [medicine, locale]
  );

  // Find strictly eligible exact-formulation alternatives with reliable unit prices
  const eligibleAlternatives = useMemo<EligibleAlternative[]>(() => {
    if (!medicine) return [];
    const results: EligibleAlternative[] = [];
    for (const candidate of medicines) {
      if (!isEligibleExactAlternative(medicine, candidate)) continue;
      const pricing = resolveMedicinePricing(candidate, locale);
      if (pricing.unitPrice !== null && pricing.unitPrice > 0) {
        results.push({
          med: candidate,
          pricing,
          unitPrice: pricing.unitPrice,
        });
      }
    }
    results.sort((a, b) => {
      if (a.unitPrice !== b.unitPrice) return a.unitPrice - b.unitPrice;
      return a.med.brandName.localeCompare(b.med.brandName);
    });
    return results;
  }, [medicine, medicines, locale]);

  if (!medicine || !selectedPricing) return null;

  // Validate user-entered dosage & duration
  const dailyTrim = dailyInput.trim();
  const daysTrim = daysInput.trim();
  const dailyVal = dailyTrim === '' ? null : Number(dailyTrim);
  const daysVal = daysTrim === '' ? null : Number(daysTrim);

  let dailyError: string | null = null;
  if (dailyTrim !== '') {
    if (!Number.isFinite(dailyVal) || (dailyVal as number) <= 0) {
      dailyError = isBn
        ? 'শূন্যের চেয়ে বড় একটি সঠিক সংখ্যা লিখুন।'
        : 'Enter a valid number greater than 0.';
    } else if ((dailyVal as number) > 24) {
      dailyError = isBn
        ? 'দৈনিক মাত্রা ২৪ এর বেশি হতে পারে না।'
        : 'Daily quantity cannot exceed 24.';
    }
  }

  let daysError: string | null = null;
  if (daysTrim !== '') {
    if (!Number.isFinite(daysVal) || !Number.isInteger(daysVal) || (daysVal as number) <= 0) {
      daysError = isBn
        ? '১ বা তার বেশি পূর্ণ দিন সংখ্যা লিখুন।'
        : 'Enter a whole number of days (at least 1).';
    } else if ((daysVal as number) > 365) {
      daysError = isBn
        ? 'চিকিৎসার মেয়াদ সর্বোচ্চ ৩৬৫ দিন পর্যন্ত হিসাব করা যাবে।'
        : 'Treatment duration cannot exceed 365 days.';
    }
  }

  const hasValidInputs =
    dailyVal !== null &&
    daysVal !== null &&
    dailyError === null &&
    daysError === null;

  const totalPieces = hasValidInputs ? Number((dailyVal * daysVal).toFixed(2)) : null;
  const selectedUnitPrice = selectedPricing.unitPrice;
  const selectedTotalCost =
    totalPieces !== null && selectedUnitPrice !== null
      ? Number((totalPieces * selectedUnitPrice).toFixed(2))
      : null;

  // Lowest eligible alternative (or user-picked alternative from the exact-match list)
  const activeAlternative =
    (chosenAltId
      ? eligibleAlternatives.find((a) => a.med.id === chosenAltId)
      : eligibleAlternatives[0]) || null;

  const lowestAlternative = eligibleAlternatives[0] || null;

  const alternativeTotalCost =
    totalPieces !== null && activeAlternative
      ? Number((totalPieces * activeAlternative.unitPrice).toFixed(2))
      : null;

  const costDifference =
    selectedTotalCost !== null && alternativeTotalCost !== null
      ? Number((selectedTotalCost - alternativeTotalCost).toFixed(2))
      : null;

  const savingsAmount =
    costDifference !== null && costDifference > 0 ? costDifference : 0;

  const savingsPercent =
    savingsAmount > 0 && selectedTotalCost !== null && selectedTotalCost > 0
      ? Number(((savingsAmount / selectedTotalCost) * 100).toFixed(1))
      : 0;

  const mfrName = isBn
    ? medicine.manufacturerBn || medicine.manufacturer || '—'
    : medicine.manufacturer || '—';
  const dosageLabel = formatDosageFormLabel(
    medicine.dosageForm,
    medicine.dosageFormBn,
    locale
  );

  const formatQty = (n: number) => {
    const str = Number.isInteger(n) ? String(n) : n.toFixed(1);
    return isBn ? formatNumberBn(str) : str;
  };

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
      aria-labelledby="editorial-savings-calculator-title"
    >
      <div
        ref={dialogRef}
        lang={locale}
        className={`${styles.editorialRoot} ${
          isBn ? styles.langBn : ''
        } flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:max-h-[90vh] sm:rounded-2xl`}
        style={{
          minHeight: 'auto',
          backgroundColor: 'var(--mc-modal-bg)',
          backgroundImage: 'var(--mc-modal-gradient)',
          border: '1px solid var(--mc-hairline-strong)',
          boxShadow: 'var(--mc-shadow-popover)',
        }}
      >
        {/* Sticky Header */}
        <div
          className="flex items-start justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5"
          style={{
            backgroundColor: 'var(--mc-modal-chrome)',
            borderBottom: '1px solid var(--mc-hairline)',
          }}
        >
          <div>
            <h2
              id="editorial-savings-calculator-title"
              className={`${styles.serifHeading} text-xl sm:text-2xl`}
              style={{ color: 'var(--mc-ink)' }}
            >
              {isBn ? 'ওষুধের আনুমানিক খরচ ও সাশ্রয় হিসাব' : 'Estimated Medicine Cost Calculator'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
              {isBn
                ? 'আপনার চিকিৎসকের প্রেসক্রিপশনে দেওয়া দৈনিক মাত্রা ও মেয়াদ অনুযায়ী আনুমানিক খরচ তুলনা করুন।'
                : 'Enter the daily quantity and duration prescribed by your clinician to estimate total cost.'}
            </p>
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

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
          {/* 1. Selected Medicine Summary */}
          <div
            className={`${styles.provenanceSurface} flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between`}
          >
            <div className="min-w-0">
              <div
                className="text-xs font-semibold"
                style={{ color: 'var(--mc-ink-secondary)' }}
              >
                {mfrName}
              </div>
              <div className="mt-0.5 text-base font-bold" style={{ color: 'var(--mc-ink)' }}>
                {medicine.brandName}
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                {[medicine.genericName, medicine.strength, dosageLabel]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            </div>

            <div
              className={`${styles.tabularNum} shrink-0 border-t pt-2.5 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 sm:text-right`}
              style={{ borderColor: 'var(--mc-hairline)' }}
            >
              {selectedUnitPrice !== null ? (
                <>
                  <div className="text-lg font-bold leading-tight" style={{ color: 'var(--mc-ink)' }}>
                    {formatBDT(selectedUnitPrice, locale)}
                    <span
                      className="ml-1 text-xs font-semibold"
                      style={{ color: 'var(--mc-accent)' }}
                    >
                      / {selectedPricing.unitShortLabel}
                    </span>
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                    {selectedPricing.unitLongLabel}
                  </div>
                </>
              ) : (
                <div className="text-xs font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                  {isBn ? 'প্রতি পিস দাম নেই' : 'Per-piece price unavailable'}
                </div>
              )}

              {selectedPricing.packMrp !== null && (
                <div className="mt-1 text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                  {isBn ? 'প্যাক MRP: ' : 'Pack MRP: '}
                  {formatBDT(selectedPricing.packMrp, locale)}
                  {selectedPricing.packSizeLabel ? ` (${selectedPricing.packSizeLabel})` : ''}
                </div>
              )}
            </div>
          </div>

          {/* Missing unit price disclosure */}
          {selectedUnitPrice === null && (
            <div
              className="rounded-xl p-4 text-xs sm:text-sm"
              style={{
                backgroundColor: 'var(--mc-lavender-tint)',
                borderLeft: '3px solid var(--mc-accent)',
                color: 'var(--mc-ink-secondary)',
              }}
            >
              {isBn
                ? 'এই ওষুধটির নির্ভরযোগ্য প্রতি পিস দাম ডেটাসেটে অনুপস্থিত থাকায় আনুমানিক খরচ হিসাব করা সম্ভব নয়।'
                : 'A reliable per-piece price is unavailable for this record, so total cost cannot be calculated.'}
            </div>
          )}

          {/* 2 & 3. User-Provided Prescribed Dosage & Duration Inputs */}
          <div className={`${styles.provenanceSurface} rounded-xl p-4`}>
            <p className="mb-3 text-xs leading-relaxed" style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'চিকিৎসকের প্রেসক্রিপশন দেখে দৈনিক পিস সংখ্যা এবং মোট দিন সংখ্যা লিখুন (আমরা কোনো মাত্রা নির্ধারণ বা সুপারিশ করি না)।'
                : 'Enter the daily quantity and duration from your doctor’s prescription (MediCompare BD does not recommend dosages).'}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-daily-pieces"
                  className="block text-xs font-semibold sm:text-sm"
                  style={{ color: 'var(--mc-ink)' }}
                >
                  {isBn
                    ? `দৈনিক মাত্রা (${selectedPricing.unitShortLabel}/দিন)`
                    : `Daily quantity (${selectedPricing.unitShortLabel}s/day)`}
                </label>
                <input
                  id="calc-daily-pieces"
                  type="number"
                  inputMode="decimal"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={dailyInput}
                  onChange={(e) => setDailyInput(e.target.value)}
                  placeholder={isBn ? 'যেমন: ১ বা ২' : 'e.g. 1 or 2'}
                  aria-invalid={dailyError !== null}
                  aria-describedby={dailyError ? 'calc-daily-error' : undefined}
                  className={`${styles.focusRing} ${styles.tabularNum} mt-1.5 min-h-[44px] w-full rounded-lg px-3 text-sm sm:text-base`}
                  style={{
                    backgroundColor: 'var(--mc-paper)',
                    color: 'var(--mc-ink)',
                    border: dailyError
                      ? '1px solid var(--mc-danger)'
                      : '1px solid var(--mc-hairline-strong)',
                  }}
                />
                {dailyError && (
                  <p id="calc-daily-error" className="mt-1 text-xs" style={{ color: 'var(--mc-danger)' }}>
                    {dailyError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="calc-duration-days"
                  className="block text-xs font-semibold sm:text-sm"
                  style={{ color: 'var(--mc-ink)' }}
                >
                  {isBn ? 'চিকিৎসার মেয়াদ (দিন)' : 'Treatment duration (days)'}
                </label>
                <input
                  id="calc-duration-days"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="365"
                  step="1"
                  value={daysInput}
                  onChange={(e) => setDaysInput(e.target.value)}
                  placeholder={isBn ? 'যেমন: ৭, ১৪ বা ৩০' : 'e.g. 7, 14, or 30'}
                  aria-invalid={daysError !== null}
                  aria-describedby={daysError ? 'calc-days-error' : undefined}
                  className={`${styles.focusRing} ${styles.tabularNum} mt-1.5 min-h-[44px] w-full rounded-lg px-3 text-sm sm:text-base`}
                  style={{
                    backgroundColor: 'var(--mc-paper)',
                    color: 'var(--mc-ink)',
                    border: daysError
                      ? '1px solid var(--mc-danger)'
                      : '1px solid var(--mc-hairline-strong)',
                  }}
                />
                {daysError && (
                  <p id="calc-days-error" className="mt-1 text-xs" style={{ color: 'var(--mc-danger)' }}>
                    {daysError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 4 & 6. Estimated Total Cost & Potential Savings Summary */}
          {selectedUnitPrice !== null && (
            <div className={`${styles.provenanceSurface} rounded-xl p-4`}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn ? 'আনুমানিক মোট খরচ ও তুলনা' : 'Estimated total cost & comparison'}
              </h3>

              {!hasValidInputs || totalPieces === null || selectedTotalCost === null ? (
                <p className="mt-2 text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                  {isBn
                    ? 'মোট পিস ও আনুমানিক খরচ দেখতে উপরে দৈনিক মাত্রা এবং দিন সংখ্যা লিখুন।'
                    : 'Enter valid daily quantity and treatment days above to see estimated total cost.'}
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  <div
                    className={`${styles.tabularNum} flex items-baseline justify-between gap-4 pb-2.5 text-xs sm:text-sm`}
                    style={{ borderBottom: '1px solid var(--mc-hairline)' }}
                  >
                    <span style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'মোট প্রয়োজনীয় পরিমাণ' : 'Total estimated quantity'}
                    </span>
                    <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                      {formatQty(totalPieces)} {selectedPricing.unitShortLabel}
                    </span>
                  </div>

                  {/* Selected Medicine Estimated Cost */}
                  <div
                    className={`${styles.tabularNum} flex items-baseline justify-between gap-4`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium" style={{ color: 'var(--mc-ink-secondary)' }}>
                        {isBn ? 'নির্বাচিত ওষুধের আনুমানিক খরচ' : 'Selected medicine estimated cost'}
                      </div>
                      <div className="truncate text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                        {medicine.brandName} ({formatBDT(selectedUnitPrice, locale)} /{' '}
                        {selectedPricing.unitShortLabel})
                      </div>
                    </div>
                    <div className="shrink-0 text-lg font-bold" style={{ color: 'var(--mc-ink)' }}>
                      {formatBDT(selectedTotalCost, locale)}
                    </div>
                  </div>

                  {/* Alternative Estimated Cost & Savings */}
                  {activeAlternative && alternativeTotalCost !== null && costDifference !== null && (
                    <>
                      <div
                        className={`${styles.tabularNum} flex items-baseline justify-between gap-4 pt-2.5`}
                        style={{ borderTop: '1px solid var(--mc-hairline)' }}
                      >
                        <div className="min-w-0">
                          <div
                            className="text-xs font-medium"
                            style={{ color: 'var(--mc-ink-secondary)' }}
                          >
                            {activeAlternative.med.id === lowestAlternative?.med.id
                              ? isBn
                                ? 'একই ফর্মুলেশনের সর্বনিম্ন বিকল্প'
                                : 'Lowest eligible exact-formulation alternative'
                              : isBn
                                ? 'তুলনার জন্য নির্বাচিত বিকল্প'
                                : 'Selected exact-formulation alternative'}
                          </div>
                          <div
                            className="truncate text-[11px]"
                            style={{ color: 'var(--mc-ink-muted)' }}
                          >
                            {isBn
                              ? activeAlternative.med.manufacturerBn ||
                                activeAlternative.med.manufacturer
                              : activeAlternative.med.manufacturer}{' '}
                            — {activeAlternative.med.brandName} (
                            {formatBDT(activeAlternative.unitPrice, locale)} /{' '}
                            {activeAlternative.pricing.unitShortLabel})
                          </div>
                        </div>
                        <div
                          className="shrink-0 text-lg font-bold"
                          style={{ color: 'var(--mc-accent)' }}
                        >
                          {formatBDT(alternativeTotalCost, locale)}
                        </div>
                      </div>

                      {/* Potential Savings Highlight Band */}
                      <div
                        className={`${styles.tabularNum} rounded-lg px-3.5 py-3`}
                        style={{
                          backgroundColor:
                            savingsAmount > 0
                              ? 'var(--mc-lavender-tint)'
                              : 'var(--mc-ice-tint)',
                          border: '1px solid var(--mc-hairline)',
                        }}
                      >
                        {savingsAmount > 0 ? (
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span
                              className="text-xs font-semibold sm:text-sm"
                              style={{ color: 'var(--mc-ink)' }}
                            >
                              {isBn ? 'সম্ভাব্য আনুমানিক সাশ্রয়' : 'Estimated potential savings'}
                            </span>
                            <div className="text-right">
                              <span
                                className="text-lg font-bold"
                                style={{ color: 'var(--mc-positive)' }}
                              >
                                {formatBDT(savingsAmount, locale)}
                              </span>
                              <span
                                className="ml-1.5 text-xs font-semibold"
                                style={{ color: 'var(--mc-positive)' }}
                              >
                                ({isBn ? `${formatNumberBn(savingsPercent)}%` : `${savingsPercent}%`})
                              </span>
                            </div>
                          </div>
                        ) : costDifference === 0 ? (
                          <p className="text-xs" style={{ color: 'var(--mc-ink-secondary)' }}>
                            {isBn
                              ? 'নির্বাচিত বিকল্পের সাথে প্রতি পিস দামে কোনো পার্থক্য নেই (৳০.০০)।'
                              : 'No cost difference compared to this alternative (৳0.00).'}
                          </p>
                        ) : (
                          <p className="text-xs" style={{ color: 'var(--mc-ink-secondary)' }}>
                            {isBn
                              ? `এই বিকল্পটির আনুমানিক খরচ ${formatBDT(Math.abs(costDifference), locale)} বেশি। আপনার নির্বাচিত ওষুধটি তুলনামূলক কম দামে তালিকাভুক্ত।`
                              : `This alternative is estimated at ${formatBDT(Math.abs(costDifference), locale)} more. Your selected medicine is already listed lower.`}
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 5. Exact-Formulation Alternatives Comparison List */}
          <div className={`${styles.provenanceSurface} overflow-hidden rounded-xl`}>
            <div
              className="flex items-baseline justify-between gap-2 px-4 py-3"
              style={{ borderBottom: '1px solid var(--mc-hairline)' }}
            >
              <h3 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn
                  ? `একই ফর্মুলেশনের বিকল্পসমূহ (${formatNumberBn(eligibleAlternatives.length)})`
                  : `Exact-formulation alternatives (${eligibleAlternatives.length})`}
              </h3>
              <span className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn ? 'কম দাম অনুযায়ী' : 'Lowest unit price first'}
              </span>
            </div>

            {eligibleAlternatives.length === 0 ? (
              <p className="px-4 py-4 text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn
                  ? 'বর্তমান ডেটাসেটে একই সক্রিয় উপাদান, মাত্রা, ডোজেজ ফর্ম, প্রয়োগপথ ও রিলিজ মেকানিজমের অতিরিক্ত কোনো বিকল্প ব্র্যান্ড নেই।'
                  : 'No additional exact-formulation alternatives with reliable per-piece pricing were found in the current dataset.'}
              </p>
            ) : (
              <ul className="divide-y" style={{ borderColor: 'var(--mc-hairline)' }}>
                {eligibleAlternatives.map((alt, idx) => {
                  const isChosen = activeAlternative?.med.id === alt.med.id;
                  const altTotal =
                    totalPieces !== null
                      ? Number((totalPieces * alt.unitPrice).toFixed(2))
                      : null;

                  return (
                    <li key={alt.med.id}>
                      <button
                        type="button"
                        onClick={() => setChosenAltId(alt.med.id)}
                        className={`${styles.focusRing} flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition-colors`}
                        style={{
                          backgroundColor: isChosen
                            ? 'var(--mc-lavender-tint)'
                            : 'transparent',
                          boxShadow: isChosen ? 'inset 3px 0 0 0 var(--mc-accent)' : undefined,
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div
                            className="truncate text-xs font-semibold"
                            style={{ color: 'var(--mc-ink-secondary)' }}
                          >
                            {isBn
                              ? alt.med.manufacturerBn || alt.med.manufacturer
                              : alt.med.manufacturer}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span
                              className="text-sm font-bold"
                              style={{ color: 'var(--mc-ink)' }}
                            >
                              {alt.med.brandName}
                            </span>
                            {idx === 0 && (
                              <span
                                className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                                style={{
                                  backgroundColor: 'var(--mc-lavender-soft)',
                                  color: 'var(--mc-accent)',
                                }}
                              >
                                {isBn ? 'সর্বনিম্ন' : 'Lowest'}
                              </span>
                            )}
                          </div>
                          {alt.pricing.packMrp !== null && (
                            <div
                              className={`${styles.tabularNum} mt-0.5 text-[11px]`}
                              style={{ color: 'var(--mc-ink-muted)' }}
                            >
                              {isBn ? 'প্যাক MRP: ' : 'Pack MRP: '}
                              {formatBDT(alt.pricing.packMrp, locale)}
                              {alt.pricing.packSizeLabel ? ` · ${alt.pricing.packSizeLabel}` : ''}
                            </div>
                          )}
                        </div>

                        <div className={`${styles.tabularNum} shrink-0 text-right`}>
                          <div className="text-sm font-bold" style={{ color: 'var(--mc-ink)' }}>
                            {formatBDT(alt.unitPrice, locale)} / {alt.pricing.unitShortLabel}
                          </div>
                          {altTotal !== null && (
                            <div
                              className="mt-0.5 text-xs font-medium"
                              style={{ color: 'var(--mc-accent)' }}
                            >
                              {isBn ? 'মোট: ' : 'Est: '}
                              {formatBDT(altTotal, locale)}
                            </div>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 7. Pricing & Medical Disclaimer */}
          <p
            className="rounded-lg px-3.5 py-2.5 text-[11px] leading-relaxed sm:text-xs"
            style={{
              backgroundColor: 'var(--mc-ice-tint)',
              borderLeft: '2px solid var(--mc-accent)',
              color: 'var(--mc-ink-muted)',
            }}
          >
            {isBn
              ? 'সতর্কতা: এখানে প্রদর্শিত সকল খরচ তালিকাভুক্ত প্রতি পিস মূল্যের ওপর ভিত্তি করে আনুমানিক হিসাব—এটি ফার্মেসির নিশ্চিত বিক্রয়মূল্য নয়। একই ফর্মুলেশন থাকার অর্থ স্বয়ংক্রিয় ক্লিনিক্যাল সমতুল্যতা নয়; ওষুধ বা মাত্রা পরিবর্তনের আগে অবশ্যই রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।'
              : 'Disclaimer: All totals are estimates based on listed per-piece prices, not guaranteed pharmacy transaction prices. Matching formulations do not imply clinical bioequivalence or interchangeability—always consult a registered physician before changing any medication.'}
          </p>
        </div>

        {/* Sticky Footer */}
        <div
          className="flex items-center justify-end px-4 py-3.5 sm:px-6"
          style={{
            backgroundColor: 'var(--mc-modal-chrome)',
            borderTop: '1px solid var(--mc-hairline)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className={`${styles.focusRing} min-h-[40px] cursor-pointer rounded-lg px-5 text-xs font-medium sm:text-sm`}
            style={{
              backgroundColor: 'var(--mc-ice)',
              color: 'var(--mc-ink-secondary)',
              border: '1px solid var(--mc-hairline-strong)',
            }}
          >
            {isBn ? 'বন্ধ করুন' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
