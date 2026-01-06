import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Get in touch with ${SITE_CONFIG.name}. Send a message or find helpful resources.`,
  openGraph: {
    title: `Contact | ${SITE_CONFIG.name}`,
    description: `Get in touch with ${SITE_CONFIG.name}. Send a message or find helpful resources.`,
    type: 'website',
  },
};

export default function SupportLayout({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode {
  return children;
}
