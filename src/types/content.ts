import type { Dispatch, ReactNode, SetStateAction } from 'react';

/** Represents an author of content on the platform. */
export interface Author {
  /** Display name of the author. */
  readonly name: string;
  /** URL path to the author's profile image. */
  readonly imageUrl: string;
}

/** Content type discriminator for poems and stories. */
export type ContentType = 'poem' | 'story';

/**
 * Input for creating new content. ID and readTimeMinutes are auto-generated.
 *
 * @example
 * ```ts
 * const myPoem: ContentInput = {
 *   title: 'My New Poem',
 *   description: 'First few lines...',
 *   content: `Full poem content here`,
 *   type: 'poem',
 *   coverImageUrl: '/images/my-poem.jpg',
 *   publishedAt: 'Jan 6, 2026',
 * };
 * ```
 */
export interface ContentInput {
  /** Title of the piece. */
  readonly title: string;
  /** Short description or excerpt shown in previews. */
  readonly description: string;
  /** Full content text. Use template literals for multi-line content. */
  readonly content: string;
  /** Type discriminator: 'poem' or 'story'. */
  readonly type: ContentType;
  /** URL path to the cover image (e.g., '/images/my-image.jpg'). */
  readonly coverImageUrl: string;
  /** Human-readable publication date (e.g., 'Jan 6, 2026'). */
  readonly publishedAt: string;
}

/**
 * Represents a piece of content (poem or story) on the platform.
 * This is the full type with auto-generated fields.
 */
export interface ContentItem extends ContentInput {
  /** Unique identifier for the content (auto-generated). */
  readonly id: string;
  /** Author information (auto-populated from default). */
  readonly author: Author;
  /** Estimated reading time in minutes (auto-calculated). */
  readonly readTimeMinutes: number;
}

/** Navigation item for site navigation. */
export interface NavItem {
  /** Unique identifier for the nav item. */
  readonly id: string;
  /** Display label for the nav item. */
  readonly label: string;
  /** URL path the nav item links to. */
  readonly link: string;
}

/** Props for the NavLink component. */
export interface NavLinkProps {
  /** URL path to link to. */
  readonly href: string;
  /** Content to render inside the link. */
  readonly children: ReactNode;
}

/** Props for post card components. */
export interface PostCardProps {
  /** URL path to the cover image. */
  readonly imageUrl: string;
  /** Author name to display. */
  readonly author: string;
  /** Unique identifier for linking. */
  readonly id: string;
  /** Publication date string. */
  readonly date: string;
  /** Reading time display string. */
  readonly readTime: string;
  /** Title of the post. */
  readonly title: string;
  /** Content type label. */
  readonly type: string;
}

/** Props for poem card components with full details. */
export interface PoemCardProps {
  /** URL path to the cover image. */
  readonly imageUrl: string;
  /** Unique identifier for linking. */
  readonly id: string;
  /** Publication date string. */
  readonly date: string;
  /** Reading time display string. */
  readonly readTime: string;
  /** Title of the poem. */
  readonly title: string;
  /** Content type label. */
  readonly type: string;
  /** Description or excerpt. */
  readonly description: string;
  /** Author information. */
  readonly author: Author;
}

/** Props for components that receive filtered posts. */
export interface PostFilterProps {
  /** Callback to update filtered posts state. */
  readonly setFilteredPosts: Dispatch<SetStateAction<ContentItem[]>>;
}
