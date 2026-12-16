// Not beside the function: Netlify deploys every file in netlify/functions as a function of its own
import type { Context } from '@netlify/functions';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SMTP_DEADLINE_MS } from '../src/lib/constants';
import { NOT_CONFIGURED_ERROR } from '../src/lib/contact/request';
import { CONTACT_ENDPOINT } from '../src/lib/contact/rules';
import contact from './functions/contact.mjs';

// The mail server is replaced, so that a test can see what would be sent
const { createTransport, sendMail } = vi.hoisted(() => {
	const sendMail = vi.fn();
	return { sendMail, createTransport: vi.fn(() => ({ sendMail })) };
});
vi.mock('nodemailer', () => ({ default: { createTransport } }));

const SETTINGS = {
	GMAIL_USER: 'form@example.com',
	GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop',
	CONTACT_RECIPIENT: 'owner@example.com'
};
const VISITOR = { name: 'Ada', email: 'ada@example.com', message: 'Hello' };

function postVisitor(): Request {
	return new Request(`https://elegiacally-rotten.com${CONTACT_ENDPOINT}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(VISITOR)
	});
}

function deployedAs(deployContext: string): Context {
	return { deploy: { context: deployContext } } as Context;
}

function setEnvironment(values: Partial<typeof SETTINGS>): void {
	for (const name of Object.keys(SETTINGS) as (keyof typeof SETTINGS)[]) {
		vi.stubEnv(name, values[name] ?? '');
	}
}

beforeEach(() => {
	vi.clearAllMocks();
	sendMail.mockResolvedValue(undefined);
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
});

describe('the contact function', () => {
	it('should send from the form account to the recipient, with the visitor to reply to', async () => {
		setEnvironment(SETTINGS);
		const deadline = AbortSignal.timeout(SMTP_DEADLINE_MS);
		const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(deadline);
		const response = await contact(postVisitor(), deployedAs('production'));
		expect(await response.json()).toEqual({ success: true, isSent: true });
		expect(timeout).toHaveBeenCalledWith(SMTP_DEADLINE_MS);
		expect(createTransport).toHaveBeenCalledWith(
			expect.objectContaining({
				auth: { user: SETTINGS.GMAIL_USER, pass: SETTINGS.GMAIL_APP_PASSWORD }
			})
		);
		expect(sendMail).toHaveBeenCalledWith(
			expect.objectContaining({
				from: `"Contact Form" <${SETTINGS.GMAIL_USER}>`,
				to: SETTINGS.CONTACT_RECIPIENT,
				replyTo: VISITOR.email,
				subject: `Message from ${VISITOR.name}`,
				text: expect.stringContaining(VISITOR.message) as string,
				html: expect.stringContaining(VISITOR.message) as string,
				signal: deadline
			})
		);
	});

	it('should name what is missing in the log of the live site, and send nothing', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		setEnvironment({ ...SETTINGS, CONTACT_RECIPIENT: '' });
		const response = await contact(postVisitor(), deployedAs('production'));
		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({ success: false, error: NOT_CONFIGURED_ERROR });
		expect(log).toHaveBeenCalledWith('The contact form cannot send: CONTACT_RECIPIENT is not set');
		expect(sendMail).not.toHaveBeenCalled();
	});

	it('should check the message on a preview copy without settings, and log nothing', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		setEnvironment({});
		const response = await contact(postVisitor(), deployedAs('deploy-preview'));
		expect(await response.json()).toEqual({ success: true, isSent: false });
		expect(log).not.toHaveBeenCalled();
		expect(createTransport).not.toHaveBeenCalled();
	});
});
