'use client';

import type { JSX } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LOGO, NAV_ITEMS, SITE_NAME } from '@/lib/site';
import { Icon } from './Icon';
import { NavLink } from './NavLink';
import styles from './Navbar.module.css';

const LOGO_SIZE = 45;

/**
 * The bar at the top of every page. It always shows the logo and the site's
 * name. From medium screens up the links sit under them; below that, a button
 * opens the links in a panel under the bar.
 */
export function Navbar(): JSX.Element {
	// The panel is open on the page it was opened on. A move to another page,
	// by a link or the browser's back button, forgets that, so the panel is
	// still closed when the visitor comes back
	const pathname = usePathname();
	const [openOn, setOpenOn] = useState<string | null>(null);
	if (openOn !== null && openOn !== pathname) {
		setOpenOn(null);
	}
	const isOpen = openOn === pathname;
	const toggleRef = useRef<HTMLButtonElement>(null);
	const panelId = useId();

	// Escape closes the panel and puts the keyboard back on the menu button
	useEffect(() => {
		if (!isOpen) {
			return;
		}
		function onKeyDown(event: KeyboardEvent): void {
			if (event.key !== 'Escape') {
				return;
			}
			setOpenOn(null);
			toggleRef.current?.focus();
		}
		document.addEventListener('keydown', onKeyDown);
		return () => {
			document.removeEventListener('keydown', onKeyDown);
		};
	}, [isOpen]);

	function closeAndRefocus(): void {
		setOpenOn(null);
		toggleRef.current?.focus();
	}

	// It has no text of its own: the name beside it names the link home
	const logo = (
		<Image src={LOGO} alt="" width={LOGO_SIZE} height={LOGO_SIZE} className={styles.logo} />
	);

	return (
		<nav className={styles.nav} aria-label="Main">
			<div className={styles.frame}>
				<div className={styles.desktop}>
					<Link href="/" className={styles.brand}>
						{logo}
						<span className={styles.name}>{SITE_NAME}</span>
					</Link>
					<div className={styles.rule} />
					<ul className={styles.links}>
						{NAV_ITEMS.map((item) => (
							<li key={item.href}>
								<NavLink href={item.href} className={styles.link}>
									{item.label}
								</NavLink>
							</li>
						))}
					</ul>
				</div>
			</div>

			<div className={styles.mobile}>
				<div className={styles.bar}>
					{/* On the home page the address does not change, so the link closes the panel itself */}
					<Link
						href="/"
						className={styles.home}
						onClick={() => {
							setOpenOn(null);
						}}
					>
						{logo}
						<span className={styles.homeName}>{SITE_NAME}</span>
					</Link>
					<button
						ref={toggleRef}
						type="button"
						className={styles.iconButton}
						aria-label="Menu"
						aria-expanded={isOpen}
						aria-controls={panelId}
						onClick={() => {
							setOpenOn(isOpen ? null : pathname);
						}}
					>
						<Icon name="menu" />
					</button>
				</div>

				<div id={panelId} className={styles.panel} hidden={!isOpen}>
					<button
						type="button"
						className={`${styles.iconButton} ${styles.close}`}
						aria-label="Close menu"
						onClick={closeAndRefocus}
					>
						<Icon name="close" />
					</button>
					<ul className={styles.panelLinks}>
						{NAV_ITEMS.map((item) => (
							<li key={item.href}>
								<NavLink
									href={item.href}
									className={styles.panelLink}
									// A link to the page already open changes nothing else, so the keyboard goes back to the button
									onClick={closeAndRefocus}
								>
									{item.label}
								</NavLink>
							</li>
						))}
					</ul>
				</div>
			</div>
		</nav>
	);
}
