import type { JSX } from 'react';
import type { Post } from '@/lib/posts';
import Image from 'next/image';
import Link from 'next/link';
import { formatPublishedOn, postPath } from '@/lib/post-format';
import styles from './PostLinks.module.css';

const THUMB_SIZE = 64;

type PostLinksLayout = 'list' | 'pair';

export interface PostLinkItem {
	readonly post: Post;
	/** A word above the title, such as "Next" */
	readonly label?: string;
	/** Marks the post as the one just before or just after the page it is linked from */
	readonly rel?: 'prev' | 'next';
}

interface PostLinksProps {
	readonly items: readonly PostLinkItem[];
	/** One row under another, or from 40rem a pair side by side with the next post on the right */
	readonly layout: PostLinksLayout;
}

/**
 * Posts as compact rows: a small square cover, then the label, title and
 * date. The whole row is the link.
 */
export function PostLinks({ items, layout }: PostLinksProps): JSX.Element {
	return (
		<ul className={layout === 'pair' ? `${styles.links} ${styles.pair}` : styles.links}>
			{items.map(({ post, label, rel }) => (
				<li key={post.id} className={rel === 'next' ? styles.next : undefined}>
					<Link href={postPath(post.id)} rel={rel} className={styles.row}>
						<Image
							src={post.cover}
							alt=""
							width={THUMB_SIZE}
							height={THUMB_SIZE}
							className={styles.thumb}
						/>
						{/* The spaces keep the words apart in the link's name */}
						<span className={styles.words}>
							{label === undefined ? null : <span className={styles.label}>{label} </span>}
							<span className={styles.title}>{post.title} </span>
							<time dateTime={post.publishedOn} className={styles.date}>
								{formatPublishedOn(post.publishedOn)}
							</time>
						</span>
					</Link>
				</li>
			))}
		</ul>
	);
}
