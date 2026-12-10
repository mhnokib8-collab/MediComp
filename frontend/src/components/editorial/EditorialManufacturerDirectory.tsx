'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { MANUFACTURERS, MEDICINES } from '@/data/bangladeshMedicines';
import { Manufacturer } from '@/types/medicine';
import styles from '@/styles/editorial.module.css';
import { normalizeToken } from '@/lib/medicinePricing';
import { buildSearchUrl } from '@/lib/medicineSearch';

interface SupportedManufacturer {
  mfr: Manufacturer;
  searchQuery: string;
}

export function EditorialManufacturerDirectory() {
  const { locale } = useLanguage();
  const isBn = locale === 'bn';
  const router = useRouter();
  const [filterQuery, setFilterQuery] = useState('');

  // Show only manufacturers that actually have associated medicine records in MEDICINES
  const supportedManufacturers = useMemo<SupportedManufacturer[]>(() => {
    const list: SupportedManufacturer[] = [];

    for (const mfr of MANUFACTURERS) {
      const shortNorm = normalizeToken(mfr.shortName);
      const nameNorm = normalizeToken(mfr.name);

      const hasMatch = MEDICINES.some(
        (med) =>
          med.manufacturerId === mfr.id ||
          normalizeToken(med.manufacturer).includes(shortNorm) ||
          normalizeToken(med.manufacturer) === nameNorm
      );

      if (hasMatch) {
        list.push({
          mfr,
          searchQuery: mfr.shortName || mfr.name,
        });
      }
    }

    return list;
  }, []);

  const filteredManufacturers = useMemo(() => {
    const clean = normalizeToken(filterQuery);
    if (!clean) return supportedManufacturers;

    return supportedManufacturers.filter(({ mfr }) => {
      const haystack = `${mfr.name} ${mfr.nameBn} ${mfr.shortName} ${mfr.headquarters} ${mfr.headquartersBn}`.toLowerCase();
      return haystack.includes(clean);
    });
  }, [supportedManufacturers, filterQuery]);

  const handleExploreManufacturer = (searchQuery: string) => {
    router.push(
      buildSearchUrl({
        q: searchQuery,
        scope: 'manufacturer',
      })
    );
  };

  return (
    <section id="manufacturers" className={styles.ledgerBand}>
      <div className="mx-auto max-w-6xl px-3.5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {/* Header + Optional Filter Input */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              className={`${styles.serifHeading} text-2xl sm:text-3xl`}
              style={{ color: 'var(--mc-ink)' }}
            >
              {isBn ? 'ওষুধ প্রস্তুতকারক তালিকা' : 'Pharmaceutical manufacturer directory'}
            </h2>
            <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'তালিকাভুক্ত প্রস্তুতকারক প্রতিষ্ঠান নির্বাচন করে তাদের ওষুধ ও প্রতি পিস মূল্য দেখুন।'
                : 'Select a manufacturer present in the dataset to view its associated medicines and per-piece prices.'}
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="manufacturer-directory-filter" className="sr-only">
              {isBn ? 'প্রস্তুতকারক খুঁজুন' : 'Filter manufacturers'}
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--mc-ink-muted)' }}
              aria-hidden="true"
            />
            <input
              id="manufacturer-directory-filter"
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder={isBn ? 'প্রস্তুতকারকের নাম লিখুন...' : 'Filter manufacturers...'}
              className={`${styles.focusRing} min-h-[42px] w-full rounded-lg pl-9 pr-9 text-sm`}
              style={{
                backgroundColor: 'var(--mc-paper)',
                color: 'var(--mc-ink)',
                border: '1px solid var(--mc-hairline-strong)',
              }}
            />
            {filterQuery && (
              <button
                type="button"
                onClick={() => setFilterQuery('')}
                aria-label={isBn ? 'ফিল্টার মুছুন' : 'Clear manufacturer filter'}
                className={`${styles.focusRing} absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md`}
                style={{ color: 'var(--mc-ink-muted)' }}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Hairline-Divided Editorial Directory */}
        {filteredManufacturers.length === 0 ? (
          <div
            className="mt-8 py-10 text-center text-sm"
            style={{
              borderTop: '1px solid var(--mc-hairline)',
              borderBottom: '1px solid var(--mc-hairline)',
              color: 'var(--mc-ink-muted)',
            }}
          >
            {filterQuery.trim()
              ? isBn
                ? `“${filterQuery.trim()}” নামে কোনো প্রস্তুতকারক পাওয়া যায়নি।`
                : `No manufacturers matched “${filterQuery.trim()}”.`
              : isBn
                ? 'কোনো প্রস্তুতকারকের তথ্য পাওয়া যায়নি।'
                : 'No manufacturer records are currently available.'}
          </div>
        ) : (
          <div
            className="mt-8 grid grid-cols-1 gap-x-10 md:grid-cols-2"
            style={{ borderTop: '1px solid var(--mc-hairline)' }}
          >
            {filteredManufacturers.map(({ mfr, searchQuery }) => {
              const displayName = isBn ? mfr.nameBn || mfr.name : mfr.name;
              const displayHq = isBn ? mfr.headquartersBn || mfr.headquarters : mfr.headquarters;

              return (
                <div
                  key={mfr.id}
                  className="flex items-start justify-between gap-4 py-4 sm:py-5"
                  style={{ borderBottom: '1px solid var(--mc-hairline)' }}
                >
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => handleExploreManufacturer(searchQuery)}
                      className={`${styles.focusRing} cursor-pointer text-left text-base font-semibold transition-colors hover:underline`}
                      style={{ color: 'var(--mc-ink)' }}
                    >
                      {displayName}
                    </button>
                    {isBn && mfr.name && mfr.name !== displayName && (
                      <div className="mt-0.5 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                        {mfr.name}
                      </div>
                    )}
                    <div
                      className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs"
                      style={{ color: 'var(--mc-ink-muted)' }}
                    >
                      {displayHq && <span>{displayHq}</span>}
                      {displayHq && mfr.dgdaLicense && <span aria-hidden="true">·</span>}
                      {mfr.dgdaLicense && (
                        <span className={styles.tabularNum}>{mfr.dgdaLicense}</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleExploreManufacturer(searchQuery)}
                    className={`${styles.focusRing} inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-md px-3 text-xs font-medium transition-colors`}
                    style={{
                      backgroundColor: 'var(--mc-lavender-mist)',
                      color: 'var(--mc-accent)',
                      border: '1px solid var(--mc-hairline)',
                    }}
                  >
                    <span>{isBn ? 'ওষুধ দেখুন' : 'View medicines'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
