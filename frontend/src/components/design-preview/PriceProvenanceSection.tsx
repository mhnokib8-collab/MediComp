'use client';

import React, { useMemo } from 'react';
import { Medicine } from '@/types/medicine';
import { formatNumberBn } from '@/lib/utils';
import styles from '@/app/design-preview/preview.module.css';
import {
  PreviewLocale,
  formatPriceTypeLabel,
  formatVerificationLabel,
} from './types';

interface PriceProvenanceSectionProps {
  locale: PreviewLocale;
  medicines: Medicine[];
  selectedMedicine: Medicine;
}

export function PriceProvenanceSection({
  locale,
  medicines,
  selectedMedicine,
}: PriceProvenanceSectionProps) {
  const isBn = locale === 'bn';

  // Derive actual source metadata strictly from loaded medicine records
  const datasetSummary = useMemo(() => {
    const sourceCounts = new Map<string, number>();
    let officialCount = 0;
    let secondaryCount = 0;
    const uniqueGenerics = new Set<string>();
    const uniqueManufacturers = new Set<string>();

    for (const med of medicines) {
      if (med.dataSource && med.dataSource.trim()) {
        const src = med.dataSource.trim();
        sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);
      }
      if (med.verificationStatus === 'OFFICIAL_VERIFIED') officialCount += 1;
      if (med.verificationStatus === 'SECONDARY_VERIFIED') secondaryCount += 1;
      if (med.genericName) uniqueGenerics.add(med.genericName.trim().toLowerCase());
      if (med.manufacturer) uniqueManufacturers.add(med.manufacturer.trim().toLowerCase());
    }

    const sources = Array.from(sourceCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      totalLoaded: medicines.length,
      officialCount,
      secondaryCount,
      uniqueGenericsCount: uniqueGenerics.size,
      uniqueManufacturersCount: uniqueManufacturers.size,
      sources,
    };
  }, [medicines]);

  const selectedVerification = formatVerificationLabel(selectedMedicine.verificationStatus, locale);
  const selectedPriceType = formatPriceTypeLabel(selectedMedicine.priceType, locale);

  return (
    <section id="price-sources" className={styles.provenanceBand}>
      <div className="mx-auto max-w-6xl px-3.5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2
            className={`${styles.serifHeading} text-2xl sm:text-3xl`}
            style={{ color: 'var(--mc-ink)' }}
          >
            {isBn
              ? 'ওষুধের দাম কীভাবে পড়া উচিত এবং তথ্যসূত্র কী'
              : 'Understanding medicine prices and recorded sources'}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base" style={{ color: 'var(--mc-ink-secondary)' }}>
            {isBn
              ? 'প্রতিটি ওষুধের দাম ও নিবন্ধন তথ্য বর্তমান ডেটাসেটে সংরক্ষিত রেকর্ড অনুযায়ী প্রদর্শিত হয়। কোনো তথ্য অনুপস্থিত থাকলে তা অনুমান বা তৈরি করা হয় না।'
              : 'Every price and registration detail reflects the metadata stored in the loaded dataset. Missing fields are left blank rather than estimated.'}
          </p>
        </div>

        {/* Two-Column Editorial Prose & Source Ledger */}
        <div
          className="mt-10 grid grid-cols-1 gap-10 pt-8 lg:grid-cols-12 lg:gap-12"
          style={{ borderTop: '1px solid var(--mc-hairline)' }}
        >
          {/* Column 1: How to read prices & formulations */}
          <div className="space-y-7 lg:col-span-6">
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn
                  ? 'কেন প্রতি পিস দাম (৳/পিস) মূল তুলনার মাপকাঠি'
                  : 'Why per-piece price (৳/piece) is the primary indicator'}
              </h3>
              <p className="mt-2 max-w-[60ch] text-sm" style={{ color: 'var(--mc-ink-secondary)' }}>
                {isBn
                  ? 'বিভিন্ন প্রস্তুতকারকের প্যাক সাইজ ভিন্ন হতে পারে (যেমন: ১০টির স্ট্রিপ, ৬টির প্যাক বা ১০০টির বক্স)। তাই প্রতিটি পিস (ট্যাবলেট/ক্যাপসুল) বা এককের দামকে প্রধান হিসেবে দেখানো হয়েছে এবং পূর্ণ প্যাক MRP সহায়ক তথ্য হিসেবে আলাদা রাখা হয়েছে।'
                  : 'Pack sizes vary across manufacturers (strips of 10, packs of 5, or boxes of 100). Showing the individual per-piece price first—with full pack MRP as supporting context—lets you compare across manufacturers without manual division.'}
              </p>
            </div>

            <div className="pt-6" style={{ borderTop: '1px solid var(--mc-hairline)' }}>
              <h3 className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn
                  ? 'মাত্রা, ডোজেজ ফর্ম, প্রয়োগপথ ও রিলিজ মেকানিজম'
                  : 'Why strength, form, route, and release mechanism are separated'}
              </h3>
              <p className="mt-2 max-w-[60ch] text-sm" style={{ color: 'var(--mc-ink-secondary)' }}>
                {isBn
                  ? 'একই জেনেরিক নাম থাকলেও Immediate Release ও Extended Release (XR) বা Enteric Coated ওষুধ শরীরে ভিন্নভাবে কাজ করে। তাই কেবল হুবহু মিলে যাওয়া ফর্মুলেশনগুলোই মূল তুলনা তালিকায় রাখা হয়েছে।'
                  : 'Even with the same generic molecule, Immediate Release, Extended Release (XR), and Enteric Coated products behave differently in the body. Only exact formulation matches appear in the primary ledger.'}
              </p>
            </div>

            <div className="pt-6" style={{ borderTop: '1px solid var(--mc-hairline)' }}>
              <h3 className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn ? 'চিকিৎসা নিরাপত্তা নির্দেশিকা' : 'Clinical safety boundary'}
              </h3>
              <p className="mt-2 max-w-[60ch] text-sm" style={{ color: 'var(--mc-ink-secondary)' }}>
                {isBn
                  ? 'MediCompare BD কেবল তথ্যের স্বচ্ছতা নিশ্চিত করার একটি প্ল্যাটফর্ম। এটি চিকিৎসা পরামর্শ, রোগ নির্ণয় বা স্বয়ংক্রিয় ওষুধ পরিবর্তনের নির্দেশনা দেয় না। যেকোনো ওষুধ পরিবর্তনের আগে রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।'
                  : 'MediCompare BD is an informational price reference. It does not provide clinical advice, diagnosis, or automated substitution. Consult a registered doctor before altering any prescribed medication.'}
              </p>
            </div>
          </div>

          {/* Column 2: Actual Recorded Sources & Selected Medicine Provenance */}
          <div className="space-y-8 lg:col-span-6">
            {/* Selected Record Provenance */}
            <div className={`${styles.provenanceSurface} rounded-xl p-4 sm:p-6`}>
              <h3 className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn
                  ? `নির্বাচিত রেকর্ডের তথ্যসূত্র — ${selectedMedicine.brandName}`
                  : `Recorded provenance — ${selectedMedicine.brandName}`}
              </h3>

              <dl className="mt-4 divide-y text-sm" style={{ borderColor: 'var(--mc-hairline)' }}>
                <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
                  <dt style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'তথ্যসূত্র (Data Source)' : 'Data source'}
                  </dt>
                  <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                    {selectedMedicine.dataSource || '—'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
                  <dt style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'মূল্যের ধরন (Price Type)' : 'Price type'}
                  </dt>
                  <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                    {selectedPriceType || '—'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
                  <dt style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'রেকর্ডের অবস্থা' : 'Record status'}
                  </dt>
                  <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                    {selectedVerification || '—'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
                  <dt style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'নিবন্ধন নম্বর (DAR)' : 'Registration (DAR)'}
                  </dt>
                  <dd
                    className={`${styles.tabularNum} font-medium sm:text-right`}
                    style={{ color: 'var(--mc-ink)' }}
                  >
                    {selectedMedicine.registrationNumber || '—'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
                  <dt style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'সর্বশেষ যাচাই তারিখ' : 'Last verified date'}
                  </dt>
                  <dd
                    className={`${styles.tabularNum} font-medium sm:text-right`}
                    style={{ color: 'var(--mc-ink)' }}
                  >
                    {selectedMedicine.lastVerifiedDate || '—'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Actual Sources Observed in Loaded Frontend Dataset */}
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn
                  ? 'বর্তমান ফ্রন্টএন্ড ডেটাসেটে থাকা উৎসসমূহ'
                  : 'Sources present in the loaded dataset'}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                {isBn
                  ? `বর্তমানে লোডকৃত ${formatNumberBn(datasetSummary.totalLoaded)}টি রেকর্ডে ${formatNumberBn(datasetSummary.uniqueGenericsCount)}টি জেনেরিক ও ${formatNumberBn(datasetSummary.uniqueManufacturersCount)}টি প্রস্তুতকারক অন্তর্ভুক্ত।`
                  : `${datasetSummary.totalLoaded.toLocaleString()} loaded records covering ${datasetSummary.uniqueGenericsCount.toLocaleString()} generics and ${datasetSummary.uniqueManufacturersCount.toLocaleString()} manufacturers.`}
              </p>

              {datasetSummary.sources.length > 0 && (
                <ul
                  className="mt-3 divide-y text-sm"
                  style={{
                    borderTop: '1px solid var(--mc-hairline)',
                    borderBottom: '1px solid var(--mc-hairline)',
                    borderColor: 'var(--mc-hairline)',
                  }}
                >
                  {datasetSummary.sources.map(([sourceName, count]) => (
                    <li
                      key={sourceName}
                      className="flex items-baseline justify-between gap-4 py-2.5"
                    >
                      <span style={{ color: 'var(--mc-ink-secondary)' }}>{sourceName}</span>
                      <span
                        className={`${styles.tabularNum} shrink-0 text-xs font-medium`}
                        style={{ color: 'var(--mc-ink-muted)' }}
                      >
                        {isBn
                          ? `${formatNumberBn(count)}টি রেকর্ড`
                          : `${count.toLocaleString()} records`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
