'use client';

import React from 'react';
import Link from 'next/link';
import { EditorialInfoShell } from '@/components/editorial/EditorialInfoShell';
import styles from '@/styles/editorial.module.css';
import { OWNER_CONTACT_EMAIL, OWNER_ENTITY_NAME } from '@/lib/siteConfig';

export function PrivacyPolicyContent() {
  return (
    <EditorialInfoShell
      eyebrowBn="গোপনীয়তা নীতি"
      eyebrowEn="PRIVACY POLICY"
      titleBn="আপনার তথ্য ও গোপনীয়তা"
      titleEn="Privacy Policy"
      subtitleBn="MediCompare BD কীভাবে সীমিত কারিগরি তথ্য পরিচালনা করে এবং কেন আমরা কোনো ব্যক্তিগত চিকিৎসা তথ্য সংগ্রহ করি না।"
      subtitleEn="How MediCompare BD handles minimal technical data and why we do not collect personal medical records."
    >
      {(isBn) => (
        <>
          <section className="space-y-2">
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '১. কোনো অ্যাকাউন্ট বা ব্যক্তিগত প্রোফাইল প্রয়োজন নেই' : '1. No Account or Personal Profile Required'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'MediCompare BD ব্যবহার করার জন্য কোনো নিবন্ধন, লগইন, ফোন নম্বর, জাতীয় পরিচয়পত্র বা ব্যক্তিগত চিকিৎসা ইতিহাস দিতে হয় না। সাধারণ ব্যবহারকারীরা সম্পূর্ণ বেনামে ওষুধ অনুসন্ধান ও দাম তুলনা করতে পারেন।'
                : 'MediCompare BD does not require user accounts, sign-in, phone numbers, national IDs, or personal health histories. Public visitors can search medicines and compare listed prices anonymously.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '২. ব্রাউজারে সংরক্ষিত স্থানীয় তথ্য' : '2. Local Browser Storage & PWA Cache'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'আপনার নির্বাচিত ভাষা (বাংলা বা ইংরেজি) মনে রাখার জন্য ব্রাউজারের localStorage-এ কেবল "medicompare_locale" কী সংরক্ষিত থাকে। অফলাইন সহায়তার জন্য সার্ভিস ওয়ার্কার সাময়িকভাবে সীমিত ওষুধ অনুসন্ধানের ফলাফল আপনার ডিভাইসে ক্যাশ করতে পারে (সর্বোচ্চ ২৪ ঘণ্টা)। আপনি যেকোনো সময় ব্রাউজার সেটিংস থেকে এই তথ্য মুছে ফেলতে পারেন।'
                : 'Your selected interface language (Bengali or English) is stored locally in your browser under the "medicompare_locale" localStorage key. For offline resilience, the Progressive Web App service worker may temporarily cache up to 40 recent medicine search responses on your device for up to 24 hours. You can clear this data at any time in your browser settings.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '৩. সার্ভার ও নিরাপত্তা লগ' : '3. Server Requests & Abuse Protection'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'অনুসন্ধান এপিআই-এর অপব্যবহার রোধে আমাদের সার্ভার সাময়িকভাবে ইন-মেমরি রেট লিমিটিং প্রয়োগ করে। আমরা কোনো পাসওয়ার্ড, অ্যাক্সেস টোকেন বা ব্যক্তিগত স্বাস্থ্য তথ্য লগ করি না। হোস্টিং প্ল্যাটফর্ম (Vercel) সাধারণ অ্যাক্সেস ও ত্রুটি লগ সংরক্ষণ করতে পারে।'
                : 'To protect public search endpoints from automated abuse, our API applies temporary in-memory rate limiting. We do not log passwords, access tokens, or personal medical details. Standard infrastructure access and error logs may be processed by the hosting provider (Vercel).'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '৪. তৃতীয় পক্ষের বিজ্ঞাপন বা ট্র্যাকিং' : '4. Third-Party Advertising & Tracking'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'MediCompare BD কোনো বিজ্ঞাপন নেটওয়ার্ক, তৃতীয় পক্ষের ট্র্যাকিং পিক্সেল বা আচরণগত প্রোফাইলিং টুল ব্যবহার করে না এবং ব্যবহারকারীর তথ্য বিক্রি করে না।'
                : 'MediCompare BD does not run third-party ad networks, behavioral tracking pixels, or data brokers, and does not sell user information.'}
            </p>
          </section>

          <section className="space-y-2 border-t pt-6" style={{ borderColor: 'var(--mc-hairline)' }}>
            <h2 className="text-base font-semibold sm:text-lg" style={{ color: 'var(--mc-ink)' }}>
              {isBn ? '৫. যোগাযোগ ও পরিচালনা তথ্য' : '5. Privacy Contact & Operator Information'}
            </h2>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn ? 'পরিচালনাকারী: ' : 'Platform Operator: '}
              <strong style={{ color: 'var(--mc-ink)' }}>{OWNER_ENTITY_NAME}</strong>
            </p>
            <p style={{ color: 'var(--mc-ink-secondary)' }}>
              {OWNER_CONTACT_EMAIL ? (
                <>
                  {isBn ? 'যোগাযোগের ইমেইল: ' : 'Contact Email: '}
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
                    ? 'গোপনীয়তা বা তথ্য সংক্রান্ত যেকোনো প্রশ্নের জন্য '
                    : 'For privacy or data inquiries, please use our '}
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
