import type { Metadata } from 'next';
import type { JSX } from 'react';
import type { PostLinkItem } from '@/components/PostLinks';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Byline } from '@/components/Byline';
import { FixedBackdrop } from '@/components/FixedBackdrop';
import { PostLinks } from '@/components/PostLinks';
import { PostList } from '@/components/PostList';
import { ShareButton } from '@/components/ShareButton';
import { pageMetadata } from '@/lib/metadata';
import { formatPublishedOn, partName, postPath } from '@/lib/post-format';
import {
	getAdjacentPosts,
	getListLinks,
	getPost,
	getPosts,
	getRecentPosts,
	getSeriesParts,
	shouldShowKind
} from '@/lib/posts';
import { SITE_URL } from '@/lib/site';
import heading from '@/styles/heading.module.css';
import styles from './page.module.css';

interface PostPageProps {
	readonly params: Promise<{ id: string }>;
}

// Only real posts get a page; any other number is the missing page
export const dynamicParams = false;

export function generateStaticParams(): { id: string }[] {
	return getPosts().map((post) => ({ id: String(post.id) }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
	const { id } = await params;
	const post = getPost(Number(id));
	if (post === undefined) {
		return {};
	}
	return pageMetadata({
		title: post.title,
		description: post.excerpt,
		path: postPath(post.id),
		image: post.cover,
		publishedOn: post.publishedOn,
		...(post.updatedOn !== undefined && { updatedOn: post.updatedOn })
	});
}

export default async function PostPage({ params }: PostPageProps): Promise<JSX.Element> {
	const { id } = await params;
	const post = getPost(Number(id));
	if (post === undefined) {
		notFound();
	}
	const { previous, next } = getAdjacentPosts(post.id);
	const adjacent: PostLinkItem[] = [
		...(previous === undefined
			? []
			: [{ post: previous, label: 'Previous', rel: 'prev' as const }]),
		...(next === undefined ? [] : [{ post: next, label: 'Next', rel: 'next' as const }])
	];
	const recent = getRecentPosts(post.id);

	return (
		<div className={styles.content}>
			{/*
			 * Inside the page's one element. Next.js opens a new page at the top,
			 * then checks that the top of the page's own elements clears the scroll
			 * padding. A fixed element beside this one sits at the very top and
			 * fails that check, and Next.js would then scroll on, to the content
			 */}
			<FixedBackdrop />

			<nav aria-label="Posts">
				<ul className={styles.sectionLinks}>
					{getListLinks().map((link) => (
						<li key={link.href}>
							<Link href={link.href} className={styles.sectionLink}>
								{link.label}
							</Link>
						</li>
					))}
				</ul>
			</nav>

			<article className={styles.article}>
				<header>
					<Byline post={post} className={styles.byline} hasName />

					<h1 className={styles.title}>{post.title}</h1>

					{post.updatedOn === undefined ? null : (
						<p className={styles.updated}>
							Updated <time dateTime={post.updatedOn}>{formatPublishedOn(post.updatedOn)}</time>
						</p>
					)}

					{/* Before the poem, so that a reader who starts in the middle of a series finds its start */}
					{post.series === undefined ? null : (
						<nav className={styles.series} aria-labelledby="series-name">
							<p className={styles.seriesName}>
								<span id="series-name">{post.series.name}</span>:
							</p>
							<ol className={styles.parts}>
								{getSeriesParts(post).map((part) => {
									const name = partName(part.series.part);
									return (
										<li key={part.id} className={styles.part}>
											{part.id === post.id ? (
												<span aria-current="page" className={styles.currentPart}>
													{name}
												</span>
											) : (
												<Link href={postPath(part.id)} className={styles.partLink}>
													{name}
												</Link>
											)}
										</li>
									);
								})}
							</ol>
						</nav>
					)}
				</header>

				<div className={styles.text}>{post.body}</div>

				<footer className={styles.end}>
					<p>
						Did this {post.kind} stay with you?{' '}
						<Link href="/support" className={styles.inlineLink}>
							Write to me
						</Link>
						.
					</p>
					<ShareButton title={post.title} url={new URL(postPath(post.id), SITE_URL).href} />
				</footer>
			</article>

			{adjacent.length === 0 ? null : (
				<nav className={styles.adjacent} aria-label="Previous and next posts">
					<PostLinks items={adjacent} layout="pair" />
				</nav>
			)}

			<section className={styles.recent} aria-labelledby="recent-heading">
				<div className={styles.recentBar}>
					<h2 id="recent-heading" className={heading.section}>
						Recent Posts
					</h2>
					<Link href="/#posts" className={styles.seeAll}>
						See All
					</Link>
				</div>
				{/*
				 * Both are built and one is hidden at each width, so that a
				 * screen reader meets the posts once: compact rows on a
				 * phone, where two tall cards would take more than a screen
				 */}
				<div className={styles.recentRows}>
					<PostLinks items={recent.map((recentPost) => ({ post: recentPost }))} layout="list" />
				</div>
				<div className={styles.recentCards}>
					<PostList posts={recent} variant="card" shouldShowKind={shouldShowKind()} />
				</div>
			</section>
		</div>
	);
}
