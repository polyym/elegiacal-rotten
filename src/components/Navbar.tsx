'use client';

import type { JSX } from 'react';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, SITE_CONFIG } from '@/config/site';
import { NavLink } from './NavLink';

/**
 * Main navigation bar component with responsive mobile menu.
 */
export function Navbar(): JSX.Element {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = (): void => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = (): void => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="my-1 border-y-2 border-[#262626]">
      <div className="my-2 border-y border-[#565555]">
        {/* Desktop Navigation */}
        <div className="hidden md:flex md:flex-col md:gap-2 md:px-[60px] md:py-10">
          <div className="flex flex-row items-center justify-start gap-3">
            <Link href="/">
              <Image
                src="/images/ellegiacally_rotten_favicon.ico"
                alt={`${SITE_CONFIG.name} logo`}
                width={45}
                height={45}
                className="h-[45px] w-[45px]"
              />
            </Link>
            <Link href="/">
              <h2
                className="text-2xl leading-relaxed tracking-[0.2rem] text-[#e0e3e2]"
                style={{ fontFamily: 'courier new' }}
              >
                {SITE_CONFIG.name}
              </h2>
            </Link>
          </div>

          <div className="my-1 w-full border-t-[0.2px] border-[#dee5e3]" />

          <div className="flex flex-row items-center justify-between gap-2">
            <div className="space-x-4">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.id} href={item.link}>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        <div className="flex items-center justify-between px-6 py-4">
          <Link href="/">
            <Image
              src="/images/ellegiacally_rotten_favicon.ico"
              alt={`${SITE_CONFIG.name} logo`}
              width={45}
              height={45}
              className="h-[45px] w-[45px]"
            />
          </Link>
          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            <Menu className="text-[#aaadac] hover:text-[#3f4139]" />
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="flex h-full flex-col items-center bg-[#181818] px-4 py-2">
            <button
              type="button"
              onClick={closeMobileMenu}
              aria-label="Close menu"
              className="py-10"
            >
              <X className="text-[#aaadac] hover:text-[#3f4139]" />
            </button>
            {NAV_ITEMS.map((item) => (
              <div key={item.id} className="my-2 gap-8">
                <Link
                  href={item.link}
                  onClick={closeMobileMenu}
                  className="text-[#dee5e3] hover:text-red-400"
                >
                  {item.label}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
