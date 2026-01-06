import type { ContentItem, ContentType } from '@/types/content';
import { poems } from './poems';
import { stories } from './stories';

// Re-export collections and utilities
export { poems } from './poems';
export { stories } from './stories';
export {
  DEFAULT_AUTHOR,
  createContent,
  createContentArray,
} from './content-utils';

/**
 * Get all posts (poems and stories combined), sorted by ID descending (newest first).
 */
export function getAllPosts(): readonly ContentItem[] {
  return [...poems, ...stories].sort((a, b) => Number(b.id) - Number(a.id));
}

/**
 * Get the most recent posts.
 * @param count - Number of posts to return (default: 2)
 */
export function getRecentPosts(count = 2): readonly ContentItem[] {
  return getAllPosts().slice(0, count);
}

/**
 * Find a post by its ID.
 * @param id - The post ID to search for
 */
export function getPostById(id: string): ContentItem | undefined {
  return getAllPosts().find((post) => post.id === id);
}

/**
 * Get posts filtered by content type.
 * @param type - The content type to filter by ('poem' or 'story')
 */
export function getPostsByType(type: ContentType): readonly ContentItem[] {
  const source = type === 'poem' ? poems : stories;
  return [...source].sort((a, b) => Number(b.id) - Number(a.id));
}

/**
 * Search posts by query string.
 * Searches in title, description, and content fields.
 * @param query - The search query
 */
export function searchPosts(query: string): readonly ContentItem[] {
  const lowerQuery = query.toLowerCase().trim();
  if (!lowerQuery) {
    return [];
  }

  return getAllPosts().filter(
    (post) =>
      post.title.toLowerCase().includes(lowerQuery) ||
      post.description.toLowerCase().includes(lowerQuery) ||
      post.content.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Check if there are any stories published.
 */
export function hasStories(): boolean {
  return stories.length > 0;
}

/**
 * Check if there are any poems published.
 */
export function hasPoems(): boolean {
  return poems.length > 0;
}

/**
 * Get total count of all published content.
 */
export function getTotalPostCount(): number {
  return poems.length + stories.length;
}
