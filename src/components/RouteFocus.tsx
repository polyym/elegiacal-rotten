'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { MAIN_ID } from '@/lib/site';

/**
 * Moves the keyboard to where a link to another page leads: the part of the
 * page its #fragment names, or else the main region. The header and footer
 * stay in place between pages, so without this a link followed from the
 * footer would leave the keyboard there, below the new page.
 */
export function RouteFocus(): null {
	const pathname = usePathname();
	const shownPath = useRef(pathname);

	useEffect(() => {
		if (shownPath.current === pathname) {
			return;
		}
		shownPath.current = pathname;
		const id = location.hash === '' ? MAIN_ID : decodeURIComponent(location.hash.slice(1));
		const target = document.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
		if (target === null) {
			return;
		}
		// A part of a page takes no focus until it is told it may
		target.tabIndex = -1;
		// Next.js has already set where the new page is scrolled to
		target.focus({ preventScroll: true });
	}, [pathname]);

	return null;
}
