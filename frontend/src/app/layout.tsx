import type { Metadata, Viewport } from 'next';
import {
  Newsreader,
  Plus_Jakarta_Sans,
  Noto_Serif_Bengali,
  Noto_Sans_Bengali,
} from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { PwaManager } from '@/components/PwaManager';
import {
  GOOGLE_SITE_VERIFICATION,
  SITE_NAME,
  SITE_URL,
} from '@/lib/siteConfig';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-editorial-serif',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-editorial-sans',
  display: 'swap',
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-editorial-bn-serif',
  display: 'swap',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-editorial-bn-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: 'MediCompare BD — বাংলাদেশি ওষুধের দাম ও ফর্মুলেশন তুলনা',
    template: '%s | MediCompare BD',
  },
  description:
    'বাংলাদেশে ব্র্যান্ড, জেনেরিক বা প্রস্তুতকারক অনুযায়ী ওষুধ খুঁজুন, একই ফর্মুলেশনের প্রতি পিস দাম তুলনা করুন এবং তালিকাভুক্ত এমআরপি তথ্য দেখুন।',
  manifest: '/manifest.webmanifest',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  keywords: [
    'Bangladesh medicine price',
    'MediCompare BD',
    'Generic medicine comparison Bangladesh',
    'Medicine per piece price BDT',
    'ওষুধের দাম বাংলাদেশ',
    'জেনেরিক ওষুধ তুলনা',
  ],
  authors: [{ name: SITE_NAME }],
  verification: GOOGLE_SITE_VERIFICATION
    ? { google: GOOGLE_SITE_VERIFICATION }
    : undefined,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: SITE_NAME,
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: ['/icons/favicon-32x32.png'],
  },
  openGraph: {
    url: '/',
    siteName: SITE_NAME,
    title: 'MediCompare BD — ওষুধের ফর্মুলেশন ও প্রতি পিস দামের তুলনা',
    description:
      'Compare per-piece listed prices across matching medicine formulations in Bangladesh. Informational reference only.',
    locale: 'bn_BD',
    alternateLocale: ['en_US'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MediCompare BD — Medicine Formulation & Price Comparison',
    description:
      'Search medicines by brand, generic INN, or manufacturer and compare per-piece listed prices in Bangladesh.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F3F7FC' },
    { media: '(prefers-color-scheme: dark)', color: '#192038' },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('medicompare_theme');var m=t==='dark'?'dark':'light';document.documentElement.setAttribute('data-theme',m);if(m==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="bn"
      data-theme="light"
      suppressHydrationWarning
      className={`h-full ${newsreader.variable} ${plusJakarta.variable} ${notoSerifBengali.variable} ${notoSansBengali.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col antialiased">
        <ThemeProvider>
          <LanguageProvider>
            {children}
            <PwaManager />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
