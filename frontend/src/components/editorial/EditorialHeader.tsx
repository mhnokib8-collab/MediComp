'use client';

import React from 'react';
import Link from 'next/link';
import styles from '@/styles/editorial.module.css';
import { EditorialLocale } from '@/lib/medicinePricing';

interface EditorialHeaderProps {
  locale: EditorialLocale;
  onChangeLocale: (locale: EditorialLocale) => void;
  hasSelectedMedicine?: boolean;
}

export function EditorialHeader({
  locale,
  onChangeLocale,
  hasSelectedMedicine = false,
}: EditorialHeaderProps) {
  const isBn = locale === 'bn';

  return (
    <header className={styles.masthead}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3.5 lg:px-8">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className={`${styles.focusRing} inline-flex min-h-[40px] items-center gap-2 text-left`}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full sm:h-2.5 sm:w-2.5"
            style={{ backgroundColor: 'var(--mc-accent)' }}
            aria-hidden="true"
          />
          <span
            className={`${styles.serifHeading} whitespace-nowrap text-base sm:text-xl`}
            style={{ color: 'var(--mc-ink)' }}
          >
            MediCompare BD
          </span>
        </Link>

        {/* Desktop Quiet Anchor Navigation */}
        <nav
          aria-label={isBn ? 'মূল নেভিগেশন' : 'Primary navigation'}
          className="hidden items-center gap-6 md:flex"
        >
          <a
            href="#search"
            className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn ? 'অনুসন্ধান' : 'Search'}
          </a>
          <a
            href="#categories"
            className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn ? 'ক্যাটাগরি' : 'Categories'}
          </a>
          {hasSelectedMedicine && (
            <a
              href="#comparison-ledger"
              className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? 'ফর্মুলেশন তুলনা' : 'Formulation Ledger'}
            </a>
          )}
          <a
            href="#manufacturers"
            className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn ? 'প্রস্তুতকারক' : 'Manufacturers'}
          </a>
          <a
            href="#price-sources"
            className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn ? 'তথ্যসূত্র' : 'Sources'}
          </a>
          <a
            href="#faq"
            className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn ? 'জিজ্ঞাসা' : 'FAQ'}
          </a>
        </nav>

        {/* Bengali / English Segmented Toggle */}
        <div
          role="group"
          aria-label={isBn ? 'ভাষা নির্বাচন করুন' : 'Select language'}
          className="inline-flex shrink-0 items-center rounded-md p-0.5"
          style={{
            backgroundColor: 'var(--mc-lavender-mist)',
            border: '1px solid var(--mc-hairline)',
          }}
        >
          <button
            type="button"
            onClick={() => onChangeLocale('bn')}
            aria-pressed={isBn}
            className={`${styles.focusRing} min-h-[34px] cursor-pointer rounded px-2.5 text-xs font-medium transition-colors sm:min-h-[36px] sm:px-3 sm:text-sm`}
            style={
              isBn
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
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => onChangeLocale('en')}
            aria-pressed={!isBn}
            className={`${styles.focusRing} min-h-[34px] cursor-pointer rounded px-2.5 text-xs font-medium transition-colors sm:min-h-[36px] sm:px-3 sm:text-sm`}
            style={
              !isBn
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
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
