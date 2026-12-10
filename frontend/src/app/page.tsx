'use client';

import React, { useMemo, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { MEDICINES } from '@/data/bangladeshMedicines';
import { Medicine } from '@/types/medicine';
import styles from '@/styles/editorial.module.css';
import { EditorialHeader } from '@/components/editorial/EditorialHeader';
import { MedicineSearchHero } from '@/components/editorial/MedicineSearchHero';
import { EditorialCategoryBrowse } from '@/components/editorial/EditorialCategoryBrowse';
import { FormulationComparisonLedger } from '@/components/editorial/FormulationComparisonLedger';
import { EditorialManufacturerDirectory } from '@/components/editorial/EditorialManufacturerDirectory';
import { PriceProvenanceSection } from '@/components/editorial/PriceProvenanceSection';
import { EditorialFAQSection } from '@/components/editorial/EditorialFAQSection';
import { EditorialFooter } from '@/components/editorial/EditorialFooter';
import { EditorialMedicineDetailModal } from '@/components/editorial/EditorialMedicineDetailModal';

export default function HomePage() {
  // Single source of truth for language across /, /search, modals, and PWA components
  const { locale, setLocale } = useLanguage();

  // Empty initial state: no medicine is preselected or displayed until the user searches
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  // Medicine details modal state keyed by stable record ID
  const [detailMedicineId, setDetailMedicineId] = useState<string | null>(null);

  const detailMedicine = useMemo(() => {
    if (!detailMedicineId) return null;
    return MEDICINES.find((m) => m.id === detailMedicineId) || null;
  }, [detailMedicineId]);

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
        {/* 1. Main Search Hero (Empty Initial Search Interface) */}
        <MedicineSearchHero locale={locale} medicines={MEDICINES} />

        {/* 2. Therapeutic Category Browse */}
        <EditorialCategoryBrowse />

        {/* 3. Formulation Comparison (Only rendered when a medicine is explicitly selected) */}
        {selectedMedicine && (
          <FormulationComparisonLedger
            locale={locale}
            medicines={MEDICINES}
            selectedMedicine={selectedMedicine}
            onSelectMedicine={setSelectedMedicine}
            onViewDetails={(med) => setDetailMedicineId(med.id)}
          />
        )}

        {/* 4. Manufacturer Directory */}
        <EditorialManufacturerDirectory />

        {/* 5. Price Source & Reliability Guidance */}
        <PriceProvenanceSection
          locale={locale}
          selectedMedicine={selectedMedicine}
        />

        {/* 6. Consumer FAQ Accordion */}
        <EditorialFAQSection />
      </main>

      <EditorialFooter locale={locale} />

      <EditorialMedicineDetailModal
        medicine={detailMedicine}
        onClose={() => setDetailMedicineId(null)}
        onCompareWithThis={(med) => setSelectedMedicine(med)}
      />
    </div>
  );
}
