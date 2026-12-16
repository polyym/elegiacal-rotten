import { describe, expect, it } from 'vitest';
import { classNames, declaration } from './css-module-types';

describe('classNames', () => {
	it('should list each class once, sorted, from every selector', () => {
		const css = `
			.card { color: red; }
			.card:hover .title, .rule > .kind { margin: 0.25rem; }
			@media (min-width: 48rem) { .card { width: 1px; } .wide { width: 2px; } }
		`;
		expect(classNames(css)).toEqual(['card', 'kind', 'rule', 'title', 'wide']);
	});

	// Each case sits where it could do harm: in the text a class is read from
	it('should not take numbers, file names, comments or quoted text for classes', () => {
		const css = `
			/* .commented { } */
			.file[href$='.pdf'] { color: red; }
			.photo[data-src="photo.jpg"] { color: red; }
			.icon { background: url(data:image/svg+xml;utf8,<svg><style>.inner{fill:red}</style></svg>); }
			@keyframes fade { 12.5% { opacity: 0; } }
		`;
		expect(classNames(css)).toEqual(['file', 'icon', 'photo']);
	});

	it('should keep a class with a dash in its name', () => {
		expect(classNames('.rise-quick { animation-duration: 1s; }')).toEqual(['rise-quick']);
	});
});

describe('declaration', () => {
	it('should declare each class as a string, quoting names that need it', () => {
		expect(declaration(['card', 'rise-quick'], 'components/Card.module.css')).toBe(
			[
				'// Written by scripts/css-module-types.ts from components/Card.module.css. Do not edit.',
				'declare const styles: {',
				'\treadonly card: string;',
				"\treadonly 'rise-quick': string;",
				'};',
				'export default styles;',
				''
			].join('\n')
		);
	});
});
