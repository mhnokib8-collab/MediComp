import type { Metadata } from 'next';
import {
  Newsreader,
  Plus_Jakarta_Sans,
  Noto_Serif_Bengali,
  Noto_Sans_Bengali,
} from 'next/font/google';
import styles from './preview.module.css';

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
  title: 'MediCompare BD — Editorial Design Preview',
  description:
    'Isolated editorial design preview for MediCompare BD medicine search, formulation comparison, and per-piece price transparency.',
};

export default function DesignPreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${styles.previewRoot} ${newsreader.variable} ${plusJakarta.variable} ${notoSerifBengali.variable} ${notoSansBengali.variable}`}
    >
      {children}
    </div>
  );
}
