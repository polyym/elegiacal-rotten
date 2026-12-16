import type { Post } from './posts';

/**
 * Finds the posts whose title, extract or text holds the query, ignoring case,
 * line breaks and the difference between curly and straight quotes.
 * @param posts - The posts to search, in the order to keep
 * @param query - What the visitor typed. Space around it is ignored
 * @returns Every post when the query is blank
 */
export function searchPosts(posts: readonly Post[], query: string): readonly Post[] {
	const needle = normalise(query);
	if (needle === '') {
		return posts;
	}
	return posts.filter((post) =>
		[post.title, post.excerpt, post.body].some((text) => normalise(text).includes(needle))
	);
}

// A line break in a poem looks like a space on a narrow screen, and a phone
// keyboard may type a curly apostrophe where the text has a straight one
function normalise(text: string): string {
	return text
		.replaceAll(/\s+/g, ' ')
		.replaceAll(/[‘’]/g, "'")
		.replaceAll(/[“”]/g, '"')
		.trim()
		.toLocaleLowerCase('en-GB');
}
