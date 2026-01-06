import type { JSX } from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';

export default function NotFound(): JSX.Element {
  return (
    <div
      className="flex min-h-[70vh] flex-col items-center justify-center bg-cover bg-center px-4"
      style={{
        backgroundImage: "url('/images/post_ellegiacally_rotten.jpg')",
      }}
    >
      <h1
        className="mb-4 text-6xl tracking-[0.3rem] text-[#dee5e3] md:text-8xl"
        style={{ fontFamily: 'courier new' }}
      >
        404
      </h1>
      <h2
        className="mb-8 text-2xl tracking-[0.2rem] text-[#dee5e3] md:text-3xl"
        style={{ fontFamily: 'courier new' }}
      >
        Page Not Found
      </h2>
      <p
        className="mb-8 max-w-md text-center text-lg text-[#b7b9b8]"
        style={{ fontFamily: 'Raleway' }}
      >
        The page you&apos;re looking for seems to have wandered off into the
        poetic void.
      </p>
      <Link
        href="/"
        className="rounded-none bg-white p-4 px-8 text-black transition-colors hover:bg-[#adaeae]"
        style={{ fontFamily: 'Raleway' }}
      >
        Return to {SITE_CONFIG.name}
      </Link>
    </div>
  );
}
