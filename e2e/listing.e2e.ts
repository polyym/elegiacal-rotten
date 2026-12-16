import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { postPath } from '@/lib/post-format';
import { getPosts, getSections } from '@/lib/posts';
import { must } from '@/lib/testing';
import { expectNoViolations, settle } from './audit';
import { lineCount, pixels } from './measure';

const PHONE = { width: 390, height: 844 };
const WIDE = { width: 1440, height: 900 };

// The first width of each step of the hero's layout from 40rem (640px). Within
// a step the narrowest width leaves the site's name the least room on its line.
const ONE_LINE_NAME_WIDTHS = [640, 768, 1024];

// A page that lists its posts as poem cards
const POEM_LIST = `/${must(getSections()[0]).slug}`;

// A title that, filling each line before starting the next, leaves its last word alone at 1440px
const UNEVEN_TITLE = 'A Rhetoricians dream; Past.';

/** Each page that lists posts, the name of its link in the bar and the posts it lists */
const LISTS = [
	{ path: '/', label: 'All Posts', posts: getPosts() },
	...getSections().map((section) => ({
		path: `/${section.slug}`,
		label: section.label,
		posts: getPosts(section.kind)
	}))
];

/** The strip of the newest posts between the hero and the list */
function recentPosts(page: Page): Locator {
	return page.locator('section').filter({ has: page.locator('#recent-heading') });
}

/** Where an element is on the page, failing the test if it is not drawn */
async function boxOf(
	locator: Locator
): Promise<{ x: number; y: number; width: number; height: number }> {
	const box = await locator.boundingBox();
	if (box === null) {
		throw new Error('The element is not drawn');
	}
	return box;
}

/** How far below a card's title its rule starts */
async function gapToRule(title: Locator, rule: Locator): Promise<number> {
	const titleBox = await boxOf(title);
	const ruleBox = await boxOf(rule);
	return ruleBox.y - (titleBox.y + titleBox.height);
}

for (const list of LISTS) {
	test.describe(`${list.path} on a phone`, () => {
		test.use({ viewport: PHONE });

		test('hides the recent posts and starts the list with the newest post', async ({ page }) => {
			await page.goto(list.path);
			await expect(recentPosts(page)).toHaveCount(1);
			await expect(recentPosts(page)).toBeHidden();
			const firstTitle = page.locator('#posts').getByRole('article').first().getByRole('heading');
			await expect(firstTitle).toHaveText(list.posts[0]?.title ?? 'the newest post');
			await expectNoViolations(page);
		});
	});

	test.describe(`${list.path} on a wide screen`, () => {
		test.use({ viewport: WIDE });

		test('shows the recent posts and the list, each under its own heading', async ({ page }) => {
			await page.goto(list.path);
			await expect(recentPosts(page)).toBeVisible();
			for (const heading of [
				page.getByRole('heading', { level: 2, name: 'Recent Posts' }),
				page.getByRole('heading', { level: 2, name: list.label })
			]) {
				await expect(heading).toBeVisible();
				// A visually hidden heading also counts as visible, but it is drawn 1px tall
				const { height, fontSize } = await heading.evaluate((element) => ({
					height: element.getBoundingClientRect().height,
					fontSize: getComputedStyle(element).fontSize
				}));
				expect(height).toBeGreaterThanOrEqual(pixels(fontSize));
			}
			await expectNoViolations(page);
		});
	});

	test(`${list.path} underlines its own link in the bar, and every link leads to a list`, async ({
		page
	}) => {
		await page.goto(list.path);
		const bar = page.getByRole('navigation', { name: 'Posts' });
		for (const other of LISTS) {
			const link = bar.getByRole('link', { name: other.label, exact: true });
			await expect(link).toHaveAttribute('href', `${other.path}#posts`);
			if (other === list) {
				await expect(link).toHaveAttribute('aria-current', 'page');
				await expect(link).toHaveCSS('text-decoration', /underline/);
			} else {
				await expect(link).not.toHaveAttribute('aria-current');
			}
		}
	});

	test(`a title on ${list.path} opens its post`, async ({ page }) => {
		const newest = must(list.posts[0]);
		await page.goto(list.path);
		await page.locator('#posts').getByRole('link', { name: newest.title, exact: true }).click();
		await expect(page).toHaveURL((url) => url.pathname === postPath(newest.id));
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(newest.title);
		// Its own words, from the last line, which no list shows
		const lastLine = must(newest.body.trim().split('\n').at(-1)).trim();
		await expect(page.getByRole('article').first()).toContainText(lastLine);
	});

	test.describe(`${list.path} where the column is wider than a card`, () => {
		test.use({ viewport: { width: 600, height: 900 } });

		test("keeps the first post on the column's left edge, under the list's heading", async ({
			page
		}) => {
			await page.goto(list.path);
			await settle(page);
			const heading = await boxOf(page.locator('#posts-heading'));
			const first = await boxOf(page.locator('#posts').getByRole('article').first());
			expect(first.x).toBeCloseTo(heading.x, 0);
		});
	});

	test.describe(`${list.path} with the text at 150%`, () => {
		test.use({ viewport: { width: 768, height: 1024 } });

		test('keeps the text inside each card and the buttons inside the hero', async ({ page }) => {
			await page.goto(list.path);
			// As a reader's larger default text size would: the type is in rem
			await page.evaluate(() => {
				document.documentElement.style.fontSize = '150%';
			});
			await settle(page);
			const cards = await page.getByRole('article').all();
			expect(cards.length).toBeGreaterThan(0);
			for (const card of cards) {
				const spill = await card.evaluate((article) => {
					const bottom = article.getBoundingClientRect().bottom;
					const inside = [...article.querySelectorAll('*')].map(
						(element) => element.getBoundingClientRect().bottom
					);
					return Math.max(bottom, ...inside) - bottom;
				});
				expect(spill).toBeLessThan(1);
			}
			const hero = await boxOf(
				page.locator('section').filter({ has: page.getByRole('heading', { level: 1 }) })
			);
			for (const button of [
				page.locator('a[href="#posts"]'),
				page.getByRole('link', { name: 'Reach Out' })
			]) {
				const box = await boxOf(button);
				expect(box.y + box.height).toBeLessThanOrEqual(hero.y + hero.height);
			}
		});
	});

	test(`the ${list.label} link in the bar opens its page at the list`, async ({ page }) => {
		// Starts from another list where there is one
		const start = list.path === '/' ? (LISTS.at(-1)?.path ?? '/') : '/';
		await page.goto(start);
		await page
			.getByRole('navigation', { name: 'Posts' })
			.getByRole('link', { name: list.label, exact: true })
			.click();
		await expect(page).toHaveURL((url) => url.pathname === list.path && url.hash === '#posts');
		await expect(page.locator('#posts-heading')).toBeInViewport();
		// A jump to the list leaves its top where the page's scroll padding ends
		const padding = await page.evaluate(
			() => getComputedStyle(document.documentElement).scrollPaddingBlockStart
		);
		await expect
			.poll(() => page.locator('#posts').evaluate((posts) => posts.getBoundingClientRect().top))
			.toBeCloseTo(pixels(padding), 0);
	});
}

test.describe('the hero buttons under a mouse', () => {
	test.skip(({ hasTouch }) => hasTouch, 'A touch screen has no hover');

	test('fade as on the Wix site: the filled one thins, the outlined one fills', async ({
		page
	}) => {
		await page.goto('/');
		const hero = page.getByRole('main');
		const filled = hero.getByRole('link', { name: 'Poems', exact: true }).first();
		const outlined = hero.getByRole('link', { name: 'Reach Out', exact: true });

		await filled.hover();
		await settle(page);
		// The fill at 60%, so the photograph shows through it
		await expect(filled).toHaveCSS('background-color', /0\.6\)$/);

		await outlined.hover();
		await settle(page);
		await expect(outlined).toHaveCSS('background-color', 'rgb(255, 255, 255)');
		await expect(outlined).toHaveCSS('color', 'rgb(24, 24, 27)');
	});
});

test('the two hero buttons are the same height', async ({ page }) => {
	await page.goto('/');
	const jump = await page.locator('a[href="#posts"]').boundingBox();
	const reach = await page.getByRole('link', { name: 'Reach Out' }).boundingBox();
	expect(jump?.height).toBeGreaterThan(0);
	expect(jump?.height).toBe(reach?.height);
});

test.describe('the kind of each post', () => {
	test.use({ viewport: WIDE });

	test('is not named on any card while every post is a poem', async ({ page }) => {
		test.skip(getPosts('story').length > 0, 'Cards name their kind once there are stories');
		for (const list of LISTS) {
			await page.goto(list.path);
			await expect(page.getByRole('article').first()).toBeVisible();
			await expect(page.getByRole('article').getByText('Poem', { exact: true })).toHaveCount(0);
		}
	});
});

test.describe('a card', () => {
	test.use({ viewport: WIDE });

	test("shows no opening lines: they are on the post's own page", async ({ page }) => {
		// Each list, and a post page for its Recent Posts
		const paths = [...LISTS.map((list) => list.path), postPath(must(getPosts()[0]).id)];
		for (const path of paths) {
			await page.goto(path);
			// A card is an article with a title of its own, an h3
			const cards = page.getByRole('article').filter({ has: page.locator('h3') });
			await expect(cards.first()).toBeVisible();
			const text = (await cards.allInnerTexts()).join('\n');
			for (const post of getPosts()) {
				const openingLine = must(post.excerpt.split(' / ', 1)[0]);
				expect(text, `${path} shows the opening of ${post.title}`).not.toContain(openingLine);
			}
		}
	});
});

test('every card shows the whole of its cover', async ({ page }) => {
	await page.goto(POEM_LIST);
	// The recent posts and the list: both kinds of card
	const cards = await page.locator('main article').all();
	expect(cards.length).toBeGreaterThan(getPosts('poem').length);
	for (const card of cards) {
		// The cover is the card's first picture
		await expect(card.locator('img').first()).toHaveCSS('object-fit', 'contain');
	}
});

test.describe('a poem card', () => {
	test('gives the whole card to its details, as tall as their text, in forced colours, which hide the cover', async ({
		page
	}) => {
		await page.emulateMedia({ forcedColors: 'active', colorScheme: 'light' });
		await page.goto(POEM_LIST);
		// The list's own cards, not the recent posts above it
		const cards = await page.locator('#posts').getByRole('article').all();
		expect(cards.length).toBeGreaterThan(0);
		for (const card of cards) {
			const whole = await boxOf(card);
			// The details are the panel around the title
			const details = await boxOf(card.getByRole('heading').locator('..'));
			expect(details.width).toBeCloseTo(whole.width, 0);
			expect(details.height).toBeCloseTo(whole.height, 0);
			// No empty space: the foot with the rule follows the title straight away
			const title = card.getByRole('heading');
			const titleBox = await boxOf(title);
			const foot = await boxOf(title.locator('xpath=following-sibling::*[1]'));
			expect(foot.y - (titleBox.y + titleBox.height)).toBeLessThan(1);
		}
	});
});

test.describe('the home page hero', () => {
	test.skip(({ isMobile }) => isMobile, 'A phone is narrower than 40rem');

	test("keeps the site's name on one line from 40rem (640px) up", async ({ page }) => {
		await page.goto('/');
		for (const width of ONE_LINE_NAME_WIDTHS) {
			await page.setViewportSize({ width, height: WIDE.height });
			const lines = await lineCount(page.getByRole('heading', { level: 1 }));
			expect(lines, `at ${String(width)} pixels wide`).toBe(1);
		}
	});
});

test.describe('a poem card on a wide screen', () => {
	test.use({ viewport: WIDE });

	test('sets its title on the rule at the foot of the panel, as a post card does', async ({
		page
	}) => {
		await page.goto(POEM_LIST);
		// The list rises into place, and a card measured on the way would be off by a fraction
		await settle(page);
		// A post card in the recent posts above the list: its rule follows its title
		const postTitle = recentPosts(page).getByRole('heading', { level: 3 }).first();
		const postGap = await gapToRule(postTitle, postTitle.locator('xpath=following-sibling::*[1]'));
		const cards = await page.locator('#posts').getByRole('article').all();
		expect(cards.length).toBeGreaterThan(0);
		for (const card of cards) {
			const title = card.getByRole('heading');
			// The panel's foot follows the title, and its rule comes first in it
			const foot = title.locator('xpath=following-sibling::*[1]');
			expect(await gapToRule(title, foot.locator('xpath=*[1]'))).toBeCloseTo(postGap, 0);
			const panel = title.locator('..');
			const panelBox = await boxOf(panel);
			const footBox = await boxOf(foot);
			const padding = await panel.evaluate((element) => getComputedStyle(element).paddingBottom);
			expect(panelBox.y + panelBox.height - (footBox.y + footBox.height)).toBeCloseTo(
				pixels(padding),
				0
			);
		}
	});
});

test.describe('a card title on a wide screen', () => {
	test.use({ viewport: WIDE });

	test('wraps evenly, with no word left alone on its last line', async ({ page }) => {
		await page.goto('/');
		const title = page.getByRole('heading', { level: 3, name: UNEVEN_TITLE }).first();
		const wordsOnLastLine = await title.evaluate((heading) => {
			// The top of each word's box, a word being a run of anything but white
			// space. Words on one line share a top.
			const tops: number[] = [];
			const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
			for (let node = walker.nextNode(); node instanceof Text; node = walker.nextNode()) {
				for (const word of node.data.matchAll(/\S+/g)) {
					const range = document.createRange();
					range.setStart(node, word.index);
					range.setEnd(node, word.index + word[0].length);
					tops.push(Math.round(range.getBoundingClientRect().top));
				}
			}
			const lastTop = Math.max(...tops);
			return tops.filter((top) => top === lastTop).length;
		});
		expect(wordsOnLastLine).toBeGreaterThan(1);
	});
});
