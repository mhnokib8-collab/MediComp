'use client';

import React, { useState } from 'react';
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

  // Empty initial state: no medicine is preselected or displayed until the user searches
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  return (
    <div
      lang={locale}
      className={`${styles.editorialRoot} ${locale === 'bn' ? styles.langBn : ''}`}
    >
      <EditorialHeader
        locale={locale}
        onChangeLocale={setLocale}
        hasSelectedMedicine={selectedMedicine !== null}
      />

      <main className="flex-1">
        {/* Band 1: Clean Editorial Entry & Empty Medicine Search Interface */}
        <MedicineSearchHero locale={locale} medicines={MEDICINES} />

        {/* Band 2: Only rendered when a medicine is explicitly selected */}
        {selectedMedicine && (
          <FormulationComparisonLedger
            locale={locale}
            medicines={MEDICINES}
            selectedMedicine={selectedMedicine}
            onSelectMedicine={setSelectedMedicine}
          />
        )}

        {/* Band 3: General Consumer Price & Source Guidance (medicine-specific details hidden until selected) */}
        <PriceProvenanceSection
          locale={locale}
          selectedMedicine={selectedMedicine}
        />
      </main>

      <EditorialFooter locale={locale} />
    </div>
  );
}
