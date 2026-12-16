// Adds a content policy to every built page that lists the page's own inline
// scripts by hash, so that the browser runs those and no others. The policy in
// netlify.toml cannot do this: it is one header for every page, so it has to
// allow inline scripts in general. The browser enforces both, and a script
// runs only if each of them allows it. The header stays because a policy in a
// page cannot say who may put the page in a frame.
//
// Node runs this file as it is, so it imports nothing of the project's own.

import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const SITE_DIR = 'out';

// Next.js writes this first in every page's head. The policy goes straight
// after it, because a policy in a page covers only the scripts that follow it
const CHARSET_TAG = '<meta charSet="utf-8"/>';

// A script element with no src, and the code inside it
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>(.*?)<\/script>/gs;

/**
 * Adds the policy to a page.
 * @throws If the page has no charset tag to put it after: the page would
 *   otherwise go out without it
 */
export function withScriptPolicy(html: string): string {
	if (!html.includes(CHARSET_TAG)) {
		throw new Error(`The page has no ${CHARSET_TAG}`);
	}
	const hashes = Array.from(html.matchAll(INLINE_SCRIPT), ([, code = '']) => `'${hashOf(code)}'`);
	const policy = ["script-src 'self'", ...new Set(hashes)].join(' ');
	const policyTag = `<meta http-equiv="Content-Security-Policy" content="${policy}"/>`;
	return html.replace(CHARSET_TAG, (charsetTag) => charsetTag + policyTag);
}

function hashOf(code: string): string {
	return `sha256-${createHash('sha256').update(code).digest('base64')}`;
}

if (import.meta.main) {
	const entries = await readdir(SITE_DIR, { withFileTypes: true, recursive: true });
	const pages = entries
		.filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
		.map((entry) => join(entry.parentPath, entry.name));
	for (const page of pages) {
		await writeFile(page, withScriptPolicy(await readFile(page, 'utf8')));
	}
	console.log(`Added a script policy to ${String(pages.length)} pages`);
}
