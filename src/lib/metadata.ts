import type { Metadata } from 'next';
import { SITE_NAME } from './site';

interface PageFacts {
	/** The page's own title. The root layout adds the site's name after it */
	readonly title: string;
	readonly description: string;
	/** The page's address on the site, starting with / */
	readonly path: string;
	/** A picture for link previews, a path under public/ */
	readonly image?: string;
	/** When the page is a dated piece of writing, its day as YYYY-MM-DD */
	readonly publishedOn?: string;
	/** The day that writing last changed, if it changed after it was published */
	readonly updatedOn?: string;
}

/**
 * Builds a page's title, description, canonical address and link previews in
 * one piece. The home page, whose title names the site already, sets its own.
 */
export function pageMetadata(page: PageFacts): Metadata {
	const fullTitle = `${page.title} | ${SITE_NAME}`;
	const images = page.image === undefined ? undefined : [page.image];
	return {
		title: page.title,
		description: page.description,
		alternates: { canonical: page.path },
		openGraph: {
			title: fullTitle,
			description: page.description,
			url: page.path,
			siteName: SITE_NAME,
			locale: 'en_GB',
			...(page.publishedOn === undefined
				? { type: 'website' }
				: {
						type: 'article',
						publishedTime: page.publishedOn,
						...(page.updatedOn !== undefined && { modifiedTime: page.updatedOn })
					}),
			...(images !== undefined && { images })
		},
		twitter: {
			card: images === undefined ? 'summary' : 'summary_large_image',
			title: fullTitle,
			description: page.description,
			...(images !== undefined && { images })
		}
	};
}
