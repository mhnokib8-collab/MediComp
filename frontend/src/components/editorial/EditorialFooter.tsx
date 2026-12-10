'use client';

import React from 'react';
import Link from 'next/link';
import styles from '@/styles/editorial.module.css';
import { EditorialLocale } from '@/lib/medicinePricing';

interface EditorialFooterProps {
  locale: EditorialLocale;
}

export function EditorialFooter({ locale }: EditorialFooterProps) {
  const isBn = locale === 'bn';

  return (
    <footer className={styles.footerBand}>
      <div className="mx-auto max-w-6xl space-y-5 px-3.5 py-10 text-xs sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <p className="font-medium" style={{ color: 'var(--mc-ink)' }}>
              MediCompare BD —{' '}
              {isBn
                ? 'ওষুধের ফর্মুলেশন ও দামের স্বচ্ছ তথ্যসূত্র'
                : 'Pharmaceutical formulation & price transparency reference'}
            </p>
            <p style={{ color: 'var(--mc-ink-muted)' }}>
              {isBn
                ? 'এটি কেবল তথ্যগত ব্যবহারের জন্য। চিকিৎসা পরামর্শ বা প্রেসক্রিপশন পরিবর্তনের জন্য সর্বদা রেজিস্টার্ড চিকিৎসকের শরণাপন্ন হোন।'
                : 'Informational use only. Always consult a registered physician before changing any prescribed medication.'}
            </p>
          </div>

          <nav
            aria-label={isBn ? 'ফুটার তথ্যসূত্র' : 'Footer legal and support links'}
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <Link
              href="/disclaimer"
              className={`${styles.focusRing} font-medium transition-opacity hover:opacity-100`}
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? 'চিকিৎসা সতর্কতা' : 'Medical Disclaimer'}
            </Link>
            <Link
              href="/privacy"
              className={`${styles.focusRing} font-medium transition-opacity hover:opacity-100`}
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}
            </Link>
            <Link
              href="/terms"
              className={`${styles.focusRing} font-medium transition-opacity hover:opacity-100`}
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? 'ব্যবহারের শর্তাবলি' : 'Terms of Use'}
            </Link>
            <Link
              href="/feedback"
              className={`${styles.focusRing} font-medium transition-opacity hover:opacity-100`}
              style={{ color: 'var(--mc-accent)' }}
            >
              {isBn ? 'তথ্য সংশোধন ও মতামত' : 'Report Issue & Feedback'}
            </Link>
          </nav>
        </div>

        <div
          className="flex flex-col gap-1.5 pt-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderTop: '1px solid var(--mc-hairline)', color: 'var(--mc-ink-muted)' }}
        >
          <p>
            {isBn
              ? 'তালিকাভুক্ত এমআরপি তথ্যগত উদ্দেশ্যে প্রদর্শিত; ফার্মেসির প্রকৃত বিক্রয়মূল্য ভিন্ন হতে পারে।'
              : 'Listed MRP is shown for reference only; actual pharmacy transaction prices may differ.'}
          </p>
          <p className="shrink-0">© MediCompare BD</p>
        </div>
      </div>
    </footer>
  );
}
