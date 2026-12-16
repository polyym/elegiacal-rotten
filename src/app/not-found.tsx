import type { Metadata } from 'next';
import type { JSX } from 'react';
import Link from 'next/link';
import { Backdrop } from '@/components/Backdrop';
import { postPath } from '@/lib/post-format';
import { getPosts } from '@/lib/posts';
import { POST_BACKGROUND, SITE_NAME } from '@/lib/site';
import button from '@/styles/button.module.css';
import styles from './not-found.module.css';

export const metadata: Metadata = {
	title: 'Page Not Found'
};

/** The missing page. It lists every poem, so a reader who followed an old link can go straight to one. */
export default function NotFound(): JSX.Element {
	return (
		<section className={styles.page}>
			<Backdrop src={POST_BACKGROUND} sizes="(max-aspect-ratio: 21/20) 105vh, 100vw" preload />
			<h1 className={styles.code}>404</h1>
			<p className={styles.title}>Page Not Found</p>
			<p className={styles.text}>
				The page you&apos;re looking for seems to have wandered off into the poetic void.
			</p>
			<Link href="/" className={`${button.button} ${button.filled}`}>
				Return to {SITE_NAME}
			</Link>

			<section className={styles.poems} aria-labelledby="poems-heading">
				<h2 id="poems-heading" className={styles.poemsTitle}>
					Or read a poem
				</h2>
				<ul className={styles.poemList}>
					{getPosts('poem').map((poem) => (
						<li key={poem.id}>
							<Link href={postPath(poem.id)} className={styles.poemLink}>
								{poem.title}
							</Link>
						</li>
					))}
				</ul>
			</section>
		</section>
	);
}
