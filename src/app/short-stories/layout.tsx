import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Short Stories',
  description:
    'Read captivating short stories that explore the human condition through creative narrative.',
  openGraph: {
    title: `Short Stories | ${SITE_CONFIG.name}`,
    description:
      'Read captivating short stories that explore the human condition through creative narrative.',
    type: 'website',
  },
};

export default function ShortStoriesLayout({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode {
  return children;
}
