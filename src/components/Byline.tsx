import type { JSX } from 'react';
import type { Post } from '@/lib/posts';
import Image from 'next/image';
import { formatPublishedOn, readTimeMinutes } from '@/lib/post-format';
import { AUTHOR } from '@/lib/site';
import styles from './Byline.module.css';

const AVATAR_SIZE = 50;

interface BylineProps {
	readonly post: Post;
	/** Set the type on this class, and --dot-space for the room either side of each dot */
	readonly className?: string;
	/** Start with the author's name, where nothing beside it gives it already */
	readonly hasName?: boolean;
}

/** The author's picture beside a post's date and read time. */
export function Byline({ post, className = '', hasName = false }: BylineProps): JSX.Element {
	return (
		<div className={`${styles.byline} ${className}`}>
			<Image
				src={AUTHOR.picture}
				alt=""
				width={AVATAR_SIZE}
				height={AVATAR_SIZE}
				className={styles.avatar}
			/>
			<BylineText post={post} hasName={hasName} />
		</div>
	);
}

/** A byline's words alone, with a dot between each and the next. */
export function BylineText({ post, className = '', hasName = false }: BylineProps): JSX.Element {
	return (
		<div className={`${styles.text} ${className}`}>
			<p className={styles.items}>
				{hasName && <span className={styles.item}>{AUTHOR.name}</span>}
				<time dateTime={post.publishedOn} className={styles.item}>
					{formatPublishedOn(post.publishedOn)}
				</time>
				<span className={styles.item}>{readTimeMinutes(post.body)} min read</span>
			</p>
		</div>
	);
}
