import type { ContactMessage } from './rules';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_CONTACT_BODY_BYTES } from '../constants';
import { SITE_URL } from '../site';
import {
	buildEmail,
	handleContactRequest,
	INVALID_REQUEST_ERROR,
	isAllowedOrigin,
	NOT_CONFIGURED_ERROR,
	parseContactRequest,
	TOO_LARGE_ERROR,
	WRONG_ORIGIN_ERROR
} from './request';
import { MESSAGE_REQUIRED_ERROR, NAME_REQUIRED_ERROR, SEND_FAILED_ERROR } from './rules';

const VALID: ContactMessage = { name: 'Ada', email: 'ada@example.com', message: 'Hello\nthere' };

// Three bytes in UTF-8, one character in a string
const EURO = '€';
const EURO_BYTES = 3;
const FUNCTION_URL = 'https://deploy-preview-1--elegiacally-rotten.netlify.app/api/contact';

function request(body: unknown, headers: Record<string, string> = {}, method = 'POST'): Request {
	return new Request(FUNCTION_URL, {
		method,
		headers: { 'Content-Type': 'application/json', ...headers },
		...(method === 'POST' && { body: typeof body === 'string' ? body : JSON.stringify(body) })
	});
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe('parseContactRequest', () => {
	it('should refuse a body that is not an object of three strings', () => {
		expect(parseContactRequest(null)).toEqual({ success: false, error: INVALID_REQUEST_ERROR });
		expect(parseContactRequest({ name: 'Ada', email: 'ada@example.com' })).toEqual({
			success: false,
			error: INVALID_REQUEST_ERROR
		});
		expect(parseContactRequest({ ...VALID, message: 5 })).toEqual({
			success: false,
			error: INVALID_REQUEST_ERROR
		});
	});

	it('should give the first field error', () => {
		expect(parseContactRequest({ ...VALID, name: ' ' })).toEqual({
			success: false,
			error: NAME_REQUIRED_ERROR
		});
	});
});

describe('isAllowedOrigin', () => {
	it('should allow a request with no Origin header', () => {
		expect(isAllowedOrigin(null, FUNCTION_URL)).toBe(true);
	});

	it('should allow the page the function serves, and the live site', () => {
		expect(isAllowedOrigin(new URL(FUNCTION_URL).origin, FUNCTION_URL)).toBe(true);
		expect(isAllowedOrigin(SITE_URL, FUNCTION_URL)).toBe(true);
	});

	it('should refuse a look-alike address that only contains the host', () => {
		expect(isAllowedOrigin(`${SITE_URL}.evil.example`, `${SITE_URL}/api/contact`)).toBe(false);
	});

	it('should refuse an Origin that is not an address', () => {
		expect(isAllowedOrigin('null', FUNCTION_URL)).toBe(false);
	});
});

describe('buildEmail', () => {
	it('should escape every value in the HTML part and keep line breaks', () => {
		const { html } = buildEmail({ name: '<b>', email: 'a&b@example.com', message: 'one\n<i>' });
		expect(html).toContain('<li><strong>Name:</strong> &lt;b&gt;</li>');
		expect(html).toContain('a&amp;b@example.com');
		expect(html).toContain('one<br>&lt;i&gt;');
	});

	it('should keep the subject on one line and unescaped', () => {
		expect(buildEmail({ ...VALID, name: 'Tom &\nJerry' }).subject).toBe('Message from Tom & Jerry');
	});

	it('should give a plain text part with the message as written', () => {
		expect(buildEmail(VALID).text).toBe('Name: Ada\nEmail: ada@example.com\n\nHello\nthere');
	});
});

describe('handleContactRequest', () => {
	it('should send a valid message on the live site', async () => {
		const send = vi.fn().mockResolvedValue(undefined);
		const response = await handleContactRequest(request({ ...VALID, name: ' Ada ' }), {
			send,
			isLive: true
		});
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ success: true, isSent: true });
		expect(send).toHaveBeenCalledWith(VALID);
	});

	it('should check but not send on a preview copy', async () => {
		const send = vi.fn();
		const response = await handleContactRequest(request(VALID), { send, isLive: false });
		expect(await response.json()).toEqual({ success: true, isSent: false });
		expect(send).not.toHaveBeenCalled();
	});

	it('should still refuse an invalid message on a preview copy', async () => {
		const send = vi.fn();
		const response = await handleContactRequest(request({ ...VALID, message: '' }), {
			send,
			isLive: false
		});
		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ success: false, error: MESSAGE_REQUIRED_ERROR });
		expect(send).not.toHaveBeenCalled();
	});

	it('should still refuse a request from another site on a preview copy', async () => {
		const response = await handleContactRequest(
			request(VALID, { Origin: 'https://elegiacally-rotten.com.evil.example' }),
			{ send: vi.fn(), isLive: false }
		);
		expect(response.status).toBe(403);
	});

	it('should refuse a request from another site', async () => {
		const response = await handleContactRequest(
			request(VALID, { Origin: 'https://elegiacally-rotten.com.evil.example' }),
			{ send: vi.fn(), isLive: true }
		);
		expect(response.status).toBe(403);
		expect(await response.json()).toEqual({ success: false, error: WRONG_ORIGIN_ERROR });
	});

	it('should refuse a body past the limit', async () => {
		const response = await handleContactRequest(request('x'.repeat(MAX_CONTACT_BODY_BYTES + 1)), {
			send: vi.fn(),
			isLive: true
		});
		expect(response.status).toBe(413);
		expect(await response.json()).toEqual({ success: false, error: TOO_LARGE_ERROR });
	});

	it('should refuse a body declared past the limit without reading it', async () => {
		const tooLong = request(VALID, { 'Content-Length': String(MAX_CONTACT_BODY_BYTES + 1) });
		const read = vi.spyOn(tooLong, 'text');
		const response = await handleContactRequest(tooLong, { send: vi.fn(), isLive: true });
		expect(response.status).toBe(413);
		expect(read).not.toHaveBeenCalled();
	});

	it('should count the body in bytes, not characters', async () => {
		const characters = Math.floor(MAX_CONTACT_BODY_BYTES / EURO_BYTES) + 1;
		expect(characters).toBeLessThan(MAX_CONTACT_BODY_BYTES);
		const response = await handleContactRequest(request(EURO.repeat(characters)), {
			send: vi.fn(),
			isLive: true
		});
		expect(response.status).toBe(413);
	});

	it('should refuse a body that is not JSON', async () => {
		const response = await handleContactRequest(request('{name'), { send: vi.fn(), isLive: true });
		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ success: false, error: INVALID_REQUEST_ERROR });
	});

	it('should give the field error for an invalid message', async () => {
		const response = await handleContactRequest(request({ ...VALID, message: '' }), {
			send: vi.fn(),
			isLive: true
		});
		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ success: false, error: MESSAGE_REQUIRED_ERROR });
	});

	it('should say so when the live site has no mail account', async () => {
		const response = await handleContactRequest(request(VALID), { send: null, isLive: true });
		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({ success: false, error: NOT_CONFIGURED_ERROR });
	});

	it('should log why the mail server failed, and give the visitor its own message', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const send = vi.fn().mockRejectedValue(new Error('535 bad credentials'));
		const response = await handleContactRequest(request(VALID), { send, isLive: true });
		expect(response.status).toBe(502);
		expect(await response.json()).toEqual({ success: false, error: SEND_FAILED_ERROR });
		expect(log).toHaveBeenCalledWith('Sending the contact mail failed:', '535 bad credentials');
	});

	it('should refuse a method other than POST', async () => {
		const response = await handleContactRequest(request(undefined, {}, 'GET'), {
			send: vi.fn(),
			isLive: true
		});
		expect(response.status).toBe(405);
	});
});
