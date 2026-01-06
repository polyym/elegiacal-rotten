import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Quote',
  description:
    'Inspiring quotes and reflections on perception, reality, and the human experience.',
  openGraph: {
    title: `Quote | ${SITE_CONFIG.name}`,
    description:
      'Inspiring quotes and reflections on perception, reality, and the human experience.',
    type: 'website',
  },
};

export default function QuoteLayout({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode {
  return children;
}
