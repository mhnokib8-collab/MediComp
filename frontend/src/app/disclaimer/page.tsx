import type { Metadata } from 'next';
import { DisclaimerContent } from './DisclaimerContent';

export const metadata: Metadata = {
  title: 'Medical Disclaimer',
  description:
    'Medical disclaimer, bioequivalence notice, and medicine pricing limitations for MediCompare BD.',
  alternates: {
    canonical: '/disclaimer',
  },
};

export default function DisclaimerPage() {
  return <DisclaimerContent />;
}
