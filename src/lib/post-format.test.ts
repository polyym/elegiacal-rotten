import { afterEach, describe, expect, it, vi } from 'vitest';
import { countWords, formatPublishedOn, partName, postPath, readTimeMinutes } from './post-format';
import { WORDS_PER_MINUTE } from './constants';

// One zone behind UTC and one far ahead of it: midnight UTC falls on the day
// before in the first, and a date read as local time moves in the second
const TIME_ZONES = ['America/Los_Angeles', 'Pacific/Kiritimati'];
const ZONE_AT_START = process.env.TZ;

afterEach(() => {
	if (ZONE_AT_START === undefined) {
		delete process.env.TZ;
	} else {
		process.env.TZ = ZONE_AT_START;
	}
});

describe('countWords', () => {
	it('should count words separated by any white space', () => {
		expect(countWords(' one two\tthree\n\nfour ')).toBe(4);
	});

	it('should return 0 for a blank text', () => {
		expect(countWords('  \n ')).toBe(0);
	});
});

describe('readTimeMinutes', () => {
	it('should give one minute for a short text', () => {
		expect(readTimeMinutes('a few words')).toBe(1);
	});

	it('should round to the nearest minute', () => {
		expect(readTimeMinutes('word '.repeat(WORDS_PER_MINUTE * 1.5 - 1))).toBe(1);
		expect(readTimeMinutes('word '.repeat(WORDS_PER_MINUTE * 1.5))).toBe(2);
	});

	it('should give a whole minute for exactly a minute of words', () => {
		expect(readTimeMinutes('word '.repeat(WORDS_PER_MINUTE * 2))).toBe(2);
	});
});

describe('formatPublishedOn', () => {
	it('should write the day as the site shows it', () => {
		expect(formatPublishedOn('2021-06-28')).toBe('Jun 28, 2021');
	});

	// The date format is made when the module loads, so each zone loads it afresh
	it.each(TIME_ZONES)('should keep the first of a month on its own day in %s', async (zone) => {
		process.env.TZ = zone;
		vi.resetModules();
		const zoned = await import('./post-format');
		expect(zoned.formatPublishedOn('2021-05-01')).toBe('May 1, 2021');
		expect(zoned.formatPublishedOn('2021-12-31')).toBe('Dec 31, 2021');
	});
});

describe('postPath', () => {
	it('should give the address the post page is built at', () => {
		expect(postPath(4)).toBe('/post/4');
	});
});

describe('partName', () => {
	it('should name a part in words', () => {
		expect(partName(1)).toBe('Part one');
		expect(partName(3)).toBe('Part three');
		expect(partName(10)).toBe('Part ten');
	});

	it('should name a part past ten in figures', () => {
		expect(partName(11)).toBe('Part 11');
	});
});
