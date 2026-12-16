import { describe, expect, it } from 'vitest';
import { scriptJson, WEBSITE_DATA } from './structured-data';

describe('scriptJson', () => {
	it('should leave nothing that could close the script element, and keep the data as it was', () => {
		const data = { name: '</script><b>' };
		const json = scriptJson(data);
		expect(json).not.toContain('<');
		expect(JSON.parse(json)).toEqual(data);
	});
});

describe('WEBSITE_DATA', () => {
	it('should name the site and its author', () => {
		expect(WEBSITE_DATA).toMatchObject({
			'@type': 'WebSite',
			name: 'elegiacal & rotten',
			url: 'https://elegiacally-rotten.com',
			publisher: { name: 'Necrosis' }
		});
	});
});
