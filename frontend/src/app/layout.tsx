import type { Metadata, Viewport } from 'next';
import {
  Newsreader,
  Plus_Jakarta_Sans,
  Noto_Serif_Bengali,
  Noto_Sans_Bengali,
} from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { PwaManager } from '@/components/PwaManager';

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
  applicationName: 'MediCompare BD',
  title: 'MediCompare BD — Bangladesh Medicine Intelligence & Price Comparison',
  description:
    'Explore verified medicine information, compare matching formulations by per-piece price, and understand medicine price sources across Bangladesh.',
  manifest: '/manifest.webmanifest',
  keywords: [
    'Bangladesh medicine price',
    'DGDA registered medicines',
    'Generic medicine comparison',
    'Square Pharmaceuticals',
    'Beximco Pharma',
    'Incepta',
    'Napa',
    'Nexum',
    'Paracetamol BDT price',
  ],
  authors: [{ name: 'MediCompare BD HealthTech' }],
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'MediCompare BD',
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
    title: 'MediCompare BD — Compare Medicines. Understand Better. Save Smarter.',
    description:
      'Compare per-piece prices across matching formulations and inspect recorded medicine price sources in Bangladesh.',
    locale: 'bn_BD',
    type: 'website',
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="bn"
      className={`h-full ${newsreader.variable} ${plusJakarta.variable} ${notoSerifBengali.variable} ${notoSansBengali.variable}`}
    >
      <body className="flex min-h-full flex-col bg-[#F8FAFD] text-[#192038] antialiased">
        <LanguageProvider>
          {children}
          <PwaManager />
        </LanguageProvider>
      </body>
    </html>
  );
}
