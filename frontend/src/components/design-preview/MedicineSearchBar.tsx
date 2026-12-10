'use client';

import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Search, X } from 'lucide-react';
import { Medicine } from '@/types/medicine';
import { formatBDT, formatNumberBn } from '@/lib/utils';
import styles from '@/app/design-preview/preview.module.css';
import {
  PreviewLocale,
  SearchScope,
  formatDosageFormLabel,
} from './types';
import {
  buildSearchUrl,
  executeMedicineSearch,
  sortForAutocomplete,
} from './searchEngine';

interface MedicineSearchBarProps {
  locale: PreviewLocale;
  medicines: Medicine[];
  initialQuery?: string;
  initialScope?: SearchScope;
  initialDosageForm?: string;
  showDosageFilters?: boolean;
  compact?: boolean;
  onAfterNavigate?: () => void;
}

const SCOPE_OPTIONS: { value: SearchScope; bn: string; en: string }[] = [
  { value: 'all', bn: 'সব', en: 'All' },
  { value: 'brand', bn: 'ব্র্যান্ড', en: 'Brand' },
  { value: 'generic', bn: 'জেনেরিক', en: 'Generic' },
  { value: 'manufacturer', bn: 'কোম্পানি', en: 'Manufacturer' },
];

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed || !text) return <>{text}</>;

  const terms = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (terms.length === 0) return <>{text}</>;

  const regex = new RegExp(`(${terms.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        terms.some((t) => new RegExp(`^${t}$`, 'i').test(part)) ? (
          <mark
            key={idx}
            className="rounded-sm px-0.5 font-semibold"
            style={{
              backgroundColor: 'var(--mc-lavender-soft)',
              color: 'var(--mc-ink)',
            }}
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

export function MedicineSearchBar({
  locale,
  medicines,
  initialQuery = '',
  initialScope = 'all',
  initialDosageForm = 'all',
  showDosageFilters = true,
  compact = false,
  onAfterNavigate,
}: MedicineSearchBarProps) {
  const isBn = locale === 'bn';
  const router = useRouter();

  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(false);
  const [scope, setScope] = useState<SearchScope>(initialScope);
  const [dosageFilter, setDosageFilter] = useState<string>(initialDosageForm);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync controlled URL props when navigating across /search?q=...
  useEffect(() => {
    setQuery(initialQuery);
    setDebouncedQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setScope(initialScope);
  }, [initialScope]);

  useEffect(() => {
    setDosageFilter(initialDosageForm);
  }, [initialDosageForm]);

  // Debounce live autocomplete input (120ms) with visible loading feedback
  useEffect(() => {
    if (query === debouncedQuery) {
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
      setIsSearching(false);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [query, debouncedQuery]);

  // Close dropdown on outside click or touch
  useEffect(() => {
    function handleOutside(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, []);

  // Derive dosage-form filters strictly from actual loaded MEDICINES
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
      .map(([form]) => form);
  }, [medicines]);

  // Execute live autocomplete search on debounced query
  const { suggestions, totalMatches } = useMemo(() => {
    if (!debouncedQuery.trim() && dosageFilter === 'all') {
      return { suggestions: [], totalMatches: 0 };
    }
    const res = executeMedicineSearch(medicines, debouncedQuery, scope, dosageFilter, locale);
    const ranked = sortForAutocomplete(res.items);
    return {
      suggestions: ranked.slice(0, 8),
      totalMatches: res.totalCount,
    };
  }, [medicines, debouncedQuery, scope, dosageFilter, locale]);

  const navigateToSearch = (nextParams: {
    q?: string;
    scope?: SearchScope;
    form?: string;
    id?: string;
  }) => {
    setIsOpen(false);
    setActiveIndex(-1);
    const url = buildSearchUrl({
      q: nextParams.q,
      scope: nextParams.scope ?? scope,
      form: nextParams.form ?? dosageFilter,
      id: nextParams.id,
      lang: locale,
    });
    router.push(url);
    if (onAfterNavigate) onAfterNavigate();
  };

  const handleSelectSuggestion = (med: Medicine) => {
    const nextQ = med.brandName;
    setQuery(nextQ);
    setDebouncedQuery(nextQ);
    navigateToSearch({
      q: nextQ,
      id: med.id,
      scope: 'all',
      form: 'all',
    });
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      handleSelectSuggestion(suggestions[activeIndex].med);
      return;
    }
    const trimmed = query.trim();
    if (!trimmed && dosageFilter === 'all') {
      inputRef.current?.focus();
      return;
    }
    navigateToSearch({ q: trimmed });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(suggestions.length > 0 ? 0 : -1);
      } else if (suggestions.length > 0) {
        setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(suggestions.length > 0 ? suggestions.length - 1 : -1);
      } else if (suggestions.length > 0) {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const hasActiveQuery = query.trim().length > 0 || dosageFilter !== 'all';
  const showDropdown = isOpen && hasActiveQuery;

  return (
    <div ref={containerRef} className="relative z-30 w-full">
      <form
        onSubmit={handleFormSubmit}
        role="search"
        aria-label={isBn ? 'ওষুধ অনুসন্ধান ফর্ম' : 'Medicine search form'}
        className={`${styles.glassWorkbench} rounded-xl ${compact ? 'p-3 sm:p-4' : 'p-3.5 sm:p-5'}`}
      >
        {!compact && (
          <label
            htmlFor="medicompare-search-input"
            className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm"
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn
              ? 'ব্র্যান্ড, জেনেরিক (Generic INN) বা প্রস্তুতকারকের নাম লিখুন'
              : 'Search by brand, generic INN, or manufacturer'}
          </label>
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 sm:h-5 sm:w-5"
              style={{ color: 'var(--mc-ink-muted)' }}
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="medicompare-search-input"
              name="q"
              type="text"
              autoComplete="off"
              role="combobox"
              aria-label={
                isBn
                  ? 'ব্র্যান্ড, জেনেরিক বা প্রস্তুতকারকের নাম অনুসন্ধান করুন'
                  : 'Search medicine by brand, generic, or manufacturer'
              }
              aria-expanded={showDropdown}
              aria-controls="medicompare-autocomplete-listbox"
              aria-autocomplete="list"
              aria-activedescendant={
                activeIndex >= 0 ? `medicompare-autocomplete-option-${activeIndex}` : undefined
              }
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
                setActiveIndex(-1);
              }}
              onFocus={() => {
                if (query.trim().length > 0 || dosageFilter !== 'all') {
                  setIsOpen(true);
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                isBn
                  ? 'যেমন: Napa, Nexum, Paracetamol, Square...'
                  : 'e.g. Napa, Nexum, Paracetamol, Square...'
              }
              className={`${styles.focusRing} min-h-[44px] w-full rounded-lg bg-white pl-10 pr-10 text-sm transition-colors sm:min-h-[48px] sm:pl-11 sm:text-base`}
              style={{
                color: 'var(--mc-ink)',
                border: '1px solid var(--mc-hairline-strong)',
              }}
            />

            {isSearching ? (
              <Loader2
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin"
                style={{ color: 'var(--mc-accent)' }}
                aria-hidden="true"
              />
            ) : (
              query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setDebouncedQuery('');
                    setActiveIndex(-1);
                    setIsOpen(false);
                    inputRef.current?.focus();
                  }}
                  aria-label={isBn ? 'অনুসন্ধান মুছুন' : 'Clear search'}
                  className={`${styles.focusRing} absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md`}
                  style={{ color: 'var(--mc-ink-muted)' }}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )
            )}
          </div>

          <button
            type="submit"
            className={`${styles.focusRing} min-h-[44px] cursor-pointer rounded-lg px-5 text-sm font-semibold text-white transition-colors sm:min-h-[48px] sm:px-6 sm:text-base`}
            style={{ backgroundColor: 'var(--mc-accent)' }}
          >
            {isBn ? 'অনুসন্ধান করুন' : 'Search'}
          </button>
        </div>

        {/* Scope & Optional Dosage Filters */}
        <div
          className="mt-3 flex flex-col gap-2.5 pt-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4"
          style={{ borderTop: '1px solid var(--mc-hairline)' }}
        >
          {/* 4-segment Search Scope Bar */}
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
                    if (query.trim().length > 0) setIsOpen(true);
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

          {/* Single-row Dosage-Form Filter Rail */}
          {showDosageFilters && availableDosageForms.length > 0 && (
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
                {availableDosageForms.map((form) => {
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
      </form>

      {/* Live Autocomplete Dropdown */}
      {showDropdown && (
        <div
          id="medicompare-autocomplete-listbox"
          role="listbox"
          aria-label={isBn ? 'অনুসন্ধান পরামর্শ' : 'Medicine search suggestions'}
          className={`${styles.glassDropdown} absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl`}
        >
          {/* Status bar */}
          <div
            className="flex items-center justify-between px-4 py-2 text-xs"
            style={{
              borderBottom: '1px solid var(--mc-hairline)',
              color: 'var(--mc-ink-muted)',
              backgroundColor: 'var(--mc-ice)',
            }}
          >
            {isSearching ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                {isBn ? 'অনুসন্ধান করা হচ্ছে...' : 'Searching medicines...'}
              </span>
            ) : (
              <span>
                {isBn
                  ? `মোট ${formatNumberBn(totalMatches)}টি মিল পাওয়া গেছে`
                  : `${totalMatches.toLocaleString()} matching records`}
              </span>
            )}
            {!isSearching && totalMatches > 0 && (
              <span>
                {isBn ? 'Enter চাপুন বা নির্বাচন করুন' : 'Press Enter or select'}
              </span>
            )}
          </div>

          {!isSearching && suggestions.length === 0 ? (
            <div className="px-4 py-5 text-sm" style={{ color: 'var(--mc-ink-secondary)' }}>
              <p className="font-medium" style={{ color: 'var(--mc-ink)' }}>
                {isBn
                  ? `“${debouncedQuery.trim()}” এর সাথে কোনো ওষুধের মিল পাওয়া যায়নি।`
                  : `No medicines matched “${debouncedQuery.trim()}”.`}
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn
                  ? 'ব্র্যান্ড নাম, জেনেরিক নাম (যেমন: Paracetamol, Esomeprazole) অথবা প্রস্তুতকারকের নাম দিয়ে চেষ্টা করুন।'
                  : 'Try another brand name, generic INN (e.g. Paracetamol, Esomeprazole), or manufacturer name.'}
              </p>
            </div>
          ) : (
            <ul
              className="max-h-80 divide-y overflow-y-auto"
              style={{ borderColor: 'var(--mc-hairline)' }}
            >
              {suggestions.map((item, idx) => {
                const { med, pricing } = item;
                const isHighlighted = idx === activeIndex;
                const mfrLabel = isBn
                  ? med.manufacturerBn || med.manufacturer || '—'
                  : med.manufacturer || '—';
                const formLabel = [
                  med.strength,
                  formatDosageFormLabel(med.dosageForm, med.dosageFormBn, locale),
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <li
                    key={med.id}
                    id={`medicompare-autocomplete-option-${idx}`}
                    role="option"
                    aria-selected={isHighlighted}
                  >
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectSuggestion(med)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`${styles.focusRing} flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition-colors`}
                      style={{
                        backgroundColor: isHighlighted
                          ? 'var(--mc-lavender-mist)'
                          : 'transparent',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        {/* 1. Manufacturer Name (Top Priority) */}
                        <div
                          className="truncate text-xs font-semibold"
                          style={{ color: 'var(--mc-ink-secondary)' }}
                        >
                          <HighlightMatch text={mfrLabel} query={debouncedQuery} />
                        </div>

                        {/* 2. Brand Name */}
                        <div
                          className="mt-0.5 text-sm font-bold sm:text-[0.95rem]"
                          style={{ color: 'var(--mc-ink)' }}
                        >
                          <HighlightMatch text={med.brandName} query={debouncedQuery} />
                        </div>

                        {/* 3 & 4. Generic Name + Strength & Dosage Form */}
                        <div
                          className="mt-0.5 truncate text-xs"
                          style={{ color: 'var(--mc-ink-muted)' }}
                        >
                          <HighlightMatch text={med.genericName} query={debouncedQuery} />
                          {formLabel ? ` · ${formLabel}` : ''}
                        </div>
                      </div>

                      {/* 5. Per-Piece Price */}
                      <div className={`${styles.tabularNum} shrink-0 text-right`}>
                        <div className="text-sm font-bold" style={{ color: 'var(--mc-ink)' }}>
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

              {/* Footer action to view all results on /search */}
              {totalMatches > 0 && (
                <li>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => navigateToSearch({ q: query.trim() })}
                    className={`${styles.focusRing} flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-xs font-semibold transition-colors`}
                    style={{
                      backgroundColor: 'rgba(243, 247, 252, 0.9)',
                      color: 'var(--mc-accent)',
                    }}
                  >
                    <span>
                      {isBn
                        ? `“${query.trim() || dosageFilter}” এর সব ফলাফল দেখুন (${formatNumberBn(totalMatches)})`
                        : `View all results for “${query.trim() || dosageFilter}” (${totalMatches.toLocaleString()})`}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
