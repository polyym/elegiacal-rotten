import { describe, expect, it } from 'vitest';
import { withScriptPolicy } from './script-policy';

// A script and its hash, from the Content Security Policy specification
const SCRIPT = "alert('Hello, world.');";
const SCRIPT_HASH = "'sha256-qznLcsROx4GACP2dm0UCKCzCG+HiZ1guq6ZZDob/Tng='";

const HEAD = '<head><meta charSet="utf-8"/><title>A page</title></head>';

function policyOf(html: string): string | undefined {
	return /<meta charSet="utf-8"\/><meta http-equiv="Content-Security-Policy" content="([^"]*)"\/>/.exec(
		withScriptPolicy(html)
	)?.[1];
}

describe('withScriptPolicy', () => {
	it('should list each inline script by its hash, once', () => {
		const html = `${HEAD}<script>${SCRIPT}</script><p>Text</p><script id="_R_">${SCRIPT}</script>`;
		expect(policyOf(html)).toBe(`script-src 'self' ${SCRIPT_HASH}`);
	});

	it('should take in a script that runs over several lines', () => {
		expect(policyOf(`${HEAD}<script>one();\ntwo();</script>`)).toMatch(
			/^script-src 'self' 'sha256-\S+'$/
		);
	});

	it('should leave out a script that loads from a file', () => {
		expect(policyOf(`${HEAD}<script async="" src="/a.js"></script>`)).toBe("script-src 'self'");
	});

	it('should change nothing else in the page', () => {
		const html = `${HEAD}<script>${SCRIPT}</script>`;
		expect(withScriptPolicy(html).replace(/<meta http-equiv[^>]*>/, '')).toBe(html);
	});

	it('should refuse a page it cannot add the policy to', () => {
		expect(() => withScriptPolicy('<head></head>')).toThrow('The page has no');
	});
});
