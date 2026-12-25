import path from 'node:path';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

const toolsImport = { regex: '(^|/)tools/', message: 'Code in tools never reaches the browser.' };

/**
 * Import directions of ADR 0001. Each layer lists what it must not import.
 *
 * @param {string} name
 * @param {string} forbidden
 * @param {string} message
 * @returns {import('eslint').Linter.Config}
 */
const layer = (name, forbidden, message) => ({
	files: [`src/lib/${name}/**`],
	ignores: ['**/*.spec.ts'],
	rules: {
		'no-restricted-imports': ['error', { patterns: [toolsImport, { regex: forbidden, message }] }]
	}
});

const literalColor = String.raw`#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|oklch|oklab|lab|lch)\(`;
const themeVariant = String.raw`(^|\s)dark:`;

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommendedTypeChecked,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: {
			parserOptions: { projectService: true, extraFileExtensions: ['.svelte'] },
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// TypeScript already reports undefined names.
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: { parserOptions: { parser: ts.parser } }
	},
	{
		files: ['src/**'],
		rules: {
			'no-console': 'error',
			'no-restricted-imports': ['error', { patterns: [toolsImport] }]
		}
	},
	layer(
		'domain',
		'^(?!\\.{1,2}/|#lib/domain/)|/(application|infrastructure|components|styles|paraglide|workers|routes)/',
		'The domain imports only itself.'
	),
	layer(
		'application',
		'^(?!\\.{1,2}/|#lib/(domain|application)/)|/(infrastructure|components|styles|paraglide|workers)/',
		'The application layer imports only the domain.'
	),
	layer('infrastructure', '/(components|routes)/', 'Adapters do not know the interface.'),
	layer(
		'components',
		'/(infrastructure|application|workers)/',
		'Components receive data through properties.'
	),
	{
		// A solver that knew the generator would only repeat its mistakes.
		files: ['tools/items/solvers/**'],
		rules: {
			'no-restricted-imports': [
				'error',
				{ patterns: [{ regex: '/generators/', message: 'Solvers do not know the generators.' }] }
			]
		}
	},
	{
		files: ['src/**/*.svelte'],
		rules: {
			'no-restricted-syntax': [
				'error',
				...['SvelteLiteral', 'Literal'].map((node) => ({
					selector: `${node}[value=/${literalColor}|${themeVariant}/]`,
					message: 'Use semantic color tokens.'
				}))
			]
		}
	},
	{
		// Components receive resolved links through properties, and pages get them from pageUrl.
		files: ['src/lib/components/**/*.svelte', 'src/routes/**/*.svelte'],
		rules: { 'svelte/no-navigation-without-resolve': 'off' }
	}
);
