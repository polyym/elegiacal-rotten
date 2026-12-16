// Writes a type declaration beside every CSS module, listing its classes, so
// that `styles.name` is a string the compiler knows and a misspelt class is a
// type error. TypeScript reads `X.module.d.css.ts` for an import of
// `X.module.css` (allowArbitraryExtensions in tsconfig.json). The files are
// generated, so Git ignores them; `npm run dev`, `check`, `lint` and `build`
// write them first.
//
// Node runs this file as it is, so it imports nothing of the project's own.

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const SOURCE_DIR = 'src';
const MODULE_SUFFIX = '.module.css';
const DECLARATION_SUFFIX = '.module.d.css.ts';

// A class in a selector: a dot, then a name that does not start with a digit
const CLASS_NAME = /\.(-?[_a-zA-Z][\w-]*)/g;
// What sits before an opening brace: a selector list, or an at-rule's prelude
const BLOCK_PRELUDE = /([^{};]+)\{/g;
// A plain JavaScript name can be written without quotes
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/**
 * Lists the classes a stylesheet defines, sorted, each once. Comments,
 * quoted text and url() values are read past, so a file name such as
 * photo.jpg is not taken for a class.
 */
export function classNames(css: string): string[] {
	const stripped = css
		.replaceAll(/\/\*[\s\S]*?\*\//g, '')
		.replaceAll(/url\([^)]*\)/g, 'url()')
		.replaceAll(/'[^']*'|"[^"]*"/g, "''");
	const names = new Set<string>();
	for (const [, prelude = ''] of stripped.matchAll(BLOCK_PRELUDE)) {
		if (prelude.trimStart().startsWith('@')) {
			continue;
		}
		for (const [, name = ''] of prelude.matchAll(CLASS_NAME)) {
			names.add(name);
		}
	}
	return [...names].toSorted((a, b) => a.localeCompare(b, 'en'));
}

/** Writes the declaration for a stylesheet's classes. */
export function declaration(names: readonly string[], source: string): string {
	const fields = names.map(
		(name) => `\treadonly ${IDENTIFIER.test(name) ? name : `'${name}'`}: string;`
	);
	return [
		`// Written by scripts/css-module-types.ts from ${source}. Do not edit.`,
		'declare const styles: {',
		...fields,
		'};',
		'export default styles;',
		''
	].join('\n');
}

async function findModules(folder: string): Promise<string[]> {
	const entries = await readdir(folder, { withFileTypes: true, recursive: true });
	return entries
		.filter((entry) => entry.isFile() && entry.name.endsWith(MODULE_SUFFIX))
		.map((entry) => join(entry.parentPath, entry.name));
}

if (import.meta.main) {
	const modules = await findModules(SOURCE_DIR);
	for (const file of modules) {
		const css = await readFile(file, 'utf8');
		const target = file.slice(0, -MODULE_SUFFIX.length) + DECLARATION_SUFFIX;
		const source = relative(SOURCE_DIR, file).replaceAll('\\', '/');
		await writeFile(target, declaration(classNames(css), source));
	}
	console.log(`Typed ${String(modules.length)} CSS modules`);
}
