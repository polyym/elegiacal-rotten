'use client';

import type { JSX } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavLinkProps } from '@/types/content';

/**
 * Navigation link component that highlights when active.
 */
export function NavLink({ href, children }: NavLinkProps): JSX.Element {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`text-sm font-light transition-colors hover:text-red-400 ${
        isActive ? 'text-[#b73d3d]' : ''
      }`}
    >
      {children}
    </Link>
  );
}
