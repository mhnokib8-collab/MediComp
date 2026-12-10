'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import styles from '@/styles/editorial.module.css';

export default function NotFoundPage() {
  const { locale } = useLanguage();
  const isBn = locale === 'bn';

  return (
    <div
      lang={locale}
      className={`${styles.editorialRoot} ${isBn ? styles.langBn : ''} flex min-h-screen items-center justify-center px-4 py-16`}
    >
      <div className={`${styles.paperSheet} w-full max-w-lg p-6 text-center sm:p-8`}>
        <p className={styles.eyebrow}>404</p>
        <h1
          className={`${styles.serifHeading} mt-2 text-2xl sm:text-3xl`}
          style={{ color: 'var(--mc-ink)' }}
        >
          {isBn ? 'পাতাটি পাওয়া যায়নি' : 'Page Not Found'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--mc-ink-secondary)' }}>
          {isBn
            ? 'আপনি যে ঠিকানাটি খুঁজছেন তা বিদ্যমান নেই অথবা সরিয়ে নেওয়া হয়েছে।'
            : 'The page you requested does not exist or may have been moved.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className={`${styles.focusRing} inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-sm font-medium text-white`}
            style={{ backgroundColor: 'var(--mc-accent)' }}
          >
            {isBn ? 'হোমপেজে ফিরে যান' : 'Go to Homepage'}
          </Link>
          <Link
            href="/feedback"
            className={`${styles.focusRing} inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-sm font-medium`}
            style={{
              backgroundColor: 'var(--mc-paper)',
              border: '1px solid var(--mc-hairline-strong)',
              color: 'var(--mc-ink)',
            }}
          >
            {isBn ? 'সমস্যা জানান' : 'Report an Issue'}
          </Link>
        </div>
      </div>
    </div>
  );
}
