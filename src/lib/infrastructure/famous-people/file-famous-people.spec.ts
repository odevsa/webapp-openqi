import { expect, it } from 'vitest';
import { locales } from '#lib/paraglide/runtime.js';
import { loadFamousPeople, parseFamousPeople } from './file-famous-people.ts';

const text = { en: 'Text', 'pt-BR': 'Texto' };
const source = { type: 'reportedTest', scale: text, title: 'Book', url: 'https://example.com' };
const person = { name: text, iq: 120, source: 'book' };
const parse = (sourceChange: object, personChange: object = {}) =>
	parseFamousPeople(
		{ sources: { book: { ...source, ...sourceChange } }, people: [{ ...person, ...personChange }] },
		'pt-BR'
	);

it('reads a person in the chosen language', () => {
	expect(parse({})).toEqual([
		{
			name: 'Texto',
			iq: 120,
			type: 'reportedTest',
			scale: 'Texto',
			source: { title: 'Book', url: 'https://example.com' }
		}
	]);
});

it.each([
	['type of data', { type: undefined }, {}, 'sources.book.type'],
	['known type of data', { type: 'rumor' }, {}, 'sources.book.type'],
	['scale', { scale: undefined }, {}, 'sources.book.scale'],
	['scale in every language', { scale: { en: 'Text' } }, {}, 'sources.book.scale.pt-BR'],
	['source title', { title: ' ' }, {}, 'sources.book.title'],
	['safe address', { url: 'javascript:alert(1)' }, {}, 'sources.book.url'],
	['source', {}, { source: undefined }, 'people.0.source'],
	['known source', {}, { source: 'other' }, 'sources.other'],
	['score', {}, { iq: '120' }, 'people.0.iq']
])('refuses a person without %s', (_name, sourceChange, personChange, path) => {
	expect(() => parse(sourceChange, personChange)).toThrow(path);
});

it.each(locales)('has a valid file in %s, with each person once', (locale) => {
	const names = loadFamousPeople(locale).map(({ name }) => name);
	expect(names.length).toBeGreaterThan(0);
	expect(new Set(names).size).toBe(names.length);
});
