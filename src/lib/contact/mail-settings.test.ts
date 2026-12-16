import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAIL_VARIABLES, readMailSettings } from './mail-settings';

const PROJECT_DIR = join(import.meta.dirname, '..', '..', '..');

const SET = {
	GMAIL_USER: 'form@example.com',
	GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop',
	CONTACT_RECIPIENT: 'owner@example.com'
};

describe('readMailSettings', () => {
	it('should read the account and the address the messages go to', () => {
		expect(readMailSettings(SET)).toEqual({
			success: true,
			data: {
				user: 'form@example.com',
				password: 'abcd efgh ijkl mnop',
				recipient: 'owner@example.com'
			}
		});
	});

	it('should accept the same address for sending and receiving', () => {
		expect(readMailSettings({ ...SET, CONTACT_RECIPIENT: SET.GMAIL_USER }).success).toBe(true);
	});

	it('should drop a stray space or line break around a value', () => {
		const result = readMailSettings({
			...SET,
			GMAIL_USER: ' form@example.com\n',
			GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop\n',
			CONTACT_RECIPIENT: '\towner@example.com '
		});
		expect(result).toEqual(readMailSettings(SET));
	});

	it('should name every variable that is missing, blank or only space', () => {
		expect(readMailSettings({ GMAIL_APP_PASSWORD: '', CONTACT_RECIPIENT: ' \n' })).toEqual({
			success: false,
			error: 'GMAIL_USER is not set; GMAIL_APP_PASSWORD is not set; CONTACT_RECIPIENT is not set'
		});
	});

	it('should refuse an address that is not an email address', () => {
		expect(readMailSettings({ ...SET, GMAIL_USER: 'form', CONTACT_RECIPIENT: 'owner@' })).toEqual({
			success: false,
			error: 'GMAIL_USER is not an email address; CONTACT_RECIPIENT is not an email address'
		});
	});

	it('should never put a value in its error, so the error can be logged', () => {
		const result = readMailSettings({ ...SET, GMAIL_USER: 'not-an-address' });
		expect(result.success).toBe(false);
		const error = result.success ? '' : result.error;
		for (const value of ['not-an-address', SET.GMAIL_APP_PASSWORD, SET.CONTACT_RECIPIENT]) {
			expect(error).not.toContain(value);
		}
	});
});

describe('MAIL_VARIABLES', () => {
	it('should be the variables that .env.example lists', () => {
		const example = readFileSync(join(PROJECT_DIR, '.env.example'), 'utf8');
		const listed = Array.from(example.matchAll(/^([A-Z_]+)=/gm), ([, name]) => name);
		expect(listed).toEqual(MAIL_VARIABLES);
	});

	it('should be the variables that the README lists', () => {
		const readme = readFileSync(join(PROJECT_DIR, 'README.md'), 'utf8');
		const listed = Array.from(readme.matchAll(/^\| `([A-Z_]+)` /gm), ([, name]) => name);
		expect(listed).toEqual(MAIL_VARIABLES);
	});
});
