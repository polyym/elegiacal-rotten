'use client';

import type { JSX } from 'react';
import { useState, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { PostNavigation } from '@/components/PostNavigation';
import { RecentPosts, StoryList, PostList } from '@/components/PostList';
import { SITE_CONFIG } from '@/config/site';
import type { ContentItem } from '@/types/content';

export default function ShortStoriesPage(): JSX.Element {
  const storiesRef = useRef<HTMLDivElement>(null);
  const [filteredPosts, setFilteredPosts] = useState<ContentItem[]>([]);

  const scrollToStories = (): void => {
    storiesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section
        className="h-[700px] w-full bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/home_1_ellegiacally_rotten.jpg')",
        }}
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ ease: 'easeInOut', duration: 0.5 }}
          className="relative bottom-0 flex w-full flex-col items-center"
        >
          <h1
            className="text-center text-3xl text-[#dee5e3] sm:text-7xl sm:leading-relaxed sm:tracking-[0.5rem]"
            style={{ fontFamily: 'courier new' }}
          >
            {SITE_CONFIG.name}
          </h1>
          <p
            className="text-2xl text-[#dee5e3]"
            style={{ fontFamily: 'Raleway' }}
          >
            {SITE_CONFIG.tagline}
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ ease: 'easeInOut', duration: 1.5 }}
          className="mt-[15rem] flex flex-row items-center gap-2 max-md:justify-center md:mx-[13rem]"
        >
          <Button
            variant="default"
            onClick={scrollToStories}
            className="rounded-none border-white p-6 hover:bg-[#898a8a]"
          >
            Stories
          </Button>
          <Link
            className="rounded-none border border-white bg-transparent p-[10px] transition-colors hover:bg-white hover:text-black"
            href="/support"
          >
            Reach Out
          </Link>
        </motion.div>
      </section>

      {/* Recent Posts Section */}
      <section
        className="w-full bg-cover md:h-[800px] md:bg-right-bottom md:py-[70px]"
        style={{
          backgroundImage: "url('/images/home_2_ellegiacally_rotten.jpg')",
        }}
      >
        <RecentPosts />
      </section>

      {/* Stories Section */}
      <section
        ref={storiesRef}
        className="flex w-full flex-col bg-cover bg-right-top md:h-[2700px]"
        style={{
          backgroundImage: "url('/images/home_3_ellegiacally_rotten.jpg')",
        }}
      >
        <div className="mx-auto flex justify-between">
          <PostNavigation setFilteredPosts={setFilteredPosts} />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ ease: 'easeInOut', duration: 1.5 }}
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ ease: 'easeInOut', duration: 1.5 }}
          >
            {filteredPosts.length > 0 ? (
              <PostList posts={filteredPosts} variant="poem" />
            ) : (
              <StoryList />
            )}
          </motion.div>
        </motion.div>
      </section>
    </main>
  );
}
