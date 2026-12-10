'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import styles from '@/styles/editorial.module.css';
import { EditorialHeader } from '@/components/editorial/EditorialHeader';
import { EditorialFooter } from '@/components/editorial/EditorialFooter';

interface EditorialInfoShellProps {
  eyebrowBn: string;
  eyebrowEn: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  children: (isBn: boolean) => React.ReactNode;
}

export function EditorialInfoShell({
  eyebrowBn,
  eyebrowEn,
  titleBn,
  titleEn,
  subtitleBn,
  subtitleEn,
  children,
}: EditorialInfoShellProps) {
  const { locale, setLocale } = useLanguage();
  const isBn = locale === 'bn';

  return (
    <div
      lang={locale}
      className={`${styles.editorialRoot} ${isBn ? styles.langBn : ''}`}
    >
      <EditorialHeader locale={locale} onChangeLocale={setLocale} />

      <main className="flex-1">
        <section className={styles.heroBand}>
          <div className="mx-auto max-w-4xl px-3.5 py-10 sm:px-6 sm:py-14 lg:px-8">
            <div className="mb-5">
              <Link
                href="/"
                className={`${styles.focusRing} inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80 sm:text-sm`}
                style={{ color: 'var(--mc-accent)' }}
              >
                <span aria-hidden="true">←</span>
                <span>{isBn ? 'হোমপেজে ফিরে যান' : 'Back to Homepage'}</span>
              </Link>
            </div>

            <p className={styles.eyebrow}>{isBn ? eyebrowBn : eyebrowEn}</p>
            <h1
              className={`${styles.serifHeading} mt-2.5 text-2xl sm:text-4xl`}
              style={{ color: 'var(--mc-ink)' }}
            >
              {isBn ? titleBn : titleEn}
            </h1>
            <p
              className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? subtitleBn : subtitleEn}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-3.5 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className={`${styles.paperSheet} p-5 sm:p-8`}>
            <div className="space-y-8 text-sm leading-relaxed sm:text-[15px]">
              {children(isBn)}
            </div>
          </div>
        </section>
      </main>

      <EditorialFooter locale={locale} />
    </div>
  );
}
