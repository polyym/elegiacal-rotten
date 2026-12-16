import type { JSX } from 'react';
import type { Post } from '@/lib/posts';
import { PoemCard } from './PoemCard';
import { PostCard } from './PostCard';
import styles from './PostList.module.css';

export type PostListVariant = 'card' | 'poem';

interface PostListProps {
	readonly posts: readonly Post[];
	/** Cards in a grid, or a cover with a panel of details on each row */
	readonly variant: PostListVariant;
	/** Name each post's kind on its card. The page decides, with shouldShowKind() in lib/posts.ts */
	readonly shouldShowKind: boolean;
}

/** Lists posts in the order given, as wide as the element around it. */
export function PostList({ posts, variant, shouldShowKind }: PostListProps): JSX.Element {
	if (variant === 'poem') {
		return (
			<div className={styles.rows}>
				{posts.map((post) => (
					<PoemCard key={post.id} post={post} shouldShowKind={shouldShowKind} />
				))}
			</div>
		);
	}
	return (
		<div className={styles.grid}>
			{posts.map((post) => (
				<PostCard key={post.id} post={post} shouldShowKind={shouldShowKind} />
			))}
		</div>
	);
}
