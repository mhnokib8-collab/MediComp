'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { THERAPEUTIC_CATEGORIES, MEDICINES } from '@/data/bangladeshMedicines';
import { TherapeuticCategory } from '@/types/medicine';
import styles from '@/styles/editorial.module.css';
import { normalizeToken } from '@/lib/medicinePricing';
import { buildSearchUrl } from '@/lib/medicineSearch';

interface ResolvedCategory {
  category: TherapeuticCategory;
  matchingGenerics: string[];
  primaryQuery: string;
}

export function EditorialCategoryBrowse() {
  const { locale } = useLanguage();
  const isBn = locale === 'bn';
  const router = useRouter();

  // Derive categories strictly from real matches present in MEDICINES (no fabricated counts)
  const resolvedCategories = useMemo<ResolvedCategory[]>(() => {
    const list: ResolvedCategory[] = [];

    for (const cat of THERAPEUTIC_CATEGORIES) {
      const catKeyword = normalizeToken(cat.name.split(' ')[0]);
      const matchingGenericsSet = new Set<string>();

      for (const gen of cat.commonGenerics) {
        const genNorm = normalizeToken(gen);
        const exists = MEDICINES.some((m) => normalizeToken(m.genericName).includes(genNorm));
        if (exists) {
          matchingGenericsSet.add(gen);
        }
      }

      // Also check therapeuticClass matches in MEDICINES if needed
      if (matchingGenericsSet.size === 0 && catKeyword) {
        for (const med of MEDICINES) {
          if (normalizeToken(med.therapeuticClass).includes(catKeyword) && med.genericName) {
            matchingGenericsSet.add(med.genericName);
            if (matchingGenericsSet.size >= 3) break;
          }
        }
      }

      const matchingGenerics = Array.from(matchingGenericsSet).slice(0, 3);
      if (matchingGenerics.length > 0) {
        list.push({
          category: cat,
          matchingGenerics,
          primaryQuery: matchingGenerics[0],
        });
      }
    }

    return list;
  }, []);

  const handleBrowseGeneric = (genericQuery: string) => {
    router.push(
      buildSearchUrl({
        q: genericQuery,
        scope: 'generic',
      })
    );
  };

  return (
    <section id="categories" className={styles.ledgerBand}>
      <div className="mx-auto max-w-6xl px-3.5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2
            className={`${styles.serifHeading} text-2xl sm:text-3xl`}
            style={{ color: 'var(--mc-ink)' }}
          >
            {isBn ? 'থেরাপিউটিক ক্যাটাগরি অনুযায়ী খুঁজুন' : 'Browse by therapeutic category'}
          </h2>
          <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--mc-ink-secondary)' }}>
            {isBn
              ? 'সাধারণ চিকিৎসা শ্রেণি বা জেনেরিক উপাদান বেছে নিয়ে একই ফর্মুলেশনের ওষুধ ও প্রতি পিস দাম তুলনা করুন।'
              : 'Select a therapeutic group or generic molecule to explore matching formulations and per-piece prices.'}
          </p>
        </div>

        {resolvedCategories.length === 0 ? (
          <div
            className="mt-8 py-8 text-sm"
            style={{
              borderTop: '1px solid var(--mc-hairline)',
              borderBottom: '1px solid var(--mc-hairline)',
              color: 'var(--mc-ink-muted)',
            }}
          >
            {isBn
              ? 'বর্তমান ডেটাসেটে প্রদর্শনের মতো কোনো ক্যাটাগরি পাওয়া যায়নি।'
              : 'No therapeutic categories with matching records are currently available.'}
          </div>
        ) : (
          <div
            className="mt-8 grid grid-cols-1 gap-x-10 md:grid-cols-2"
            style={{ borderTop: '1px solid var(--mc-hairline)' }}
          >
            {resolvedCategories.map(({ category, matchingGenerics, primaryQuery }) => (
              <div
                key={category.id}
                className="flex flex-col justify-between py-5"
                style={{ borderBottom: '1px solid var(--mc-hairline)' }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => handleBrowseGeneric(primaryQuery)}
                      className={`${styles.focusRing} cursor-pointer text-left text-base font-semibold transition-colors hover:underline sm:text-[1.05rem]`}
                      style={{ color: 'var(--mc-ink)' }}
                    >
                      {isBn ? category.nameBn : category.name}
                    </button>
                    <p
                      className="mt-1 text-xs leading-relaxed sm:text-sm"
                      style={{ color: 'var(--mc-ink-muted)' }}
                    >
                      {isBn ? category.descriptionBn : category.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBrowseGeneric(primaryQuery)}
                    aria-label={
                      isBn
                        ? `${category.nameBn} এর ওষুধ দেখুন`
                        : `Explore ${category.name} medicines`
                    }
                    className={`${styles.focusRing} mt-0.5 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors`}
                    style={{
                      backgroundColor: 'var(--mc-lavender-mist)',
                      color: 'var(--mc-accent)',
                      border: '1px solid var(--mc-hairline)',
                    }}
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Real Generic Quick Links Supported by Dataset */}
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                  <span style={{ color: 'var(--mc-ink-muted)' }}>
                    {isBn ? 'জেনেরিক:' : 'Generics:'}
                  </span>
                  {matchingGenerics.map((gen) => (
                    <button
                      key={gen}
                      type="button"
                      onClick={() => handleBrowseGeneric(gen)}
                      className={`${styles.focusRing} cursor-pointer border-b pb-0.5 font-medium transition-colors`}
                      style={{
                        color: 'var(--mc-accent)',
                        borderColor: 'var(--mc-hairline-strong)',
                      }}
                    >
                      {gen}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
