import type { PostEntry } from '@/lib/posts';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { POEMS } from './poems';
import { STORIES } from './stories';

// These tests read the real content, so that a mistake in a new entry fails
// the build before it reaches the site.

const ENTRIES: readonly PostEntry[] = [...POEMS, ...STORIES];
const PUBLIC_DIR = join(import.meta.dirname, '..', '..', 'public');
// A calendar day written as YYYY-MM-DD
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
// A line that goes on from the one before: it starts with a small letter
const RUN_ON_LINE = /^\s*\p{Ll}/u;

/** Checks a day is real and not in the future. */
function expectRealDay(isoDay: string): void {
	expect(isoDay).toMatch(ISO_DAY);
	const day = new Date(`${isoDay}T00:00:00Z`);
	expect(day.toISOString().slice(0, 10)).toBe(isoDay);
	expect(day.getTime()).toBeLessThanOrEqual(Date.now());
}

/** Tells whether a path under public/ exists with exactly this spelling, capitals included. */
function existsExactly(publicPath: string): boolean {
	const parts = publicPath.split('/').filter((part) => part !== '');
	let folder = PUBLIC_DIR;
	for (const part of parts) {
		if (!readdirSync(folder).includes(part)) {
			return false;
		}
		folder = join(folder, part);
	}
	return true;
}

describe('content', () => {
	it('should give every post its own id, a whole number from 1', () => {
		const ids = ENTRIES.map((entry) => entry.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(ids.every((id) => Number.isSafeInteger(id) && id >= 1)).toBe(true);
	});

	// The id stands for the order of publication, so a later id never has an earlier day
	it('should never give a later post an earlier publication day', () => {
		const byId = ENTRIES.toSorted((a, b) => a.id - b.id);
		for (const [i, later] of byId.entries()) {
			const earlier = byId[i - 1];
			if (earlier !== undefined) {
				expect(later.publishedOn >= earlier.publishedOn, `post ${String(later.id)}`).toBe(true);
			}
		}
	});

	it('should number the parts of each series 1, 2, 3 and so on, with none missing', () => {
		const parts = new Map<string, number[]>();
		for (const { series } of ENTRIES) {
			if (series !== undefined) {
				parts.set(series.name, [...(parts.get(series.name) ?? []), series.part]);
			}
		}
		for (const [name, numbers] of parts) {
			expect(
				numbers.toSorted((a, b) => a - b),
				name
			).toEqual(numbers.map((_, i) => i + 1));
		}
	});

	for (const entry of ENTRIES) {
		describe(`post ${String(entry.id)}`, () => {
			it('should have a real publication day, not in the future', () => {
				expectRealDay(entry.publishedOn);
			});

			it('should have an update day, if any, that is real and after publication', () => {
				const { updatedOn } = entry;
				if (updatedOn === undefined) {
					return;
				}
				expectRealDay(updatedOn);
				expect(updatedOn > entry.publishedOn).toBe(true);
			});

			// A verse line broken in two reads as two lines on a narrow screen
			it('should start no line of verse in the middle of a sentence', () => {
				const lines = entry.body.split('\n');
				const runOn = lines.filter(
					(line, i) => i > 0 && lines[i - 1]?.trim() !== '' && RUN_ON_LINE.test(line)
				);
				expect(runOn).toEqual([]);
			});

			it('should have an extract on one line', () => {
				expect(entry.excerpt).not.toContain('\n');
			});

			it('should have a cover that exists under public/, spelt exactly', () => {
				// An address from the site's root, as the pages use it
				expect(entry.cover).toMatch(/^\/[^/]/);
				expect(existsExactly(entry.cover)).toBe(true);
			});

			it('should have a title, an extract and a body', () => {
				expect(entry.title.trim()).toBe(entry.title);
				expect(entry.title).not.toBe('');
				expect(entry.excerpt.trim()).not.toBe('');
				expect(entry.body.trim()).not.toBe('');
			});
		});
	}
});
