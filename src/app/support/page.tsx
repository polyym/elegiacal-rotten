import type { JSX } from 'react';
import Image from 'next/image';
import { Backdrop } from '@/components/Backdrop';
import { ContactForm } from '@/components/ContactForm';
import { pageMetadata } from '@/lib/metadata';
import { RESOURCES_ID, SITE_NAME } from '@/lib/site';
import heading from '@/styles/heading.module.css';
import styles from './page.module.css';

export const metadata = pageMetadata({
	title: 'Contact Me',
	description: `Get in touch with ${SITE_NAME}. Send a message or find helpful resources.`,
	path: '/support'
});

const PAGE_IMAGE = '/Images/support_2_ellegiacally_rotten.jpg';

const PORTRAIT = { src: '/Images/support_1_ellegiacally_rotten.jpg', width: 776, height: 803 };

/** Joins the parts of a number, so that it never breaks in two */
const NO_BREAK_SPACE = '\u{A0}';

interface Resource {
	/** Names the lines that describe it, for the link's description */
	readonly id: string;
	readonly name: string;
	readonly url: string;
	/** What it offers, then how to reach it. Checked against each site on 14 December 2026 */
	readonly offers: string;
	readonly reach: string;
	/** The number to ring, spaced as it is read out */
	readonly phone?: string;
	/** Someone answers at any hour, so the number is set the largest */
	readonly isAlwaysOpen?: boolean;
}

const RESOURCES: readonly Resource[] = [
	{
		id: 'samaritans',
		name: 'Samaritans',
		url: 'https://www.samaritans.org/how-we-can-help/contact-samaritan',
		offers: 'Someone to listen, any time, day or night.',
		reach: 'Calls are free from any phone.',
		phone: '116 123',
		isAlwaysOpen: true
	},
	{
		id: 'talking-therapies',
		name: 'NHS Talking Therapies',
		url: 'https://www.nhs.uk/nhs-services/mental-health-services/find-nhs-talking-therapies-for-anxiety-and-depression/',
		offers: 'Help in England with anxiety and depression.',
		reach: 'Refer yourself, or ask your GP to refer you.'
	},
	{
		id: 'narcotics-anonymous',
		name: 'Narcotics Anonymous UK',
		url: 'https://ukna.org',
		offers: 'Meetings across the UK for anyone who wants to stop using drugs.',
		reach: 'The helpline is open from 10am to midnight.',
		phone: '0300 999 1212'
	}
];

export default function SupportPage(): JSX.Element {
	return (
		<>
			<section className={styles.opening}>
				<Backdrop src={PAGE_IMAGE} sizes="100vw" className={styles.photograph} preload />
				<div className={styles.portrait}>
					<Image {...PORTRAIT} alt="" sizes="280px" className={styles.portraitImage} />
				</div>

				<div className={`${styles.heading} rise`}>
					<h1 className={styles.title}>Contact Me</h1>
					{/* On a phone, either way up, the support services are a long way down, past the form */}
					<p className={styles.helpNow}>
						Need help now?{' '}
						<a href={`#${RESOURCES_ID}`} className={styles.helpLink}>
							See where to find support
						</a>
					</p>
				</div>

				<ContactForm />
			</section>

			<section id={RESOURCES_ID} className={styles.resources} aria-labelledby="resources-heading">
				<h2 id="resources-heading" className={heading.section}>
					If you are struggling
				</h2>
				<p className={styles.intro}>You do not have to face it alone.</p>
				<ul className={styles.resourceList}>
					{RESOURCES.map(({ id, name, url, offers, reach, phone, isAlwaysOpen = false }) => (
						<li key={id}>
							<h3 className={styles.resourceName}>
								<a
									href={url}
									target="_blank"
									rel="noopener noreferrer"
									className={styles.resourceLink}
									aria-describedby={`resource-${id}`}
								>
									{name}
									<span className="visually-hidden"> (opens in a new tab)</span>
								</a>
							</h3>
							<p id={`resource-${id}`}>
								<span className={styles.line}>{offers}</span>{' '}
								<span className={styles.line}>{reach}</span>
							</p>
							{phone === undefined ? null : (
								<a
									href={`tel:${phone.replaceAll(' ', '')}`}
									className={
										isAlwaysOpen ? `${styles.resourceLink} ${styles.lead}` : styles.resourceLink
									}
								>
									{/* A function, because the lint rule rejects a replacement it cannot see is plain text */}
									Call {phone.replaceAll(' ', () => NO_BREAK_SPACE)}
									<span className="visually-hidden"> ({name})</span>
								</a>
							)}
						</li>
					))}
				</ul>
			</section>
		</>
	);
}
