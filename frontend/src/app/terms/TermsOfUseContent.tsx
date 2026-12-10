'use client';

import React from 'react';
import Link from 'next/link';
import { EditorialInfoShell } from '@/components/editorial/EditorialInfoShell';
import styles from '@/styles/editorial.module.css';
import { OWNER_CONTACT_EMAIL, OWNER_ENTITY_NAME } from '@/lib/siteConfig';

export function TermsOfUseContent() {
  return (
    <EditorialInfoShell
      eyebrowBn="ব্যবহারের শর্তাবলি"
      eyebrowEn="TERMS OF USE"
      titleBn="ব্যবহারের শর্তাবলি ও তথ্যের সীমাবদ্ধতা"
      titleEn="Terms of Use & Data Limitations"
      subtitleBn="MediCompare BD ব্যবহার করার আগে দয়া করে তথ্যের পরিসর, মূল্য প্রদর্শনের সীমাবদ্ধতা এবং দায়িত্বের সীমা জেনে নিন।"
      subtitleEn="Please review the informational scope, pricing limitations, and acceptable use terms before relying on MediCompare BD."
    >
      {(isBn) => (
        <>
          <section className="space-y-2">
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '১. কেবল তথ্যগত ব্যবহারের জন্য' : '1. Informational Reference Only'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'MediCompare BD বাংলাদেশে প্রচলিত ওষুধের নাম, ফর্মুলেশন এবং তালিকাভুক্ত মূল্যের তুলনামূলক তথ্য প্রদর্শন করে। এটি কোনো হাসপাতাল, ফার্মেসি, চিকিৎসা পরামর্শ সেবা বা রোগ নির্ণয়ের মাধ্যম নয়।'
                : 'MediCompare BD is an informational reference for comparing medicine formulations and listed prices in Bangladesh. It is not a pharmacy, clinic, medical advice service, or diagnostic tool.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '২. তালিকাভুক্ত এমআরপি এবং প্রকৃত ফার্মেসি মূল্য' : '2. Listed MRP vs. Actual Pharmacy Price'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'এই প্ল্যাটফর্মে প্রদর্শিত প্রতি পিস দাম এবং প্যাক এমআরপি (MRP) রেকর্ডকৃত উৎসের ওপর ভিত্তি করে প্রদর্শিত হয়। প্রস্তুতকারক বা নিয়ন্ত্রক সংস্থার মূল্য পরিবর্তনের কারণে তথ্য পুরনো হতে পারে এবং ফার্মেসিতে আপনার প্রদেয় প্রকৃত বিক্রয়মূল্য ভিন্ন হতে পারে। প্রতি পিস মূল্য কেবল নির্ভরযোগ্য প্যাকের পরিমাণ ও এমআরপি উপস্থিত থাকলেই হিসাব করা হয়।'
                : 'Per-piece prices and pack MRPs shown on MediCompare BD are derived from recorded price sources. Prices may become outdated when manufacturers or regulators revise pricing, and the actual retail price you pay at a pharmacy may differ. Per-piece prices are calculated only when both pack price and pack quantity are reliably recorded.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '৩. কোনো সরকারি বা নিয়ন্ত্রক অনুমোদনের দাবি নয়' : '3. No Official Endorsement or Independent Verification Claim'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'MediCompare BD কোনো সরকারি সংস্থা, ঔষধ প্রশাসন অধিদপ্তর (DGDA) বা কোনো ফার্মাসিউটিক্যাল কোম্পানির সাথে আনুষ্ঠানিকভাবে যুক্ত বা অনুমোদিত নয়। কোনো রেকর্ডে তথ্য উৎস উল্লেখ থাকা মানে এই নয় যে MediCompare BD স্বাধীনভাবে ওষুধটির নিয়ন্ত্রক অবস্থা বা মান পরীক্ষা করেছে।'
                : 'MediCompare BD is not officially affiliated with, endorsed by, or certified by any government agency, the Directorate General of Drug Administration (DGDA), or any pharmaceutical manufacturer. Source attribution on a record does not imply independent regulatory verification or quality testing by MediCompare BD.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '৪. স্বয়ংক্রিয় অপব্যবহার নিষিদ্ধ' : '4. Acceptable Use'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'আপনি ব্যক্তিগত তথ্যগত প্রয়োজনে সাইটটি ব্যবহার করতে পারেন। স্বয়ংক্রিয় স্ক্র্যাপিং, অতিরিক্ত অনুরোধের মাধ্যমে সেবা ব্যাহত করা বা অননুমোদিতভাবে সিস্টেমে প্রবেশের চেষ্টা নিষিদ্ধ।'
                : 'You may use MediCompare BD for lawful personal reference. Automated scraping, abusive request flooding, or attempts to access restricted administrative systems are prohibited.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '৫. পরিচালনাকারী ও যোগাযোগ' : '5. Operator & Legal Notice'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn ? 'পরিচালনাকারী: ' : 'Platform Operator: '}
              <strong style={{ color: 'var(--mc-ink)' }}>{OWNER_ENTITY_NAME}</strong>
            </p>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {OWNER_CONTACT_EMAIL ? (
                <>
                  {isBn ? 'যোগাযোগ: ' : 'Contact: '}
                  <a
                    href={`mailto:${OWNER_CONTACT_EMAIL}`}
                    className={`${styles.focusRing} font-medium underline underline-offset-4`}
                    style={{ color: 'var(--mc-accent)' }}
                  >
                    {OWNER_CONTACT_EMAIL}
                  </a>
                </>
              ) : (
                <>
                  {isBn
                    ? 'তথ্য সংশোধন বা শর্তাবলি সংক্রান্ত যোগাযোগের জন্য '
                    : 'For corrections or inquiries, please use our '}
                  <Link
                    href="/feedback"
                    className={`${styles.focusRing} font-medium underline underline-offset-4`}
                    style={{ color: 'var(--mc-accent)' }}
                  >
                    {isBn ? 'তথ্য সংশোধন ও মতামত পাতা' : 'Report Issue & Feedback page'}
                  </Link>
                  {isBn ? ' ব্যবহার করুন।' : '.'}
                </>
              )}
            </p>
          </section>
        </>
      )}
    </EditorialInfoShell>
  );
}
