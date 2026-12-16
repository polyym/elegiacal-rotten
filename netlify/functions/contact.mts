import type { Config, Context } from '@netlify/functions';
import type { MailSettings } from '../../src/lib/contact/mail-settings';
import type { ContactMessage } from '../../src/lib/contact/rules';
import nodemailer from 'nodemailer';
import { SMTP_DEADLINE_MS, SMTP_TIMEOUT_MS } from '../../src/lib/constants';
import { readMailSettings } from '../../src/lib/contact/mail-settings';
import { buildEmail, handleContactRequest } from '../../src/lib/contact/request';

// Gmail's server for mail sent with an app password, over TLS from the start
const SMTP_HOST = 'smtp.gmail.com';
const SMTP_PORT = 465;

/**
 * Sends a message from the contact form to the address in CONTACT_RECIPIENT,
 * with the visitor's address as the one to reply to. Only the live site sends: a Deploy
 * Preview or `netlify dev` checks the message and says it was not sent.
 */
export default async function contact(req: Request, context: Context): Promise<Response> {
	const isLive = context.deploy.context === 'production';
	const settings = readMailSettings(process.env);
	// Only the live site is given the settings, so a preview without them is as expected
	if (isLive && !settings.success) {
		console.error(`The contact form cannot send: ${settings.error}`);
	}
	return handleContactRequest(req, {
		isLive,
		send: settings.success ? mailSender(settings.data) : null
	});
}

function mailSender(settings: MailSettings): (message: ContactMessage) => Promise<void> {
	return async (message) => {
		const transport = nodemailer.createTransport({
			host: SMTP_HOST,
			port: SMTP_PORT,
			secure: true,
			auth: { user: settings.user, pass: settings.password },
			connectionTimeout: SMTP_TIMEOUT_MS,
			greetingTimeout: SMTP_TIMEOUT_MS,
			socketTimeout: SMTP_TIMEOUT_MS
		});
		await transport.sendMail({
			// Gmail replaces a From that is not this account or one of its
			// verified "Send mail as" addresses, so the account itself is used
			from: `"Contact Form" <${settings.user}>`,
			to: settings.recipient,
			replyTo: message.email,
			...buildEmail(message),
			// A limit on the whole send. Gmail may already have accepted the
			// message when it runs out; the visitor is asked to try later all
			// the same, so a duplicate is possible but a lost message is not.
			signal: AbortSignal.timeout(SMTP_DEADLINE_MS)
		});
	};
}

// Netlify reads this without running the file, so its values are written out
// here rather than imported. The rate limit needs an address of the function's
// own. That is safe on a static site: no page-rendering function claims every
// path and could answer first.
export const config: Config = {
	path: '/api/contact',
	method: 'POST',
	rateLimit: {
		windowLimit: 5,
		windowSize: 60,
		aggregateBy: ['ip', 'domain']
	}
};
