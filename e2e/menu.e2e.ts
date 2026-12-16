import type { Locator, Page } from '@playwright/test';
import { devices, expect, test } from '@playwright/test';
import { SITE_NAME } from '@/lib/site';
import { must } from '@/lib/testing';
import { expectNoViolations, settle } from './audit';
import { TOUCH_TARGET_PX } from './measure';

// A phone's width, at which the bar shows the menu button
const PHONE = { width: 390, height: 844 };

// WCAG 2.2 asks 3:1 between an icon that names a control and what is around it (1.4.11)
const ICON_CONTRAST = 3;

// The red, green and blue of a colour as the browser reports it, such as 'rgb(9, 9, 11)'
const RGB_PATTERN = /^rgba?\((\d+), (\d+), (\d+)/;
// What red, green and blue each give to a colour's relative luminance, as WCAG 2.2 defines it
const LUMINANCE_WEIGHTS = [0.2126, 0.7152, 0.0722];

// The footer repeats the page links, so each one is looked for in the main navigation only
function mainNav(page: Page): Locator {
	return page.getByRole('navigation', { name: 'Main' });
}

/** Gives a colour's relative luminance as WCAG 2.2 defines it, from 0 for black to 1 for white. */
function luminance(colour: string): number {
	const channels = RGB_PATTERN.exec(colour);
	if (channels === null) {
		throw new Error(`Not a colour the test can read: ${colour}`);
	}
	let total = 0;
	for (const [index, weight] of LUMINANCE_WEIGHTS.entries()) {
		const value = Number(channels[index + 1]) / 255;
		total += weight * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
	}
	return total;
}

/** Gives the contrast ratio of two colours as WCAG 2.2 defines it, from 1 to 21. */
function contrastRatio(first: string, second: string): number {
	const lighter = Math.max(luminance(first), luminance(second));
	const darker = Math.min(luminance(first), luminance(second));
	return (lighter + 0.05) / (darker + 0.05);
}

test.describe('the menu on a phone', () => {
	test.skip(({ isMobile }) => !isMobile, 'Wider screens show the links in the bar');

	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('opens, then closes with Escape and gives focus back', async ({ page }) => {
		const toggle = page.getByRole('button', { name: 'Menu', exact: true });
		const about = mainNav(page).getByRole('link', { name: 'About', exact: true });
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(about).toBeHidden();

		await toggle.click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect(about).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(about).toBeHidden();
		await expect(toggle).toBeFocused();
	});

	test('closes from its own button', async ({ page }) => {
		const toggle = page.getByRole('button', { name: 'Menu', exact: true });
		await toggle.click();
		await page.getByRole('button', { name: 'Close menu' }).click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(toggle).toBeFocused();
	});

	test('passes the accessibility audit while open', async ({ page }) => {
		await page.getByRole('button', { name: 'Menu', exact: true }).click();
		await expectNoViolations(page);
	});

	test('closes when the link home leads to another page', async ({ page }) => {
		await page.goto('/about');
		const toggle = page.getByRole('button', { name: 'Menu', exact: true });
		await toggle.click();
		// The logo has no text of its own, so the name beside it is the link's only name
		await mainNav(page).getByRole('link', { name: SITE_NAME, exact: true }).click();
		await expect(page).toHaveURL((url) => url.pathname === '/');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(mainNav(page).getByRole('link', { name: 'About', exact: true })).toBeHidden();
	});

	test('closes from the link home on the home page itself', async ({ page }) => {
		const toggle = page.getByRole('button', { name: 'Menu', exact: true });
		await toggle.click();
		await mainNav(page).getByRole('link', { name: SITE_NAME, exact: true }).click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	});

	test('is still closed on coming back to the page it was left open on', async ({ page }) => {
		const toggle = page.getByRole('button', { name: 'Menu', exact: true });
		await toggle.click();
		await page.locator('#posts').getByRole('article').getByRole('link').first().click();
		await expect(page).toHaveURL((url) => url.pathname.startsWith('/post/'));
		await page.goBack();
		await expect(page).toHaveURL((url) => url.pathname === '/');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	});

	test('closes when one of its links is followed', async ({ page }) => {
		const toggle = page.getByRole('button', { name: 'Menu', exact: true });
		await toggle.click();
		await mainNav(page).getByRole('link', { name: 'About', exact: true }).click();
		await expect(page).toHaveURL((url) => url.pathname === '/about');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	});
});

test.describe('the menu button under a mouse', () => {
	test.skip(({ hasTouch }) => hasTouch, 'A touch screen has no hover');
	test.use({ viewport: PHONE });

	test('stays clear against the page while the pointer is over it', async ({ page }) => {
		await page.goto('/');
		const toggle = page.getByRole('button', { name: 'Menu', exact: true });
		await toggle.hover();
		await settle(page);
		const icon = await toggle.evaluate((button) => getComputedStyle(button).color);
		const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
		expect(contrastRatio(icon, background)).toBeGreaterThanOrEqual(ICON_CONTRAST);
	});
});

test.describe('the main navigation on a touch tablet', () => {
	test.skip(({ isMobile }) => isMobile, 'The test makes its own tablet, so one project is enough');

	test('shows the full bar, with each link big enough for a finger and Home under the logo', async ({
		browser,
		baseURL
	}) => {
		const context = await browser.newContext({ ...devices['iPad Mini'], baseURL: must(baseURL) });
		const page = await context.newPage();
		await page.goto('/');
		await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeHidden();
		const links = await mainNav(page).getByRole('link').visible().all();
		expect(links.length).toBeGreaterThan(1);
		for (const link of links) {
			const box = await link.boundingBox();
			const name = await link.innerText();
			expect(box?.width ?? 0, `${name} is wide enough`).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
			expect(box?.height ?? 0, `${name} is tall enough`).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
		}
		// Home, the shortest link, keeps its text in line with the logo above it
		const logo = await mainNav(page)
			.getByRole('link', { name: SITE_NAME, exact: true })
			.boundingBox();
		const homeText = await mainNav(page)
			.getByRole('link', { name: 'Home', exact: true })
			.evaluate((link) => {
				const range = document.createRange();
				range.selectNodeContents(link);
				return range.getBoundingClientRect().left;
			});
		expect(homeText).toBeCloseTo(logo?.x ?? NaN, 0);
		await context.close();
	});
});
