// The lint rules. The presets are strict; every rule switched off below says why.
// `npm run lint` allows no warnings, so a rule that a preset only warns about
// fails the check all the same.
import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import { defineConfig } from 'eslint/config';
import prettierConfig from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Files at the root that tsconfig.json does not include
const outsideTsconfig = ['eslint.config.js'];

export default defineConfig(
	js.configs.recommended,
	tseslint.configs.strictTypeChecked,
	tseslint.configs.stylisticTypeChecked,
	unicorn.configs.recommended,
	reactHooks.configs.flat.recommended,
	nextPlugin.configs['core-web-vitals'],
	{
		languageOptions: {
			parserOptions: {
				projectService: { allowDefaultProject: outsideTsconfig }
			},
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			'@typescript-eslint/no-floating-promises': 'error',
			'@typescript-eslint/require-await': 'error',
			'@typescript-eslint/consistent-type-imports': 'error',
			// TypeScript reports undefined names itself
			'no-undef': 'off',
			// The catch binding is `e` throughout
			'unicorn/catch-error-name': ['error', { name: 'e' }],
			// Too noisy on standard short names (props, args, refs)
			'unicorn/name-replacements': 'off',
			'unicorn/filename-case': ['error', { case: 'kebabCase' }],
			// Documentation is written as JSDoc blocks, one-line ones included
			'unicorn/single-line-block-comment-style': 'off',
			'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
			// Individual symbols are imported by name
			'unicorn/import-style': 'off',
			// React and the DOM speak in null
			'unicorn/no-null': 'off',
			// Guard clauses are written one to a line, each with its own reason
			'unicorn/prefer-ternary': 'off',
			'unicorn/prefer-combined-guards': 'off',
			'unicorn/prefer-simple-condition-first': 'off',
			// A fallback for one call that may fail is written with .catch()
			'unicorn/prefer-await': 'off',
			// Also fires on a name Next.js sets (dynamicParams) and on a ref that holds a boolean
			'unicorn/consistent-boolean-name': 'off'
		}
	},
	{
		files: ['**/*.tsx'],
		rules: {
			// A component's handlers close over its state; there is no outer scope to move them to
			'unicorn/consistent-function-scoping': 'off'
		}
	},
	{
		// Component files are named in PascalCase, as the component is used
		files: ['src/components/**/*.tsx'],
		rules: {
			'unicorn/filename-case': ['error', { case: 'pascalCase', checkDirectories: false }]
		}
	},
	{
		// Next.js names route files and folders itself
		files: ['src/app/**'],
		rules: { 'unicorn/filename-case': 'off' }
	},
	{
		files: ['**/*.test.ts', 'e2e/**'],
		rules: {
			// An expectation reads best with the awaited call inside it
			'unicorn/no-await-expression-member': 'off'
		}
	},
	prettierConfig,
	{
		// Braces on every branch and loop. Set after the Prettier preset, which
		// switches the rule off; in this form it does not clash with Prettier.
		rules: { curly: ['error', 'all'] }
	},
	{
		ignores: [
			'.next/',
			'out/',
			'node_modules/',
			'.netlify/',
			'public/',
			'test-results/',
			'playwright-report/',
			'next-env.d.ts',
			// Written by scripts/css-module-types.ts
			'**/*.module.d.css.ts'
		]
	}
);
