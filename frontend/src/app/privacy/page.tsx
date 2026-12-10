import type { Metadata } from 'next';
import { PrivacyPolicyContent } from './PrivacyPolicyContent';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Learn how MediCompare BD handles browser storage, offline caching, and basic request protection without collecting personal medical records.',
  alternates: {
    canonical: '/privacy',
  },
};

export default function PrivacyPage() {
  return <PrivacyPolicyContent />;
}
