import { describe, expect, it } from 'vitest';
import { pageMetadata } from './metadata';

describe('pageMetadata', () => {
	it('should give a page its canonical address and a full preview block', () => {
		expect(
			pageMetadata({ title: 'About', description: 'Who writes here', path: '/about' })
		).toEqual({
			title: 'About',
			description: 'Who writes here',
			alternates: { canonical: '/about' },
			openGraph: {
				title: 'About | elegiacal & rotten',
				description: 'Who writes here',
				url: '/about',
				siteName: 'elegiacal & rotten',
				locale: 'en_GB',
				type: 'website'
			},
			twitter: {
				card: 'summary',
				title: 'About | elegiacal & rotten',
				description: 'Who writes here'
			}
		});
	});

	it('should mark a dated piece as an article with its picture', () => {
		const metadata = pageMetadata({
			title: 'Hair fall',
			description: 'A poem',
			path: '/post/4',
			image: '/Images/hair.jpg',
			publishedOn: '2021-05-29'
		});
		expect(metadata.openGraph).toMatchObject({
			type: 'article',
			publishedTime: '2021-05-29',
			images: ['/Images/hair.jpg']
		});
		expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
		expect(metadata.openGraph).not.toHaveProperty('modifiedTime');
	});

	it('should give an article that changed after it was published the day it changed', () => {
		const metadata = pageMetadata({
			title: 'In Chaos',
			description: 'A poem',
			path: '/post/1',
			publishedOn: '2021-04-26',
			updatedOn: '2021-05-22'
		});
		expect(metadata.openGraph).toMatchObject({
			publishedTime: '2021-04-26',
			modifiedTime: '2021-05-22'
		});
	});
});
