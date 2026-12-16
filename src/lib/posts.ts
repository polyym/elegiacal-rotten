import type { NavItem } from './site';
import { POEMS } from '@/content/poems';
import { STORIES } from '@/content/stories';
import { RECENT_POST_COUNT } from './constants';

export type PostKind = 'poem' | 'story';

/** Where a post stands in a set of posts meant to be read in order */
interface SeriesPlace {
	/** The series' name, the same on every part */
	readonly name: string;
	/** Counted from 1, in reading order */
	readonly part: number;
}

/** A poem or a story as it is written in src/content */
export interface PostEntry {
	/** The post's address, /post/<id>. A new post takes the next number up, and an id never changes */
	readonly id: number;
	readonly title: string;
	/** The day it was first published, as YYYY-MM-DD */
	readonly publishedOn: string;
	/** The day it was last changed, as YYYY-MM-DD, if it was changed after it was published */
	readonly updatedOn?: string;
	/** Its place in a series, if it is part of one */
	readonly series?: SeriesPlace;
	/** The cover picture, a path under public/ */
	readonly cover: string;
	/**
	 * A line or two of the post, usually its opening words, on one line, with
	 * " / " where a verse line ends: the post page's description in search
	 * engine results and link previews. The site's search reads it too
	 */
	readonly excerpt: string;
	/** The full text. Line breaks show as written; spaces at the start of a line do not */
	readonly body: string;
}

export interface Post extends PostEntry {
	readonly kind: PostKind;
}

/** A post that is part of a series */
type SeriesPost = Post & { readonly series: SeriesPlace };

/** The posts either side of one, in order of publication */
interface AdjacentPosts {
	/** The one published before it, if any */
	readonly previous?: Post;
	/** The one published after it, if any */
	readonly next?: Post;
}

/** A page that lists one kind of post, with its link in the bar above every list */
export interface Section {
	/** The page's address, /<slug> */
	readonly slug: string;
	readonly kind: PostKind;
	readonly label: string;
	/** The hero button that jumps down to the list */
	readonly jumpLabel: string;
	readonly description: string;
}

const SECTIONS: readonly Section[] = [
	{
		slug: 'poems',
		kind: 'poem',
		label: 'Poems',
		jumpLabel: 'Poems',
		description:
			'Explore a collection of poetry expressing deep emotions and reflections on life, love, and loss.'
	},
	{
		slug: 'short-stories',
		kind: 'story',
		label: 'Short Stories',
		jumpLabel: 'Stories',
		description:
			'Read captivating short stories that explore the human condition through creative narrative.'
	}
];

const ALL_POSTS: readonly Post[] = newestFirst([
	...POEMS.map((entry): Post => ({ ...entry, kind: 'poem' })),
	...STORIES.map((entry): Post => ({ ...entry, kind: 'story' }))
]);

/**
 * Lists the site's posts, newest first.
 * @param kind - Only posts of this kind; all of them when left out
 */
export function getPosts(kind?: PostKind): readonly Post[] {
	return kind === undefined ? ALL_POSTS : ALL_POSTS.filter((post) => post.kind === kind);
}

/**
 * Lists the newest posts for the Recent Posts strip.
 * @param excludeId - A post to leave out: the one being read
 */
export function getRecentPosts(excludeId?: number): readonly Post[] {
	return recentPosts(ALL_POSTS, RECENT_POST_COUNT, excludeId);
}

/** Finds the posts published just before and just after a post, by id. */
export function getAdjacentPosts(id: number): AdjacentPosts {
	return adjacentPosts(ALL_POSTS, id);
}

/** Lists every part of a post's series in reading order, or nothing if it is in none. */
export function getSeriesParts(post: Post): readonly SeriesPost[] {
	return post.series === undefined ? [] : seriesParts(ALL_POSTS, post.series.name);
}

/** Finds a post by its id, or gives undefined if no post has it. */
export function getPost(id: number): Post | undefined {
	return ALL_POSTS.find((post) => post.id === id);
}

/** Tells whether each card names its post's kind: only once the site has more than one to tell apart. */
export function shouldShowKind(): boolean {
	return hasSeveralKinds(ALL_POSTS);
}

/** Lists the sections that have at least one post, so that an empty one has no page and no link. */
export function getSections(): readonly Section[] {
	return listedSections(SECTIONS, ALL_POSTS);
}

/** Finds a listed section by its address, or gives undefined. */
export function getSection(slug: string): Section | undefined {
	return getSections().find((section) => section.slug === slug);
}

/** Lists the links in the bar above every list: all posts, then each section, each landing on the list below the hero. */
export function getListLinks(): readonly NavItem[] {
	return [
		{ label: 'All Posts', href: '/#posts' },
		...getSections().map((section) => ({ label: section.label, href: `/${section.slug}#posts` }))
	];
}

/**
 * Orders posts newest first. The id stands for the order of publication: a
 * new post takes the next number up.
 */
export function newestFirst(posts: readonly Post[]): Post[] {
	return posts.toSorted((a, b) => b.id - a.id);
}

/** Takes the first posts of a newest-first list, leaving out one post if asked. */
export function recentPosts(posts: readonly Post[], count: number, excludeId?: number): Post[] {
	return posts.filter((post) => post.id !== excludeId).slice(0, count);
}

/** Finds the nearest lower and higher ids around a post, in any order of list. */
export function adjacentPosts(posts: readonly Post[], id: number): AdjacentPosts {
	const ordered = posts.toSorted((a, b) => a.id - b.id);
	const previous = ordered.findLast((post) => post.id < id);
	const next = ordered.find((post) => post.id > id);
	return { ...(previous !== undefined && { previous }), ...(next !== undefined && { next }) };
}

/** Lists the posts of one series by part. */
export function seriesParts(posts: readonly Post[], name: string): SeriesPost[] {
	return posts
		.filter((post): post is SeriesPost => post.series?.name === name)
		.toSorted((a, b) => a.series.part - b.series.part);
}

/** Tells whether a list of posts holds more than one kind. */
export function hasSeveralKinds(posts: readonly Post[]): boolean {
	return new Set(posts.map((post) => post.kind)).size > 1;
}

/** Keeps the sections that have a post of their kind, in their own order. */
export function listedSections(sections: readonly Section[], posts: readonly Post[]): Section[] {
	return sections.filter((section) => posts.some((post) => post.kind === section.kind));
}
