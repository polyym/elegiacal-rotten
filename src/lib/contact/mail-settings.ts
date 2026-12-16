// The contact function's mail account and the address its messages go to,
// read from the environment. Only the function imports this file.

import type { Result } from '../result';
import { checkField } from './rules';

/** What the contact function needs to send a message */
export interface MailSettings {
	/** The Gmail account that signs in to send, and the mail's From address */
	readonly user: string;
	/** A Google app password for that account */
	readonly password: string;
	/** The address the form's messages are sent to */
	readonly recipient: string;
}

/** The variables the function reads, in the order the README lists them */
export const MAIL_VARIABLES = ['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'CONTACT_RECIPIENT'] as const;

type MailVariable = (typeof MAIL_VARIABLES)[number];
type Environment = Readonly<Record<string, string | undefined>>;

/**
 * Reads the mail settings from the environment.
 * @param env - The environment: `process.env` in the function
 * @returns The settings, or what is wrong with them. The error names the
 *   variables but never their values, so it is safe to write to a log.
 */
export function readMailSettings(env: Environment): Result<MailSettings> {
	const user = readVariable(env, 'GMAIL_USER');
	const password = readVariable(env, 'GMAIL_APP_PASSWORD');
	const recipient = readVariable(env, 'CONTACT_RECIPIENT');
	const problems = [
		findProblem('GMAIL_USER', user, true),
		findProblem('GMAIL_APP_PASSWORD', password, false),
		findProblem('CONTACT_RECIPIENT', recipient, true)
	].filter((problem) => problem !== undefined);
	if (problems.length > 0) {
		return { success: false, error: problems.join('; ') };
	}
	return { success: true, data: { user, password, recipient } };
}

// A value pasted into the dashboard can carry a stray space or line break at either end
function readVariable(env: Environment, name: MailVariable): string {
	return env[name]?.trim() ?? '';
}

function findProblem(name: MailVariable, value: string, isAddress: boolean): string | undefined {
	if (value === '') {
		return `${name} is not set`;
	}
	if (isAddress && checkField('email', value) !== undefined) {
		return `${name} is not an email address`;
	}
	return undefined;
}
