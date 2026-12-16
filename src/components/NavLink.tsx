'use client';

import type { JSX, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { pathOf } from '@/lib/site';

interface NavLinkProps {
	readonly href: string;
	readonly className: string;
	readonly children: ReactNode;
	readonly onClick?: () => void;
}

/**
 * A link that marks itself as the current page when its address is open. Only
 * the path counts, so '/poems#posts' is the current page on /poems.
 */
export function NavLink({ href, className, children, onClick }: NavLinkProps): JSX.Element {
	const isCurrent = usePathname() === pathOf(href);
	return (
		<Link
			href={href}
			className={className}
			aria-current={isCurrent ? 'page' : undefined}
			{...(onClick === undefined ? {} : { onClick })}
		>
			{children}
		</Link>
	);
}
