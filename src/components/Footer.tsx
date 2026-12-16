import type { JSX } from 'react';
import Link from 'next/link';
import { AUTHOR, COPYRIGHT_YEAR, FOOTER_ITEMS, SITE_NAME, SOURCE_URL } from '@/lib/site';
import styles from './Footer.module.css';

/**
 * The foot of every page: the name, a link to each page and to the support
 * services, and the copyright notice. The year is the one the writing was
 * first published, as on the Wix site, so it stays the same from build to build.
 */
export function Footer(): JSX.Element {
	return (
		<footer className={styles.footer}>
			<div className={styles.frame}>
				<div className={styles.content}>
					<Link href="/" className={styles.name}>
						{SITE_NAME}
					</Link>
					<nav aria-label="Footer">
						<ul className={styles.links}>
							{FOOTER_ITEMS.map((item) => (
								<li key={item.href}>
									<Link href={item.href} className={styles.link}>
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
					<p className={styles.credit}>
						<small>
							&copy;{COPYRIGHT_YEAR} by {SITE_NAME}; {AUTHOR.name}.{' '}
							<a
								href={SOURCE_URL}
								target="_blank"
								rel="noopener noreferrer"
								className={styles.source}
							>
								View source<span className="visually-hidden"> (opens in a new tab)</span>
							</a>
						</small>
					</p>
				</div>
			</div>
		</footer>
	);
}
