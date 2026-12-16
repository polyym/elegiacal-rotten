import type { PostEntry } from '@/lib/posts';

/**
 * Every short story on the site, written as the poems are. Ids are shared with
 * the poems, so a new story takes the next id up across both files. The Short
 * Stories page and its link appear once this list has an entry.
 */
export const STORIES: readonly PostEntry[] = [];
