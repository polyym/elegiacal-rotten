import type {
  Author,
  ContentInput,
  ContentItem,
  ContentType,
} from '@/types/content';

/** Default author for all content on the platform. */
export const DEFAULT_AUTHOR: Author = {
  name: 'Necrosis',
  imageUrl: '/images/profile_picture_ellegiacally_rotten.jpg',
} as const;

/** Average words per minute for reading time calculation. */
const WORDS_PER_MINUTE = 200;

/**
 * Calculates estimated reading time in minutes based on word count.
 * Minimum of 1 minute for short content.
 */
export function calculateReadTime(content: string): number {
  const wordCount = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}

/**
 * Generates a unique ID based on the content type and index.
 * Poems use IDs 1-99, stories use IDs 100+.
 */
export function generateId(type: ContentType, index: number): string {
  const baseId = type === 'poem' ? 1 : 100;
  return String(baseId + index);
}

/**
 * Creates a full ContentItem from a ContentInput.
 * Automatically generates ID and calculates read time.
 *
 * @param input - The content input (title, description, content, etc.)
 * @param index - The index in the content array (used for ID generation)
 * @param author - Optional author override (defaults to DEFAULT_AUTHOR)
 * @returns A complete ContentItem with all fields populated
 *
 * @example
 * ```ts
 * const poem = createContent({
 *   title: 'My New Poem',
 *   description: 'A brief preview...',
 *   content: `Full poem content here`,
 *   type: 'poem',
 *   coverImageUrl: '/images/my-poem.jpg',
 *   publishedAt: 'Jan 6, 2026',
 * }, 0);
 * ```
 */
export function createContent(
  input: ContentInput,
  index: number,
  author: Author = DEFAULT_AUTHOR
): ContentItem {
  return {
    ...input,
    id: generateId(input.type, index),
    author,
    readTimeMinutes: calculateReadTime(input.content),
  };
}

/**
 * Creates an array of ContentItems from an array of ContentInputs.
 * Handles ID generation and read time calculation automatically.
 *
 * @param inputs - Array of content inputs
 * @param author - Optional author override for all items
 * @returns Array of complete ContentItems
 */
export function createContentArray(
  inputs: readonly ContentInput[],
  author: Author = DEFAULT_AUTHOR
): ContentItem[] {
  return inputs.map((input, index) => createContent(input, index, author));
}
