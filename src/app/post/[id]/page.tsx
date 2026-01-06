import type { Metadata } from 'next';
import type { JSX } from 'react';
import Script from 'next/script';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPostById, getAllPosts } from '@/data';
import { RecentPosts } from '@/components/PostList';
import { SITE_CONFIG } from '@/config/site';

interface PostPageProps {
  readonly params: Promise<{ id: string }>;
}

export function generateStaticParams(): { id: string }[] {
  const posts = getAllPosts();
  return posts.map((post) => ({
    id: post.id,
  }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = getPostById(id);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author.name],
      images: [post.coverImageUrl],
    },
  };
}

export default async function PostPage({
  params,
}: PostPageProps): Promise<JSX.Element> {
  const { id } = await params;
  const post = getPostById(id);

  if (!post) {
    notFound();
  }

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': post.type === 'poem' ? 'CreativeWork' : 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    author: {
      '@type': 'Person',
      name: post.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_CONFIG.url}/post/${post.id}`,
    },
    image: `${SITE_CONFIG.url}${post.coverImageUrl}`,
  };

  return (
    <div className="relative h-screen overflow-y-auto">
      <Script
        id="article-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Background */}
      <div
        className="fixed top-0 left-0 z-[-1] h-full w-full bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/post_ellegiacally_rotten.jpg')",
        }}
        aria-hidden="true"
      />

      {/* Content */}
      <div
        className="absolute inset-0 flex flex-col justify-between overflow-y-auto md:my-32"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'transparent transparent',
        }}
      >
        {/* Navigation */}
        <nav
          className="mx-auto flex flex-col items-center justify-between sm:flex-row"
          aria-label="Content categories"
        >
          <ul className="mt-4 mb-2 flex space-x-4 sm:mb-0">
            <li>
              <Link
                href="/"
                className="text-white transition-colors hover:text-red-400"
              >
                All Posts
              </Link>
            </li>
            <li>
              <Link
                href="/poems"
                className="text-white transition-colors hover:text-red-400"
              >
                Poems
              </Link>
            </li>
            <li>
              <Link
                href="/short-stories"
                className="text-white transition-colors hover:text-red-400"
              >
                Short Stories
              </Link>
            </li>
          </ul>
        </nav>

        {/* Post Content */}
        <article className="my-8 w-full gap-2 px-4 text-[#dee5e3] md:mx-auto md:w-[900px]">
          {/* Author Info */}
          <header className="my-10 flex flex-row flex-wrap items-center gap-3">
            <Image
              className="rounded-full"
              src={post.author.imageUrl}
              alt={`${post.author.name}'s profile picture`}
              width={50}
              height={50}
            />
            <span className="text-md font-sans">{post.author.name}</span>
            <span
              className="h-[5px] w-[5px] rounded-full bg-[#dee5e3]"
              aria-hidden="true"
            />
            <time dateTime={post.publishedAt} className="font-sans">
              {post.publishedAt}
            </time>
            <span
              className="h-[5px] w-[5px] rounded-full bg-[#dee5e3]"
              aria-hidden="true"
            />
            <span className="font-sans">{post.readTimeMinutes} min read</span>
          </header>

          {/* Title and Content */}
          <div className="flex flex-col items-center justify-start gap-4 pb-10">
            <h1
              className="flex text-3xl leading-relaxed tracking-[0.2rem] md:mr-auto md:ml-10 md:text-5xl"
              style={{ fontFamily: 'courier new' }}
            >
              {post.title}
            </h1>
            <div
              className="mt-10 text-lg leading-relaxed"
              style={{ whiteSpace: 'pre-line' }}
            >
              {post.content}
            </div>
          </div>

          {/* Related Posts */}
          <section aria-labelledby="related-posts-heading">
            <div className="mx-auto flex justify-between max-md:my-3">
              <h2 id="related-posts-heading" className="sr-only">
                Related Posts
              </h2>
              <Link href="/" className="transition-colors hover:text-red-400">
                Recent Posts
              </Link>
              <Link href="/" className="transition-colors hover:text-red-400">
                See All
              </Link>
            </div>

            <div className="max-md:relative">
              <RecentPosts />
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
