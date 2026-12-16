import type { JSX } from 'react';
import Image from 'next/image';
import { Backdrop } from '@/components/Backdrop';
import { pageMetadata } from '@/lib/metadata';
import styles from './page.module.css';

// The quote in two halves: a wide screen breaks the line between them
const QUOTE_START = "We don't see things as they are, we";
const QUOTE_END = 'see them as we are.';
const QUOTE_AUTHOR = 'Anaïs Nin';

const SECOND_IMAGE = { src: '/Images/quote_1_ellegiacally_rotten.jpg', width: 1600, height: 1127 };

export const metadata = pageMetadata({
	title: 'Quote',
	description: `A quote from ${QUOTE_AUTHOR}: “${QUOTE_START} ${QUOTE_END}”`,
	path: '/quote'
});

export default function QuotePage(): JSX.Element {
	return (
		<>
			<h1 className="visually-hidden">Quote</h1>
			<section className={styles.quote}>
				<div className={styles.band}>
					<Backdrop
						src="/Images/quote_2_ellegiacally_rotten.jpg"
						sizes="(max-width: 1072px) 1072px, 100vw"
						className={styles.bandImage}
						preload
					/>
					<figure className={`${styles.figure} rise`}>
						<blockquote className={styles.words}>
							<p>
								&ldquo;{QUOTE_START} <br />
								{QUOTE_END}&rdquo;
							</p>
						</blockquote>
						<figcaption className={styles.author}>
							<cite>{QUOTE_AUTHOR}</cite>
						</figcaption>
					</figure>
				</div>
				{/* The screen's width less its gutters, up to 80rem (1280px) */}
				<Image
					{...SECOND_IMAGE}
					alt=""
					sizes="(min-width: 80rem) 80rem, 100vw"
					className={styles.second}
				/>
			</section>
		</>
	);
}
