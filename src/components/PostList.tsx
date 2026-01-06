import type { JSX } from 'react';
import type { ContentItem } from '@/types/content';
import { PostCard } from './PostCard';
import { PoemCard } from './PoemCard';
import {
  getAllPosts,
  getRecentPosts,
  getPostsByType,
  hasStories,
} from '@/data';

interface PostListProps {
  /** Posts to display. If not provided, fetches all posts. */
  readonly posts?: readonly ContentItem[];
  /** Maximum number of posts to show. */
  readonly limit?: number;
  /** Display style: 'card' for grid cards, 'poem' for side-by-side layout. */
  readonly variant?: 'card' | 'poem';
}

/**
 * Displays a list of posts in either card grid or poem layout.
 */
export function PostList({
  posts,
  limit,
  variant = 'card',
}: PostListProps): JSX.Element {
  const displayPosts = posts ?? getAllPosts();
  const limitedPosts = limit ? displayPosts.slice(0, limit) : displayPosts;

  if (variant === 'poem') {
    return (
      <div className="flex items-center justify-center">
        <div className="grid sm:grid-cols-1">
          {limitedPosts.map((post) => (
            <PoemCard
              key={post.id}
              imageUrl={post.coverImageUrl}
              description={post.description}
              readTime={`${post.readTimeMinutes} min`}
              type={post.type === 'poem' ? 'Poem' : 'Story'}
              title={post.title}
              date={post.publishedAt}
              id={post.id}
              author={post.author}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-8 space-y-2 sm:py-10">
      <div className="grid gap-6 sm:grid-cols-2">
        {limitedPosts.map((post) => (
          <PostCard
            key={post.id}
            imageUrl={post.coverImageUrl}
            author={post.author.name}
            readTime={`${post.readTimeMinutes} min`}
            type={post.type === 'poem' ? 'Poem' : 'Story'}
            title={post.title}
            date={post.publishedAt}
            id={post.id}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Displays the two most recent posts.
 */
export function RecentPosts(): JSX.Element {
  const posts = getRecentPosts(2);
  return <PostList posts={posts} variant="card" />;
}

/**
 * Displays all poems in poem layout.
 */
export function PoemList(): JSX.Element {
  const poemsList = getPostsByType('poem');
  return <PostList posts={poemsList} variant="poem" />;
}

/**
 * Displays all stories or a "coming soon" placeholder.
 */
export function StoryList(): JSX.Element {
  if (!hasStories()) {
    return (
      <div
        className="container my-10 flex h-[300px] w-[350px] flex-col items-center justify-center rounded-sm bg-cover bg-center md:h-[500px] md:w-[60%]"
        style={{
          backgroundImage: "url('/images/post_ellegiacally_rotten.jpg')",
        }}
      >
        <h3 className="text-3xl text-[#bab6b6]">Coming soon</h3>
        <p className="text-md text-[#bab6b6]">
          Explore other categories in this blog or check back later.
        </p>
      </div>
    );
  }

  const storiesList = getPostsByType('story');
  return <PostList posts={storiesList} variant="poem" />;
}
