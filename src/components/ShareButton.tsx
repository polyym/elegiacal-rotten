'use client';

import type { JSX } from 'react';
import type { ShareOutcome } from '@/lib/share';
import { useEffect, useState } from 'react';
import { COPIED_MS } from '@/lib/constants';
import { shareOrCopy } from '@/lib/share';
import button from '@/styles/button.module.css';
import { Icon } from './Icon';
import styles from './ShareButton.module.css';

const COPIED = 'Link copied';
const NOT_COPIED = 'Could not copy the link';

// No notice once the reader has seen the share sheet, whether they used it or closed it
const NOTICES: Readonly<Record<ShareOutcome, string>> = {
	shared: '',
	cancelled: '',
	copied: COPIED,
	'not-copied': NOT_COPIED
};

interface ShareButtonProps {
	/** The post's title, handed to the app the reader shares to */
	readonly title: string;
	/** The post's canonical address on the live site */
	readonly url: string;
}

/**
 * Shares a post through the device's own share sheet where there is one, and
 * otherwise copies its address. Whether the copy worked is said in a status
 * region that is in the page from the start, so that a screen reader
 * announces it.
 */
export function ShareButton({ title, url }: ShareButtonProps): JSX.Element {
	const [notice, setNotice] = useState('');

	useEffect(() => {
		const timer =
			notice === COPIED
				? setTimeout(() => {
						setNotice('');
					}, COPIED_MS)
				: undefined;
		return () => {
			clearTimeout(timer);
		};
	}, [notice]);

	async function share(): Promise<void> {
		setNotice('');
		const outcome = await shareOrCopy({ title, url });
		setNotice(NOTICES[outcome]);
	}

	return (
		<div className={styles.share}>
			<button
				type="button"
				className={`${button.button} ${button.outlined} ${styles.button}`}
				onClick={() => {
					void share();
				}}
			>
				<Icon name="share" className={styles.icon} />
				Share
			</button>
			<p role="status" className={styles.status}>
				{notice}
			</p>
		</div>
	);
}
