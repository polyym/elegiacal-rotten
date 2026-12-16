import type { JSX } from 'react';
import { POST_BACKGROUND } from '@/lib/site';
import { Backdrop } from './Backdrop';
import styles from './FixedBackdrop.module.css';

/**
 * The dark post photograph, held still behind the whole page while it
 * scrolls. It is fetched first, as the page's first picture.
 */
export function FixedBackdrop(): JSX.Element {
	return (
		<div className={styles.backdrop}>
			{/* The photograph is 3:2, so on a screen narrower than that it is drawn 1.5 times as wide as the screen is tall */}
			<Backdrop src={POST_BACKGROUND} sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" preload />
		</div>
	);
}
