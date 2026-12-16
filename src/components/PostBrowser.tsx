'use client';

import type { JSX } from 'react';
import type { NavItem } from '@/lib/site';
import type { Post } from '@/lib/posts';
import type { PostListVariant } from './PostList';
import { useEffect, useRef, useState } from 'react';
import { searchPosts } from '@/lib/search';
import { Icon } from './Icon';
import { NavLink } from './NavLink';
import { PostList } from './PostList';
import styles from './PostBrowser.module.css';

interface PostBrowserProps {
	readonly posts: readonly Post[];
	readonly variant: PostListVariant;
	/** The lists to move between: all posts, then each section */
	readonly links: readonly NavItem[];
	/** Name each post's kind on its card */
	readonly shouldShowKind: boolean;
}

/**
 * A list of posts under a bar of links to the other lists, with a search box
 * that narrows the list as the visitor types.
 */
export function PostBrowser({
	posts,
	variant,
	links,
	shouldShowKind
}: PostBrowserProps): JSX.Element {
	const [isSearching, setIsSearching] = useState(false);
	const [query, setQuery] = useState('');
	const inputRef = useRef<HTMLInputElement>(null);
	const toggleRef = useRef<HTMLButtonElement>(null);
	// Focus moves only after the visitor opens or closes the search, not on page load
	const hasToggled = useRef(false);

	useEffect(() => {
		if (hasToggled.current) {
			(isSearching ? inputRef : toggleRef).current?.focus();
		}
	}, [isSearching]);

	function openSearch(): void {
		hasToggled.current = true;
		setIsSearching(true);
	}

	function closeSearch(): void {
		hasToggled.current = true;
		setIsSearching(false);
		setQuery('');
	}

	const shown = searchPosts(posts, query);
	const isFiltered = query.trim() !== '';

	return (
		<>
			<div className={styles.bar}>
				<nav aria-label="Posts">
					<ul className={styles.links}>
						{links.map((link) => (
							<li key={link.href}>
								<NavLink href={link.href} className={styles.link}>
									{link.label}
								</NavLink>
							</li>
						))}
					</ul>
				</nav>
				<div className={styles.search}>
					{isSearching ? (
						<form
							role="search"
							className={styles.form}
							onSubmit={(event) => {
								event.preventDefault();
							}}
						>
							<Icon name="search" className={styles.formIcon} />
							<input
								ref={inputRef}
								type="search"
								className={styles.input}
								placeholder="Search..."
								aria-label="Search posts"
								value={query}
								onChange={(event) => {
									setQuery(event.target.value);
								}}
								onKeyDown={(event) => {
									if (event.key === 'Escape') {
										closeSearch();
									}
								}}
							/>
							<button
								type="button"
								className={styles.close}
								aria-label="Close search"
								onClick={closeSearch}
							>
								<Icon name="close" />
							</button>
						</form>
					) : (
						<button
							ref={toggleRef}
							type="button"
							className={styles.toggle}
							aria-label="Search posts"
							onClick={openSearch}
						>
							<Icon name="search" />
						</button>
					)}
				</div>
			</div>

			<p className="visually-hidden" aria-live="polite">
				{isFiltered ? `${String(shown.length)} ${shown.length === 1 ? 'post' : 'posts'} found` : ''}
			</p>

			{/* Around both, so that the list does not rise again after a search that found nothing */}
			<div className="rise">
				{shown.length === 0 ? (
					<p className={styles.empty}>No posts match &ldquo;{query.trim()}&rdquo;.</p>
				) : (
					<PostList posts={shown} variant={variant} shouldShowKind={shouldShowKind} />
				)}
			</div>
		</>
	);
}
