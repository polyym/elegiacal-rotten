/** What became of a reader's request to share a page */
export type ShareOutcome = 'shared' | 'cancelled' | 'copied' | 'not-copied';

interface SharedPage {
	/** Handed to the app the reader shares to */
	readonly title: string;
	/** The address shared, or copied where the page cannot be shared */
	readonly url: string;
}

/**
 * Shares a page through the device's own share sheet where there is one, and
 * otherwise copies its address. It never throws.
 * @returns 'shared' once the sheet has passed the page on, 'cancelled' when
 *   the reader closed the sheet, 'copied' when the address was copied instead
 *   (there is no sheet, or it failed), and 'not-copied' when copying failed too
 */
export async function shareOrCopy({ title, url }: SharedPage): Promise<ShareOutcome> {
	if ('share' in navigator) {
		try {
			await navigator.share({ title, url });
			return 'shared';
		} catch (e: unknown) {
			// The reader closed the sheet: nothing went wrong
			if (e instanceof DOMException && e.name === 'AbortError') {
				return 'cancelled';
			}
			// Any other failure falls back to copying the address
		}
	}
	try {
		await navigator.clipboard.writeText(url);
		return 'copied';
	} catch {
		return 'not-copied';
	}
}
