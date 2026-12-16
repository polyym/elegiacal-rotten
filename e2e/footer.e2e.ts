import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { AUTHOR, FOOTER_ITEMS, RESOURCES_ID, SITE_NAME } from '@/lib/site';
import { lineCount, TOUCH_TARGET_PX } from './measure';

// The narrowest width WCAG asks a page to fit, where the names must still sit on one line
const NARROW_VIEWPORT = { width: 320, height: 800 };

// The name in sight is far wider than this; a visually hidden one is 1px
const NAME_MIN_WIDTH = 100;

// The phone bar's name: 1.125rem, or 1rem below 360px
const NAME_FONT_SIZE = '18px';
const NARROW_NAME_FONT_SIZE = '16px';

function footerNav(page: Page): Locator {
	return page.getByRole('contentinfo').getByRole('navigation', { name: 'Footer' });
}

/**
 * Checks that the phone bar's home link shows the site name in sight, at the
 * given size, level with the logo and to its right.
 */
async function expectNameBesideLogo(page: Page, fontSize: string): Promise<void> {
	const home = page.getByRole('navigation', { name: 'Main' }).getByRole('link', {
		name: SITE_NAME,
		exact: true
	});
	const name = home.getByText(SITE_NAME, { exact: true });
	await expect(name).toBeVisible();
	await expect(name).toHaveCSS('font-size', fontSize);
	const nameBox = await name.boundingBox();
	const logoBox = await home.locator('img').boundingBox();
	expect(nameBox?.width ?? 0).toBeGreaterThan(NAME_MIN_WIDTH);
	const logoRight = (logoBox?.x ?? Infinity) + (logoBox?.width ?? 0);
	expect(nameBox?.x ?? 0).toBeGreaterThanOrEqual(logoRight);
	// Its middle is within the logo's height, so it sits beside the logo, not under it
	const nameMiddle = (nameBox?.y ?? 0) + (nameBox?.height ?? 0) / 2;
	expect(nameMiddle).toBeGreaterThan(logoBox?.y ?? Infinity);
	expect(nameMiddle).toBeLessThan((logoBox?.y ?? 0) + (logoBox?.height ?? 0));
}

test.describe('the footer', () => {
	test('links to each page and to the support services', async ({ page }) => {
		for (const item of FOOTER_ITEMS) {
			await page.goto('/');
			// Read as an address on this site, to split the path from any #part
			const target = new URL(item.href, page.url());
			await footerNav(page).getByRole('link', { name: item.label, exact: true }).click();
			await expect(page).toHaveURL(
				(url) => url.pathname === target.pathname && url.hash === target.hash
			);
			await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
		}
	});

	test('opens a page at its top, with the keyboard at the start of it', async ({ page }) => {
		await page.goto('/');
		await footerNav(page).getByRole('link', { name: 'Privacy', exact: true }).click();
		await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
		// The footer stays in place between pages, and would keep the keyboard below the new one
		await expect(page.getByRole('main')).toBeFocused();
	});

	test('leads to the support services in view, and takes the keyboard there', async ({ page }) => {
		await page.goto('/about');
		await footerNav(page).getByRole('link', { name: 'Need support?', exact: true }).click();
		await expect(page.getByRole('heading', { name: 'If you are struggling' })).toBeInViewport();
		await expect(page.locator(`#${RESOURCES_ID}`)).toBeFocused();
	});

	test('gives 2021 as the year, as the Wix site did', async ({ page }) => {
		await page.goto('/');
		await expect(page.getByRole('contentinfo')).toContainText(
			`©2021 by ${SITE_NAME}; ${AUTHOR.name}.`
		);
	});

	test.describe('on a touch screen', () => {
		test.skip(({ hasTouch }) => !hasTouch, 'A mouse keeps the compact links');

		test('gives the name and each link room for a finger', async ({ page }) => {
			await page.goto('/');
			const footer = page.getByRole('contentinfo');
			const targets = [
				footer.getByRole('link', { name: SITE_NAME, exact: true }),
				...FOOTER_ITEMS.map((item) =>
					footerNav(page).getByRole('link', { name: item.label, exact: true })
				)
			];
			for (const target of targets) {
				const box = await target.boundingBox();
				expect(box?.width ?? 0).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
				expect(box?.height ?? 0).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
			}
		});
	});

	test.describe('on a narrow screen', () => {
		test.use({ viewport: NARROW_VIEWPORT });

		test('keeps the name on one line', async ({ page }) => {
			await page.goto('/');
			const name = page
				.getByRole('contentinfo')
				.getByRole('link', { name: SITE_NAME, exact: true });
			expect(await lineCount(name)).toBe(1);
		});
	});
});

test.describe('the header on a phone', () => {
	test.skip(({ isMobile }) => !isMobile, 'Wider screens show the name in the full bar');

	test('shows the site name beside the logo', async ({ page }) => {
		await page.goto('/about');
		await expectNameBesideLogo(page, NAME_FONT_SIZE);
	});

	test.describe('on a narrow screen', () => {
		test.use({ viewport: NARROW_VIEWPORT });

		test('keeps the name on one line beside the menu button', async ({ page }) => {
			await page.goto('/');
			await expectNameBesideLogo(page, NARROW_NAME_FONT_SIZE);
			const home = page.getByRole('navigation', { name: 'Main' }).getByRole('link', {
				name: SITE_NAME,
				exact: true
			});
			expect(await lineCount(home.getByText(SITE_NAME, { exact: true }))).toBe(1);
			await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeInViewport({
				ratio: 1
			});
		});
	});
});
