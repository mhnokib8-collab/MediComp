'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  Calculator,
  FileText,
  HelpCircle,
  type LucideIcon,
  Layers,
  Menu,
  MessageSquareWarning,
  Moon,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import styles from '@/styles/editorial.module.css';
import { EditorialLocale } from '@/lib/medicinePricing';
import { useTheme } from '@/context/ThemeContext';

interface EditorialHeaderProps {
  locale: EditorialLocale;
  onChangeLocale: (locale: EditorialLocale) => void;
  hasSelectedMedicine?: boolean;
}

interface MenuItem {
  id: string;
  href: string;
  sectionId?: string;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
  icon: LucideIcon;
}

export function EditorialHeader({
  locale,
  onChangeLocale,
  hasSelectedMedicine = false,
}: EditorialHeaderProps) {
  const isBn = locale === 'bn';
  const pathname = usePathname();
  const { theme, mounted, setTheme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>('');

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const isDark = mounted && theme === 'dark';

  // Close drawer on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Body scroll lock, Escape close, and focus management for the drawer
  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeRef.current?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenuOpen(false);
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus();
    };
  }, [menuOpen]);

  const featureItems: MenuItem[] = [
    {
      id: 'search',
      href: '/#search',
      sectionId: 'search',
      labelBn: 'ওষুধ অনুসন্ধান',
      labelEn: 'Medicine Search',
      descBn: 'ব্র্যান্ড, জেনেরিক বা প্রস্তুতকারক দিয়ে খুঁজুন',
      descEn: 'Search by brand, generic INN, or manufacturer',
      icon: Search,
    },
    {
      id: 'compare',
      href: hasSelectedMedicine ? '/#comparison-ledger' : '/search',
      sectionId: hasSelectedMedicine ? 'comparison-ledger' : undefined,
      labelBn: 'ফর্মুলেশন ও দাম তুলনা',
      labelEn: 'Medicine Comparison',
      descBn: 'একই ফর্মুলেশনের প্রতি পিস দাম তুলনা করুন',
      descEn: 'Compare per-piece prices across exact formulations',
      icon: Scale,
    },
    {
      id: 'calculator',
      href: hasSelectedMedicine ? '/#comparison-ledger' : '/search',
      sectionId: hasSelectedMedicine ? 'comparison-ledger' : undefined,
      labelBn: 'খরচ ও সাশ্রয় ক্যালকুলেটর',
      labelEn: 'Savings Calculator',
      descBn: 'যেকোনো ওষুধ বেছে চিকিৎসার আনুমানিক খরচ হিসাব করুন',
      descEn: 'Select any medicine result to estimate treatment cost',
      icon: Calculator,
    },
    {
      id: 'categories',
      href: '/#categories',
      sectionId: 'categories',
      labelBn: 'থেরাপিউটিক ক্যাটাগরি',
      labelEn: 'Therapeutic Category Browse',
      descBn: 'রোগ বা থেরাপিউটিক গ্রুপ অনুযায়ী ব্রাউজ করুন',
      descEn: 'Browse medicines by therapeutic category',
      icon: Layers,
    },
    {
      id: 'manufacturers',
      href: '/#manufacturers',
      sectionId: 'manufacturers',
      labelBn: 'প্রস্তুতকারক ডিরেক্টরি',
      labelEn: 'Manufacturer Directory',
      descBn: 'বাংলাদেশের ফার্মাসিউটিক্যাল কোম্পানি অনুযায়ী খুঁজুন',
      descEn: 'Explore medicines by Bangladesh manufacturers',
      icon: Building2,
    },
    {
      id: 'faq',
      href: '/#faq',
      sectionId: 'faq',
      labelBn: 'সাধারণ জিজ্ঞাসা (FAQ)',
      labelEn: 'Frequently Asked Questions',
      descBn: 'প্রতি পিস দাম, এমআরপি ও ফর্মুলেশন সম্পর্কে জানুন',
      descEn: 'Learn about per-piece pricing, MRP, and matching rules',
      icon: HelpCircle,
    },
  ];

  const infoItems: MenuItem[] = [
    {
      id: 'disclaimer',
      href: '/disclaimer',
      labelBn: 'চিকিৎসা ও তথ্য সতর্কতা',
      labelEn: 'Medical Disclaimer',
      descBn: 'তথ্যের সীমাবদ্ধতা ও নিরাপদ ব্যবহারের নির্দেশিকা',
      descEn: 'Informational scope and bioequivalence notice',
      icon: ShieldAlert,
    },
    {
      id: 'privacy',
      href: '/privacy',
      labelBn: 'গোপনীয়তা নীতি',
      labelEn: 'Privacy Policy',
      descBn: 'স্থানীয় স্টোরেজ ও গোপনীয়তা সুরক্ষা',
      descEn: 'Local storage, offline cache, and zero tracking',
      icon: ShieldCheck,
    },
    {
      id: 'terms',
      href: '/terms',
      labelBn: 'ব্যবহারের শর্তাবলি',
      labelEn: 'Terms of Use',
      descBn: 'তালিকাভুক্ত এমআরপি ও ব্যবহারের নিয়মাবলি',
      descEn: 'Listed MRP limitations and acceptable use',
      icon: FileText,
    },
    {
      id: 'feedback',
      href: '/feedback',
      labelBn: 'তথ্য সংশোধন ও মতামত',
      labelEn: 'Report Issue & Feedback',
      descBn: 'ভুল দাম, অনুপস্থিত ওষুধ বা কারিগরি ত্রুটি জানান',
      descEn: 'Report outdated prices, missing records, or bugs',
      icon: MessageSquareWarning,
    },
  ];

  const handleMenuItemClick = (item: MenuItem, e: React.MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);
    if (item.sectionId && pathname === '/') {
      const target = document.getElementById(item.sectionId);
      if (target) {
        e.preventDefault();
        setActiveHash(`#${item.sectionId}`);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', `/#${item.sectionId}`);
        }
      }
    }
  };

  const isItemActive = (item: MenuItem) => {
    if (item.sectionId) {
      return pathname === '/' && activeHash === `#${item.sectionId}`;
    }
    if (item.href === '/search') {
      return pathname === '/search' && item.id === 'compare';
    }
    return pathname === item.href;
  };

  return (
    <>
      <header className={styles.masthead}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
          {/* Brand Wordmark */}
          <Link
            href="/"
            className={`${styles.focusRing} inline-flex min-h-[40px] items-center gap-2 text-left`}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full sm:h-2.5 sm:w-2.5"
              style={{ backgroundColor: 'var(--mc-accent)' }}
              aria-hidden="true"
            />
            <span
              className={`${styles.serifHeading} whitespace-nowrap text-base sm:text-xl`}
              style={{ color: 'var(--mc-ink)' }}
            >
              MediCompare BD
            </span>
          </Link>

          {/* Desktop Quiet Anchor Navigation */}
          <nav
            aria-label={isBn ? 'মূল নেভিগেশন' : 'Primary navigation'}
            className="hidden items-center gap-5 lg:flex"
          >
            <Link
              href="/#search"
              className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? 'অনুসন্ধান' : 'Search'}
            </Link>
            <Link
              href="/#categories"
              className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? 'ক্যাটাগরি' : 'Categories'}
            </Link>
            {hasSelectedMedicine && (
              <Link
                href="/#comparison-ledger"
                className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
                style={{ color: 'var(--mc-ink-secondary)' }}
              >
                {isBn ? 'ফর্মুলেশন তুলনা' : 'Formulation Ledger'}
              </Link>
            )}
            <Link
              href="/#manufacturers"
              className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? 'প্রস্তুতকারক' : 'Manufacturers'}
            </Link>
            <Link
              href="/#faq"
              className={`${styles.focusRing} text-sm font-medium transition-colors hover:opacity-100`}
              style={{ color: 'var(--mc-ink-secondary)' }}
            >
              {isBn ? 'জিজ্ঞাসা' : 'FAQ'}
            </Link>
          </nav>

          {/* Right Controls: Theme Toggle + Language Switch + Unified Hamburger Menu */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Light / Dark Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark
                  ? isBn
                    ? 'লাইট মোড চালু করুন'
                    : 'Switch to Light Mode'
                  : isBn
                    ? 'ডার্ক মোড চালু করুন'
                    : 'Switch to Dark Mode'
              }
              aria-pressed={isDark}
              title={
                isDark
                  ? isBn
                    ? 'লাইট মোড'
                    : 'Light Mode'
                  : isBn
                    ? 'ডার্ক মোড'
                    : 'Dark Mode'
              }
              className={`${styles.focusRing} inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors sm:h-[38px] sm:w-[38px]`}
              style={{
                backgroundColor: 'var(--mc-lavender-mist)',
                border: '1px solid var(--mc-hairline)',
                color: 'var(--mc-ink)',
              }}
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {/* Bengali / English Segmented Toggle */}
            <div
              role="group"
              aria-label={isBn ? 'ভাষা নির্বাচন করুন' : 'Select language'}
              className="inline-flex shrink-0 items-center rounded-md p-0.5"
              style={{
                backgroundColor: 'var(--mc-lavender-mist)',
                border: '1px solid var(--mc-hairline)',
              }}
            >
              <button
                type="button"
                onClick={() => onChangeLocale('bn')}
                aria-pressed={isBn}
                className={`${styles.focusRing} min-h-[32px] cursor-pointer rounded px-2 text-xs font-medium transition-colors sm:min-h-[34px] sm:px-2.5 sm:text-sm`}
                style={
                  isBn
                    ? {
                        backgroundColor: 'var(--mc-paper)',
                        color: 'var(--mc-ink)',
                        boxShadow: '0 1px 2px rgba(25, 32, 56, 0.12)',
                      }
                    : {
                        color: 'var(--mc-ink-muted)',
                      }
                }
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => onChangeLocale('en')}
                aria-pressed={!isBn}
                className={`${styles.focusRing} min-h-[32px] cursor-pointer rounded px-2 text-xs font-medium transition-colors sm:min-h-[34px] sm:px-2.5 sm:text-sm`}
                style={
                  !isBn
                    ? {
                        backgroundColor: 'var(--mc-paper)',
                        color: 'var(--mc-ink)',
                        boxShadow: '0 1px 2px rgba(25, 32, 56, 0.12)',
                      }
                    : {
                        color: 'var(--mc-ink-muted)',
                      }
                }
              >
                EN
              </button>
            </div>

            {/* Unified 3-Line Hamburger Feature Menu Trigger */}
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={isBn ? 'সকল ফিচার মেনু খুলুন' : 'Open unified feature menu'}
              aria-expanded={menuOpen}
              aria-controls="unified-feature-menu"
              className={`${styles.focusRing} inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors sm:h-[38px] sm:px-3 sm:text-sm`}
              style={{
                backgroundColor: 'var(--mc-paper)',
                border: '1px solid var(--mc-hairline-strong)',
                color: 'var(--mc-ink)',
              }}
            >
              <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{isBn ? 'মেনু' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Unified Feature Navigation Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          style={{ backgroundColor: 'var(--mc-backdrop)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <div
            id="unified-feature-menu"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="unified-menu-title"
            className="flex h-full w-[88vw] max-w-sm flex-col overflow-hidden"
            style={{
              backgroundColor: 'var(--mc-modal-bg)',
              backgroundImage: 'var(--mc-modal-gradient)',
              borderLeft: '1px solid var(--mc-hairline-strong)',
              boxShadow: 'var(--mc-shadow-popover)',
            }}
          >
            {/* Drawer Header */}
            <div
              className="flex items-center justify-between px-4 py-3.5 sm:px-5"
              style={{
                backgroundColor: 'var(--mc-modal-chrome)',
                borderBottom: '1px solid var(--mc-hairline)',
              }}
            >
              <div>
                <p className={styles.eyebrow}>MediCompare BD</p>
                <h2
                  id="unified-menu-title"
                  className={`${styles.serifHeading} text-base sm:text-lg`}
                  style={{ color: 'var(--mc-ink)' }}
                >
                  {isBn ? 'সব ফিচার ও নেভিগেশন' : 'Features & Navigation'}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={isBn ? 'মেনু বন্ধ করুন' : 'Close menu'}
                className={`${styles.focusRing} inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg`}
                style={{
                  backgroundColor: 'var(--mc-ice)',
                  border: '1px solid var(--mc-hairline)',
                  color: 'var(--mc-ink-secondary)',
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Menu Content */}
            <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4 sm:px-5">
              {/* Preferences: Theme & Language */}
              <div
                className="space-y-3 rounded-xl p-3.5"
                style={{
                  backgroundColor: 'var(--mc-surface)',
                  border: '1px solid var(--mc-hairline)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink-secondary)' }}>
                    {isBn ? 'থিম (Theme)' : 'Appearance'}
                  </span>
                  <div
                    role="group"
                    aria-label={isBn ? 'থিম নির্বাচন করুন' : 'Select theme'}
                    className="inline-flex rounded-md p-0.5"
                    style={{
                      backgroundColor: 'var(--mc-lavender-mist)',
                      border: '1px solid var(--mc-hairline)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      aria-pressed={!isDark}
                      className={`${styles.focusRing} inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded px-2.5 text-xs font-medium`}
                      style={
                        !isDark
                          ? { backgroundColor: 'var(--mc-paper)', color: 'var(--mc-ink)' }
                          : { color: 'var(--mc-ink-muted)' }
                      }
                    >
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isBn ? 'লাইট' : 'Light'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      aria-pressed={isDark}
                      className={`${styles.focusRing} inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded px-2.5 text-xs font-medium`}
                      style={
                        isDark
                          ? { backgroundColor: 'var(--mc-paper)', color: 'var(--mc-ink)' }
                          : { color: 'var(--mc-ink-muted)' }
                      }
                    >
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isBn ? 'ডার্ক' : 'Dark'}</span>
                    </button>
                  </div>
                </div>

                <div
                  className="flex items-center justify-between gap-2 pt-2.5"
                  style={{ borderTop: '1px solid var(--mc-hairline)' }}
                >
                  <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink-secondary)' }}>
                    {isBn ? 'ভাষা (Language)' : 'Language'}
                  </span>
                  <div
                    role="group"
                    aria-label={isBn ? 'মেনু ভাষা নির্বাচন' : 'Menu language toggle'}
                    className="inline-flex rounded-md p-0.5"
                    style={{
                      backgroundColor: 'var(--mc-lavender-mist)',
                      border: '1px solid var(--mc-hairline)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onChangeLocale('bn')}
                      aria-pressed={isBn}
                      className={`${styles.focusRing} min-h-[30px] cursor-pointer rounded px-2.5 text-xs font-medium`}
                      style={
                        isBn
                          ? { backgroundColor: 'var(--mc-paper)', color: 'var(--mc-ink)' }
                          : { color: 'var(--mc-ink-muted)' }
                      }
                    >
                      বাংলা
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeLocale('en')}
                      aria-pressed={!isBn}
                      className={`${styles.focusRing} min-h-[30px] cursor-pointer rounded px-2.5 text-xs font-medium`}
                      style={
                        !isBn
                          ? { backgroundColor: 'var(--mc-paper)', color: 'var(--mc-ink)' }
                          : { color: 'var(--mc-ink-muted)' }
                      }
                    >
                      English
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 1: Core Public Features */}
              <nav aria-label={isBn ? 'মূল সুবিধাসমূহ' : 'Core features'}>
                <p
                  className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--mc-ink-muted)' }}
                >
                  {isBn ? 'মূল সুবিধাসমূহ' : 'Core Features'}
                </p>
                <ul className="space-y-1">
                  {featureItems.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(item);
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={(e) => handleMenuItemClick(item, e)}
                          aria-current={active ? 'page' : undefined}
                          className={`${styles.focusRing} flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors`}
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--mc-accent-soft)',
                                  boxShadow: 'inset 3px 0 0 0 var(--mc-accent)',
                                }
                              : undefined
                          }
                        >
                          <Icon
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden={true}
                          />
                          <div className="min-w-0">
                            <div
                              className="text-sm font-semibold leading-snug"
                              style={{ color: active ? 'var(--mc-accent)' : 'var(--mc-ink)' }}
                            >
                              {isBn ? item.labelBn : item.labelEn}
                            </div>
                            <div
                              className="mt-0.5 text-xs leading-snug"
                              style={{ color: 'var(--mc-ink-muted)' }}
                            >
                              {isBn ? item.descBn : item.descEn}
                            </div>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Section 2: Public Information & Legal */}
              <nav
                aria-label={isBn ? 'তথ্য ও নীতিমালা' : 'Public information and support'}
                className="pt-4"
                style={{ borderTop: '1px solid var(--mc-hairline)' }}
              >
                <p
                  className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--mc-ink-muted)' }}
                >
                  {isBn ? 'তথ্য ও নীতিমালা' : 'Trust & Support'}
                </p>
                <ul className="space-y-1">
                  {infoItems.map((item) => {
                    const Icon = item.icon;
                    const active = isItemActive(item);
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={active ? 'page' : undefined}
                          className={`${styles.focusRing} flex items-start gap-3 rounded-lg px-3 py-2 transition-colors`}
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--mc-accent-soft)',
                                  boxShadow: 'inset 3px 0 0 0 var(--mc-accent)',
                                }
                              : undefined
                          }
                        >
                          <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden={true} />
                          <div className="min-w-0">
                            <div
                              className="text-sm font-medium leading-snug"
                              style={{ color: active ? 'var(--mc-accent)' : 'var(--mc-ink)' }}
                            >
                              {isBn ? item.labelBn : item.labelEn}
                            </div>
                            <div
                              className="mt-0.5 text-xs leading-snug"
                              style={{ color: 'var(--mc-ink-muted)' }}
                            >
                              {isBn ? item.descBn : item.descEn}
                            </div>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
