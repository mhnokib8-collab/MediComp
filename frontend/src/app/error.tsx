'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import styles from '@/styles/editorial.module.css';

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = useLanguage();
  const isBn = locale === 'bn';

  useEffect(() => {
    // Log only non-sensitive diagnostic metadata (no tokens, cookies, or user health input)
    console.error('[MediCompare UI Error]', {
      name: error?.name || 'Error',
      digest: error?.digest || null,
    });
  }, [error]);

  return (
    <div
      lang={locale}
      className={`${styles.editorialRoot} ${isBn ? styles.langBn : ''} flex min-h-screen items-center justify-center px-4 py-16`}
    >
      <div className={`${styles.paperSheet} w-full max-w-lg p-6 text-center sm:p-8`}>
        <p className={styles.eyebrow}>
          {isBn ? 'সাময়িক কারিগরি ত্রুটি' : 'TEMPORARY APPLICATION ERROR'}
        </p>
        <h1
          className={`${styles.serifHeading} mt-2 text-2xl sm:text-3xl`}
          style={{ color: 'var(--mc-ink)' }}
        >
          {isBn ? 'পাতাটি লোড করতে সমস্যা হয়েছে' : 'Something went wrong'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--mc-ink-secondary)' }}>
          {isBn
            ? 'অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোমপেজে ফিরে যান। সমস্যাটি চলতে থাকলে মতামত পাতার মাধ্যমে আমাদের জানান।'
            : 'Please try again or return to the homepage. If this issue persists, you can report it on the feedback page.'}
        </p>

        {error?.digest && (
          <p className="mt-3 text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
            {isBn ? 'রেফারেন্স কোড: ' : 'Reference ID: '}
            <code>{error.digest}</code>
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className={`${styles.focusRing} inline-flex min-h-[40px] cursor-pointer items-center rounded-lg px-4 py-2 text-sm font-medium text-white`}
            style={{ backgroundColor: 'var(--mc-accent)' }}
          >
            {isBn ? 'পুনরায় চেষ্টা করুন' : 'Try Again'}
          </button>
          <Link
            href="/"
            className={`${styles.focusRing} inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-sm font-medium`}
            style={{
              backgroundColor: 'var(--mc-paper)',
              border: '1px solid var(--mc-hairline-strong)',
              color: 'var(--mc-ink)',
            }}
          >
            {isBn ? 'হোমপেজে যান' : 'Back to Home'}
          </Link>
        </div>
      </div>
    </div>
  );
}
