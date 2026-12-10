'use client';

import React, { useState } from 'react';
import { EditorialInfoShell } from '@/components/editorial/EditorialInfoShell';
import styles from '@/styles/editorial.module.css';
import { OWNER_CONTACT_EMAIL } from '@/lib/siteConfig';

type IssueCategory =
  | 'incorrect_price'
  | 'incorrect_medicine_info'
  | 'missing_medicine'
  | 'incorrect_manufacturer'
  | 'search_problem'
  | 'technical_error';

const CATEGORIES: { value: IssueCategory; labelBn: string; labelEn: string }[] = [
  { value: 'incorrect_price', labelBn: 'ভুল দাম / প্যাকের পরিমাণ', labelEn: 'Incorrect price or pack size' },
  { value: 'incorrect_medicine_info', labelBn: 'ভুল ওষুধের তথ্য / ফর্মুলেশন', labelEn: 'Incorrect medicine or formulation info' },
  { value: 'missing_medicine', labelBn: 'অনুপস্থিত ওষুধ', labelEn: 'Missing medicine' },
  { value: 'incorrect_manufacturer', labelBn: 'ভুল প্রস্তুতকারক', labelEn: 'Incorrect manufacturer' },
  { value: 'search_problem', labelBn: 'অনুসন্ধান সমস্যা', labelEn: 'Search problem' },
  { value: 'technical_error', labelBn: 'কারিগরি ত্রুটি', labelEn: 'Technical error' },
];

export function FeedbackContent() {
  const [category, setCategory] = useState<IssueCategory>('incorrect_price');
  const [medicineRef, setMedicineRef] = useState('');
  const [details, setDetails] = useState('');
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handlePrepareReport = (e: React.FormEvent, isBn: boolean) => {
    e.preventDefault();
    const trimmedDetails = details.trim();
    if (trimmedDetails.length < 10) {
      setValidationError(
        isBn
          ? 'অনুগ্রহ করে সমস্যাটি কমপক্ষে ১০ অক্ষরে সংক্ষেপে লিখুন।'
          : 'Please describe the issue in at least 10 characters.'
      );
      return;
    }

    setValidationError(null);
    const cat = CATEGORIES.find((c) => c.value === category);
    const reportLines = [
      'MediCompare BD — Data / Issue Report',
      `Category: ${cat?.labelEn || category}`,
      medicineRef.trim() ? `Medicine / Query: ${medicineRef.trim()}` : 'Medicine / Query: (not specified)',
      `Details: ${trimmedDetails}`,
      `Page: ${typeof window !== 'undefined' ? window.location.origin : 'https://medicomp-nine.vercel.app'}`,
      `Reported At: ${new Date().toISOString()}`,
    ];
    setGeneratedReport(reportLines.join('\n'));
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!generatedReport || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(generatedReport);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <EditorialInfoShell
      eyebrowBn="তথ্য সংশোধন ও মতামত"
      eyebrowEn="REPORT ISSUE & FEEDBACK"
      titleBn="ভুল তথ্য বা কারিগরি সমস্যা জানান"
      titleEn="Report Incorrect Data or Technical Issues"
      subtitleBn="ভুল দাম, অনুপস্থিত ওষুধ, প্রস্তুতকারকের ভুল বা অনুসন্ধানের সমস্যা জানাতে নিচের ফর্মটি ব্যবহার করুন।"
      subtitleEn="Help keep MediCompare BD accurate by reporting outdated prices, missing medicines, manufacturer mismatches, or search errors."
    >
      {(isBn) => (
        <>
          <div
            className="rounded-lg px-4 py-3 text-xs leading-relaxed sm:text-sm"
            style={{
              backgroundColor: 'var(--mc-ice-wash)',
              border: '1px solid var(--mc-hairline)',
              color: 'var(--mc-ink-secondary)',
            }}
          >
            <strong style={{ color: 'var(--mc-ink)' }}>
              {isBn ? 'গোপনীয়তা নোট: ' : 'Privacy Note: '}
            </strong>
            {isBn
              ? 'অনুগ্রহ করে রোগীর নাম, ফোন নম্বর, প্রেসক্রিপশন বা কোনো ব্যক্তিগত চিকিৎসা তথ্য এখানে লিখবেন না। কেবল ওষুধের নাম, দাম বা কারিগরি সমস্যার বিবরণ দিন।'
              : 'Do not include patient names, phone numbers, prescriptions, or personal medical details. Share only medicine catalog or technical issue details.'}
          </div>

          <form onSubmit={(e) => handlePrepareReport(e, isBn)} className="space-y-5">
            <div>
              <label
                htmlFor="feedback-category"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'var(--mc-ink-muted)' }}
              >
                {isBn ? 'সমস্যার ধরন' : 'Issue Category'}
              </label>
              <select
                id="feedback-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className={`${styles.focusRing} w-full rounded-lg px-3.5 py-2.5 text-sm`}
                style={{
                  backgroundColor: 'var(--mc-paper)',
                  border: '1px solid var(--mc-hairline-strong)',
                  color: 'var(--mc-ink)',
                }}
              >
                {CATEGORIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {isBn ? item.labelBn : item.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="feedback-medicine"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'var(--mc-ink-muted)' }}
              >
                {isBn ? 'ওষুধের নাম / অনুসন্ধান শব্দ (ঐচ্ছিক)' : 'Medicine Name or Search Query (Optional)'}
              </label>
              <input
                id="feedback-medicine"
                type="text"
                maxLength={120}
                value={medicineRef}
                onChange={(e) => setMedicineRef(e.target.value)}
                placeholder={isBn ? 'যেমন: Napa 500 mg Tablet বা Beximco' : 'e.g., Napa 500 mg Tablet or Beximco'}
                className={`${styles.focusRing} w-full rounded-lg px-3.5 py-2.5 text-sm`}
                style={{
                  backgroundColor: 'var(--mc-paper)',
                  border: '1px solid var(--mc-hairline-strong)',
                  color: 'var(--mc-ink)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="feedback-details"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'var(--mc-ink-muted)' }}
              >
                {isBn ? 'বিস্তারিত বিবরণ' : 'Issue Details'}
              </label>
              <textarea
                id="feedback-details"
                rows={4}
                maxLength={1000}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  isBn
                    ? 'কোন তথ্যটি ভুল বা অনুপস্থিত তা সংক্ষেপে লিখুন (যেমন: প্যাকের গায়ে লিখিত এমআরপি ও প্যাকের সংখ্যা)...'
                    : 'Briefly describe what is incorrect or missing (e.g., printed pack MRP and pack quantity)...'
                }
                className={`${styles.focusRing} w-full rounded-lg px-3.5 py-2.5 text-sm`}
                style={{
                  backgroundColor: 'var(--mc-paper)',
                  border: '1px solid var(--mc-hairline-strong)',
                  color: 'var(--mc-ink)',
                }}
              />
            </div>

            {validationError && (
              <p role="alert" className="text-xs font-medium text-rose-700">
                {validationError}
              </p>
            )}

            <button
              type="submit"
              className={`${styles.focusRing} inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90`}
              style={{ backgroundColor: 'var(--mc-accent)' }}
            >
              {isBn ? 'রিপোর্ট সারাংশ তৈরি করুন' : 'Prepare Structured Report'}
            </button>
          </form>

          {generatedReport && (
            <div
              className="space-y-3 rounded-lg p-4"
              style={{
                backgroundColor: 'var(--mc-lavender-mist)',
                border: '1px solid var(--mc-hairline)',
              }}
            >
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mc-ink)' }}>
                {isBn ? 'প্রস্তুতকৃত রিপোর্ট' : 'Prepared Report'}
              </p>
              <pre
                className="overflow-x-auto whitespace-pre-wrap rounded p-3 text-xs"
                style={{
                  backgroundColor: 'var(--mc-paper)',
                  border: '1px solid var(--mc-hairline)',
                  color: 'var(--mc-ink)',
                }}
              >
                {generatedReport}
              </pre>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`${styles.focusRing} inline-flex min-h-[38px] cursor-pointer items-center rounded-md px-3.5 py-1.5 text-xs font-medium`}
                  style={{
                    backgroundColor: 'var(--mc-paper)',
                    border: '1px solid var(--mc-hairline-strong)',
                    color: 'var(--mc-ink)',
                  }}
                >
                  {copied
                    ? isBn
                      ? 'কপি করা হয়েছে ✓'
                      : 'Copied ✓'
                    : isBn
                    ? 'রিপোর্ট কপি করুন'
                    : 'Copy Report'}
                </button>

                {OWNER_CONTACT_EMAIL && (
                  <a
                    href={`mailto:${OWNER_CONTACT_EMAIL}?subject=${encodeURIComponent(
                      `MediCompare BD Report: ${category}`
                    )}&body=${encodeURIComponent(generatedReport)}`}
                    className={`${styles.focusRing} inline-flex min-h-[38px] items-center rounded-md px-3.5 py-1.5 text-xs font-medium text-white`}
                    style={{ backgroundColor: 'var(--mc-accent)' }}
                  >
                    {isBn ? 'ইমেইলে পাঠান' : 'Send via Email'}
                  </a>
                )}
              </div>
            </div>
          )}

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? 'সরাসরি যোগাযোগ ও রিভিউ প্রক্রিয়া' : 'Direct Contact & Submission Status'}
            </h2>
            {OWNER_CONTACT_EMAIL ? (
              <p style={{ color: 'var(--mc-ink-secondary)' }}>
                {isBn ? 'অফিশিয়াল যোগাযোগের ইমেইল: ' : 'Official Contact Email: '}
                <a
                  href={`mailto:${OWNER_CONTACT_EMAIL}`}
                  className="font-medium underline underline-offset-4"
                  style={{ color: 'var(--mc-accent)' }}
                >
                  {OWNER_CONTACT_EMAIL}
                </a>
              </p>
            ) : (
              <p style={{ color: 'var(--mc-ink-secondary)' }}>
                {isBn
                  ? 'ওপরের ফর্মটি পূরণ করে "রিপোর্ট সারাংশ তৈরি করুন" বাটনে ক্লিক করলে একটি সুশৃঙ্খল রিপোর্ট তৈরি হবে, যা আপনি কপি করে আমাদের সাথে শেয়ার করতে পারবেন।'
                  : 'Complete the form above and select "Prepare Structured Report" to generate a formatted issue summary that you can copy and share for review.'}
              </p>
            )}
          </section>
        </>
      )}
    </EditorialInfoShell>
  );
}
