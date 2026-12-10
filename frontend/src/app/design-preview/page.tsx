'use client';

import React, { useMemo, useState } from 'react';
import { MEDICINES } from '@/data/bangladeshMedicines';
import { Medicine } from '@/types/medicine';
import styles from './preview.module.css';
import { PreviewLocale } from '@/components/design-preview/types';
import { EditorialHeader } from '@/components/design-preview/EditorialHeader';
import { MedicineSearchHero } from '@/components/design-preview/MedicineSearchHero';
import { FormulationComparisonLedger } from '@/components/design-preview/FormulationComparisonLedger';
import { PriceProvenanceSection } from '@/components/design-preview/PriceProvenanceSection';
import { EditorialFooter } from '@/components/design-preview/EditorialFooter';

export default function DesignPreviewPage() {
  // Bengali-first default with clean EN/BN toggle
  const [locale, setLocale] = useState<PreviewLocale>('bn');

  // Default to a real verified record from existing MEDICINES data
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
      className={locale === 'bn' ? styles.langBn : undefined}
    >
      <EditorialHeader locale={locale} onChangeLocale={setLocale} />

      <main>
        {/* Band 1: Editorial Entry & Medicine Search */}
        <MedicineSearchHero
          locale={locale}
          medicines={MEDICINES}
          selectedMedicine={selectedMedicine}
          onSelectMedicine={setSelectedMedicine}
        />

        {/* Band 2: Matching Formulation Ledger */}
        <FormulationComparisonLedger
          locale={locale}
          medicines={MEDICINES}
          selectedMedicine={selectedMedicine}
          onSelectMedicine={setSelectedMedicine}
        />

        {/* Band 3: Understanding Prices & Sources */}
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
