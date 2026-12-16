import type { JSX } from 'react';
import Image from 'next/image';
import styles from './Backdrop.module.css';

interface BackdropProps {
	/** A path under public/ */
	readonly src: string;
	/** How wide the picture shows at each screen width, as for an img sizes attribute */
	readonly sizes: string;
	/** Sets where the picture is anchored when it is cropped, or how it meets the page at its edge */
	readonly className?: string;
	/** Show the whole picture, with the section's own ground beside it, instead of cropping it: for a post's cover */
	readonly isWhole?: boolean;
	/** Fetch it first: for a picture at the top of the page */
	readonly preload?: boolean;
}

/**
 * A photograph that fills its section behind the content. A photograph that
 * only sets a mood is cropped to cover the section. One a visitor comes to
 * see, such as a post's cover, is shown whole (isWhole). The section must be
 * positioned and isolated (see Backdrop.module.css). The image CDN sends the
 * picture at the width the screen needs.
 */
export function Backdrop({
	src,
	sizes,
	className,
	isWhole = false,
	preload = false
}: BackdropProps): JSX.Element {
	const classNames = [styles.backdrop, isWhole ? styles.whole : undefined, className];
	return (
		<Image
			src={src}
			alt=""
			fill
			sizes={sizes}
			preload={preload}
			className={classNames.filter((name) => name !== undefined).join(' ')}
		/>
	);
}
