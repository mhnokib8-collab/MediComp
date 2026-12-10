'use client';

import React from 'react';
import { Medicine } from '@/types/medicine';
import styles from '@/styles/editorial.module.css';
import { EditorialLocale } from '@/lib/medicinePricing';
import { MedicineSearchBar } from '@/components/editorial/MedicineSearchBar';

interface MedicineSearchHeroProps {
  locale: EditorialLocale;
  medicines: Medicine[];
}

export function MedicineSearchHero({
  locale,
  medicines,
}: MedicineSearchHeroProps) {
  const isBn = locale === 'bn';

  return (
    <section id="search" className={`${styles.heroBand} ${styles.revealOnce}`}>
      <div className={styles.heroMediaLayer} aria-hidden="true">
        <div className={styles.heroPhotoLight} />
        <div className={styles.heroPhotoDark} />
        <div className={styles.heroScrim} />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-3.5 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-16">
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

        <div className="mt-6 max-w-4xl sm:mt-8">
          <MedicineSearchBar
            locale={locale}
            medicines={medicines}
            showDosageFilters
          />
        </div>
      </div>
    </section>
  );
}
