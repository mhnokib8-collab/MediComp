import type { Metadata } from 'next';
import { FeedbackContent } from './FeedbackContent';

export const metadata: Metadata = {
  title: 'Report Issue & Feedback',
  description:
    'Report incorrect medicine prices, missing medicines, manufacturer mismatches, or search errors on MediCompare BD.',
  alternates: {
    canonical: '/feedback',
  },
};

export default function FeedbackPage() {
  return <FeedbackContent />;
}
