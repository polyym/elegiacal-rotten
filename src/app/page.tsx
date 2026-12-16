import type { Metadata } from 'next';
import type { JSX } from 'react';
import { ListingPage } from '@/components/ListingPage';
import { getPosts } from '@/lib/posts';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';
import { scriptJson, WEBSITE_DATA } from '@/lib/structured-data';

// The root layout gives the home page its title and description
export const metadata: Metadata = {
	alternates: { canonical: '/' },
	openGraph: {
		type: 'website',
		locale: 'en_GB',
		siteName: SITE_NAME,
		title: SITE_NAME,
		description: SITE_DESCRIPTION,
		url: '/'
	},
	twitter: {
		card: 'summary',
		title: SITE_NAME,
		description: SITE_DESCRIPTION
	}
};

export default function HomePage(): JSX.Element {
	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: scriptJson(WEBSITE_DATA) }}
			/>
			<ListingPage posts={getPosts()} variant="card" jumpLabel="Poems" listHeading="All Posts" />
		</>
	);
}
