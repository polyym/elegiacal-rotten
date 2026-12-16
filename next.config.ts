import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	// Every page is built ahead of time, so the site is files only. Netlify
	// serves 404.html, with a 404 status, wherever no file answers. The headers
	// live in netlify.toml, because an export cannot send any of its own.
	output: 'export',
	// `next dev` would otherwise write an AGENTS.md into the project, which
	// does not belong in the repository. Each switch stops one part of it. The
	// second also stops Next.js saying when a security release is out, so
	// `npm audit` is the check for that.
	agentRules: false,
	experimental: { agentUpgrade: false },
	// Netlify's image CDN resizes the photos and picks AVIF or WebP for each browser
	images: {
		loader: 'custom',
		loaderFile: './src/lib/image-loader.ts'
	}
};

export default nextConfig;
