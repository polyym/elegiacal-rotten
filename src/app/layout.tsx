import type { Metadata, Viewport } from 'next';
import type { JSX, ReactNode } from 'react';
import { Raleway } from 'next/font/google';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { RouteFocus } from '@/components/RouteFocus';
import {
	AUTHOR,
	HOME_TITLE,
	LOGO,
	MAIN_ID,
	SITE_DESCRIPTION,
	SITE_NAME,
	SITE_URL
} from '@/lib/site';
import '@/styles/tokens.css';
import '@/styles/base.css';
import styles from './layout.module.css';

// next/font downloads the font when the site is built and serves it from
// this site, so a visit makes no request to Google. Only the About page has
// italics, so it loads them itself
const raleway = Raleway({
	subsets: ['latin'],
	display: 'swap',
	variable: '--font-raleway'
});

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: {
		// The home page sets no title of its own, so it takes this one, which names the site already
		default: HOME_TITLE,
		template: `%s | ${SITE_NAME}`
	},
	description: SITE_DESCRIPTION,
	authors: [{ name: AUTHOR.name }],
	creator: AUTHOR.name,
	icons: { icon: '/favicon.ico', apple: LOGO }
};

export const viewport: Viewport = {
	themeColor: '#181818',
	colorScheme: 'dark'
};

interface RootLayoutProps {
	readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps): JSX.Element {
	return (
		<html lang="en-GB" className={raleway.variable} data-scroll-behavior="smooth">
			<body>
				<a href={`#${MAIN_ID}`} className="skip-link">
					Skip to content
				</a>
				<Navbar />
				<RouteFocus />
				<main id={MAIN_ID} tabIndex={-1} className={styles.main}>
					{children}
				</main>
				<Footer />
			</body>
		</html>
	);
}
