'use client';

import type { ChangeEvent, FocusEvent, JSX, SubmitEvent } from 'react';
import type { ContactField, FieldErrors } from '@/lib/contact/rules';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { checkContact, checkField, CONTACT_FIELDS } from '@/lib/contact/rules';
import { sendContact } from '@/lib/contact/send';
import button from '@/styles/button.module.css';
import styles from './ContactForm.module.css';

const SENT_NOTICE = "Thank you for your message. I'll be in touch soon.";
// A Deploy Preview or local copy checks the message but has no mail account
const CHECKED_NOTICE =
	'This is a preview copy of the site, so nothing was sent. On the live site this message would have gone through.';

/**
 * The contact form. Each field is checked as the visitor leaves it and again
 * on sending, with the same rules the contact function applies. The fields
 * keep their own text, so what a visitor types or the browser fills in before
 * the page's scripts have loaded is still there when they have.
 */
export function ContactForm(): JSX.Element {
	type Status =
		| { readonly kind: 'idle' }
		| { readonly kind: 'sending' }
		| { readonly kind: 'sent' }
		| { readonly kind: 'checked' }
		| { readonly kind: 'failed'; readonly message: string };

	const [errors, setErrors] = useState<FieldErrors>({});
	const [status, setStatus] = useState<Status>({ kind: 'idle' });
	const nameRef = useRef<HTMLInputElement>(null);
	const emailRef = useRef<HTMLInputElement>(null);
	const messageRef = useRef<HTMLTextAreaElement>(null);
	const noticeRef = useRef<HTMLDivElement>(null);
	const isSending = status.kind === 'sending';
	const hasAnswer = status.kind !== 'idle' && !isSending;

	// The notice is beside Send, but a message sent with Enter from a field
	// higher up can leave it out of sight
	useEffect(() => {
		if (hasAnswer) {
			noticeRef.current?.scrollIntoView({ block: 'nearest' });
		}
	}, [hasAnswer]);

	function focusField(field: ContactField): void {
		const refs = { name: nameRef, email: emailRef, message: messageRef };
		refs[field].current?.focus();
	}

	function change(field: ContactField, value: string): void {
		if (errors[field] !== undefined && checkField(field, value) === undefined) {
			setErrors((current) => withoutError(current, field));
		}
		if (hasAnswer) {
			setStatus({ kind: 'idle' });
		}
	}

	function leave(field: ContactField, value: string): void {
		// A message that went through leaves the fields empty, and that is no mistake
		if (status.kind === 'sent' || status.kind === 'checked') {
			return;
		}
		const error = checkField(field, value);
		setErrors((current) =>
			error === undefined ? withoutError(current, field) : { ...current, [field]: error }
		);
	}

	async function submit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
		event.preventDefault();
		if (isSending) {
			return;
		}
		const form = event.currentTarget;
		const values = readValues(form);
		// Send pressed again on the emptied form: the last message went, and nothing is wrong
		if (
			(status.kind === 'sent' || status.kind === 'checked') &&
			CONTACT_FIELDS.every((field) => values[field] === '')
		) {
			return;
		}
		const checked = checkContact(values);
		if (!checked.success) {
			setErrors(checked.errors);
			const firstWrong = CONTACT_FIELDS.find((field) => checked.errors[field] !== undefined);
			if (firstWrong !== undefined) {
				focusField(firstWrong);
			}
			return;
		}
		setErrors({});
		setStatus({ kind: 'sending' });
		const result = await sendContact(checked.data);
		if (!result.success) {
			setStatus({ kind: 'failed', message: result.error });
			return;
		}
		setStatus({ kind: result.data.isSent ? 'sent' : 'checked' });
		form.reset();
	}

	/**
	 * Gives what every field shares. While a message is sending the fields are
	 * read-only, not disabled: a disabled control loses the keyboard's place.
	 */
	function fieldProps(field: ContactField, className: string) {
		const isInvalid = errors[field] !== undefined;
		return {
			id: `contact-${field}`,
			name: field,
			required: true,
			readOnly: isSending,
			'aria-invalid': isInvalid,
			'aria-describedby': `contact-${field}-error`,
			className: isInvalid ? `${className} ${styles.invalid}` : className,
			onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
				change(field, event.target.value);
			},
			onBlur: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
				leave(field, event.target.value);
			}
		};
	}

	// Always in the page, so that a message is announced when it arrives
	function errorText(field: ContactField): JSX.Element {
		return (
			<p id={`contact-${field}-error`} className={styles.error} role="alert">
				{errors[field]}
			</p>
		);
	}

	return (
		<form
			className={`${styles.form} rise`}
			noValidate
			onSubmit={(event) => {
				void submit(event);
			}}
		>
			<div className={styles.field}>
				<label htmlFor="contact-name" className={styles.label}>
					Name
				</label>
				<input
					{...fieldProps('name', styles.input)}
					ref={nameRef}
					type="text"
					autoComplete="name"
				/>
				{errorText('name')}
			</div>

			<div className={styles.field}>
				<label htmlFor="contact-email" className={styles.label}>
					Email
				</label>
				<input
					{...fieldProps('email', styles.input)}
					ref={emailRef}
					type="email"
					autoComplete="email"
				/>
				{errorText('email')}
			</div>

			<div className={styles.field}>
				<label htmlFor="contact-message" className={styles.label}>
					Message
				</label>
				<textarea
					{...fieldProps('message', styles.textarea)}
					ref={messageRef}
					// A hint only: the label above says what the field is for
					placeholder="What's on your mind?"
				/>
				{errorText('message')}
			</div>

			<div ref={noticeRef}>
				<div aria-live="polite">
					{status.kind === 'sent' || status.kind === 'checked' ? (
						<p className={`${styles.banner} ${styles.success}`}>
							{status.kind === 'sent' ? SENT_NOTICE : CHECKED_NOTICE}
						</p>
					) : null}
				</div>
				<div role="alert">
					{status.kind === 'failed' ? (
						<p className={`${styles.banner} ${styles.failure}`}>{status.message}</p>
					) : null}
				</div>
			</div>

			<div className={styles.actions}>
				<button
					type="submit"
					className={`${button.button} ${button.filled} ${styles.send}`}
					aria-disabled={isSending}
				>
					{isSending ? (
						<>
							<span className={styles.spinner} aria-hidden="true" />
							Sending...
						</>
					) : (
						'Send'
					)}
				</button>
			</div>
			<p className={styles.privacy}>
				<Link href="/privacy" className={styles.privacyLink}>
					How your message is handled
				</Link>
			</p>
		</form>
	);
}

/** Reads what each field holds now, whether or not the page's scripts saw it typed */
function readValues(form: HTMLFormElement): Record<ContactField, string> {
	const entries = new FormData(form);
	function text(field: ContactField): string {
		const entry = entries.get(field);
		return typeof entry === 'string' ? entry : '';
	}
	return { name: text('name'), email: text('email'), message: text('message') };
}

function withoutError(errors: FieldErrors, field: ContactField): FieldErrors {
	return Object.fromEntries(Object.entries(errors).filter(([key]) => key !== field));
}
