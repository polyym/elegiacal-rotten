import { expect, test } from '@playwright/test';
import { expectNoViolations } from './audit';
import { pixels } from './measure';

// A common phone, below the 48rem breakpoint, and a wide desktop screen
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

// The photographs a visitor comes to see, by a part of each file's name
const WHOLE_PHOTOGRAPHS = [
	{ path: '/about', file: 'about_1' },
	{ path: '/quote', file: 'quote_1' },
	{ path: '/support', file: 'support_1' }
];

// The least the story may be set at on a phone: its size in pixels, and its line height as a multiple of that size
const MIN_STORY_SIZE = 17;
const MIN_STORY_LEADING = 1.5;

test.describe('the About page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/about');
	});

	test('says nothing of a forum', async ({ page }) => {
		await expect(page.locator('body')).not.toContainText(/forum/i);
	});

	test('words? leads to the poems', async ({ page }) => {
		await page.getByRole('link', { name: 'words?', exact: true }).click();
		await expect(page).toHaveURL((url) => url.pathname === '/poems');
	});
});

for (const viewport of [PHONE, DESKTOP]) {
	test.describe(`at ${String(viewport.width)} pixels wide`, () => {
		test.use({ viewport });

		for (const { path, file } of WHOLE_PHOTOGRAPHS) {
			test(`${path} shows its photograph whole`, async ({ page }) => {
				await page.goto(path);
				const photograph = page.locator(`img[src*="${file}"]`);
				await expect(photograph).toBeVisible();
				// Drawn in its own shape, so no part of it is cut off
				const shapes = await photograph.evaluate((image: HTMLImageElement) => {
					const box = image.getBoundingClientRect();
					return {
						drawn: box.width / box.height,
						// The file's own size, which the page gives as the picture's width and height
						natural: Number(image.getAttribute('width')) / Number(image.getAttribute('height'))
					};
				});
				expect(shapes.drawn).toBeCloseTo(shapes.natural, 2);
				// A round frame of the right shape would still cut the corners off
				await expect(photograph).toHaveCSS('border-radius', '0px');
			});
		}

		test('the About page shows the whole hand behind the name', async ({ page }) => {
			await page.goto('/about');
			const panel = page.getByRole('heading', { level: 1 }).locator('..');
			await expect(panel).toHaveCSS('background-size', 'contain');
		});
	});
}

test.describe(`at ${String(PHONE.width)} pixels wide`, () => {
	test.use({ viewport: PHONE });

	test('the About story is left-aligned and set to be read', async ({ page }) => {
		await page.goto('/about');
		const paragraphs = await page.locator('main p:lang(fr)').evaluateAll((elements) =>
			elements.map((element) => {
				const { textAlign, fontSize, lineHeight } = getComputedStyle(element);
				return { textAlign, fontSize, lineHeight };
			})
		);
		expect(paragraphs.length).toBeGreaterThan(0);
		for (const paragraph of paragraphs) {
			const size = pixels(paragraph.fontSize);
			expect(['start', 'left']).toContain(paragraph.textAlign);
			expect(size).toBeGreaterThanOrEqual(MIN_STORY_SIZE);
			expect(pixels(paragraph.lineHeight)).toBeGreaterThanOrEqual(size * MIN_STORY_LEADING);
		}
	});

	test('the quote has no forced line break', async ({ page }) => {
		await page.goto('/quote');
		await expect(page.locator('blockquote br')).toHaveCSS('display', 'none');
	});

	for (const path of ['/about', '/quote']) {
		test(`${path} passes the accessibility audit`, async ({ page }) => {
			await page.goto(path);
			await expectNoViolations(page);
		});
	}
});

test.describe(`at ${String(DESKTOP.width)} pixels wide`, () => {
	test.use({ viewport: DESKTOP });

	test('the quote keeps its line break', async ({ page }) => {
		await page.goto('/quote');
		await expect(page.locator('blockquote br')).not.toHaveCSS('display', 'none');
	});
});
