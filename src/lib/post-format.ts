// How a post's details are written on the page. This file must not import the
// content: the cards run in the browser, and anything they import is sent there.
import type { PostKind } from './posts';
import { WORDS_PER_MINUTE } from './constants';

/** What each kind of post is called on its card */
export const KIND_LABELS: Readonly<Record<PostKind, string>> = { poem: 'Poem', story: 'Story' };

// A part is named in words, as the titles name it
const PART_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'UTC'
});

/** Counts the words in a text, as runs of anything but white space. A blank text has none. */
export function countWords(text: string): number {
	const trimmed = text.trim();
	return trimmed === '' ? 0 : trimmed.split(/\s+/).length;
}

/** Estimates the minutes a text takes to read, to the nearest minute and never less than one, as the Wix site did. */
export function readTimeMinutes(text: string): number {
	return Math.max(1, Math.round(countWords(text) / WORDS_PER_MINUTE));
}

/**
 * Writes a publication date as the site shows it, for example "Jun 28, 2021".
 * @param isoDate - A day as YYYY-MM-DD, read as a calendar day with no time zone
 */
export function formatPublishedOn(isoDate: string): string {
	return DATE_FORMAT.format(new Date(`${isoDate}T00:00:00Z`));
}

/** Gives a post's address on the site, /post/<id>. */
export function postPath(id: number): string {
	return `/post/${String(id)}`;
}

/** Names a part of a series in words, for example "Part two". A part past ten is named in figures. */
export function partName(part: number): string {
	return `Part ${PART_WORDS[part - 1] ?? String(part)}`;
}
