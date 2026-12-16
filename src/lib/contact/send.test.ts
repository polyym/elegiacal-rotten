import type { ContactMessage } from './rules';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONTACT_TIMEOUT_MS } from '../constants';
import { CONTACT_ENDPOINT, NAME_REQUIRED_ERROR, SEND_FAILED_ERROR } from './rules';
import { RATE_LIMITED_ERROR, sendContact, TIMEOUT_ERROR } from './send';

const VALID: ContactMessage = { name: 'Ada', email: 'ada@example.com', message: 'Hello\nthere' };

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe('sendContact', () => {
	it('should post the message as JSON to the function', async () => {
		const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true, isSent: true }));
		vi.stubGlobal('fetch', fetchMock);
		expect(await sendContact(VALID)).toEqual({ success: true, data: { isSent: true } });
		expect(fetchMock).toHaveBeenCalledWith(
			CONTACT_ENDPOINT,
			expect.objectContaining({ method: 'POST', body: JSON.stringify(VALID) })
		);
	});

	it('should give up on the function after the set time', async () => {
		const deadline = AbortSignal.timeout(CONTACT_TIMEOUT_MS);
		const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(deadline);
		const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true, isSent: true }));
		vi.stubGlobal('fetch', fetchMock);
		await sendContact(VALID);
		expect(timeout).toHaveBeenCalledWith(CONTACT_TIMEOUT_MS);
		expect(fetchMock).toHaveBeenCalledWith(
			CONTACT_ENDPOINT,
			expect.objectContaining({ signal: deadline })
		);
	});

	it('should report a preview copy that checked but did not send', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(Response.json({ success: true, isSent: false }))
		);
		expect(await sendContact(VALID)).toEqual({ success: true, data: { isSent: false } });
	});

	it('should show the function own error message', async () => {
		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValue(
					Response.json({ success: false, error: NAME_REQUIRED_ERROR }, { status: 400 })
				)
		);
		expect(await sendContact(VALID)).toEqual({ success: false, error: NAME_REQUIRED_ERROR });
	});

	it('should explain the platform rate limit', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 429 })));
		expect(await sendContact(VALID)).toEqual({ success: false, error: RATE_LIMITED_ERROR });
	});

	it('should give a general message when the answer is not JSON', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 500 })));
		expect(await sendContact(VALID)).toEqual({ success: false, error: SEND_FAILED_ERROR });
	});

	it('should say when sending took too long', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockRejectedValue(new DOMException('The operation timed out.', 'TimeoutError'))
		);
		expect(await sendContact(VALID)).toEqual({ success: false, error: TIMEOUT_ERROR });
	});

	it('should give a general message when the network fails', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
		expect(await sendContact(VALID)).toEqual({ success: false, error: SEND_FAILED_ERROR });
	});
});
