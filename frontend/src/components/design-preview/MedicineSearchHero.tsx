'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Medicine } from '@/types/medicine';
import styles from '@/app/design-preview/preview.module.css';
import { PreviewLocale } from './types';
import { buildSearchUrl } from './searchEngine';
import { MedicineSearchBar } from './MedicineSearchBar';

interface MedicineSearchHeroProps {
  locale: PreviewLocale;
  medicines: Medicine[];
  selectedMedicine: Medicine;
  onSelectMedicine: (medicine: Medicine) => void;
}

export function MedicineSearchHero({
  locale,
  medicines,
  selectedMedicine,
}: MedicineSearchHeroProps) {
  const isBn = locale === 'bn';
  const router = useRouter();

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
              ? 'ব্র্যান্ড বা জেনেরিক (Generic INN) নামে খুঁজে একই সক্রিয় উপাদান, মাত্রা ও ডোজেজ ফর্মের ওষুধগুলোর প্রতি পিস দাম ও তথ্যসূত্র দেখুন।'
              : 'Search by brand, generic INN, or manufacturer to compare per-piece prices across matching formulations.'}
          </p>
        </div>

        {/* Primary Focal Point: Live Autocomplete Search Workbench -> navigates to /search?q=... */}
        <div className="mt-6 max-w-4xl sm:mt-8">
          <MedicineSearchBar
            locale={locale}
            medicines={medicines}
            showDosageFilters
          />

          {/* Real Quick Examples — navigate directly to /search?q=...&id=... */}
          {quickExamples.length > 0 && (
            <div className="mt-3 flex items-center gap-2 text-xs">
              <span className="shrink-0" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn ? 'উদাহরণ:' : 'Examples:'}
              </span>
              <div
                className={`${styles.filterRail} flex flex-nowrap items-center gap-3 overflow-x-auto`}
              >
                {quickExamples.map((med) => {
                  const isActive = med.id === selectedMedicine.id;
                  return (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => {
                        router.push(
                          buildSearchUrl({
                            q: med.brandName,
                            id: med.id,
                            lang: locale,
                          })
                        );
                      }}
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
