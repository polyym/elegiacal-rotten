import { expect, test } from '@playwright/test';
import { getPosts } from '@/lib/posts';
import { expectNoViolations } from './audit';
import { TOUCH_TARGET_PX } from './measure';

// Written out rather than worked out with the search itself, which is what is tested
const QUERY = 'trilogy';
const QUERY_TITLES = [
	'An almost deadly trilogy part three; In Sanity.',
	'An almost deadly trilogy part two; The Question of Time.',
	'An almost deadly trilogy part one; In Chaos.'
];
const NO_MATCH = 'nothing matches this';
// One word, far wider than a small phone when set on one line
const LONG_WORD = 'w'.repeat(60);
const SMALL_PHONE = { width: 360, height: 740 };

test.describe('searching the posts', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('filters as you type and says when nothing matches', async ({ page }) => {
		const allPosts = page.locator('#posts');
		const titles = allPosts.getByRole('article').getByRole('heading');
		await allPosts.getByRole('button', { name: 'Search posts' }).click();
		const box = page.getByRole('searchbox', { name: 'Search posts' });
		await expect(box).toBeFocused();

		await box.fill(QUERY);
		await expect(titles).toHaveText(QUERY_TITLES);
		await expectNoViolations(page);

		await box.fill(NO_MATCH);
		await expect(titles).toHaveCount(0);
		await expect(allPosts.getByText(`No posts match “${NO_MATCH}”.`)).toBeVisible();
		await expectNoViolations(page);
	});

	test('Escape clears the search and gives focus back to its button', async ({ page }) => {
		const allPosts = page.locator('#posts');
		const toggle = allPosts.getByRole('button', { name: 'Search posts' });
		await toggle.click();
		await page.getByRole('searchbox', { name: 'Search posts' }).fill(QUERY);

		await page.keyboard.press('Escape');
		await expect(page.getByRole('searchbox')).toHaveCount(0);
		await expect(toggle).toBeFocused();
		await expect(allPosts.getByRole('article')).toHaveCount(getPosts().length);
	});
});

test.describe('searching on a small phone', () => {
	test.use({ viewport: SMALL_PHONE });

	test('a long word that matches nothing wraps instead of widening the page', async ({ page }) => {
		await page.goto('/');
		await page.locator('#posts').getByRole('button', { name: 'Search posts' }).click();
		await page.getByRole('searchbox', { name: 'Search posts' }).fill(LONG_WORD);
		await expect(page.getByText(`No posts match “${LONG_WORD}”.`)).toBeVisible();
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow).toBe(0);
	});
});

test.describe('searching on a touch screen', () => {
	test.skip(({ hasTouch }) => !hasTouch, 'A mouse keeps the compact field');

	test('gives the open field room for a finger', async ({ page }) => {
		await page.goto('/poems');
		await page.locator('#posts').getByRole('button', { name: 'Search posts' }).click();
		const box = await page.getByRole('searchbox', { name: 'Search posts' }).boundingBox();
		expect(box?.height ?? 0).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
	});
});
