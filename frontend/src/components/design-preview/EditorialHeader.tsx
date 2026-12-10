'use client';

import React from 'react';
import styles from '@/app/design-preview/preview.module.css';
import { PreviewLocale } from './types';

interface EditorialHeaderProps {
  locale: PreviewLocale;
  onChangeLocale: (locale: PreviewLocale) => void;
}

export function EditorialHeader({ locale, onChangeLocale }: EditorialHeaderProps) {
  const isBn = locale === 'bn';

  return (
    <header className={styles.masthead}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <a
          href="#search"
          className={`${styles.focusRing} inline-flex min-h-[44px] items-center gap-2.5 text-left`}
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: 'var(--mc-accent)' }}
            aria-hidden="true"
          />
          <span
            className={`${styles.serifHeading} text-lg sm:text-xl`}
            style={{ color: 'var(--mc-ink)' }}
          >
            MediCompare BD
          </span>
        </a>

        {/* Desktop Quiet Anchor Navigation */}
        <nav
          aria-label={isBn ? 'মূল নেভিগেশন' : 'Primary navigation'}
          className="hidden items-center gap-7 md:flex"
        >
          <a
            href="#search"
            className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn ? 'অনুসন্ধান' : 'Search'}
          </a>
          <a
            href="#comparison-ledger"
            className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn ? 'ফর্মুলেশন তুলনা' : 'Formulation Ledger'}
          </a>
          <a
            href="#price-sources"
            className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
            style={{ color: 'var(--mc-ink-secondary)' }}
          >
            {isBn ? 'দাম ও তথ্যসূত্র' : 'Prices & Sources'}
          </a>
        </nav>

        {/* Bengali / English Segmented Toggle */}
        <div
          role="group"
          aria-label={isBn ? 'ভাষা নির্বাচন করুন' : 'Select language'}
          className="inline-flex items-center rounded-md p-0.5"
          style={{
            backgroundColor: 'var(--mc-lavender-mist)',
            border: '1px solid var(--mc-hairline)',
          }}
        >
          <button
            type="button"
            onClick={() => onChangeLocale('bn')}
            aria-pressed={isBn}
            className={`${styles.focusRing} min-h-[36px] cursor-pointer rounded px-3 text-sm font-medium transition-colors`}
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
            className={`${styles.focusRing} min-h-[36px] cursor-pointer rounded px-3 text-sm font-medium transition-colors`}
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
