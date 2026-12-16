import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { postPath } from '@/lib/post-format';
import { getPost, getPosts } from '@/lib/posts';
import { POST_BACKGROUND, SITE_URL } from '@/lib/site';
import { must } from '@/lib/testing';
import { expectNoViolations } from './audit';
import { lineCount, pixels, TOUCH_TARGET_PX } from './measure';

// Hair fall: long enough to run several screens past the first at any width
const LONG_POEM_ID = 4;
const LONG_POEM = postPath(LONG_POEM_ID);
const LONG_POEM_LAST_LINE = getPost(LONG_POEM_ID)?.body.trim().split('\n').at(-1)?.trim() ?? '';

const SCROLL_BY = 700;
const WIDE_SCREEN = { width: 1440, height: 900 };

// A common phone's width, at which a title may take three lines at most
const PHONE_SCREEN = { width: 390, height: 844 };
const MAX_TITLE_LINES = 3;

const BACKDROP_FILE = POST_BACKGROUND.split('/').at(-1) ?? '';

// What Share says when it could not copy, as in ShareButton.tsx
const NOT_COPIED = 'Could not copy the link';
// A minute of the page's time, far past how long "Link copied" stays
const LATER_MS = 60_000;
// Real time for the page to redraw after its clock has run on
const REDRAW_MS = 500;

/** Scrolls the window at once, past the page's smooth scrolling. */
async function scrollWindowTo(page: Page, top: number): Promise<void> {
	await page.evaluate((y) => {
		window.scrollTo({ top: y, behavior: 'instant' });
	}, top);
}

test('a post opened from a card starts at the top of the page', async ({ page }) => {
	await page.goto('/');
	await page.locator('#posts').getByRole('article').getByRole('link').first().click();
	await expect(page).toHaveURL((url) => url.pathname.startsWith('/post/'));
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	// The page before was scrolled down to the card
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test.describe('a long poem', () => {
	test.beforeEach(async ({ page, isMobile }) => {
		if (!isMobile) {
			await page.setViewportSize(WIDE_SCREEN);
		}
		await page.goto(LONG_POEM);
	});

	test('scrolls with the window while the photograph behind it stays still', async ({ page }) => {
		const backdrop = page.locator(`img[src*="${BACKDROP_FILE}"]`);
		await page.evaluate((by) => {
			window.scrollBy({ top: by, behavior: 'instant' });
		}, SCROLL_BY);

		expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
		expect(await backdrop.evaluate((image) => image.getBoundingClientRect().top)).toBe(0);
	});

	test('sits in the page, so scrolling the window reaches its last line', async ({ page }) => {
		const poem = page.getByRole('article').getByText(LONG_POEM_LAST_LINE);

		// A box between the poem and the page that scrolls on its own would trap
		// the poem, as the first version of the site did. The root and the body
		// hand their overflow to the window, so they are left out.
		const scrollBoxes = await poem.evaluate((element) => {
			const found: string[] = [];
			for (
				let node: Element | null = element;
				node !== null && node !== document.body;
				node = node.parentElement
			) {
				const { overflowX, overflowY } = getComputedStyle(node);
				if ([overflowX, overflowY].some((value) => value === 'auto' || value === 'scroll')) {
					found.push(node.tagName);
				}
			}
			return found;
		});
		expect(scrollBoxes).toEqual([]);

		// The last line box of the poem's text, in the page's own coordinates
		const lastLineBottom = await poem.evaluate((element) => {
			const range = document.createRange();
			range.selectNodeContents(element);
			const lines = [...range.getClientRects()];
			return (lines.at(-1)?.bottom ?? NaN) + window.scrollY;
		});
		const viewportHeight = await page.evaluate(() => window.innerHeight);
		const target = Math.ceil(lastLineBottom - viewportHeight);
		await scrollWindowTo(page, target);

		expect(await page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(target);
		const lastLine = await poem.evaluate((element) => {
			const range = document.createRange();
			range.selectNodeContents(element);
			const box = [...range.getClientRects()].at(-1);
			return { top: box?.top ?? NaN, bottom: box?.bottom ?? NaN };
		});
		expect(lastLine.top).toBeGreaterThanOrEqual(0);
		expect(lastLine.bottom).toBeLessThanOrEqual(viewportHeight);

		await expectNoViolations(page);
	});
});

test('Share copies the address where there is no share sheet', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.addInitScript(() => {
		Reflect.deleteProperty(Navigator.prototype, 'share');
	});
	await page.clock.install();
	await page.goto(LONG_POEM);

	await page.getByRole('button', { name: 'Share' }).click();
	await expect(page.getByRole('status')).toHaveText('Link copied');
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${SITE_URL}${LONG_POEM}`);
	await expectNoViolations(page);

	// It is news, so it goes once its time is up
	await page.clock.runFor(LATER_MS);
	await expect(page.getByRole('status')).toBeEmpty();
});

test('Share keeps saying so when it could not copy the address', async ({ page }) => {
	await page.addInitScript(() => {
		Reflect.deleteProperty(Navigator.prototype, 'share');
		Clipboard.prototype.writeText = () =>
			Promise.reject(
				new DOMException('The page may not write to the clipboard', 'NotAllowedError')
			);
	});
	await page.clock.install();
	await page.goto(LONG_POEM);

	await page.getByRole('button', { name: 'Share' }).click();
	const status = page.getByRole('status');
	await expect(status).toHaveText(NOT_COPIED);

	// Run the page's clock on past the time "Link copied" stays, give the page
	// a moment of real time to redraw, then read the message once
	await page.clock.runFor(LATER_MS);
	await page.waitForTimeout(REDRAW_MS);
	expect(await status.textContent()).toBe(NOT_COPIED);
	await expectNoViolations(page);
});

test('the links to other posts show the whole of each cover', async ({ page }) => {
	await page.goto(postPath(2));
	const thumbs = await page
		.getByRole('navigation', { name: 'Previous and next posts' })
		.locator('img')
		.all();
	expect(thumbs.length).toBe(2);
	for (const thumb of thumbs) {
		await expect(thumb).toHaveCSS('object-fit', 'contain');
	}
});

test('Recent Posts leaves out the poem being read', async ({ page }) => {
	const [newest, second] = getPosts().map((post) => postPath(post.id));
	await page.goto(must(newest));
	const recent = page.getByRole('region', { name: 'Recent Posts' });
	await expect(recent.locator('a[href^="/post/"]').first()).toHaveAttribute('href', must(second));
	await expect(recent.locator(`a[href="${must(newest)}"]`)).toHaveCount(0);
	await expectNoViolations(page);
});

test('the first poem leads on to the second and has nothing before it', async ({ page }) => {
	await page.goto('/post/1');
	const nav = page.getByRole('navigation', { name: 'Previous and next posts' });
	await expect(nav.getByRole('link', { name: /^Next/ })).toHaveAttribute('href', '/post/2');
	await expect(nav.getByRole('link', { name: /^Previous/ })).toHaveCount(0);
	await expectNoViolations(page);
});

test('a part of the trilogy names its series and marks itself among the parts', async ({
	page
}) => {
	await page.goto('/post/2');
	const series = page.getByRole('navigation', { name: 'An almost deadly trilogy' });
	await expect(series.getByText('Part two')).toHaveAttribute('aria-current', 'page');
	await expect(series.getByRole('link', { name: 'Part one' })).toHaveAttribute('href', '/post/1');
	await expect(series.getByRole('link', { name: 'Part three' })).toHaveAttribute('href', '/post/3');
	await expect(series.getByRole('link')).toHaveCount(2);
	await expectNoViolations(page);
});

test('a poem changed after it was published says when', async ({ page }) => {
	await page.goto('/post/1');
	const updated = page.getByRole('article').getByText(/^Updated/);
	await expect(updated).toHaveText('Updated May 22, 2021');
	await expect(updated.locator('time')).toHaveAttribute('datetime', '2021-05-22');
	await expectNoViolations(page);
});

test('the links around a poem are big enough for a finger', async ({ page }) => {
	await page.goto('/post/2');
	const targets = [
		page.getByRole('navigation', { name: 'Posts', exact: true }).getByRole('link'),
		page.getByRole('navigation', { name: 'An almost deadly trilogy' }).getByRole('link'),
		page.getByRole('navigation', { name: 'Previous and next posts' }).getByRole('link'),
		page.getByRole('link', { name: 'See All' }),
		page.getByRole('button', { name: 'Share' })
	];
	for (const target of targets) {
		const boxes = await target.evaluateAll((elements) =>
			elements.map((element) => {
				const { width, height } = element.getBoundingClientRect();
				return { name: element.textContent.trim(), width, height };
			})
		);
		expect(boxes.length).toBeGreaterThan(0);
		for (const box of boxes) {
			expect(box.width, `${box.name} is wide enough`).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
			expect(box.height, `${box.name} is tall enough`).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
		}
	}
});

test("every link to a list lands on the list, below its page's hero", async ({ page }) => {
	await page.goto('/post/2');
	const seeAll = page.getByRole('link', { name: 'See All' });
	const links = [
		...(await page.getByRole('navigation', { name: 'Posts', exact: true }).getByRole('link').all()),
		seeAll
	];
	expect(links.length).toBeGreaterThan(1);
	for (const link of links) {
		await expect(link).toHaveAttribute('href', /#posts$/);
	}
	await seeAll.click();
	await expect(page).toHaveURL((url) => url.pathname === '/' && url.hash === '#posts');
	await expect(page.locator('#posts-heading')).toBeInViewport();
	// A jump to the list leaves its top where the page's scroll padding ends
	const padding = await page.evaluate(
		() => getComputedStyle(document.documentElement).scrollPaddingBlockStart
	);
	await expect
		.poll(() => page.locator('#posts').evaluate((posts) => posts.getBoundingClientRect().top))
		.toBeCloseTo(pixels(padding), 0);
});

test.describe('on a wide screen', () => {
	test.use({ viewport: WIDE_SCREEN });

	test('Recent Posts is headed as it is on the home page', async ({ page }) => {
		const styleOn = async (path: string): Promise<string[]> => {
			await page.goto(path);
			return page.locator('#recent-heading').evaluate((heading) => {
				const { fontFamily, fontSize, letterSpacing } = getComputedStyle(heading);
				return [fontFamily, fontSize, letterSpacing];
			});
		};
		expect(await styleOn('/post/1')).toEqual(await styleOn('/'));
	});
});

test.describe(`at ${String(PHONE_SCREEN.width)} pixels wide`, () => {
	test.use({ viewport: PHONE_SCREEN });

	for (const post of getPosts()) {
		test(`the title of post ${String(post.id)} takes ${String(MAX_TITLE_LINES)} lines at most`, async ({
			page
		}) => {
			await page.goto(postPath(post.id));
			expect(await lineCount(page.getByRole('heading', { level: 1 }))).toBeLessThanOrEqual(
				MAX_TITLE_LINES
			);
		});
	}
});
