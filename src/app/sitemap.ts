import type { MetadataRoute } from 'next';
import { postPath } from '@/lib/post-format';
import { getPosts, getSections } from '@/lib/posts';
import { SITE_URL } from '@/lib/site';

// Written once when the site is built, as a file
export const dynamic = 'force-static';

/** Lists every page for search engines. A list carries the day its newest post appeared; a post, the day it last changed. */
export default function sitemap(): MetadataRoute.Sitemap {
	const posts = getPosts();
	return [
		entry('/', posts[0]?.publishedOn),
		...getSections().map((section) =>
			entry(`/${section.slug}`, getPosts(section.kind)[0]?.publishedOn)
		),
		entry('/about'),
		entry('/quote'),
		entry('/support'),
		entry('/privacy'),
		...posts.map((post) => entry(postPath(post.id), post.updatedOn ?? post.publishedOn))
	];
}

function entry(path: string, lastModified?: string): MetadataRoute.Sitemap[number] {
	return { url: `${SITE_URL}${path}`, ...(lastModified !== undefined && { lastModified }) };
}
