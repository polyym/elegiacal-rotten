import type { JSX } from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';

/**
 * Site footer component with copyright and links.
 */
export function Footer(): JSX.Element {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="my-1 border-y-2 border-[#181818] py-1">
      <div className="my-2 border-y-2 border-[#0A0A0A]">
        <div className="flex flex-col gap-2 px-[60px] py-10">
          <div className="flex flex-col items-center justify-center gap-7">
            <Link href="/">
              <span className="font-mono text-2xl leading-relaxed tracking-[0.2rem] text-[#b7b9b8]">
                {SITE_CONFIG.name}
              </span>
            </Link>
            <p className="py-3 font-mono leading-relaxed text-[#b7b9b8]">
              <small>
                &copy;{currentYear} by {SITE_CONFIG.name}; Necrosis.{' '}
                <Link
                  href="https://github.com/polyym/elegiacal-rotten-new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#dee5e3]"
                >
                  View source
                </Link>
              </small>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
