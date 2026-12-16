import type { JSX } from 'react';

type IconName = 'menu' | 'close' | 'search' | 'share';

interface IconProps {
	readonly name: IconName;
	readonly className?: string;
}

// Each icon is drawn with lines on a 24 by 24 grid
const PATHS: Record<IconName, JSX.Element> = {
	menu: <path d="M4 6h16M4 12h16M4 18h16" />,
	close: <path d="M18 6 6 18M6 6l12 12" />,
	search: (
		<>
			<circle cx="11" cy="11" r="8" />
			<path d="m21 21-4.3-4.3" />
		</>
	),
	// Three points joined by two lines: a common sign for sharing
	share: (
		<>
			<circle cx="18" cy="5" r="3" />
			<circle cx="6" cy="12" r="3" />
			<circle cx="18" cy="19" r="3" />
			<path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
		</>
	)
};

/** A line icon in the current text colour. It is decorative: the control around it carries the name. */
export function Icon({ name, className }: IconProps): JSX.Element {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
			className={className}
		>
			{PATHS[name]}
		</svg>
	);
}
