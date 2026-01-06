import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn about elegiacal & rotten - a creative space for poetic expression and storytelling.',
  openGraph: {
    title: `About | ${SITE_CONFIG.name}`,
    description:
      'Learn about elegiacal & rotten - a creative space for poetic expression and storytelling.',
    type: 'website',
  },
};

export default function AboutLayout({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode {
  return children;
}
