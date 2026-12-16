import type { Metadata } from 'next';
import type { JSX } from 'react';
import { notFound } from 'next/navigation';
import { ListingPage } from '@/components/ListingPage';
import { getPosts, getSection, getSections } from '@/lib/posts';
import { pageMetadata } from '@/lib/metadata';

interface SectionPageProps {
	readonly params: Promise<{ section: string }>;
}

// Only sections with posts get a page; any other address is the missing page
export const dynamicParams = false;

export function generateStaticParams(): { section: string }[] {
	return getSections().map((section) => ({ section: section.slug }));
}

export async function generateMetadata({ params }: SectionPageProps): Promise<Metadata> {
	const { section: slug } = await params;
	const section = getSection(slug);
	if (section === undefined) {
		return {};
	}
	return pageMetadata({
		title: section.label,
		description: section.description,
		path: `/${section.slug}`
	});
}

export default async function SectionPage({ params }: SectionPageProps): Promise<JSX.Element> {
	const { section: slug } = await params;
	const section = getSection(slug);
	if (section === undefined) {
		notFound();
	}
	return (
		<ListingPage
			posts={getPosts(section.kind)}
			variant="poem"
			jumpLabel={section.jumpLabel}
			listHeading={section.label}
		/>
	);
}
