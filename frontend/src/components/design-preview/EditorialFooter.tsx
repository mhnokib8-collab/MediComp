'use client';

import React from 'react';
import Link from 'next/link';
import styles from '@/app/design-preview/preview.module.css';
import { PreviewLocale } from './types';

interface EditorialFooterProps {
  locale: PreviewLocale;
}

export function EditorialFooter({ locale }: EditorialFooterProps) {
  const isBn = locale === 'bn';

  return (
    <footer className={styles.footerBand}>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-1">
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

        <div className="shrink-0">
          <Link
            href="/"
            className={`${styles.focusRing} inline-flex min-h-[40px] items-center border-b font-medium`}
            style={{
              color: 'var(--mc-accent)',
              borderColor: 'var(--mc-hairline-strong)',
            }}
          >
            {isBn ? 'মূল হোমপেজে ফিরে যান' : 'Return to live homepage'}
          </Link>
        </div>
      </div>
    </footer>
  );
}
