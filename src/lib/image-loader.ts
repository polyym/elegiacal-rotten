import type { ImageLoaderProps } from 'next/image';

/** The quality Netlify's image CDN uses when none is asked for */
const DEFAULT_QUALITY = 75;

/**
 * Gives the address of a picture at the width the browser asked for, through
 * Netlify's image CDN, which also picks AVIF or WebP for each browser. The
 * development server has no CDN, so there the original file is used; the width
 * goes on the address all the same, because Next.js warns about a loader that
 * ignores it. Next.js loads a loader as the default export of its file.
 */
export default function netlifyImageLoader({
	src,
	width,
	quality = DEFAULT_QUALITY
}: ImageLoaderProps): string {
	if (process.env.NODE_ENV === 'development') {
		return `${src}?w=${String(width)}`;
	}
	const query = new URLSearchParams({
		url: src,
		w: String(width),
		q: String(quality)
	});
	return `/.netlify/images?${query.toString()}`;
}
