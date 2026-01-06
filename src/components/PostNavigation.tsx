'use client';

import type { JSX } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SECONDARY_NAV_ITEMS } from '@/config/site';
import { SearchBar } from './SearchBar';
import type { PostFilterProps } from '@/types/content';

/**
 * Navigation component with category links and search functionality.
 */
export function PostNavigation({
  setFilteredPosts,
}: PostFilterProps): JSX.Element {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex flex-col items-center justify-between sm:flex-row">
      <ul className="mt-6 mb-4 flex space-x-6 sm:mb-0">
        {SECONDARY_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.link;
          return (
            <li key={item.id}>
              <Link
                href={item.link}
                className={`text-sm font-light transition-colors hover:text-red-400 ${
                  isActive ? 'text-[#b73d3d]' : ''
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="relative sm:ml-[500px]">
        <SearchBar setFilteredPosts={setFilteredPosts} />
      </div>
    </div>
  );
}
