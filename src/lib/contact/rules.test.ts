import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAX_EMAIL_LENGTH, MAX_MESSAGE_LENGTH, MAX_NAME_LENGTH } from '../constants';
import {
	checkContact,
	checkField,
	CONTACT_ENDPOINT,
	EMAIL_INVALID_ERROR,
	MESSAGE_REQUIRED_ERROR,
	MESSAGE_TOO_LONG_ERROR,
	NAME_REQUIRED_ERROR,
	NAME_TOO_LONG_ERROR
} from './rules';

describe('checkField', () => {
	it('should ask for a name that is only spaces', () => {
		expect(checkField('name', ' '.repeat(3))).toBe(NAME_REQUIRED_ERROR);
	});

	it('should accept a name at the limit and refuse one past it', () => {
		expect(checkField('name', 'a'.repeat(MAX_NAME_LENGTH))).toBeUndefined();
		expect(checkField('name', 'a'.repeat(MAX_NAME_LENGTH + 1))).toBe(NAME_TOO_LONG_ERROR);
	});

	it('should accept an ordinary address, with space around it', () => {
		expect(checkField('email', ' ada@example.co.uk ')).toBeUndefined();
	});

	it.each(['ada@localhost', 'ada example.com', 'ada@-example.com', 'ada lovelace@example.com'])(
		'should refuse %s as an address',
		(address) => {
			expect(checkField('email', address)).toBe(EMAIL_INVALID_ERROR);
		}
	);

	it('should accept an address as long as a mail server must, and refuse one past it', () => {
		const domain = '@example.com';
		const longest = `${'a'.repeat(MAX_EMAIL_LENGTH - domain.length)}${domain}`;
		expect(checkField('email', longest)).toBeUndefined();
		expect(checkField('email', `a${longest}`)).toBe(EMAIL_INVALID_ERROR);
	});

	it('should ask for a message that is only space', () => {
		expect(checkField('message', '\n ')).toBe(MESSAGE_REQUIRED_ERROR);
	});

	it('should accept a message at the limit and refuse one past it', () => {
		expect(checkField('message', 'a'.repeat(MAX_MESSAGE_LENGTH))).toBeUndefined();
		expect(checkField('message', 'a'.repeat(MAX_MESSAGE_LENGTH + 1))).toBe(MESSAGE_TOO_LONG_ERROR);
	});
});

describe('checkContact', () => {
	it('should give the trimmed message when every field is fine', () => {
		expect(checkContact({ name: ' Ada ', email: 'ada@example.com ', message: ' Hi ' })).toEqual({
			success: true,
			data: { name: 'Ada', email: 'ada@example.com', message: 'Hi' }
		});
	});

	it('should give a message for each field that is wrong', () => {
		expect(checkContact({ name: '', email: 'nope', message: 'Hi' })).toEqual({
			success: false,
			errors: { name: NAME_REQUIRED_ERROR, email: EMAIL_INVALID_ERROR }
		});
	});
});

describe('CONTACT_ENDPOINT', () => {
	it('should be the path the contact function declares', () => {
		const source = readFileSync(
			join(import.meta.dirname, '..', '..', '..', 'netlify', 'functions', 'contact.mts'),
			'utf8'
		);
		expect(source).toContain(`path: '${CONTACT_ENDPOINT}'`);
	});
});
