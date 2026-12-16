import type { JSX } from 'react';
import Link from 'next/link';
import { FixedBackdrop } from '@/components/FixedBackdrop';
import { pageMetadata } from '@/lib/metadata';
import { SITE_NAME } from '@/lib/site';
import styles from './page.module.css';

export const metadata = pageMetadata({
	title: 'Privacy',
	description: `What ${SITE_NAME} collects about you, and what happens to it.`,
	path: '/privacy'
});

const NETLIFY_PRIVACY_URL = 'https://www.netlify.com/privacy/';
const GOOGLE_PRIVACY_URL = 'https://policies.google.com/privacy';

/**
 * The privacy note. What it says of the site rests on the code: the content
 * policy in netlify.toml, the contact form in src/lib/contact and the
 * function in netlify/functions/contact.mts. What it says Gmail and Netlify
 * keep rests on those services and the policies it links. Change this page
 * when any of them changes.
 */
export default function PrivacyPage(): JSX.Element {
	return (
		<div className={styles.page}>
			{/* Inside the page's one element, as on a post: see src/app/post/[id]/page.tsx */}
			<FixedBackdrop />

			<h1 className={styles.title}>Privacy</h1>
			<p className={styles.lead}>What this site collects about you, and what happens to it.</p>

			<h2 className={styles.heading}>Cookies and tracking</h2>
			<p className={styles.text}>
				This site sets no cookies. It has no analytics and no trackers. Its fonts, pictures and
				scripts all load from this site, not from any other.
			</p>

			<h2 className={styles.heading}>The contact form</h2>
			<p className={styles.text}>
				When you send a message, the form sends your name, email address and message to a Netlify
				Function. The function emails them to the site&apos;s owner through Gmail, with your address
				set so that the owner can reply. Nothing is stored on this site.
			</p>
			<p className={styles.text}>
				The owner keeps messages in their mailbox. Gmail also keeps a copy in the Sent Mail of the
				account the form sends from, under{' '}
				<a
					href={GOOGLE_PRIVACY_URL}
					target="_blank"
					rel="noopener noreferrer"
					className={styles.link}
				>
					Google&apos;s privacy policy
					<span className="visually-hidden"> (opens in a new tab)</span>
				</a>
				. To have yours deleted from both, or to ask about this page, write through{' '}
				<Link href="/support" className={styles.link}>
					the contact form
				</Link>
				.
			</p>

			<h2 className={styles.heading}>Hosting</h2>
			<p className={styles.text}>
				Netlify hosts this site. It handles each request and the IP address it comes from, and uses
				that address to limit how many messages one address can send. It keeps logs of requests and
				of the contact function for a time, under{' '}
				<a
					href={NETLIFY_PRIVACY_URL}
					target="_blank"
					rel="noopener noreferrer"
					className={styles.link}
				>
					its own privacy policy<span className="visually-hidden"> (opens in a new tab)</span>
				</a>
				.
			</p>
		</div>
	);
}
