import type { JSX } from 'react';
import type { Post } from '@/lib/posts';
import type { PostListVariant } from './PostList';
import Link from 'next/link';
import { getListLinks, getRecentPosts, shouldShowKind } from '@/lib/posts';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';
import button from '@/styles/button.module.css';
import heading from '@/styles/heading.module.css';
import { Backdrop } from './Backdrop';
import { PostBrowser } from './PostBrowser';
import { PostList } from './PostList';
import styles from './ListingPage.module.css';

const HERO_IMAGE = '/Images/home_1_ellegiacally_rotten.jpg';
const LIST_IMAGE = '/Images/home_3_ellegiacally_rotten.jpg';

interface ListingPageProps {
	readonly posts: readonly Post[];
	readonly variant: PostListVariant;
	/** The hero button that jumps down to the list */
	readonly jumpLabel: string;
	/** The list's heading: "All Posts" on the home page, the section's name on a section page */
	readonly listHeading: string;
}

/** The home page and each section page: a hero, the newest posts, then the full list. */
export function ListingPage({
	posts,
	variant,
	jumpLabel,
	listHeading
}: ListingPageProps): JSX.Element {
	return (
		<>
			<section className={styles.hero}>
				{/* The 3:4 photograph is drawn as wide as the screen: at the default text size the hero is never taller than 4/3 of its width */}
				<Backdrop src={HERO_IMAGE} sizes="100vw" className={styles.heroPicture} preload />
				<div className={`${styles.heading} rise rise-quick`}>
					<h1 className={styles.title}>{SITE_NAME}</h1>
					<p className={styles.tagline}>{SITE_TAGLINE}</p>
				</div>
				<div className={`${styles.actions} ${styles.column} rise`}>
					<a href="#posts" className={`${button.button} ${button.filled}`}>
						{jumpLabel}
					</a>
					<Link
						href="/support"
						className={`${button.button} ${button.outlined} ${styles.overPhoto}`}
					>
						Reach Out
					</Link>
				</div>
			</section>

			<section className={styles.recent} aria-labelledby="recent-heading">
				<div className={styles.column}>
					<h2 id="recent-heading" className={heading.section}>
						Recent Posts
					</h2>
					<PostList posts={getRecentPosts()} variant="card" shouldShowKind={shouldShowKind()} />
				</div>
			</section>

			<section id="posts" className={styles.all} aria-labelledby="posts-heading">
				<Backdrop src={LIST_IMAGE} sizes="100vw" className={styles.allPicture} />
				<div className={styles.column}>
					<h2 id="posts-heading" className={heading.section}>
						{listHeading}
					</h2>
					<PostBrowser
						posts={posts}
						variant={variant}
						links={getListLinks()}
						shouldShowKind={shouldShowKind()}
					/>
				</div>
			</section>
		</>
	);
}
