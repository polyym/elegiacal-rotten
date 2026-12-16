import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { postPath } from '@/lib/post-format';
import { getPosts } from '@/lib/posts';
import { HOME_TITLE, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { expectNoViolations } from './audit';
import { SITE_PATHS } from './paths';

const UNKNOWN_PATH = '/no-such-page';

// The narrowest width WCAG asks a page to fit without scrolling sideways
const REFLOW_WIDTH = 320;
const REFLOW_HEIGHT = 800;

// An upright tablet, where the layout changes from the phone's
const TABLET_WIDTH = 768;

// A reader who sets the browser's text size to 32px, twice its own, on a phone, a small phone
// and the narrowest width WCAG asks for
const LARGE_TEXT_PX = 32;
const LARGE_TEXT_WIDTHS = [390, 360, REFLOW_WIDTH];

// next/image marks a picture drawn to fill its box, which is how every backdrop is drawn
const BACKDROP = 'img[data-nimg="fill"]';

/** How many pixels the page can scroll sideways */
async function sidewaysOverflow(page: Page): Promise<number> {
	return page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
}

/**
 * Collects what the browser reports as an error: a failed load, a script that
 * throws, or anything the content security policy blocks.
 * @param page - The page to watch
 * @param errorPage - A path that is meant to answer with an error status, so
 *   that the browser's report of that status for the page itself is expected
 */
function watchErrors(page: Page, errorPage?: string): string[] {
	const errors: string[] = [];
	page.on('console', (message) => {
		if (message.type() !== 'error') {
			return;
		}
		const isExpected =
			errorPage !== undefined &&
			new URL(message.location().url).pathname === errorPage &&
			message.text().startsWith('Failed to load resource');
		if (!isExpected) {
			errors.push(message.text());
		}
	});
	page.on('pageerror', (error) => {
		errors.push(error.message);
	});
	return errors;
}

for (const path of SITE_PATHS) {
	test.describe(path, () => {
		test('loads with one main heading and no errors', async ({ page }) => {
			const errors = watchErrors(page);
			const response = await page.goto(path);
			expect(response?.status()).toBe(200);
			// The title names the site exactly once: the home page's holds the name in its own words
			expect((await page.title()).split(SITE_NAME), 'the site named once').toHaveLength(2);
			await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
			// Links fetch their pages' data once they scroll into view
			await page.waitForLoadState('networkidle');
			expect(errors).toEqual([]);
			expect(await sidewaysOverflow(page)).toBe(0);
		});

		test('passes the accessibility audit', async ({ page }) => {
			await page.goto(path);
			await expectNoViolations(page);
		});

		test('sets each section heading in sight in the display face', async ({ page }) => {
			await page.goto(path);
			const headings = await page
				.locator('h2')
				.visible()
				.evaluateAll((elements) =>
					elements.map((element) => ({
						text: element.textContent.trim(),
						fontFamily: getComputedStyle(element).fontFamily
					}))
				);
			for (const heading of headings) {
				expect(heading.fontFamily, heading.text).toContain('Courier New');
			}
		});

		test('shows no photograph behind the text in forced colours', async ({ page }) => {
			await page.emulateMedia({ forcedColors: 'active', colorScheme: 'light' });
			await page.goto(path);
			const backdrops = await page.locator(BACKDROP).all();
			expect(backdrops.length, 'a backdrop on the page').toBeGreaterThan(0);
			for (const backdrop of backdrops) {
				await expect(backdrop).toBeHidden();
			}
			const withPicture = await page.evaluate(() =>
				[...document.querySelectorAll('*')]
					.filter((element) => getComputedStyle(element).backgroundImage.includes('url('))
					.map((element) => element.className)
			);
			expect(withPicture).toEqual([]);
		});
	});
}

test.describe('an unknown path', () => {
	test('answers 404 with no errors and passes the audit', async ({ page }) => {
		const errors = watchErrors(page, UNKNOWN_PATH);
		const response = await page.goto(UNKNOWN_PATH);
		expect(response?.status()).toBe(404);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('404');
		await expectNoViolations(page);
		await page.waitForLoadState('networkidle');
		expect(errors).toEqual([]);
	});

	test('has a way home', async ({ page }) => {
		await page.goto(UNKNOWN_PATH);
		await page.getByRole('link', { name: `Return to ${SITE_NAME}` }).click();
		await expect(page).toHaveURL((url) => url.pathname === '/');
	});

	test('offers every poem', async ({ page }) => {
		await page.goto(UNKNOWN_PATH);
		const poems = page.getByRole('region', { name: 'Or read a poem' });
		for (const poem of getPosts('poem')) {
			await expect(poems.getByRole('link', { name: poem.title, exact: true })).toHaveAttribute(
				'href',
				postPath(poem.id)
			);
		}
	});
});

test('Short Stories goes to the home page until a story exists', async ({ page }) => {
	test.skip(getPosts('story').length > 0, 'Short Stories has its own page once a story exists');
	for (const path of ['/short-stories', '/short-stories/']) {
		await page.goto(path);
		await expect(page).toHaveURL((url) => url.pathname === '/');
	}
});

test("gives the home page the site's description as its title and description", async ({
	page
}) => {
	await page.goto('/');
	await expect(page).toHaveTitle(HOME_TITLE);
	await expect(page.locator('meta[name="description"]')).toHaveAttribute(
		'content',
		SITE_DESCRIPTION
	);
});

test('gives the home page its own address in link previews', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', SITE_URL);
});

test('runs no inline script but its own', async ({ page }) => {
	await page.goto('/');
	const blocked = page.waitForEvent('console', (message) =>
		message.text().includes('Content Security Policy')
	);
	await page.evaluate(() => {
		const script = document.createElement('script');
		script.textContent = "document.documentElement.dataset.injected = 'true'";
		document.body.append(script);
	});
	await blocked;
	await expect(page.locator('html')).not.toHaveAttribute('data-injected');
});

test('the main navigation marks the page you are on', async ({ page, isMobile }) => {
	await page.goto('/about');
	if (isMobile) {
		await page.getByRole('button', { name: 'Menu', exact: true }).click();
	}
	const nav = page.getByRole('navigation', { name: 'Main' });
	await expect(nav.getByRole('link', { name: 'About', exact: true })).toHaveAttribute(
		'aria-current',
		'page'
	);
	await expect(nav.getByRole('link', { name: 'Home', exact: true })).not.toHaveAttribute(
		'aria-current'
	);
});

for (const width of [REFLOW_WIDTH, TABLET_WIDTH]) {
	test.describe(`at ${String(width)} pixels wide`, () => {
		test.use({ viewport: { width, height: REFLOW_HEIGHT } });

		for (const path of [...SITE_PATHS, UNKNOWN_PATH]) {
			test(`${path} does not scroll sideways`, async ({ page }) => {
				await page.goto(path);
				expect(await sidewaysOverflow(page)).toBe(0);
			});
		}
	});
}

for (const width of LARGE_TEXT_WIDTHS) {
	test.describe(`at ${String(width)} pixels wide with the text at ${String(LARGE_TEXT_PX)}px`, () => {
		test.skip(({ isMobile }) => !isMobile, 'A phone width, which the phone project covers');
		test.use({ viewport: { width, height: REFLOW_HEIGHT } });

		test.beforeEach(async ({ page }) => {
			// The browser's own text size setting, which a page cannot set for itself
			const session = await page.context().newCDPSession(page);
			await session.send('Page.setFontSizes', { fontSizes: { standard: LARGE_TEXT_PX } });
		});

		for (const path of [...SITE_PATHS, UNKNOWN_PATH]) {
			test(`${path} does not scroll sideways`, async ({ page }) => {
				await page.goto(path);
				await expect(page.locator('html')).toHaveCSS('font-size', `${String(LARGE_TEXT_PX)}px`);
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			});
		}

		test('the open search does not scroll the page sideways', async ({ page }) => {
			await page.goto('/poems');
			await page.getByRole('button', { name: 'Search posts' }).click();
			await expect(page.getByRole('searchbox', { name: 'Search posts' })).toBeVisible();
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		});
	});
}
