import { describe, expect, it } from 'vitest';
import { pathOf } from './site';

describe('pathOf', () => {
	it('should give a path with no fragment as it is', () => {
		expect(pathOf('/about')).toBe('/about');
		expect(pathOf('/')).toBe('/');
	});

	it('should leave out the #fragment', () => {
		expect(pathOf('/poems#posts')).toBe('/poems');
		expect(pathOf('/#posts')).toBe('/');
	});
});
