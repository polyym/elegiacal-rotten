import type { Mock } from 'vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shareOrCopy } from './share';

const PAGE = { title: 'Hair fall', url: 'https://elegiacally-rotten.com/post/4' };

type Share = (data: ShareData) => Promise<void>;
type WriteText = (text: string) => Promise<void>;

/** Puts a stand-in navigator in place, with a share sheet only when one is given. */
function stubNavigator(writeText: Mock<WriteText>, share?: Mock<Share>): void {
	vi.stubGlobal('navigator', { ...(share !== undefined && { share }), clipboard: { writeText } });
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('shareOrCopy', () => {
	it('should share through the sheet and copy nothing', async () => {
		const share = vi.fn<Share>().mockResolvedValue(undefined);
		const writeText = vi.fn<WriteText>();
		stubNavigator(writeText, share);
		expect(await shareOrCopy(PAGE)).toBe('shared');
		expect(share).toHaveBeenCalledWith(PAGE);
		expect(writeText).not.toHaveBeenCalled();
	});

	it('should copy nothing when the reader closes the sheet', async () => {
		const writeText = vi.fn<WriteText>();
		const share = vi
			.fn<Share>()
			.mockRejectedValue(new DOMException('Share canceled', 'AbortError'));
		stubNavigator(writeText, share);
		expect(await shareOrCopy(PAGE)).toBe('cancelled');
		expect(writeText).not.toHaveBeenCalled();
	});

	it('should copy the address when the sheet fails for another reason', async () => {
		const writeText = vi.fn<WriteText>().mockResolvedValue(undefined);
		const share = vi
			.fn<Share>()
			.mockRejectedValue(new DOMException('Not allowed', 'NotAllowedError'));
		stubNavigator(writeText, share);
		expect(await shareOrCopy(PAGE)).toBe('copied');
		expect(share).toHaveBeenCalledWith(PAGE);
		expect(writeText).toHaveBeenCalledWith(PAGE.url);
	});

	it('should copy the address where there is no share sheet', async () => {
		const writeText = vi.fn<WriteText>().mockResolvedValue(undefined);
		stubNavigator(writeText);
		expect(await shareOrCopy(PAGE)).toBe('copied');
		expect(writeText).toHaveBeenCalledWith(PAGE.url);
	});

	it('should say so when the address cannot be copied either', async () => {
		const writeText = vi
			.fn<WriteText>()
			.mockRejectedValue(new DOMException('Not allowed', 'NotAllowedError'));
		stubNavigator(writeText);
		expect(await shareOrCopy(PAGE)).toBe('not-copied');
	});

	it('should say so where the browser has neither a share sheet nor a clipboard', async () => {
		vi.stubGlobal('navigator', {});
		expect(await shareOrCopy(PAGE)).toBe('not-copied');
	});
});
