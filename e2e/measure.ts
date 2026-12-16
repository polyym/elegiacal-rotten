import type { Locator } from '@playwright/test';

/** The least width and height of a target a finger presses, as --touch-target in tokens.css */
export const TOUCH_TARGET_PX = 44;

/** Reads a computed length such as '18px' as a number. Anything else, such as 'normal', gives NaN and fails the check */
export function pixels(value: string): number {
	return Number(value.replace(/px$/, ''));
}

/** Counts the lines an element's text takes up on screen. */
export async function lineCount(element: Locator): Promise<number> {
	return element.evaluate((node) => {
		const range = document.createRange();
		range.selectNodeContents(node);
		// A wrapped line adds a box; boxes on one line share a top
		return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
	});
}
