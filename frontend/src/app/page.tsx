'use client';

import React, { useMemo, useState } from 'react';
import { MEDICINES } from '@/data/bangladeshMedicines';
import { Medicine } from '@/types/medicine';
import styles from '@/styles/editorial.module.css';
import { EditorialLocale } from '@/lib/medicinePricing';
import { EditorialHeader } from '@/components/editorial/EditorialHeader';
import { MedicineSearchHero } from '@/components/editorial/MedicineSearchHero';
import { FormulationComparisonLedger } from '@/components/editorial/FormulationComparisonLedger';
import { PriceProvenanceSection } from '@/components/editorial/PriceProvenanceSection';
import { EditorialFooter } from '@/components/editorial/EditorialFooter';

export default function HomePage() {
  // Bengali-first production default with clean Bengali/English switcher
  const [locale, setLocale] = useState<EditorialLocale>('bn');

  const defaultMedicine = useMemo(() => {
    return (
      MEDICINES.find((m) => m.id === 'med-nexum-20') ||
      MEDICINES.find((m) => m.id === 'med-napa-500') ||
      MEDICINES[0]
    );
  }, []);

  const [selectedMedicine, setSelectedMedicine] = useState<Medicine>(defaultMedicine);

  return (
    <div
      lang={locale}
      className={`${styles.editorialRoot} ${locale === 'bn' ? styles.langBn : ''}`}
    >
      <EditorialHeader locale={locale} onChangeLocale={setLocale} />

      <main>
        {/* Band 1: Editorial Entry & Live Medicine Search Workbench */}
        <MedicineSearchHero
          locale={locale}
          medicines={MEDICINES}
          selectedMedicine={selectedMedicine}
        />

        {/* Band 2: Matching Formulation Ledger (Per-Piece Price Primary) */}
        <FormulationComparisonLedger
          locale={locale}
          medicines={MEDICINES}
          selectedMedicine={selectedMedicine}
          onSelectMedicine={setSelectedMedicine}
        />

        {/* Band 3: Understanding Prices & Recorded Sources */}
        <PriceProvenanceSection
          locale={locale}
          medicines={MEDICINES}
          selectedMedicine={selectedMedicine}
        />
      </main>

      <EditorialFooter locale={locale} />
    </div>
  );
}
