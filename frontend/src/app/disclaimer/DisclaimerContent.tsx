'use client';

import React from 'react';
import Link from 'next/link';
import { EditorialInfoShell } from '@/components/editorial/EditorialInfoShell';
import styles from '@/styles/editorial.module.css';

export function DisclaimerContent() {
  return (
    <EditorialInfoShell
      eyebrowBn="চিকিৎসা ও তথ্য সতর্কতা"
      eyebrowEn="MEDICAL DISCLAIMER & DATA LIMITATIONS"
      titleBn="গুরুত্বপূর্ণ চিকিৎসা সতর্কতা"
      titleEn="Medical Disclaimer & Data Limitations"
      subtitleBn="MediCompare BD কোনো চিকিৎসা পরামর্শ, রোগ নির্ণয় বা প্রেসক্রিপশন প্রতিস্থাপনের বিকল্প নয়।"
      subtitleEn="MediCompare BD is an informational reference only — never a substitute for clinical advice, diagnosis, or prescription decisions."
    >
      {(isBn) => (
        <>
          <section className="space-y-2">
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '১. রোগ নির্ণয় বা চিকিৎসা পরামর্শ নয়' : '1. Not Medical Advice or Diagnosis'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'এই ওয়েবসাইটে প্রদর্শিত ওষুধের তথ্য, নির্দেশনা, নিরাপত্তা নোট এবং খরচ হিসাব কেবল সাধারণ সচেতনতা ও তথ্যগত ব্যবহারের জন্য। কোনো রোগ নির্ণয়, ডোজ নির্ধারণ বা চিকিৎসা পরিকল্পনার জন্য এটি ব্যবহার করবেন না।'
                : 'Medicine information, indications, safety notes, and cost estimates displayed on this site are for general informational awareness only. Do not use this platform to diagnose conditions, determine dosages, or choose treatments.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '২. চিকিৎসকের পরামর্শ ছাড়া ওষুধ পরিবর্তন করবেন না' : '2. Consult a Registered Physician Before Changing Medicine'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'কম দামের বা একই জেনেরিক ফর্মুলেশনের বিকল্প দেখার পরও কখনোই রেজিস্টার্ড চিকিৎসক বা ফার্মাসিস্টের পরামর্শ ছাড়া আপনার নির্ধারিত ওষুধ পরিবর্তন, বন্ধ বা ডোজ বদলাবেন না।'
                : 'Even when a lower-priced brand with a matching generic formulation is listed, never switch, stop, or alter a prescribed medication without consulting a registered physician or licensed pharmacist.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '৩. একই ফর্মুলেশন মানেই বায়োইকুইভ্যালেন্স নয়' : '3. Matching Formulation Does Not Establish Bioequivalence'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'আমাদের তুলনা তালিকা কেবল সক্রিয় উপাদান (জেনেরিক INN), মাত্রা, ডোজেজ ফর্ম, প্রয়োগের পথ এবং রিলিজ মেকানিজম মিলিয়ে দেখায়। এটি কোনোভাবেই প্রমাণ করে না যে দুটি ব্র্যান্ড ক্লিনিক্যালি সমতুল্য বা বায়োইকুইভ্যালেন্ট।'
                : 'Exact formulation matching compares listed active ingredients (Generic INN), strengths, dosage form, route of administration, and release mechanism. It does not establish bioequivalence or clinical interchangeability between brands.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '৪. মূল্য ও তথ্য উৎসের সীমাবদ্ধতা' : '4. Pricing & Data Source Limitations'}
            </h2>
            <ul className="list-disc space-y-1.5 pl-5" style={{ color: 'var(--mc-ink-secondary)' }}>
              <li>
                {isBn
                  ? 'প্রদর্শিত এমআরপি (MRP) এবং প্রতি পিস দাম তালিকাভুক্ত উৎসের ওপর ভিত্তি করে; ফার্মেসির প্রকৃত বিক্রয়মূল্য ভিন্ন হতে পারে।'
                  : 'Displayed MRP and per-piece prices are based on listed reference records; actual pharmacy prices may vary.'}
              </li>
              <li>
                {isBn
                  ? 'বাজারে দাম বা প্যাকের আকার পরিবর্তিত হলে কিছু রেকর্ড পুরনো হয়ে যেতে পারে।'
                  : 'Records may become outdated when manufacturers revise pack sizes or MRPs.'}
              </li>
              <li>
                {isBn
                  ? 'কোনো প্যাকের পরিমাণ বা দাম অনুপস্থিত থাকলে MediCompare BD আনুমানিক দাম তৈরি করে না।'
                  : 'When pack quantity or pack price is missing or unreliable, MediCompare BD does not fabricate a unit price.'}
              </li>
            </ul>
          </section>

          <section className="border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'কোনো ওষুধের দাম, নাম বা ফর্মুলেশনে ভুল দেখতে পেলে অনুগ্রহ করে '
                : 'If you notice an outdated price, incorrect formulation, or missing medicine, please let us know via '}
              <Link
                href="/feedback"
                className={`${styles.focusRing} font-medium underline underline-offset-4`}
                style={{ color: 'var(--mc-accent)' }}
              >
                {isBn ? 'তথ্য সংশোধন ও মতামত পাতা' : 'Report Issue & Feedback'}
              </Link>
              {isBn ? ' ব্যবহার করে জানান।' : '.'}
            </p>
          </section>
        </>
      )}
    </EditorialInfoShell>
  );
}
