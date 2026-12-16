// The contact function's side: it checks a request and writes the mail. Only
// the function imports this file.

import type { Result } from '../result';
import type { ContactAnswer, ContactMessage } from './rules';
import { MAX_CONTACT_BODY_BYTES } from '../constants';
import { SITE_URL } from '../site';
import { checkContact, SEND_FAILED_ERROR } from './rules';

/** What the contact function needs from the platform */
interface ContactSender {
	/** Sends the mail, or null when a mail setting is missing or not valid. Throws if the mail server fails */
	readonly send: ((message: ContactMessage) => Promise<void>) | null;
	/** Whether this copy of the site sends mail. Only the live site does */
	readonly isLive: boolean;
}

export const INVALID_REQUEST_ERROR = 'The message could not be read. Please try again.';
export const WRONG_ORIGIN_ERROR = 'Messages can only be sent from this site.';
export const TOO_LARGE_ERROR = 'The message is too long to send.';
export const NOT_CONFIGURED_ERROR =
	'The form cannot send messages right now. Please try again later.';

const HTML_ESCAPES: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;'
};

/**
 * Answers a request to the contact function: checks it, and sends the mail
 * on the live site. Never throws: every failure becomes a JSON error.
 */
export async function handleContactRequest(req: Request, sender: ContactSender): Promise<Response> {
	if (req.method !== 'POST') {
		return reply({ success: false, error: INVALID_REQUEST_ERROR }, 405);
	}
	if (!isAllowedOrigin(req.headers.get('origin'), req.url)) {
		return reply({ success: false, error: WRONG_ORIGIN_ERROR }, 403);
	}
	const declaredLength = Number(req.headers.get('content-length') ?? '0');
	if (Number.isFinite(declaredLength) && declaredLength > MAX_CONTACT_BODY_BYTES) {
		return reply({ success: false, error: TOO_LARGE_ERROR }, 413);
	}

	let raw: string;
	try {
		raw = await req.text();
	} catch {
		return reply({ success: false, error: INVALID_REQUEST_ERROR }, 400);
	}
	if (new TextEncoder().encode(raw).length > MAX_CONTACT_BODY_BYTES) {
		return reply({ success: false, error: TOO_LARGE_ERROR }, 413);
	}

	let body: unknown;
	try {
		body = JSON.parse(raw);
	} catch {
		return reply({ success: false, error: INVALID_REQUEST_ERROR }, 400);
	}
	const parsed = parseContactRequest(body);
	if (!parsed.success) {
		return reply(parsed, 400);
	}

	if (!sender.isLive) {
		return reply({ success: true, isSent: false }, 200);
	}
	if (sender.send === null) {
		return reply({ success: false, error: NOT_CONFIGURED_ERROR }, 500);
	}
	try {
		await sender.send(parsed.data);
		return reply({ success: true, isSent: true }, 200);
	} catch (e: unknown) {
		// The reason goes to the function's log, never to the visitor
		console.error('Sending the contact mail failed:', e instanceof Error ? e.message : String(e));
		return reply({ success: false, error: SEND_FAILED_ERROR }, 502);
	}
}

/**
 * Reads a message the function received, trusting nothing about its shape.
 * @returns The checked message, or the first thing wrong with it
 */
export function parseContactRequest(body: unknown): Result<ContactMessage> {
	if (
		typeof body !== 'object' ||
		body === null ||
		!('name' in body && 'email' in body && 'message' in body) ||
		typeof body.name !== 'string' ||
		typeof body.email !== 'string' ||
		typeof body.message !== 'string'
	) {
		return { success: false, error: INVALID_REQUEST_ERROR };
	}
	const checked = checkContact({ name: body.name, email: body.email, message: body.message });
	if (!checked.success) {
		const [firstError = INVALID_REQUEST_ERROR] = Object.values(checked.errors);
		return { success: false, error: firstError };
	}
	return checked;
}

/**
 * Tells whether a request comes from a page of this site. A request with no
 * Origin header is not from a browser's cross-site form, so it passes; the
 * platform's rate limit still applies to it.
 * @param origin - The request's Origin header, or null if it has none
 * @param requestUrl - The address the request was made to
 */
export function isAllowedOrigin(origin: string | null, requestUrl: string): boolean {
	if (origin === null) {
		return true;
	}
	try {
		const from = new URL(origin);
		return from.host === new URL(requestUrl).host || from.origin === new URL(SITE_URL).origin;
	} catch {
		// An Origin that is not an address, such as "null" from a sandboxed page
		return false;
	}
}

/** Writes the mail that a message becomes, with every value escaped in the HTML part. */
export function buildEmail(message: ContactMessage): {
	subject: string;
	text: string;
	html: string;
} {
	const html = [
		'<h3>Contact Form Submission</h3>',
		'<ul>',
		`<li><strong>Name:</strong> ${escapeHtml(message.name)}</li>`,
		`<li><strong>Email:</strong> ${escapeHtml(message.email)}</li>`,
		`<li><strong>Message:</strong><br>${escapeHtml(message.message).replaceAll('\n', '<br>')}</li>`,
		'</ul>'
	].join('\n');
	return {
		// A header holds one line, so any line break in the name becomes a space
		subject: `Message from ${message.name.replaceAll(/\s+/g, ' ')}`,
		text: `Name: ${message.name}\nEmail: ${message.email}\n\n${message.message}`,
		html
	};
}

function reply(answer: ContactAnswer, status: number): Response {
	return Response.json(answer, { status, headers: { 'Cache-Control': 'no-store' } });
}

function escapeHtml(text: string): string {
	return text.replaceAll(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}
