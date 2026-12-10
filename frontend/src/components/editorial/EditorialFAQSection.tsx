'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import styles from '@/styles/editorial.module.css';

interface FaqItem {
  id: string;
  qBn: string;
  aBn: string;
  qEn: string;
  aEn: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-medicompare',
    qBn: 'MediCompare BD কী?',
    aBn: 'MediCompare BD বাংলাদেশের ওষুধের উপাদান, ফর্মুলেশন এবং তালিকাভুক্ত প্রতি পিস দাম তুলনা করার একটি তথ্যভিত্তিক প্ল্যাটফর্ম। এটি সাধারণ মানুষকে একই ফর্মুলেশনের বিভিন্ন প্রস্তুতকারকের ওষুধের দামের পার্থক্য সহজে বুঝতে সাহায্য করে।',
    qEn: 'What is MediCompare BD?',
    aEn: 'MediCompare BD is an informational medicine reference and price-comparison platform for Bangladesh. It helps consumers inspect active ingredients, formulations, and listed per-piece prices across different manufacturers.',
  },
  {
    id: 'price-per-piece',
    qBn: 'প্রতি পিস দাম (৳/পিস) বলতে কী বোঝায়?',
    aBn: 'একটি সম্পূর্ণ প্যাকের বদলে একটি ট্যাবলেট, ক্যাপসুল বা একক ইউনিটের তালিকাভুক্ত মূল্যকে প্রতি পিস দাম বলা হয়। বিভিন্ন কোম্পানির প্যাক সাইজ ভিন্ন হওয়ায় প্রতি পিস দাম দেখে ন্যায্য তুলনা করা সহজ হয়।',
    qEn: 'What does price per piece mean?',
    aEn: 'Price per piece is the listed cost of a single tablet, capsule, or individual unit rather than an entire strip or box. Because pack sizes vary across manufacturers, per-piece pricing makes cross-brand comparison straightforward.',
  },
  {
    id: 'why-prices-differ',
    qBn: 'একই ওষুধের দাম প্রস্তুতকারক ভেদে ভিন্ন হয় কেন?',
    aBn: 'কাঁচামাল সংগ্রহের উৎস, প্যাকেজিং, উৎপাদন ও বিপণন ব্যয় এবং কোম্পানিভেদে মূল্য নির্ধারণের নীতির কারণে একই জেনেরিক উপাদানের ওষুধের তালিকাভুক্ত দামে পার্থক্য থাকতে পারে।',
    qEn: 'Why can prices differ between manufacturers?',
    aEn: 'Listed prices for the same generic molecule can vary due to differences in raw material sourcing, packaging, manufacturing scale, distribution costs, and manufacturer pricing policies.',
  },
  {
    id: 'exact-formulation-matching',
    qBn: 'একই ফর্মুলেশন কীভাবে মেলানো হয়?',
    aBn: 'মূল তুলনায় কেবল সেই ওষুধগুলোকে একসাথে দেখানো হয় যেগুলোর সক্রিয় জেনেরিক উপাদান (Generic INN), মাত্রা (Strength), ডোজেজ ফর্ম, প্রয়োগপথ (Route) এবং রিলিজ মেকানিজম (যেমন Immediate বা Delayed Release) হুবহু এক। ভিন্ন মাত্রা বা ফর্ম আলাদা তালিকায় রাখা হয়।',
    qEn: 'How does exact formulation matching work?',
    aEn: 'Primary comparisons include only records that match on active generic ingredients (INN), strength, dosage form, route of administration, and release mechanism (such as Immediate vs. Delayed Release). Other strengths or forms are separated.',
  },
  {
    id: 'bioequivalence',
    qBn: 'একই ফর্মুলেশন থাকা মানেই কি ক্লিনিক্যাল সমতুল্যতা (bioequivalence) নিশ্চিত?',
    aBn: 'না। একই জেনেরিক উপাদান ও ফর্মুলেশন থাকার অর্থ স্বয়ংক্রিয়ভাবে ক্লিনিক্যাল সমতুল্যতা বা সরাসরি পরিবর্তনযোগ্যতা নয়। রোগীর শারীরিক অবস্থা ও সংবেদনশীলতা বিবেচনা করে যেকোনো ব্র্যান্ড পরিবর্তনের আগে অবশ্যই রেজিস্টার্ড চিকিৎসকের পরামর্শ নিতে হবে।',
    qEn: 'Does a matching formulation guarantee bioequivalence?',
    aEn: 'No. Sharing identical active ingredients and formulation parameters does not automatically guarantee clinical bioequivalence or direct interchangeability. Always consult a registered physician before changing a prescribed brand.',
  },
  {
    id: 'listed-mrp',
    qBn: 'তালিকাভুক্ত MRP বলতে কী বোঝায়? ফার্মেসিতে কি ঠিক এই দামেই পাওয়া যাবে?',
    aBn: 'MRP হলো প্রস্তুতকারক বা তালিকাভুক্ত উৎস অনুযায়ী সর্বোচ্চ খুচরা মূল্য। এখানে প্রদর্শিত দাম ও খরচ হিসাব তালিকাভুক্ত তথ্যের ওপর ভিত্তি করে আনুমানিক ধারণা দেয়—এটি প্রতিটি ফার্মেসির নিশ্চিত বিক্রয়মূল্য নয়।',
    qEn: 'What does listed MRP mean? Is it a guaranteed pharmacy price?',
    aEn: 'MRP refers to the listed Maximum Retail Price recorded in the cited source. Prices and cost estimates shown here are informational references based on listed data, not guaranteed retail transaction prices at every pharmacy.',
  },
  {
    id: 'update-frequency',
    qBn: 'দামের তথ্য কতদিন পরপর যাচাই বা হালনাগাদ করা হয়?',
    aBn: 'প্রতিটি ওষুধের বিস্তারিত তথ্যে সর্বশেষ রেকর্ডকৃত যাচাইয়ের তারিখ (যদি ডেটাসেটে থাকে) উল্লেখ করা হয়। সময়ের সাথে সাথে প্রস্তুতকারক বা সরকারি মূল্যতালিকায় পরিবর্তন আসতে পারে, তাই কেনার আগে ওষুধের প্যাকেটের মুদ্রিত MRP দেখে নেওয়া উচিত।',
    qEn: 'How frequently is pricing information checked?',
    aEn: 'Each medicine record displays its last recorded check date when available in the dataset. Because official and manufacturer prices can change over time, always verify the printed MRP on the physical medicine pack.',
  },
  {
    id: 'data-sources',
    qBn: 'ওষুধের তথ্য কোথা থেকে আসে?',
    aBn: 'ওষুধের নাম, ফর্মুলেশন ও দামের তথ্য ডেটাসেটে সংরক্ষিত উৎস (যেমন DGDA তালিকা বা DGHS ডেটাসেট) অনুযায়ী প্রদর্শিত হয়। MediCompare BD নিজে কোনো ওষুধের মান বা সরকারি অনুমোদন যাচাই করে না এবং কোনো চিকিৎসা পরামর্শ দেয় না।',
    qEn: 'Where does medicine information come from?',
    aEn: 'Medicine names, formulations, and prices are displayed from the sources recorded in the dataset (such as cited DGDA or DGHS registries). MediCompare BD does not independently verify regulatory status or provide medical advice.',
  },
];

export function EditorialFAQSection() {
  const { locale } = useLanguage();
  const isBn = locale === 'bn';
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section id="faq" className={styles.provenanceBand}>
      <div className="mx-auto max-w-6xl px-3.5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Heading */}
          <div className="lg:col-span-4">
            <h2
              className={`${styles.serifHeading} text-2xl sm:text-3xl`}
              style={{ color: 'var(--mc-ink)' }}
            >
              {isBn ? 'সাধারণ জিজ্ঞাসা' : 'Frequently asked questions'}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--mc-ink-secondary)' }}>
              {isBn
                ? 'প্রতি পিস দাম, একই ফর্মুলেশন মেলানোর নিয়ম এবং তথ্যসূত্র সম্পর্কে সাধারণ প্রশ্নগুলোর সংক্ষিপ্ত উত্তর।'
                : 'Clear answers on per-piece pricing, formulation matching, listed MRP, and data sources.'}
            </p>
          </div>

          {/* Right Hairline-Divided Accordion */}
          <div
            className="divide-y lg:col-span-8"
            style={{
              borderTop: '1px solid var(--mc-hairline)',
              borderBottom: '1px solid var(--mc-hairline)',
              borderColor: 'var(--mc-hairline)',
            }}
          >
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-btn-${item.id}`;

              return (
                <div key={item.id}>
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className={`${styles.focusRing} flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-sm font-semibold transition-colors sm:py-5 sm:text-base`}
                      style={{ color: 'var(--mc-ink)' }}
                    >
                      <span>{isBn ? item.qBn : item.qEn}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        style={{ color: isOpen ? 'var(--mc-accent)' : 'var(--mc-ink-muted)' }}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="pb-5 pr-6 text-xs leading-relaxed sm:text-sm"
                      style={{ color: 'var(--mc-ink-secondary)' }}
                    >
                      {isBn ? item.aBn : item.aEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
