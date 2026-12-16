import type { Post } from './posts';
import { describe, expect, it } from 'vitest';
import { searchPosts } from './search';

function post(id: number, title: string, body = 'Words', excerpt = 'An extract'): Post {
	return {
		id,
		kind: 'poem',
		title,
		publishedOn: '2021-06-28',
		cover: '/Images/cover.jpg',
		excerpt,
		body
	};
}

// In neither id nor title order, so that a search that sorted would show
const POSTS = [
	post(1, 'Past'),
	post(3, 'Hair fall'),
	post(2, 'In Chaos', 'Heart shattered by she')
];

describe('searchPosts', () => {
	it('should match a title whatever its case', () => {
		expect(searchPosts(POSTS, 'HAIR').map((p) => p.id)).toEqual([3]);
	});

	it('should match words inside the text', () => {
		expect(searchPosts(POSTS, 'shattered').map((p) => p.id)).toEqual([2]);
	});

	it('should match words in the extract alone', () => {
		const posts = [...POSTS, post(4, 'Untitled', 'Words', 'A quiet harbour')];
		expect(searchPosts(posts, 'harbour').map((p) => p.id)).toEqual([4]);
	});

	it('should keep the order of the posts given', () => {
		expect(searchPosts(POSTS, 'a').map((p) => p.id)).toEqual([1, 3, 2]);
	});

	it('should match a phrase across a line break', () => {
		const posts = [post(1, 'Untitled', 'behind the door, through the\nhallway')];
		expect(searchPosts(posts, 'through the hallway')).toEqual(posts);
		expect(searchPosts(posts, 'through  the  hallway')).toEqual(posts);
	});

	it('should treat curly and straight quotes as the same', () => {
		const straight = [post(1, 'Untitled', "it won't be a burden")];
		const curly = [post(2, 'Untitled', '“it won’t be”')];
		expect(searchPosts(straight, 'won’t')).toEqual(straight);
		expect(searchPosts(curly, "won't")).toEqual(curly);
		expect(searchPosts(curly, '"it won')).toEqual(curly);
	});

	it('should ignore space around the query', () => {
		expect(searchPosts(POSTS, '  past ').map((p) => p.id)).toEqual([1]);
	});

	it('should return every post for a blank query', () => {
		expect(searchPosts(POSTS, ' '.repeat(3))).toEqual(POSTS);
	});

	it('should return nothing when no post matches', () => {
		expect(searchPosts(POSTS, 'qwertyzzz')).toEqual([]);
	});
});
