// Serves the built site in out/ the way Netlify does, for the browser tests
// and a local look before pushing:
// - an address without .html finds its page, and a missing one gets 404.html
//   with a 404 status;
// - the image CDN's address hands back the original picture, not resized;
// - every answer carries the page headers from netlify.toml, the content
//   policy included, so a script or style the policy blocks shows up here;
// - the redirects in netlify.toml that go from one path to another apply.
// It runs no functions: the contact form needs `netlify dev`.
//
// Next.js 16.5 writes its link prefetch files into subfolders when it builds
// on Windows (it joins their names with backslashes), so the server also looks
// there. A build on Netlify writes them where the browser asks.
//
// Node runs this file as it is, so it imports nothing of the project's own.

import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

interface Redirect {
	readonly from: string;
	readonly to: string;
	readonly status: number;
}

interface SiteRules {
	/** The headers netlify.toml sets on every path */
	readonly headers: Readonly<Record<string, string>>;
	/** The redirects from one path on the site to another */
	readonly redirects: readonly Redirect[];
}

/** The port the server listens on unless PORT says otherwise */
export const DEFAULT_PORT = 4173;

/** The address of Netlify's image CDN, which takes the picture's path as `url` */
const IMAGE_CDN_PATH = '/.netlify/images';

const CONTENT_TYPES: Readonly<Record<string, string>> = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.txt': 'text/plain; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.ico': 'image/x-icon',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.woff2': 'font/woff2'
};

// One `Key = "text"`, `key = 302` or `key = true` line of netlify.toml
const TOML_PAIR = /^\s*([A-Za-z][\w-]*)\s*=\s*(?:"([^"]*)"|(\d+|true|false))\s*$/;

/**
 * Reads the page headers and the path-to-path redirects from netlify.toml.
 * Only the plain forms the file uses are understood: each redirect gives its
 * status and none is forced, so a page's own file answers first. A redirect
 * from another host, or one with a * or :placeholder, is left out.
 */
export function readSiteRules(toml: string): SiteRules {
	const headers: Record<string, string> = {};
	const redirects: Redirect[] = [];
	for (const block of toml.split(/^(?=\[\[)/m)) {
		const pairs = readPairs(block);
		if (block.startsWith('[[headers]]') && pairs.get('for') === '/*') {
			pairs.delete('for');
			Object.assign(headers, Object.fromEntries(pairs));
		}
		const from = pairs.get('from');
		const to = pairs.get('to');
		if (
			block.startsWith('[[redirects]]') &&
			from?.startsWith('/') === true &&
			!/[*:]/.test(from) &&
			to !== undefined
		) {
			redirects.push({ from, to, status: Number(pairs.get('status')) });
		}
	}
	return { headers, redirects };
}

/**
 * Gives the path a redirect rule is matched against. Netlify matches a rule
 * whether or not the path ends in a slash, so one trailing slash is dropped.
 * @param pathname - The decoded path of the request
 */
export function rulePath(pathname: string): string {
	return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

/**
 * Lists the files that may answer a path, in the order Netlify tries them.
 * @param pathname - The decoded path of the request
 */
export function candidateFiles(pathname: string): string[] {
	if (pathname.endsWith('/')) {
		return [`${pathname}index.html`];
	}
	return [pathname, `${pathname}.html`, `${pathname}/index.html`];
}

/**
 * Gives where a Windows build puts a link prefetch file: `__next.post.$d$id.__PAGE__.txt`
 * becomes `__next.post/$d$id/__PAGE__.txt`. Any other path gives undefined.
 */
export function windowsPrefetchFile(pathname: string): string | undefined {
	const match = /^(.*\/)__next\.(.+)\.txt$/.exec(pathname);
	if (match === null) {
		return undefined;
	}
	const [, folder = '/', segments = ''] = match;
	return `${folder}__next.${segments.replaceAll('.', '/')}.txt`;
}

/**
 * Finds a path's file inside the site's folder.
 * @returns The file's full path, or undefined for a path that leads outside the folder
 */
export function resolveInside(root: string, pathname: string): string | undefined {
	const full = resolve(root, `.${pathname}`);
	return full.startsWith(root + sep) ? full : undefined;
}

function readPairs(block: string): Map<string, string> {
	const pairs = new Map<string, string>();
	for (const line of block.split('\n')) {
		const match = TOML_PAIR.exec(line);
		if (match?.[1] !== undefined) {
			pairs.set(match[1], match[2] ?? match[3] ?? '');
		}
	}
	return pairs;
}

async function findFile(root: string, pathname: string): Promise<string | undefined> {
	for (const candidate of candidateFiles(pathname)) {
		const full = resolveInside(root, candidate);
		if (full === undefined) {
			return undefined;
		}
		const info = await stat(full).catch(() => undefined);
		if (info?.isFile() === true) {
			return full;
		}
	}
	return undefined;
}

async function sendFile(
	res: ServerResponse,
	file: string,
	status: number,
	rules: SiteRules
): Promise<void> {
	const body = await readFile(file);
	res.writeHead(status, {
		...rules.headers,
		'Content-Type': CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
		'Cache-Control': 'no-store'
	});
	res.end(body);
}

function sendRedirect(res: ServerResponse, redirect: Redirect, rules: SiteRules): void {
	res.writeHead(redirect.status, { ...rules.headers, Location: redirect.to });
	res.end();
}

async function answer(
	req: IncomingMessage,
	res: ServerResponse,
	root: string,
	rules: SiteRules
): Promise<void> {
	const url = new URL(req.url ?? '/', 'http://localhost');
	let pathname: string;
	try {
		pathname = decodeURIComponent(url.pathname);
	} catch {
		res.writeHead(400).end();
		return;
	}
	if (pathname === IMAGE_CDN_PATH) {
		pathname = url.searchParams.get('url') ?? '';
		if (!pathname.startsWith('/')) {
			res.writeHead(400).end();
			return;
		}
	}

	const windowsFile = windowsPrefetchFile(pathname);
	const file =
		(await findFile(root, pathname)) ??
		(windowsFile === undefined ? undefined : await findFile(root, windowsFile));
	if (file !== undefined) {
		await sendFile(res, file, 200, rules);
		return;
	}
	const redirect = rules.redirects.find((rule) => rule.from === rulePath(pathname));
	if (redirect !== undefined) {
		sendRedirect(res, redirect, rules);
		return;
	}
	await sendFile(res, join(root, '404.html'), 404, rules);
}

if (import.meta.main) {
	const root = resolve('out');
	const rules = readSiteRules(await readFile('netlify.toml', 'utf8'));
	const port = Number(process.env.PORT ?? DEFAULT_PORT);
	createServer((req, res) => {
		answer(req, res, root, rules).catch((e: unknown) => {
			console.error(e instanceof Error ? e.message : String(e));
			if (!res.headersSent) {
				res.writeHead(500);
			}
			res.end();
		});
	}).listen(port, () => {
		console.log(`Serving out/ at http://localhost:${String(port)}`);
	});
}
