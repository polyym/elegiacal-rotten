'use client';

import type { JSX } from 'react';
import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps): JSX.Element {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#181818] px-4">
      <div className="text-center">
        <h1
          className="mb-4 text-4xl text-[#dee5e3] sm:text-6xl"
          style={{ fontFamily: 'courier new' }}
        >
          Something went wrong
        </h1>
        <p className="mb-8 text-lg text-[#898a8a]">
          An unexpected error occurred. Please try again.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button
            variant="default"
            onClick={reset}
            className="rounded-none border-white p-6 hover:bg-[#898a8a]"
          >
            Try again
          </Button>
          <Link
            href="/"
            className="rounded-none border border-white bg-transparent p-[10px] text-center transition-colors hover:bg-white hover:text-black"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
