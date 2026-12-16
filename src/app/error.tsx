'use client';

import type { JSX } from 'react';
import Link from 'next/link';
import button from '@/styles/button.module.css';
import styles from './error.module.css';

interface ErrorPageProps {
	readonly retry: () => void;
}

/** Shown in place of a page whose code fails in the browser. */
export default function ErrorPage({ retry }: ErrorPageProps): JSX.Element {
	return (
		<section className={styles.page}>
			<h1 className={styles.title}>Something went wrong</h1>
			<p className={styles.text}>An unexpected error occurred. Please try again.</p>
			<div className={styles.actions}>
				<button type="button" className={`${button.button} ${button.filled}`} onClick={retry}>
					Try again
				</button>
				<Link href="/" className={`${button.button} ${button.outlined}`}>
					Go home
				</Link>
			</div>
		</section>
	);
}
