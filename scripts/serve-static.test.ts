import { readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
	candidateFiles,
	readSiteRules,
	resolveInside,
	rulePath,
	windowsPrefetchFile
} from './serve-static';

const TOML = `
[build]
  publish = "out"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    Content-Security-Policy = "default-src 'none'; img-src 'self' data:"

[[headers]]
  for = "/_next/static/*"
  [headers.values]
    Cache-Control = "public, immutable, max-age=31536000"

[[redirects]]
  from = "https://old.example/*"
  to = "https://new.example/:splat"
  status = 301
  force = true

[[redirects]]
  from = "/short-stories"
  to = "/"
  status = 302

`;

describe('readSiteRules', () => {
	it('should read the headers set on every path, and no others', () => {
		expect(readSiteRules(TOML).headers).toEqual({
			'X-Frame-Options': 'DENY',
			'Content-Security-Policy': "default-src 'none'; img-src 'self' data:"
		});
	});

	it('should read path-to-path redirects and leave out host rules', () => {
		expect(readSiteRules(TOML).redirects).toEqual([
			{ from: '/short-stories', to: '/', status: 302 }
		]);
	});

	it('should read the real netlify.toml with its content policy', () => {
		const toml = readFileSync(join(import.meta.dirname, '..', 'netlify.toml'), 'utf8');
		const rules = readSiteRules(toml);
		expect(rules.headers['Content-Security-Policy']).toContain("default-src 'none'");
		expect(rules.redirects).toContainEqual({
			from: '/short-stories',
			to: '/',
			status: 302
		});
	});
});

describe('rulePath', () => {
	it('should drop one trailing slash, as Netlify does when it matches a rule', () => {
		expect(rulePath('/short-stories/')).toBe('/short-stories');
		expect(rulePath('/short-stories')).toBe('/short-stories');
	});

	it('should leave the root as it is', () => {
		expect(rulePath('/')).toBe('/');
	});
});

describe('candidateFiles', () => {
	it('should try the path, then its .html page, then its folder index', () => {
		expect(candidateFiles('/post/1')).toEqual(['/post/1', '/post/1.html', '/post/1/index.html']);
	});

	it('should look for the index of a folder path', () => {
		expect(candidateFiles('/')).toEqual(['/index.html']);
	});
});

describe('windowsPrefetchFile', () => {
	it('should turn the dots between segments into folders', () => {
		expect(windowsPrefetchFile('/post/1/__next.post.$d$id.__PAGE__.txt')).toBe(
			'/post/1/__next.post/$d$id/__PAGE__.txt'
		);
	});

	it('should leave a single segment where it is', () => {
		expect(windowsPrefetchFile('/__next.__PAGE__.txt')).toBe('/__next.__PAGE__.txt');
	});

	it('should ignore every other path', () => {
		expect(windowsPrefetchFile('/about')).toBeUndefined();
		expect(windowsPrefetchFile('/robots.txt')).toBeUndefined();
	});
});

describe('resolveInside', () => {
	const root = resolve('out');

	it('should find a path inside the folder', () => {
		expect(resolveInside(root, '/Images/a.jpg')).toBe(join(root, 'Images', 'a.jpg'));
	});

	it('should refuse a path that climbs out of the folder', () => {
		expect(resolveInside(root, '/../package.json')).toBeUndefined();
		expect(resolveInside(root, `/..${sep}..${sep}secret`)).toBeUndefined();
	});
});
