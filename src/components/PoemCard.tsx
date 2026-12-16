import type { JSX } from 'react';
import type { Post } from '@/lib/posts';
import Link from 'next/link';
import { KIND_LABELS, postPath } from '@/lib/post-format';
import { POST_BACKGROUND } from '@/lib/site';
import heading from '@/styles/heading.module.css';
import { Backdrop } from './Backdrop';
import { Byline } from './Byline';
import styles from './PoemCard.module.css';

interface PoemCardProps {
	readonly post: Post;
	/** Name the post's kind under the rule */
	readonly shouldShowKind: boolean;
}

/**
 * A post's whole cover beside a panel with its title. The panel is the link;
 * the cover stacks above it below 48rem.
 */
export function PoemCard({ post, shouldShowKind }: PoemCardProps): JSX.Element {
	return (
		<article className={styles.card}>
			<div className={styles.cover}>
				{/* As wide as the column below 48rem, then half of it, at most 432px */}
				<Backdrop src={post.cover} sizes="(min-width: 48rem) 432px, calc(100vw - 2.5rem)" isWhole />
			</div>
			<div className={styles.details}>
				{/*
				 * The 3:2 photograph covers the panel, so it is drawn as wide as the
				 * panel or 1.5 times as wide as the panel is tall, whichever is more.
				 * At the default text size the panel is 420px tall from 48rem and at
				 * most 432px wide, so that is 630px. Below 48rem it is as wide as the
				 * column and as tall as its text, and the photograph is drawn between
				 * about 280px and 730px wide.
				 */}
				<Backdrop src={POST_BACKGROUND} sizes="630px" />
				<Byline post={post} className={styles.byline} />
				<h3 className={`${heading.card} ${styles.heading}`}>
					<Link href={postPath(post.id)} className={styles.title}>
						{post.title}
					</Link>
				</h3>
				<div className={styles.foot}>
					<div className={styles.rule} aria-hidden="true" />
					{shouldShowKind && <p className={styles.kind}>{KIND_LABELS[post.kind]}</p>}
				</div>
			</div>
		</article>
	);
}
