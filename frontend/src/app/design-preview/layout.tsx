import type { Metadata } from 'next';
import styles from './preview.module.css';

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
  return <div className={styles.previewRoot}>{children}</div>;
}
