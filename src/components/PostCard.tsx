import type { JSX } from 'react';
import type { Post } from '@/lib/posts';
import Link from 'next/link';
import { KIND_LABELS, postPath } from '@/lib/post-format';
import { AUTHOR } from '@/lib/site';
import heading from '@/styles/heading.module.css';
import { Backdrop } from './Backdrop';
import { BylineText } from './Byline';
import styles from './PostCard.module.css';

interface PostCardProps {
	readonly post: Post;
	/** Name the post's kind under the rule */
	readonly shouldShowKind: boolean;
}

/** A card with the post's whole cover behind its title. The whole card is the link. */
export function PostCard({ post, shouldShowKind }: PostCardProps): JSX.Element {
	return (
		<article className={styles.card}>
			{/*
			 * The card is at most 420px wide, so the cover, shown whole inside it,
			 * is never drawn wider than that.
			 */}
			<Backdrop src={post.cover} sizes="420px" isWhole />
			<div className={styles.top}>
				<p>{AUTHOR.name}</p>
				<BylineText post={post} className={styles.byline} />
			</div>
			<div className={styles.bottom}>
				<h3 className={heading.card}>
					<Link href={postPath(post.id)} className={styles.title}>
						{post.title}
					</Link>
				</h3>
				<div className={styles.rule} aria-hidden="true" />
				{shouldShowKind && <p className={styles.kind}>{KIND_LABELS[post.kind]}</p>}
			</div>
		</article>
	);
}
