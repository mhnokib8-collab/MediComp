'use client';

import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { Medicine } from '@/types/medicine';
import { formatBDT, formatNumberBn } from '@/lib/utils';
import styles from '@/app/design-preview/preview.module.css';
import {
  PreviewLocale,
  SearchScope,
  formatDosageFormLabel,
  normalizeToken,
  resolveMedicinePricing,
} from './types';

interface MedicineSearchHeroProps {
  locale: PreviewLocale;
  medicines: Medicine[];
  selectedMedicine: Medicine;
  onSelectMedicine: (medicine: Medicine) => void;
}

const SCOPE_OPTIONS: { value: SearchScope; bn: string; en: string }[] = [
  { value: 'all', bn: 'সব', en: 'All' },
  { value: 'brand', bn: 'ব্র্যান্ড', en: 'Brand' },
  { value: 'generic', bn: 'জেনেরিক', en: 'Generic' },
  { value: 'manufacturer', bn: 'কোম্পানি', en: 'Company' },
];

export function MedicineSearchHero({
  locale,
  medicines,
  selectedMedicine,
  onSelectMedicine,
}: MedicineSearchHeroProps) {
  const isBn = locale === 'bn';
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [dosageFilter, setDosageFilter] = useState<string>('all');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Derive available dosage forms strictly from loaded MEDICINES data
  const availableDosageForms = useMemo(() => {
    const counts = new Map<string, number>();
    for (const med of medicines) {
      if (med.dosageForm) {
        counts.set(med.dosageForm, (counts.get(med.dosageForm) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([form, count]) => ({ form, count }));
  }, [medicines]);

  // Real quick-example picks from loaded MEDICINES
  const quickExamples = useMemo(() => {
    const preferredIds = ['med-napa-500', 'med-nexum-20', 'med-seclo-20', 'med-zimax-500'];
    const found: Medicine[] = [];
    for (const id of preferredIds) {
      const match = medicines.find((m) => m.id === id);
      if (match) found.push(match);
    }
    if (found.length < 3) {
      for (const m of medicines) {
        if (!found.some((x) => x.id === m.id)) found.push(m);
        if (found.length === 4) break;
      }
    }
    return found;
  }, [medicines]);

  // Filter medicines using real dataset fields only
  const { matches, totalMatches } = useMemo(() => {
    const cleanQuery = normalizeToken(query);
    const terms = cleanQuery ? cleanQuery.split(' ').filter(Boolean) : [];

    const filtered: Medicine[] = [];
    for (const med of medicines) {
      if (dosageFilter !== 'all' && normalizeToken(med.dosageForm) !== normalizeToken(dosageFilter)) {
        continue;
      }

      if (terms.length > 0) {
        const brandText = `${med.brandName || ''} ${med.brandNameBn || ''}`.toLowerCase();
        const genericText = `${med.genericName || ''} ${med.genericNameBn || ''}`.toLowerCase();
        const mfrText = `${med.manufacturer || ''} ${med.manufacturerBn || ''}`.toLowerCase();
        const strengthText = `${med.strength || ''} ${med.dosageForm || ''}`.toLowerCase();

        const matchesAllTerms = terms.every((term) => {
          if (scope === 'brand') return brandText.includes(term);
          if (scope === 'generic') return genericText.includes(term);
          if (scope === 'manufacturer') return mfrText.includes(term);
          return (
            brandText.includes(term) ||
            genericText.includes(term) ||
            mfrText.includes(term) ||
            strengthText.includes(term)
          );
        });

        if (!matchesAllTerms) continue;
      }

      filtered.push(med);
    }

    if (cleanQuery) {
      filtered.sort((a, b) => {
        const aStarts =
          normalizeToken(a.brandName).startsWith(cleanQuery) ||
          normalizeToken(a.genericName).startsWith(cleanQuery)
            ? 0
            : 1;
        const bStarts =
          normalizeToken(b.brandName).startsWith(cleanQuery) ||
          normalizeToken(b.genericName).startsWith(cleanQuery)
            ? 0
            : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        return a.brandName.localeCompare(b.brandName);
      });
    }

    return {
      matches: filtered.slice(0, 8),
      totalMatches: filtered.length,
    };
  }, [medicines, query, scope, dosageFilter]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Keep search input in sync when toggling language if it holds the selected brand label
  useEffect(() => {
    setQuery((prev) => {
      if (!prev) return prev;
      if (prev === selectedMedicine.brandName || prev === selectedMedicine.brandNameBn) {
        return locale === 'bn' && selectedMedicine.brandNameBn
          ? selectedMedicine.brandNameBn
          : selectedMedicine.brandName;
      }
      return prev;
    });
  }, [locale, selectedMedicine]);

  const handleChoose = (med: Medicine) => {
    onSelectMedicine(med);
    setQuery(isBn && med.brandNameBn ? med.brandNameBn : med.brandName);
    setIsOpen(false);
    setActiveIndex(-1);
    const ledger = document.getElementById('comparison-ledger');
    if (ledger) {
      ledger.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      setActiveIndex(0);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < matches.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : matches.length - 1));
    } else if (e.key === 'Enter' && isOpen && matches.length > 0) {
      e.preventDefault();
      const target = activeIndex >= 0 ? matches[activeIndex] : matches[0];
      if (target) handleChoose(target);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const showDropdown = isOpen && (query.trim().length > 0 || dosageFilter !== 'all');

  return (
    <section id="search" className={`${styles.heroBand} ${styles.revealOnce}`}>
      <div className="mx-auto max-w-6xl px-3.5 pb-10 pt-7 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-16">
        {/* Editorial Headline & Calm Clinical Summary */}
        <div className="max-w-3xl">
          <h1
            className={`${styles.serifHeading} text-[1.75rem] sm:text-4xl lg:text-[2.75rem]`}
            style={{ color: 'var(--mc-ink)' }}
          >
            {isBn
              ? 'আপনার ওষুধের উপাদান চিনুন, একই ফর্মুলেশনের দাম তুলনা করুন।'
              : 'Understand your medicine and compare brands with matching formulations.'}
          </h1>

          <p
            className="mt-3 max-w-[60ch] text-[0.9375rem] sm:mt-4 sm:text-lg"
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn
              ? 'ব্র্যান্ড বা জেনেরিক (Generic INN) নামে খুঁজে একই সক্রিয় উপাদান, মাত্রা ও ডোজেজ ফর্মের ওষুধগুলোর MRP ও তথ্যসূত্র দেখুন।'
              : 'Search by brand, generic INN, or manufacturer to inspect matching formulations, pack MRP, unit pricing, and recorded source metadata.'}
          </p>
        </div>

        {/* Primary Focal Point: Compact Restrained Glass Search Workbench */}
        <div ref={containerRef} className="relative mt-6 max-w-4xl sm:mt-8">
          <div className={`${styles.glassWorkbench} rounded-xl p-3.5 sm:p-5`}>
            {/* Search Input Row */}
            <label
              htmlFor="editorial-medicine-search"
              className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm"
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn
                ? 'ব্র্যান্ড, জেনেরিক বা প্রস্তুতকারকের নাম লিখুন'
                : 'Search by brand, generic name, or manufacturer'}
            </label>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 sm:h-5 sm:w-5"
                  style={{ color: 'var(--mc-ink-muted)' }}
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  id="editorial-medicine-search"
                  type="text"
                  role="combobox"
                  aria-expanded={showDropdown}
                  aria-controls="editorial-search-listbox"
                  aria-autocomplete="list"
                  aria-activedescendant={
                    activeIndex >= 0 ? `editorial-search-option-${activeIndex}` : undefined
                  }
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setIsOpen(true);
                    setActiveIndex(-1);
                  }}
                  onFocus={() => setIsOpen(true)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    isBn
                      ? 'যেমন: Napa, Paracetamol, Nexum, Square...'
                      : 'e.g. Napa, Paracetamol, Nexum, Square...'
                  }
                  className={`${styles.focusRing} min-h-[44px] w-full rounded-lg bg-white pl-10 pr-10 text-sm transition-colors sm:min-h-[48px] sm:pl-11 sm:text-base`}
                  style={{
                    color: 'var(--mc-ink)',
                    border: '1px solid var(--mc-hairline-strong)',
                  }}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveIndex(-1);
                      inputRef.current?.focus();
                    }}
                    aria-label={isBn ? 'অনুসন্ধান মুছুন' : 'Clear search'}
                    className={`${styles.focusRing} absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md`}
                    style={{ color: 'var(--mc-ink-muted)' }}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (matches.length > 0) {
                    handleChoose(matches[0]);
                  } else {
                    setIsOpen(true);
                  }
                }}
                className={`${styles.focusRing} min-h-[44px] cursor-pointer rounded-lg px-5 text-sm font-semibold text-white transition-colors sm:min-h-[48px] sm:px-6 sm:text-base`}
                style={{ backgroundColor: 'var(--mc-accent)' }}
              >
                {isBn ? 'তুলনা দেখুন' : 'Compare'}
              </button>
            </div>

            {/* Clean Non-Wrapping Filter Rows */}
            <div
              className="mt-3.5 flex flex-col gap-2.5 pt-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4"
              style={{ borderTop: '1px solid var(--mc-hairline)' }}
            >
              {/* Search Scope — compact 4-column segmented bar on mobile, inline on desktop */}
              <div
                role="group"
                aria-label={isBn ? 'খোঁজার ধরন' : 'Search scope'}
                className="grid shrink-0 grid-cols-4 gap-1 rounded-lg p-0.5 sm:inline-flex"
                style={{
                  backgroundColor: 'rgba(239, 236, 248, 0.75)',
                  border: '1px solid var(--mc-hairline)',
                }}
              >
                {SCOPE_OPTIONS.map((opt) => {
                  const active = scope === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setScope(opt.value);
                        setIsOpen(true);
                      }}
                      aria-pressed={active}
                      className={`${styles.focusRing} min-h-[34px] cursor-pointer whitespace-nowrap rounded-md px-2 text-xs font-medium transition-colors sm:px-3`}
                      style={
                        active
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
                      {isBn ? opt.bn : opt.en}
                    </button>
                  );
                })}
              </div>

              {/* Dosage Form Filters — single-line horizontal rail (never wraps awkwardly) */}
              {availableDosageForms.length > 0 && (
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="hidden shrink-0 text-xs font-medium sm:inline"
                    style={{ color: 'var(--mc-ink-muted)' }}
                  >
                    {isBn ? 'ফর্ম:' : 'Form:'}
                  </span>
                  <div
                    className={`${styles.filterRail} flex flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5`}
                    role="group"
                    aria-label={isBn ? 'ডোজেজ ফর্ম ফিল্টার' : 'Dosage form filter'}
                  >
                    <button
                      type="button"
                      onClick={() => setDosageFilter('all')}
                      aria-pressed={dosageFilter === 'all'}
                      className={`${styles.focusRing} min-h-[34px] shrink-0 cursor-pointer whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors`}
                      style={
                        dosageFilter === 'all'
                          ? {
                              backgroundColor: 'var(--mc-ink)',
                              color: '#ffffff',
                            }
                          : {
                              backgroundColor: 'rgba(255, 255, 255, 0.78)',
                              color: 'var(--mc-ink-secondary)',
                              border: '1px solid var(--mc-hairline)',
                            }
                      }
                    >
                      {isBn ? 'সব ফর্ম' : 'All forms'}
                    </button>
                    {availableDosageForms.map(({ form }) => {
                      const active = dosageFilter === form;
                      return (
                        <button
                          key={form}
                          type="button"
                          onClick={() => {
                            setDosageFilter(form);
                            setIsOpen(true);
                          }}
                          aria-pressed={active}
                          className={`${styles.focusRing} min-h-[34px] shrink-0 cursor-pointer whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors`}
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--mc-ink)',
                                  color: '#ffffff',
                                }
                              : {
                                  backgroundColor: 'rgba(255, 255, 255, 0.78)',
                                  color: 'var(--mc-ink-secondary)',
                                  border: '1px solid var(--mc-hairline)',
                                }
                          }
                        >
                          {formatDosageFormLabel(form, undefined, locale)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Live Autocomplete Popover */}
          {showDropdown && (
            <div
              id="editorial-search-listbox"
              role="listbox"
              aria-label={isBn ? 'অনুসন্ধানের ফলাফল' : 'Search results'}
              className={`${styles.glassDropdown} absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl`}
            >
              <div
                className="flex items-center justify-between px-4 py-2 text-xs"
                style={{
                  borderBottom: '1px solid var(--mc-hairline)',
                  color: 'var(--mc-ink-muted)',
                  backgroundColor: 'var(--mc-ice)',
                }}
              >
                <span>
                  {isBn
                    ? `তালিকায় ${formatNumberBn(totalMatches)}টি মিল পাওয়া গেছে`
                    : `${totalMatches.toLocaleString()} matching records`}
                </span>
                {totalMatches > matches.length && (
                  <span>
                    {isBn
                      ? `শীর্ষ ${formatNumberBn(matches.length)}টি প্রদর্শিত`
                      : `Top ${matches.length}`}
                  </span>
                )}
              </div>

              {matches.length === 0 ? (
                <div className="px-4 py-5 text-sm" style={{ color: 'var(--mc-ink-secondary)' }}>
                  <p className="font-medium" style={{ color: 'var(--mc-ink)' }}>
                    {isBn
                      ? 'আপনার অনুসন্ধানের সাথে কোনো ওষুধের মিল পাওয়া যায়নি।'
                      : 'No medicine records matched your query.'}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn
                      ? 'বানান যাচাই করুন অথবা ডোজেজ ফর্ম ফিল্টার “সব ফর্ম” করে আবার চেষ্টা করুন।'
                      : 'Check the spelling or reset the dosage form filter to All forms.'}
                  </p>
                </div>
              ) : (
                <ul
                  className="max-h-72 divide-y overflow-y-auto"
                  style={{ borderColor: 'var(--mc-hairline)' }}
                >
                  {matches.map((med, idx) => {
                    const isHighlighted = idx === activeIndex;
                    const isSelected = med.id === selectedMedicine.id;
                    const pricing = resolveMedicinePricing(med, locale);
                    return (
                      <li
                        key={med.id}
                        id={`editorial-search-option-${idx}`}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <button
                          type="button"
                          onClick={() => handleChoose(med)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`${styles.focusRing} flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-2.5 text-left transition-colors`}
                          style={{
                            backgroundColor: isHighlighted
                              ? 'var(--mc-lavender-mist)'
                              : 'transparent',
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div
                              className="truncate text-[11px] font-medium"
                              style={{ color: 'var(--mc-ink-muted)' }}
                            >
                              {isBn
                                ? med.manufacturerBn || med.manufacturer || '—'
                                : med.manufacturer || '—'}
                            </div>
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span
                                className="text-sm font-semibold"
                                style={{ color: 'var(--mc-ink)' }}
                              >
                                {med.brandName}
                              </span>
                              <span
                                className="text-xs"
                                style={{ color: 'var(--mc-ink-secondary)' }}
                              >
                                {[
                                  med.genericName,
                                  med.strength,
                                  formatDosageFormLabel(med.dosageForm, med.dosageFormBn, locale),
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </span>
                            </div>
                          </div>

                          <div className={`${styles.tabularNum} shrink-0 text-right`}>
                            <div
                              className="text-sm font-bold"
                              style={{ color: 'var(--mc-ink)' }}
                            >
                              {pricing.unitPrice !== null
                                ? `${formatBDT(pricing.unitPrice, locale)} / ${pricing.unitShortLabel}`
                                : '—'}
                            </div>
                            <div className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                              {pricing.unitPrice !== null
                                ? pricing.unitLongLabel
                                : isBn
                                  ? 'তথ্য নেই'
                                  : 'Unavailable'}
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* Compact Single-Line Quick Examples from Real Dataset */}
          {quickExamples.length > 0 && (
            <div className="mt-3 flex items-center gap-2 text-xs">
              <span className="shrink-0" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn ? 'উদাহরণ:' : 'Examples:'}
              </span>
              <div className={`${styles.filterRail} flex flex-nowrap items-center gap-3 overflow-x-auto`}>
                {quickExamples.map((med) => {
                  const isActive = med.id === selectedMedicine.id;
                  return (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => handleChoose(med)}
                      className={`${styles.focusRing} min-h-[28px] shrink-0 cursor-pointer whitespace-nowrap border-b pb-0.5 font-medium transition-colors`}
                      style={{
                        color: isActive ? 'var(--mc-accent)' : 'var(--mc-ink-secondary)',
                        borderColor: isActive ? 'var(--mc-accent)' : 'var(--mc-hairline-strong)',
                      }}
                    >
                      {med.brandName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
