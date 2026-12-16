import { postPath } from '@/lib/post-format';
import { getPosts, getSections } from '@/lib/posts';
import { FOOTER_ITEMS, NAV_ITEMS, pathOf } from '@/lib/site';

/**
 * Every page the build writes, taken from the lists the build itself reads.
 * The footer adds the pages linked from there alone, such as the privacy
 * note; a link to a part of a page counts as its page.
 */
export const SITE_PATHS: readonly string[] = [
	...new Set([
		...NAV_ITEMS.map((item) => item.href),
		...FOOTER_ITEMS.map((item) => pathOf(item.href)),
		...getSections().map((section) => `/${section.slug}`),
		...getPosts().map((post) => postPath(post.id))
	])
];
