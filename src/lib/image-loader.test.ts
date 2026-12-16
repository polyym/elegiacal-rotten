import { afterEach, describe, expect, it, vi } from 'vitest';
import netlifyImageLoader from './image-loader';

afterEach(() => {
	vi.unstubAllEnvs();
});

describe('netlifyImageLoader', () => {
	it('should ask the image CDN for the picture at the width given', () => {
		expect(netlifyImageLoader({ src: '/Images/a b.jpg', width: 640, quality: 60 })).toBe(
			'/.netlify/images?url=%2FImages%2Fa+b.jpg&w=640&q=60'
		);
	});

	it('should use the default quality when none is given', () => {
		expect(netlifyImageLoader({ src: '/Images/a.jpg', width: 320 })).toBe(
			'/.netlify/images?url=%2FImages%2Fa.jpg&w=320&q=75'
		);
	});

	it('should use the file itself on the development server, with the width on it', () => {
		vi.stubEnv('NODE_ENV', 'development');
		expect(netlifyImageLoader({ src: '/Images/a.jpg', width: 320 })).toBe('/Images/a.jpg?w=320');
	});
});
