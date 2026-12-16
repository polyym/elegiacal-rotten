// The site's fixed facts: its name, address, author and navigation.

export interface NavItem {
	readonly label: string;
	readonly href: string;
}

interface Author {
	readonly name: string;
	/** A path under public/ */
	readonly picture: string;
}

export const SITE_NAME = 'elegiacal & rotten';
/** The home page's title. It names the site already, so the site's name is not added after it */
export const HOME_TITLE = 'Poems by an elegiacal & rotten necrosis';
/** What the site is, for search results and link previews */
export const SITE_DESCRIPTION = `${HOME_TITLE}.`;
export const SITE_TAGLINE = 'Expression through words.';

/** The year the writing was first published. The footer's copyright notice shows it, as the Wix site did */
export const COPYRIGHT_YEAR = 2021;

/** The live address. Canonical links, the sitemap and link previews are built from it */
export const SITE_URL = 'https://elegiacally-rotten.com';

export const SOURCE_URL = 'https://github.com/polyym/elegiacal-rotten';

/** Every post is by the site's one author */
export const AUTHOR: Author = {
	name: 'Necrosis',
	picture: '/Images/profile_picture_ellegiacally_rotten.jpg'
};

/** The picture beside the site's name, and the icon of the site on an iPhone's home screen, which asks for 180px */
export const LOGO = '/Images/logo_ellegiacally_rotten.png';

/** The dark photograph behind the poems and the pages that share their look */
export const POST_BACKGROUND = '/Images/post_ellegiacally_rotten.jpg';

export const NAV_ITEMS: readonly NavItem[] = [
	{ label: 'Home', href: '/' },
	{ label: 'About', href: '/about' },
	{ label: 'Quote', href: '/quote' },
	{ label: 'Contact Me', href: '/support' }
];

/** The id of the main region, which the skip link and a move to another page both lead to */
export const MAIN_ID = 'main-content';

/** The id of the list of support services on the contact page */
export const RESOURCES_ID = 'resources';

export const FOOTER_ITEMS: readonly NavItem[] = [
	{ label: 'Poems', href: '/poems' },
	{ label: 'About', href: '/about' },
	{ label: 'Quote', href: '/quote' },
	{ label: 'Contact Me', href: '/support' },
	{ label: 'Privacy', href: '/privacy' },
	{ label: 'Need support?', href: `/support#${RESOURCES_ID}` }
];

/** Gives the path part of a link, without any #fragment: '/poems#posts' gives '/poems'. */
export function pathOf(href: string): string {
	const hashAt = href.indexOf('#');
	return hashAt === -1 ? href : href.slice(0, hashAt);
}
