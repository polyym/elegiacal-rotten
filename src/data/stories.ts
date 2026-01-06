import type { ContentInput, ContentItem } from '@/types/content';
import { createContentArray } from './content-utils';

/**
 * =============================================================================
 * SHORT STORIES COLLECTION
 * =============================================================================
 *
 * To add a new story, simply add an object to the STORY_DATA array below.
 * The ID and reading time are calculated automatically!
 *
 * Required fields:
 *   - title: The story title
 *   - description: A brief summary for previews
 *   - content: The full story (use template literals for paragraphs)
 *   - type: Always 'story' for this file
 *   - coverImageUrl: Path to cover image (add to /public/images/)
 *   - publishedAt: Human-readable date (e.g., 'Jan 6, 2026')
 *
 * @example
 * {
 *   title: 'My New Story',
 *   description: 'A tale of adventure and discovery...',
 *   content: `The story begins here.
 *
 *       A new paragraph continues the narrative.
 *
 *       And the story goes on...`,
 *   type: 'story',
 *   coverImageUrl: '/images/my-story-cover.jpg',
 *   publishedAt: 'Jan 6, 2026',
 * }
 * =============================================================================
 */

const STORY_DATA: readonly ContentInput[] = [
  // Add your stories here! Example:
  // {
  //   title: 'The First Story',
  //   description: 'A compelling tale...',
  //   content: `Story content here...`,
  //   type: 'story',
  //   coverImageUrl: '/images/story-cover.jpg',
  //   publishedAt: 'Jan 6, 2026',
  // },
];

/** Collection of all stories with auto-generated IDs and read times. */
export const stories: readonly ContentItem[] = createContentArray(STORY_DATA);
