import React, { Suspense } from 'react';
import { SearchResultsView } from '@/components/design-preview/SearchResultsView';

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-slate-600">
          অনুসন্ধান লোড হচ্ছে...
        </div>
      }
    >
      <SearchResultsView />
    </Suspense>
  );
}
