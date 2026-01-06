import type { MetadataRoute } from 'next';
import { getAllPosts, getRecentPosts } from '@/data';
import { SITE_CONFIG } from '@/config/site';

/**
 * Parses a human-readable date string (e.g., 'Jan 6, 2026') into a Date object.
 */
function parsePublishedDate(dateString: string): Date {
  const parsed = new Date(dateString);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Gets the most recent content modification date for listing pages.
 */
function getLatestContentDate(): Date {
  const recentPosts = getRecentPosts(1);
  if (recentPosts.length > 0 && recentPosts[0]) {
    return parsePublishedDate(recentPosts[0].publishedAt);
  }
  return new Date();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url;
  const posts = getAllPosts();
  const latestContentDate = getLatestContentDate();

  // Static pages that update when content changes
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: latestContentDate,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/poems`,
      lastModified: latestContentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/short-stories`,
      lastModified: latestContentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date('2024-01-01'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/quote`,
      lastModified: new Date('2024-01-01'),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/support`,
      lastModified: new Date('2024-01-01'),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/post/${post.id}`,
    lastModified: parsePublishedDate(post.publishedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticPages, ...postPages];
}
