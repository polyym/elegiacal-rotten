// What the contact form and the contact function share: the fields, the rules
// for each, so that both check a message the same way, and the function's answer.

import { EMAIL_PATTERN, MAX_EMAIL_LENGTH, MAX_MESSAGE_LENGTH, MAX_NAME_LENGTH } from '../constants';

/** The form's fields, from the top down */
export const CONTACT_FIELDS = ['name', 'email', 'message'] as const;

export type ContactField = (typeof CONTACT_FIELDS)[number];

/** A message from the contact form, checked and trimmed */
export interface ContactMessage {
	readonly name: string;
	readonly email: string;
	readonly message: string;
}

export type FieldErrors = Partial<Record<ContactField, string>>;

/** What the contact function answers, as JSON */
export type ContactAnswer =
	| {
			readonly success: true;
			/** False on a preview copy, which checks a message but does not send it */
			readonly isSent: boolean;
	  }
	| { readonly success: false; readonly error: string };

/** The contact function's address, set in netlify/functions/contact.mts */
export const CONTACT_ENDPOINT = '/api/contact';

export const NAME_REQUIRED_ERROR = 'Please enter your name';
export const NAME_TOO_LONG_ERROR = `Please keep it to ${String(MAX_NAME_LENGTH)} characters or fewer`;
export const EMAIL_INVALID_ERROR = 'Please enter a valid email address';
export const MESSAGE_REQUIRED_ERROR = 'Please enter your message';
export const MESSAGE_TOO_LONG_ERROR = `Please keep it to ${String(MAX_MESSAGE_LENGTH)} characters or fewer`;
/** For a failure the visitor can do nothing about, on either side */
export const SEND_FAILED_ERROR = 'Something went wrong. Please try again later.';

const FIELD_CHECKS: Record<ContactField, (text: string) => string | undefined> = {
	name: (text) => {
		if (text === '') {
			return NAME_REQUIRED_ERROR;
		}
		return text.length > MAX_NAME_LENGTH ? NAME_TOO_LONG_ERROR : undefined;
	},
	email: (text) =>
		text.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(text) ? undefined : EMAIL_INVALID_ERROR,
	message: (text) => {
		if (text === '') {
			return MESSAGE_REQUIRED_ERROR;
		}
		return text.length > MAX_MESSAGE_LENGTH ? MESSAGE_TOO_LONG_ERROR : undefined;
	}
};

/**
 * Checks one field of the form, ignoring space around its value.
 * @returns The message to show beside the field, or undefined if it is fine
 */
export function checkField(field: ContactField, value: string): string | undefined {
	return FIELD_CHECKS[field](value.trim());
}

/**
 * Checks every field of the form at once.
 * @returns The trimmed message, or a message for each field that is wrong
 */
export function checkContact(
	fields: Readonly<Record<ContactField, string>>
): { success: true; data: ContactMessage } | { success: false; errors: FieldErrors } {
	const errors: FieldErrors = {};
	for (const field of CONTACT_FIELDS) {
		const error = checkField(field, fields[field]);
		if (error !== undefined) {
			errors[field] = error;
		}
	}
	if (Object.keys(errors).length > 0) {
		return { success: false, errors };
	}
	return {
		success: true,
		data: { name: fields.name.trim(), email: fields.email.trim(), message: fields.message.trim() }
	};
}
