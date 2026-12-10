import type { Metadata } from 'next';
import styles from '@/styles/editorial.module.css';

export const metadata: Metadata = {
  title: 'Search Medicines — MediCompare BD',
  description:
    'Search Bangladesh medicines by brand, generic INN, or manufacturer and compare per-piece prices across matching formulations.',
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <div className={styles.editorialRoot}>{children}</div>;
}
