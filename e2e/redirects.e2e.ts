import { expect, test } from '@playwright/test';
import { getPost } from '@/lib/posts';

interface OldAddress {
	readonly from: string;
	readonly to: string;
	/** The main heading of the page it leads to, where that heading is the page's own */
	readonly heading?: string;
}

// Two of the Wix site's old addresses, set in netlify.toml, and where each now leads
const OLD_ADDRESSES: readonly OldAddress[] = [
	{ from: '/post/hair-fall', to: '/post/4', heading: getPost(4)?.title ?? 'a post with id 4' },
	{ from: '/home/categories/poems', to: '/poems' }
];

// A permanent move, so that search engines carry the old address over to the new one
const PERMANENT = 301;

for (const address of OLD_ADDRESSES) {
	test(`the Wix address ${address.from} moves for good to ${address.to}`, async ({ request }) => {
		const response = await request.get(address.from, { maxRedirects: 0 });
		expect(response.status()).toBe(PERMANENT);
		expect(response.headers().location).toBe(address.to);
	});

	test(`the Wix address ${address.from} opens ${address.to}`, async ({ page }) => {
		const response = await page.goto(address.from);
		expect(response?.status()).toBe(200);
		await expect(page).toHaveURL((url) => url.pathname === address.to);
		const heading = page.getByRole('heading', { level: 1 });
		if (address.heading === undefined) {
			await expect(heading).toHaveCount(1);
		} else {
			await expect(heading).toHaveText(address.heading);
		}
	});
}
