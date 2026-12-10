import type { Metadata } from 'next';
import { TermsOfUseContent } from './TermsOfUseContent';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description:
    'Terms of use, listed MRP pricing limitations, and informational scope for MediCompare BD.',
  alternates: {
    canonical: '/terms',
  },
};

export default function TermsPage() {
  return <TermsOfUseContent />;
}
