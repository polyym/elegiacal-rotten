// The contact form's side of sending: it runs in the visitor's browser.

import type { Result } from '../result';
import type { ContactMessage } from './rules';
import { CONTACT_TIMEOUT_MS } from '../constants';
import { CONTACT_ENDPOINT, SEND_FAILED_ERROR } from './rules';

export const TIMEOUT_ERROR = 'Sending took too long. Please try again later.';
export const RATE_LIMITED_ERROR =
	'Too many messages in a short time. Please wait a minute and try again.';

/**
 * Sends a checked message from the form to the contact function.
 * @returns Whether the mail went out (a preview copy checks it but does not
 *   send), or a message for the visitor
 */
export async function sendContact(message: ContactMessage): Promise<Result<{ isSent: boolean }>> {
	let response: Response;
	try {
		response = await fetch(CONTACT_ENDPOINT, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(message),
			signal: AbortSignal.timeout(CONTACT_TIMEOUT_MS)
		});
	} catch (e: unknown) {
		const isTimeout = e instanceof DOMException && e.name === 'TimeoutError';
		return { success: false, error: isTimeout ? TIMEOUT_ERROR : SEND_FAILED_ERROR };
	}
	// The platform's rate limit answers before the function, with no JSON
	if (response.status === 429) {
		return { success: false, error: RATE_LIMITED_ERROR };
	}
	let answer: unknown;
	try {
		answer = await response.json();
	} catch {
		return { success: false, error: SEND_FAILED_ERROR };
	}
	return readAnswer(answer, response.ok);
}

function readAnswer(answer: unknown, isOk: boolean): Result<{ isSent: boolean }> {
	if (typeof answer !== 'object' || answer === null) {
		return { success: false, error: SEND_FAILED_ERROR };
	}
	if (
		isOk &&
		'success' in answer &&
		answer.success === true &&
		'isSent' in answer &&
		typeof answer.isSent === 'boolean'
	) {
		return { success: true, data: { isSent: answer.isSent } };
	}
	// The function's own messages are written for the visitor; anything else is not shown
	if ('error' in answer && typeof answer.error === 'string') {
		return { success: false, error: answer.error };
	}
	return { success: false, error: SEND_FAILED_ERROR };
}
