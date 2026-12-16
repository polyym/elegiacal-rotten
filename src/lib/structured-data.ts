import { AUTHOR, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from './site';

/** Tells search engines what the site is and who writes it, in schema.org's terms */
export const WEBSITE_DATA = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	name: SITE_NAME,
	description: SITE_DESCRIPTION,
	url: SITE_URL,
	inLanguage: 'en-GB',
	publisher: { '@type': 'Person', name: AUTHOR.name }
};

/** Writes data as JSON for a script element. A < in it would otherwise be able to close the element. */
export function scriptJson(data: object): string {
	return JSON.stringify(data).replaceAll('<', String.raw`\u003c`);
}
