import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';

// WCAG 2.2 at levels A and AA. axe tags each version's additions separately
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Waits for whatever rises, fades or changes colour on the page to finish. An
 * animation that never ends, such as the sending spinner, is left out, or the
 * wait would never end either.
 */
export async function settle(page: Page): Promise<void> {
	await page.evaluate(async () => {
		const ending = document
			.getAnimations()
			.filter((animation) => animation.effect?.getTiming().iterations !== Infinity);
		await Promise.allSettled(ending.map((animation) => animation.finished));
	});
}

/**
 * Fails the test if axe finds a WCAG violation on the page as it is now.
 * @param page - The page, in the state to audit
 */
export async function expectNoViolations(page: Page): Promise<void> {
	// A state that fades in is audited once it has settled: part-way through the
	// fade its text fails the contrast check
	await settle(page);
	const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
	const found = violations.map(
		(rule) => `${rule.id}: ${rule.nodes.map((node) => node.target.join(' ')).join(', ')}`
	);
	expect(found).toEqual([]);
}
