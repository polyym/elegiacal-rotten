import type { Locator, Page, Route } from '@playwright/test';
import { expect, test } from '@playwright/test';
import {
	CONTACT_ENDPOINT,
	EMAIL_INVALID_ERROR,
	MESSAGE_REQUIRED_ERROR,
	MESSAGE_TOO_LONG_ERROR,
	NAME_REQUIRED_ERROR,
	SEND_FAILED_ERROR
} from '@/lib/contact/rules';
import { MAX_MESSAGE_LENGTH } from '@/lib/constants';
import { RATE_LIMITED_ERROR } from '@/lib/contact/send';
import { RESOURCES_ID, SITE_NAME } from '@/lib/site';
import { must } from '@/lib/testing';
import { expectNoViolations } from './audit';
import { pixels, TOUCH_TARGET_PX } from './measure';

const VISITOR = {
	name: 'Test Visitor',
	email: 'visitor@example.com',
	message: 'A line to test the form.'
};

// The local server runs no functions, so each test answers for the contact function
const ENDPOINT_PATTERN = `**${CONTACT_ENDPOINT}`;

const FIELD_LABELS = ['Name', 'Email', 'Message'] as const;

// Safari on iPhone and iPad zooms in on a field whose text is smaller than 16px
const FIELD_FONT_SIZE = '16px';

// Each label reads at body size in --colour-pale (#dee5e3). The token is set in
// CSS, which this file cannot import, so its value is written here as the
// browser reports it.
const LABEL_FONT_SIZE = '16px';
const LABEL_COLOUR = 'rgb(222, 229, 227)';

// A label in sight is at least one 16px line tall; a visually hidden one is 1px
const LABEL_MIN_HEIGHT = 16;

// Every button with a label is at least this tall
const BUTTON_HEIGHT = 48;

const SERVICE_NAMES = ['Samaritans', 'NHS Talking Therapies', 'Narcotics Anonymous UK'];

// The services that can be rung, each link's name starting with the words on screen
const SAMARITANS_CALL = { name: 'Call 116 123 (Samaritans)', href: 'tel:116123' };
const CALLS = [
	SAMARITANS_CALL,
	{ name: 'Call 0300 999 1212 (Narcotics Anonymous UK)', href: 'tel:03009991212' }
];

// Wider than the photograph is at the form's height, so its width sets its size
const VERY_WIDE_VIEWPORT = { width: 2560, height: 1300 };

// A common phone, with the browser's own bars in view
const PHONE_VIEWPORT = { width: 390, height: 664 };

// A large phone on its side: as wide as a tablet, but short
const SIDEWAYS_PHONE_VIEWPORT = { width: 844, height: 390 };

// How long each script is held back, so that the form is filled before any of them runs
const SLOW_SCRIPTS_MS = 1500;

// Room for the form to answer once the scripts have run
const ANSWER_TIMEOUT_MS = 5000;

// Half as large again as the default text
const LARGER_TEXT_PX = 24;

// A small phone, a common phone, an upright tablet and a wide screen
const VIEWPORTS = [
	{ width: 320, height: 568 },
	PHONE_VIEWPORT,
	{ width: 768, height: 1024 },
	{ width: 1440, height: 900 }
];

// A tablet, where the layout is no longer the phone's
const TABLET_VIEWPORT = { width: 1024, height: 768 };

// A tablet held upright, where the message field starts near the foot of the first screen
const UPRIGHT_TABLET_VIEWPORT = { width: 768, height: 1024 };

/** Finds a service's link by the name it is read out with. */
function serviceLink(page: Page, name: string): Locator {
	return page
		.locator(`#${RESOURCES_ID}`)
		.getByRole('link', { name: `${name} (opens in a new tab)`, exact: true });
}

async function fontSizeOf(element: Locator): Promise<number> {
	return pixels(await element.evaluate((node) => getComputedStyle(node).fontSize));
}

/** Gives how far across the screen an element's centre is. */
async function centreOf(element: Locator): Promise<number> {
	const box = must(await element.boundingBox());
	return box.x + box.width / 2;
}

async function fillForm(page: Page): Promise<void> {
	await page.getByRole('textbox', { name: 'Name', exact: true }).fill(VISITOR.name);
	await page.getByRole('textbox', { name: 'Email', exact: true }).fill(VISITOR.email);
	await page.getByRole('textbox', { name: 'Message', exact: true }).fill(VISITOR.message);
}

test.describe('the contact form', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/support');
	});

	test('shows each label above its field', async ({ page }) => {
		for (const label of FIELD_LABELS) {
			const shown = page.locator(`label[for="contact-${label.toLowerCase()}"]`);
			const field = page.getByRole('textbox', { name: label, exact: true });
			await expect(shown).toBeVisible();
			await expect(shown).toHaveCSS('font-size', LABEL_FONT_SIZE);
			await expect(shown).toHaveCSS('color', LABEL_COLOUR);
			const labelBox = await shown.boundingBox();
			const fieldBox = await field.boundingBox();
			expect(labelBox?.height ?? 0).toBeGreaterThanOrEqual(LABEL_MIN_HEIGHT);
			// Its foot is at or above the field's top edge, so the two do not overlap
			const labelBottom = (labelBox?.y ?? Infinity) + (labelBox?.height ?? 0);
			expect(labelBottom).toBeLessThanOrEqual(fieldBox?.y ?? 0);
		}
	});

	test('keeps every field at 16px on a tablet', async ({ page }) => {
		await page.setViewportSize(TABLET_VIEWPORT);
		for (const label of FIELD_LABELS) {
			const field = page.getByRole('textbox', { name: label, exact: true });
			await expect(field).toHaveCSS('font-size', FIELD_FONT_SIZE);
		}
	});

	test('shows the foot of the message field and its ring when tabbed to on an upright tablet', async ({
		page
	}) => {
		await page.setViewportSize(UPRIGHT_TABLET_VIEWPORT);
		await page.getByRole('textbox', { name: 'Email', exact: true }).focus();
		await page.keyboard.press('Tab');
		const message = page.getByRole('textbox', { name: 'Message', exact: true });
		await expect(message).toBeFocused();
		await expect
			.poll(async () => {
				const field = await message.evaluate((element) => {
					const { outlineWidth, outlineOffset } = getComputedStyle(element);
					return { bottom: element.getBoundingClientRect().bottom, outlineWidth, outlineOffset };
				});
				// The ring is drawn outside the field, its offset away
				return field.bottom + pixels(field.outlineOffset) + pixels(field.outlineWidth);
			})
			.toBeLessThanOrEqual(UPRIGHT_TABLET_VIEWPORT.height);
	});

	test('spans the form with Send on a phone only', async ({ page, isMobile }) => {
		const send = page.getByRole('button', { name: 'Send' });
		const field = page.getByRole('textbox', { name: 'Name', exact: true });
		const sendWidth = (await send.boundingBox())?.width ?? 0;
		const fieldWidth = (await field.boundingBox())?.width ?? 0;
		if (isMobile) {
			expect(sendWidth).toBeCloseTo(fieldWidth, 0);
		} else {
			expect(sendWidth).toBeLessThan(fieldWidth / 2);
		}
	});

	test('makes Send at least as tall as a button must be', async ({ page }) => {
		const send = await page.getByRole('button', { name: 'Send' }).boundingBox();
		expect(send?.height ?? 0).toBeGreaterThanOrEqual(BUTTON_HEIGHT);
	});

	test('says how a message is handled', async ({ page }) => {
		await page.getByRole('link', { name: 'How your message is handled' }).click();
		await expect(page).toHaveURL((url) => url.pathname === '/privacy');
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
		// Gmail keeps a copy of each message, under Google's own policy
		const google = page.getByRole('link', {
			name: "Google's privacy policy (opens in a new tab)",
			exact: true
		});
		await expect(google).toHaveAttribute('href', 'https://policies.google.com/privacy');
		await expect(google).toHaveAttribute('target', '_blank');
		await expect(google).toHaveAttribute('rel', 'noopener noreferrer');
	});

	test('names each missing field and moves to the first', async ({ page }) => {
		await page.getByRole('button', { name: 'Send' }).click();
		await expect(page.getByText(NAME_REQUIRED_ERROR)).toBeVisible();
		await expect(page.getByText(EMAIL_INVALID_ERROR)).toBeVisible();
		await expect(page.getByText(MESSAGE_REQUIRED_ERROR)).toBeVisible();
		const name = page.getByRole('textbox', { name: 'Name', exact: true });
		await expect(name).toBeFocused();
		await expect(name).toHaveAttribute('aria-invalid', 'true');
		await expectNoViolations(page);
	});

	test('checks an email address on leaving the field and announces it', async ({ page }) => {
		const email = page.getByRole('textbox', { name: 'Email', exact: true });
		// A live region must be in the page before its text arrives, or it may not be read out
		const error = page.locator('#contact-email-error');
		await expect(error).toHaveAttribute('role', 'alert');
		await expect(error).toBeEmpty();
		await expect(email).toHaveAttribute('aria-describedby', 'contact-email-error');

		await email.fill('not an address');
		await page.keyboard.press('Tab');
		await expect(error).toHaveText(EMAIL_INVALID_ERROR);
	});

	test('keeps the whole of a message that is too long and says so', async ({ page }) => {
		const tooLong = 'a'.repeat(MAX_MESSAGE_LENGTH + 1);
		await fillForm(page);
		const message = page.getByRole('textbox', { name: 'Message', exact: true });
		// As a paste does: fill() would go past a limit the field itself set
		await message.fill('');
		await page.keyboard.insertText(tooLong);
		await page.getByRole('button', { name: 'Send' }).click();
		await expect(page.getByText(MESSAGE_TOO_LONG_ERROR)).toBeVisible();
		await expect(message).toHaveValue(tooLong);
		await expect(message).toBeFocused();
	});

	test('keeps Send where it is when a field is left wrong', async ({ page }) => {
		const send = page.getByRole('button', { name: 'Send' });
		// How far down the form Send is: the page itself may scroll to the field in focus
		const sendTop = (): Promise<number> =>
			send.evaluate((node) => {
				const formTop = node.closest('form')?.getBoundingClientRect().top ?? NaN;
				return node.getBoundingClientRect().top - formTop;
			});
		const before = await sendTop();
		await page.getByRole('textbox', { name: 'Message', exact: true }).focus();
		await page.keyboard.press('Tab');
		await expect(page.getByText(MESSAGE_REQUIRED_ERROR)).toBeVisible();
		// A press on Send takes the keyboard from the field first; Send must not move from under it
		expect(await sendTop()).toBeCloseTo(before, 0);
	});

	test('sends what was typed before the scripts arrived', async ({ page }) => {
		let posted: unknown;
		await page.route(ENDPOINT_PATTERN, async (route) => {
			posted = route.request().postDataJSON();
			await route.fulfill({ json: { success: true, isSent: true } });
		});
		let scriptsArrived = false;
		await page.route('**/_next/static/**/*.js', async (route) => {
			await new Promise((resolve) => setTimeout(resolve, SLOW_SCRIPTS_MS));
			scriptsArrived = true;
			await route.continue();
		});
		// Not waiting for the page to finish loading, which would wait for the scripts
		await page.goto('/support', { waitUntil: 'commit' });
		await fillForm(page);
		expect(scriptsArrived).toBe(false);

		// Until the scripts arrive Send does nothing, so it is pressed until the form answers
		await expect(async () => {
			await page.getByRole('button', { name: 'Send' }).click();
			await expect(
				page.getByText("Thank you for your message. I'll be in touch soon.")
			).toBeVisible({
				timeout: 500
			});
		}).toPass({ timeout: SLOW_SCRIPTS_MS + ANSWER_TIMEOUT_MS });
		expect(posted).toEqual(VISITOR);
	});

	test('sends the message and thanks the visitor', async ({ page }) => {
		let posted: unknown;
		await page.route(ENDPOINT_PATTERN, async (route) => {
			posted = route.request().postDataJSON();
			await route.fulfill({ json: { success: true, isSent: true } });
		});
		await fillForm(page);
		await page.getByRole('button', { name: 'Send' }).click();
		await expect(
			page.getByText("Thank you for your message. I'll be in touch soon.")
		).toBeVisible();
		expect(posted).toEqual(VISITOR);
		await expectNoViolations(page);

		// Send pressed again on the emptied form: the message went, and nothing is wrong
		await page.getByRole('button', { name: 'Send' }).click();
		await expect(page.getByText(NAME_REQUIRED_ERROR)).toBeHidden();
	});

	test('says when a preview copy checked the message but sent nothing', async ({ page }) => {
		await page.route(ENDPOINT_PATTERN, async (route) => {
			await route.fulfill({ json: { success: true, isSent: false } });
		});
		await fillForm(page);
		await page.getByRole('button', { name: 'Send' }).click();
		await expect(page.getByText(/so nothing was sent/)).toBeVisible();
	});

	test('shows the reason when sending fails', async ({ page }) => {
		await page.route(ENDPOINT_PATTERN, async (route) => {
			await route.fulfill({ status: 502, json: { success: false, error: SEND_FAILED_ERROR } });
		});
		await fillForm(page);
		await page.getByRole('button', { name: 'Send' }).click();
		await expect(page.getByRole('alert').filter({ hasText: SEND_FAILED_ERROR })).toBeVisible();
		await expectNoViolations(page);
	});

	test('answers in sight, wherever Send is on the screen, and leaves the keyboard on it', async ({
		page
	}) => {
		await page.route(ENDPOINT_PATTERN, async (route) => {
			await route.fulfill({ status: 502, json: { success: false, error: SEND_FAILED_ERROR } });
		});
		const send = page.getByRole('button', { name: 'Send' });
		const notice = page.getByRole('alert').filter({ hasText: SEND_FAILED_ERROR });
		for (const viewport of VIEWPORTS) {
			await page.setViewportSize(viewport);
			for (const block of ['start', 'center', 'end'] as const) {
				// Changing a field clears the last answer
				await fillForm(page);
				await page
					.getByRole('textbox', { name: 'Name', exact: true })
					.fill(`${VISITOR.name} ${block}`);
				await expect(notice).toHaveCount(0);
				await send.evaluate((button, to) => {
					button.scrollIntoView({ block: to, behavior: 'instant' });
				}, block);
				await send.click();
				const where = `Send at the ${block}, ${String(viewport.width)} pixels wide`;
				await expect(notice, where).toBeInViewport({ ratio: 1 });
				await expect(send, where).toBeFocused();
			}
		}
	});

	test('shows the answer to a message sent with Enter from the first field', async ({ page }) => {
		await page.setViewportSize(PHONE_VIEWPORT);
		await page.route(ENDPOINT_PATTERN, async (route) => {
			await route.fulfill({ json: { success: true, isSent: true } });
		});
		await fillForm(page);
		const name = page.getByRole('textbox', { name: 'Name', exact: true });
		await name.focus();
		await name.evaluate((field) => {
			field.scrollIntoView({ block: 'end', behavior: 'instant' });
		});
		await page.keyboard.press('Enter');
		await expect(page.getByText(/^Thank you for your message/)).toBeInViewport({ ratio: 1 });

		// The fields are empty again, which is no mistake to point out on the way past them
		for (const label of FIELD_LABELS) {
			await expect(page.getByRole('textbox', { name: label, exact: true })).toBeFocused();
			await page.keyboard.press('Tab');
			await expect(page.locator(`#contact-${label.toLowerCase()}-error`)).toBeEmpty();
		}
	});

	test('sends a message once, however often Send is pressed', async ({ page }) => {
		// Held back, so that the form stays at sending until the test answers
		const sends: Route[] = [];
		await page.route(ENDPOINT_PATTERN, (route) => {
			sends.push(route);
		});
		await fillForm(page);
		const send = page.getByRole('button', { name: /^Send/ });
		await send.click();
		await expect(send).toHaveText('Sending...');
		await expect(send).toHaveAttribute('aria-disabled', 'true');
		await expect(page.getByRole('textbox', { name: 'Name', exact: true })).not.toBeEditable();
		// A click would wait for the button to be enabled, so the key is pressed instead
		await page.keyboard.press('Enter');
		await must(sends[0]).fulfill({ json: { success: true, isSent: true } });
		await expect(page.getByText(/^Thank you for your message/)).toBeVisible();
		expect(sends).toHaveLength(1);
	});

	test('explains the limit when too many messages are sent', async ({ page }) => {
		await page.route(ENDPOINT_PATTERN, async (route) => {
			await route.fulfill({ status: 429, contentType: 'text/plain', body: 'Too Many Requests' });
		});
		await fillForm(page);
		await page.getByRole('button', { name: 'Send' }).click();
		await expect(page.getByRole('alert').filter({ hasText: RATE_LIMITED_ERROR })).toBeVisible();
	});
});

test.describe('the support services', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/support');
	});

	test('name each service and say what it offers', async ({ page }) => {
		const services = page.locator(`#${RESOURCES_ID}`);
		await expect(services.getByRole('heading', { name: 'If you are struggling' })).toBeVisible();
		for (const name of SERVICE_NAMES) {
			const link = serviceLink(page, name);
			await expect(link).toHaveAttribute('target', '_blank');
			await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
			await expect(link).toHaveAccessibleDescription(/\w/);
		}
	});

	test('say that NHS Talking Therapies is for England', async ({ page }) => {
		await expect(serviceLink(page, 'NHS Talking Therapies')).toHaveAccessibleDescription(
			/\bEngland\b/
		);
	});

	test('offer a call to each helpline', async ({ page }) => {
		for (const { name, href } of CALLS) {
			const call = page.getByRole('link', { name, exact: true });
			await expect(call).toHaveAttribute('href', href);
		}
	});

	test('give a thumb room on every link', async ({ page }) => {
		const links = page.locator(`#${RESOURCES_ID}`).getByRole('link');
		await expect(links).toHaveCount(SERVICE_NAMES.length + CALLS.length);
		for (const viewport of VIEWPORTS) {
			await page.setViewportSize(viewport);
			const shown = await links.all();
			for (const link of shown) {
				const { width, height } = must(await link.boundingBox());
				const where = `${await link.innerText()} at ${String(viewport.width)} pixels wide`;
				expect(height, where).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
				expect(width, where).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
			}
		}
	});

	test('keep to the width of the form, however long a line is', async ({ page }) => {
		const line = page.locator(`#${RESOURCES_ID}`).getByRole('listitem').first().locator('p');
		await line.evaluate((node) => {
			node.textContent = 'A line much longer than the form is wide. '.repeat(5);
		});
		for (const viewport of VIEWPORTS) {
			await page.setViewportSize(viewport);
			const lineBox = must(await line.boundingBox());
			const fieldBox = must(
				await page.getByRole('textbox', { name: 'Message', exact: true }).boundingBox()
			);
			const where = `${String(viewport.width)} pixels wide`;
			expect(lineBox.x, where).toBeCloseTo(fieldBox.x, 0);
			expect(lineBox.width, where).toBeCloseTo(fieldBox.width, 0);
		}
	});

	test('follow the form down one centre line', async ({ page }) => {
		const services = page.locator(`#${RESOURCES_ID}`);
		const send = page.getByRole('button', { name: 'Send' });
		for (const viewport of VIEWPORTS) {
			await page.setViewportSize(viewport);
			const centre = await centreOf(send);
			const parts = [
				services.getByRole('heading', { level: 2 }),
				...(await services.getByRole('link').all())
			];
			for (const part of parts) {
				const where = `${await part.innerText()} at ${String(viewport.width)} pixels wide`;
				expect(Math.abs((await centreOf(part)) - centre), where).toBeLessThanOrEqual(1);
			}
		}
	});

	test('set the number for Samaritans larger than anything else among them', async ({ page }) => {
		const services = page.locator(`#${RESOURCES_ID}`);
		const call = page.getByRole('link', { name: SAMARITANS_CALL.name, exact: true });
		for (const viewport of VIEWPORTS) {
			await page.setViewportSize(viewport);
			const size = await fontSizeOf(call);
			// As large as the page's own title
			expect(size).toBe(await fontSizeOf(page.getByRole('heading', { level: 1 })));
			const others = await services.locator('h2, h3, p, a').all();
			for (const other of others) {
				if ((await other.getAttribute('href')) !== SAMARITANS_CALL.href) {
					expect(await fontSizeOf(other)).toBeLessThan(size);
				}
			}
		}
	});

	test('start below the photograph, which shows from its top to its foot', async ({ page }) => {
		const photograph = page.locator('main section > img');
		// Its shape is read once: each new width can fetch another copy, and while it loads the image has no size
		const shape = (): Promise<number> =>
			photograph.evaluate((image: HTMLImageElement) => image.naturalWidth / image.naturalHeight);
		await expect.poll(shape).toBeGreaterThan(0);
		const widthToHeight = await shape();
		for (const viewport of [...VIEWPORTS, VERY_WIDE_VIEWPORT]) {
			await page.setViewportSize(viewport);
			const shown = await photograph.evaluate((image) => {
				const { width, height, bottom } = image.getBoundingClientRect();
				return { width, height, bottom };
			});
			// It covers its block, so it is drawn at the larger of these two heights
			const drawnHeight = Math.max(shown.height, shown.width / widthToHeight);
			const where = `${String(viewport.width)} pixels wide`;
			expect(shown.height / drawnHeight, where).toBeCloseTo(1, 2);
			const services = await page
				.locator(`#${RESOURCES_ID}`)
				.evaluate((section) => section.getBoundingClientRect().top);
			expect(services, where).toBeGreaterThanOrEqual(shown.bottom);
		}
	});

	test('can be reached from the top of the page on a phone', async ({ page, isMobile }) => {
		const jump = page.getByRole('link', { name: 'See where to find support' });
		if (!isMobile) {
			await expect(jump).toBeHidden();
			return;
		}
		await jump.click();
		await expect(page).toHaveURL((url) => url.hash === `#${RESOURCES_ID}`);
		await expect(page.getByRole('heading', { name: 'If you are struggling' })).toBeInViewport();
	});

	test('show the whole of the number for Samaritans when the page opens at them', async ({
		page
	}) => {
		const call = page.getByRole('link', { name: SAMARITANS_CALL.name, exact: true });
		for (const viewport of VIEWPORTS) {
			await page.setViewportSize(viewport);
			// A new address each time, so that the browser opens the page at the section afresh
			await page.goto(`/support?width=${String(viewport.width)}#${RESOURCES_ID}`);
			await expect(call, `${String(viewport.width)} pixels wide`).toBeInViewport({ ratio: 1 });
		}
	});

	test('show the whole of that number on a phone with larger text too', async ({ page }) => {
		await page.setViewportSize(PHONE_VIEWPORT);
		// The browser's own text size setting, which a page cannot set for itself
		const session = await page.context().newCDPSession(page);
		await session.send('Page.setFontSizes', { fontSizes: { standard: LARGER_TEXT_PX } });
		await page.goto(`/support?text=large#${RESOURCES_ID}`);
		await expect(page.locator('html')).toHaveCSS('font-size', `${String(LARGER_TEXT_PX)}px`);
		const call = page.getByRole('link', { name: SAMARITANS_CALL.name, exact: true });
		await expect(call).toBeInViewport({ ratio: 1 });
	});

	test('can be reached from the top of the page on a phone on its side', async ({ page }) => {
		await page.setViewportSize(SIDEWAYS_PHONE_VIEWPORT);
		await expect(page.getByRole('link', { name: 'See where to find support' })).toBeVisible();
	});
});

test('the contact page is named in its tab as in its heading', async ({ page }) => {
	await page.goto('/support');
	const heading = await page.getByRole('heading', { level: 1 }).innerText();
	await expect(page).toHaveTitle(`${heading} | ${SITE_NAME}`);
});
