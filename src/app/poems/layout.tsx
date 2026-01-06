import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Poems',
  description:
    'Explore a collection of poetry expressing deep emotions and reflections on life, love, and loss.',
  openGraph: {
    title: `Poems | ${SITE_CONFIG.name}`,
    description:
      'Explore a collection of poetry expressing deep emotions and reflections on life, love, and loss.',
    type: 'website',
  },
};

export default function PoemsLayout({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode {
  return children;
}
