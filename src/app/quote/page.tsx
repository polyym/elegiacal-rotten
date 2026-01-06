'use client';

import type { JSX } from 'react';
import { motion } from 'framer-motion';

export default function QuotePage(): JSX.Element {
  return (
    <main className="flex flex-col">
      {/* Quote Section */}
      <section
        className="h-[440px] w-full bg-cover bg-center object-contain"
        style={{
          backgroundImage: "url('/images/quote_2_ellegiacally_rotten.jpg')",
          backgroundRepeat: 'repeat',
          objectFit: 'cover',
          backgroundPosition: 'right center',
        }}
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ ease: 'easeInOut', duration: 1.5 }}
          className="my-[100px] flex flex-col items-center justify-center"
        >
          <blockquote
            className="text-center text-xl leading-relaxed tracking-[0.2rem] text-[#dee5e3]"
            style={{ fontFamily: 'Raleway' }}
          >
            &ldquo;We don&apos;t see things as they are, we
            <br />
            <span className="flex justify-center leading-relaxed text-[#dee5e3]">
              see them as we are.&rdquo;
            </span>
          </blockquote>

          <cite className="my-4 font-sans leading-relaxed text-[#dee5e3] not-italic">
            Anaïs Nin
          </cite>
        </motion.div>
      </section>

      {/* Decorative Section */}
      <section
        className="h-[740px] w-full bg-cover bg-right-bottom"
        style={{
          backgroundImage: "url('/images/quote_1_ellegiacally_rotten.jpg')",
          backgroundSize: 'auto',
          backgroundRepeat: 'repeat',
          backgroundPosition: 'left center',
        }}
        aria-hidden="true"
      />
    </main>
  );
}
