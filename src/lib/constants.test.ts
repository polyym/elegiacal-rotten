import { SYNCHRONOUS_FUNCTION_TIMEOUT } from '@netlify/functions';
import { describe, expect, it } from 'vitest';
import {
	CONTACT_TIMEOUT_MS,
	MAX_CONTACT_BODY_BYTES,
	MAX_EMAIL_LENGTH,
	MAX_MESSAGE_LENGTH,
	MAX_NAME_LENGTH,
	SMTP_DEADLINE_MS,
	SMTP_TIMEOUT_MS
} from './constants';

// A control character is the costliest thing JSON can hold: six bytes
const CONTROL_CHARACTER = '\u{1}';

const MS_PER_SECOND = 1000;

describe('constants', () => {
	it('should let the longest valid contact message through in its worst encoding', () => {
		const worstCase = JSON.stringify({
			name: CONTROL_CHARACTER.repeat(MAX_NAME_LENGTH),
			email: 'a'.repeat(MAX_EMAIL_LENGTH),
			message: CONTROL_CHARACTER.repeat(MAX_MESSAGE_LENGTH)
		});
		expect(new TextEncoder().encode(worstCase).length).toBeLessThanOrEqual(MAX_CONTACT_BODY_BYTES);
	});

	it('should give the whole send longer than any one step of it', () => {
		expect(SMTP_DEADLINE_MS).toBeGreaterThan(SMTP_TIMEOUT_MS);
	});

	it('should end the send before Netlify stops the function', () => {
		expect(SMTP_DEADLINE_MS).toBeLessThan(SYNCHRONOUS_FUNCTION_TIMEOUT * MS_PER_SECOND);
	});

	it('should wait longer in the form than the function gives the whole send', () => {
		expect(CONTACT_TIMEOUT_MS).toBeGreaterThan(SMTP_DEADLINE_MS);
	});
});
