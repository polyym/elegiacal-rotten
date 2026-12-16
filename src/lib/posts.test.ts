import type { Post, Section } from './posts';
import { describe, expect, it } from 'vitest';
import {
	adjacentPosts,
	getListLinks,
	getSections,
	hasSeveralKinds,
	listedSections,
	newestFirst,
	recentPosts,
	seriesParts
} from './posts';

interface PostOptions {
	readonly kind?: Post['kind'];
	readonly series?: Post['series'];
}

function post(id: number, { kind = 'poem', series }: PostOptions = {}): Post {
	return {
		id,
		kind,
		title: `Post ${String(id)}`,
		publishedOn: '2021-06-28',
		cover: '/Images/cover.jpg',
		excerpt: 'An extract',
		body: 'A body',
		...(series !== undefined && { series })
	};
}

const ids = (posts: readonly Post[]): number[] => posts.map((p) => p.id);

function section(kind: Post['kind']): Section {
	return { slug: kind, kind, label: kind, jumpLabel: kind, description: kind };
}

describe('newestFirst', () => {
	it('should put the highest id first, whatever the order given', () => {
		expect(newestFirst([post(2), post(5), post(1)]).map((p) => p.id)).toEqual([5, 2, 1]);
	});
});

describe('listedSections', () => {
	it('should leave out a section with no post of its kind', () => {
		expect(
			listedSections([section('poem'), section('story')], [post(1, { kind: 'poem' })])
		).toEqual([section('poem')]);
	});

	it('should list a section once it has one post', () => {
		expect(listedSections([section('story')], [post(1, { kind: 'story' })])).toEqual([
			section('story')
		]);
	});
});

describe('recentPosts', () => {
	const posts = [post(5), post(4), post(3)];

	it('should take the newest posts', () => {
		expect(ids(recentPosts(posts, 2))).toEqual([5, 4]);
	});

	it('should leave out the post being read and take the next one instead', () => {
		expect(ids(recentPosts(posts, 2, 5))).toEqual([4, 3]);
		expect(ids(recentPosts(posts, 2, 4))).toEqual([5, 3]);
	});

	it('should never offer the left-out post', () => {
		for (const id of [5, 4, 3]) {
			expect(ids(recentPosts(posts, 3, id))).not.toContain(id);
		}
	});
});

describe('adjacentPosts', () => {
	// Newest first, as the site lists them, with a gap where an id is unused
	const posts = [post(5), post(3), post(2), post(1)];

	it('should find the posts just before and after', () => {
		expect(adjacentPosts(posts, 3)).toEqual({ previous: post(2), next: post(5) });
	});

	it('should skip an unused id', () => {
		expect(adjacentPosts(posts, 5).previous).toEqual(post(3));
	});

	it('should have no previous post for the first and no next post for the last', () => {
		expect(adjacentPosts(posts, 1)).toEqual({ next: post(2) });
		expect(adjacentPosts(posts, 5)).toEqual({ previous: post(3) });
	});
});

describe('seriesParts', () => {
	it('should list one series by part, whatever the order given', () => {
		const posts = [
			post(3, { series: { name: 'Trilogy', part: 3 } }),
			post(4),
			post(1, { series: { name: 'Trilogy', part: 1 } }),
			post(6, { series: { name: 'Other', part: 1 } }),
			post(2, { series: { name: 'Trilogy', part: 2 } })
		];
		expect(ids(seriesParts(posts, 'Trilogy'))).toEqual([1, 2, 3]);
	});
});

describe('hasSeveralKinds', () => {
	it('should tell poems and stories from poems alone', () => {
		expect(hasSeveralKinds([post(1), post(2, { kind: 'story' })])).toBe(true);
		expect(hasSeveralKinds([post(1), post(2)])).toBe(false);
	});
});

describe('getListLinks', () => {
	it('should lead first to all posts, at the list on the home page', () => {
		expect(getListLinks()[0]).toEqual({ label: 'All Posts', href: '/#posts' });
	});

	it('should lead to each section once, at its list', () => {
		expect(getListLinks()).toHaveLength(getSections().length + 1);
		expect(getListLinks()).toContainEqual({ label: 'Poems', href: '/poems#posts' });
	});
});
