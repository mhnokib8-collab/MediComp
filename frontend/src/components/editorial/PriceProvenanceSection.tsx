'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Medicine, PriceType, VerificationStatus } from '@/types/medicine';
import styles from '@/styles/editorial.module.css';
import { EditorialLocale } from '@/lib/medicinePricing';

interface PriceProvenanceSectionProps {
  locale: EditorialLocale;
  medicines?: Medicine[];
  selectedMedicine?: Medicine | null;
}

function getConsumerPriceType(priceType: PriceType | undefined, isBn: boolean): string {
  if (priceType === 'OFFICIAL_MRP') {
    return isBn ? 'নির্ধারিত খুচরা মূল্য (MRP)' : 'Maximum Retail Price (MRP)';
  }
  if (priceType === 'MANUFACTURER_LISTED') {
    return isBn ? 'প্রস্তুতকারকের তালিকাভুক্ত মূল্য' : 'Manufacturer-listed price';
  }
  if (priceType === 'VERIFIED_PHARMACY') {
    return isBn ? 'ফার্মেসি তথ্যসূত্র' : 'Pharmacy reference price';
  }
  return '—';
}

function getConsumerRecordStatus(status: VerificationStatus | undefined, isBn: boolean): string {
  if (status === 'OFFICIAL_VERIFIED') {
    return isBn ? 'সরকারি তালিকা থেকে সংগৃহীত' : 'Sourced from official registry';
  }
  if (status === 'SECONDARY_VERIFIED') {
    return isBn ? 'সেকেন্ডারি তালিকা থেকে সংগৃহীত' : 'Sourced from secondary catalog';
  }
  return '—';
}

export function PriceProvenanceSection({
  locale,
  selectedMedicine,
}: PriceProvenanceSectionProps) {
  const isBn = locale === 'bn';
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  const priceTypeText = selectedMedicine
    ? getConsumerPriceType(selectedMedicine.priceType, isBn)
    : '—';
  const recordStatusText = selectedMedicine
    ? getConsumerRecordStatus(selectedMedicine.verificationStatus, isBn)
    : '—';

  return (
    <section id="price-sources" className={styles.provenanceBand}>
      <div className="mx-auto max-w-6xl px-3.5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2
            className={`${styles.serifHeading} text-2xl sm:text-3xl`}
            style={{ color: 'var(--mc-ink)' }}
          >
            {isBn ? 'দামের তথ্যসূত্র ও নির্ভরযোগ্যতা' : 'Price source & reliability'}
          </h2>
          <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--mc-ink-secondary)' }}>
            {selectedMedicine
              ? isBn
                ? 'নির্বাচিত ওষুধের দামের উৎস এবং সাধারণভাবে দাম তুলনা করার নিয়মগুলো নিচে সহজভাবে দেওয়া হলো।'
                : 'Where the displayed price comes from and how to read per-piece comparisons safely.'
              : isBn
                ? 'ওষুধ অনুসন্ধান করার পর প্রতিটি পণ্যের দামের উৎস, প্রতি পিস মূল্য এবং প্যাক MRP আলাদাভাবে দেখতে পাবেন।'
                : 'Search for a medicine above to inspect its recorded price source, per-piece price, and pack MRP.'}
          </p>
        </div>

        <div
          className="mt-8 grid grid-cols-1 gap-8 pt-7 lg:grid-cols-12 lg:gap-12"
          style={{ borderTop: '1px solid var(--mc-hairline)' }}
        >
          {/* Column 1: Compact Selected-Medicine Source Panel (only when a medicine is selected) */}
          {selectedMedicine && (
            <div className="lg:col-span-6">
              <div className={`${styles.provenanceSurface} rounded-xl p-4 sm:p-5`}>
                <div
                  className="flex flex-wrap items-baseline justify-between gap-2 pb-3"
                  style={{ borderBottom: '1px solid var(--mc-hairline)' }}
                >
                  <h3
                    className="text-sm font-semibold sm:text-base"
                    style={{ color: 'var(--mc-ink)' }}
                  >
                    {selectedMedicine.brandName}
                  </h3>
                  <span className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                    {selectedMedicine.genericName}
                  </span>
                </div>

                {/* 4 Default Consumer-Friendly Fields */}
                <dl className="divide-y text-sm" style={{ borderColor: 'var(--mc-hairline)' }}>
                  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'তথ্যসূত্র' : 'Data source'}
                    </dt>
                    <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                      {selectedMedicine.dataSource || '—'}
                    </dd>
                  </div>

                  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'মূল্যের ধরন' : 'Price type'}
                    </dt>
                    <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                      {priceTypeText}
                    </dd>
                  </div>

                  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'তথ্যের অবস্থা' : 'Record status'}
                    </dt>
                    <dd className="font-medium sm:text-right" style={{ color: 'var(--mc-ink)' }}>
                      {recordStatusText}
                    </dd>
                  </div>

                  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="text-xs sm:text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                      {isBn ? 'সর্বশেষ তথ্য যাচাই' : 'Last checked'}
                    </dt>
                    <dd
                      className={`${styles.tabularNum} font-medium sm:text-right`}
                      style={{ color: 'var(--mc-ink)' }}
                    >
                      {selectedMedicine.lastVerifiedDate || '—'}
                    </dd>
                  </div>
                </dl>

                {/* Collapsible Technical Details ("আরও বিস্তারিত তথ্য") */}
                <div className="mt-2 pt-2.5" style={{ borderTop: '1px solid var(--mc-hairline)' }}>
                  <button
                    type="button"
                    onClick={() => setShowTechnicalDetails((prev) => !prev)}
                    aria-expanded={showTechnicalDetails}
                    aria-controls="provenance-technical-details"
                    className={`${styles.focusRing} flex w-full cursor-pointer items-center justify-between py-1 text-xs font-medium transition-colors sm:text-sm`}
                    style={{ color: 'var(--mc-accent)' }}
                  >
                    <span>{isBn ? 'আরও বিস্তারিত তথ্য' : 'More technical details'}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        showTechnicalDetails ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {showTechnicalDetails && (
                    <dl
                      id="provenance-technical-details"
                      className="mt-2 divide-y text-xs sm:text-sm"
                      style={{
                        borderTop: '1px solid var(--mc-hairline)',
                        borderColor: 'var(--mc-hairline)',
                      }}
                    >
                      <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <dt style={{ color: 'var(--mc-ink-muted)' }}>
                          {isBn ? 'নিবন্ধন নম্বর (DAR)' : 'Registration number (DAR)'}
                        </dt>
                        <dd
                          className={`${styles.tabularNum} font-medium sm:text-right`}
                          style={{ color: 'var(--mc-ink)' }}
                        >
                          {selectedMedicine.registrationNumber || '—'}
                        </dd>
                      </div>

                      {(selectedMedicine.route || selectedMedicine.releaseMechanism) && (
                        <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                          <dt style={{ color: 'var(--mc-ink-muted)' }}>
                            {isBn ? 'প্রয়োগপথ ও রিলিজ' : 'Route & release'}
                          </dt>
                          <dd
                            className="font-medium sm:text-right"
                            style={{ color: 'var(--mc-ink)' }}
                          >
                            {[selectedMedicine.route, selectedMedicine.releaseMechanism]
                              .filter(Boolean)
                              .join(' · ')}
                          </dd>
                        </div>
                      )}

                      {(selectedMedicine.therapeuticClass || selectedMedicine.therapeuticClassBn) && (
                        <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                          <dt style={{ color: 'var(--mc-ink-muted)' }}>
                            {isBn ? 'থেরাপিউটিক শ্রেণি' : 'Therapeutic class'}
                          </dt>
                          <dd
                            className="font-medium sm:text-right"
                            style={{ color: 'var(--mc-ink)' }}
                          >
                            {isBn
                              ? selectedMedicine.therapeuticClassBn ||
                                selectedMedicine.therapeuticClass
                              : selectedMedicine.therapeuticClass}
                          </dd>
                        </div>
                      )}
                    </dl>
                  )}
                </div>

                {/* Transparent Non-Guarantee Attribution Notice */}
                <p
                  className="mt-3 pt-3 text-[11px] leading-relaxed sm:text-xs"
                  style={{
                    borderTop: '1px solid var(--mc-hairline)',
                    color: 'var(--mc-ink-muted)',
                  }}
                >
                  {isBn
                    ? 'MediCompare BD নিজে কোনো ওষুধের মান বা সরকারি অনুমোদন যাচাই করে না; এখানে কেবল সংশ্লিষ্ট তালিকাভুক্ত তথ্যসূত্রের দাম ও তথ্য সহজভাবে দেখানো হয়।'
                    : 'MediCompare BD does not independently verify or certify regulatory status; it transparently displays pricing and formulation details recorded by the cited source.'}
                </p>
              </div>
            </div>
          )}

          {/* Column 2: Consumer-Friendly Reading Guidance */}
          <div
            className={
              selectedMedicine
                ? 'space-y-6 lg:col-span-6'
                : 'grid grid-cols-1 gap-8 md:grid-cols-2 lg:col-span-12'
            }
          >
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn
                  ? 'কেন প্রতি পিস দাম (৳/পিস) মূল তুলনার মাপকাঠি'
                  : 'Why per-piece price (৳/piece) is shown first'}
              </h3>
              <p className="mt-1.5 max-w-[60ch] text-sm" style={{ color: 'var(--mc-ink-secondary)' }}>
                {isBn
                  ? 'বিভিন্ন প্রস্তুতকারকের প্যাক সাইজ ভিন্ন হতে পারে (যেমন: ১০টির স্ট্রিপ, ৬টির প্যাক বা ১০০টির বক্স)। তাই প্রতিটি পিসের দামকে প্রধান হিসেবে দেখানো হয়েছে এবং পূর্ণ প্যাক MRP সহায়ক তথ্য হিসেবে রাখা হয়েছে।'
                  : 'Pack sizes differ across manufacturers (strips of 10, packs of 5, or boxes of 100). Leading with the individual per-piece price lets you compare fairly without manual division.'}
              </p>
            </div>

            <div
              className={selectedMedicine ? 'pt-5' : ''}
              style={selectedMedicine ? { borderTop: '1px solid var(--mc-hairline)' } : undefined}
            >
              <h3 className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {isBn
                  ? 'একই ফর্মুলেশন ও চিকিৎসা নিরাপত্তা'
                  : 'Matching formulations & medical safety'}
              </h3>
              <p className="mt-1.5 max-w-[60ch] text-sm" style={{ color: 'var(--mc-ink-secondary)' }}>
                {isBn
                  ? 'একই জেনেরিক নাম থাকলেও ভিন্ন মাত্রা, ডোজেজ ফর্ম বা রিলিজ মেকানিজম শরীরে ভিন্নভাবে কাজ করে। MediCompare BD নিজে কোনো ওষুধের মান বা সরকারি অনুমোদন যাচাই করে না—যেকোনো ওষুধ পরিবর্তনের আগে অবশ্যই রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন।'
                  : 'Products with the same generic name can behave differently when strength, dosage form, or release mechanism varies. MediCompare BD does not independently verify regulatory approval—always consult a registered physician before changing a prescribed medicine.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
