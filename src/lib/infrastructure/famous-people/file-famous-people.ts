import { famousScoreTypes, type FamousPerson } from '#lib/domain/scoring/famous-people.ts';
import type { Locale } from '#lib/paraglide/runtime.js';
import file from '../../../../data/famous-people.json' with { type: 'json' };

type Fields = Record<string, unknown>;

export class InvalidFamousPeopleError extends Error {
	override name = 'InvalidFamousPeopleError';
}

function fail(path: string, expected: string): never {
	throw new InvalidFamousPeopleError(`${path}: expected ${expected}`);
}

function fieldsAt(value: unknown, path: string): Fields {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(path, 'an object');
	return value as Fields;
}

const textAt = (value: unknown, path: string): string =>
	typeof value === 'string' && value.trim() ? value : fail(path, 'a text');

const localizedAt = (value: unknown, path: string, locale: Locale): string =>
	textAt(fieldsAt(value, path)[locale], `${path}.${locale}`);

/** Reads the people in a language. Each one needs a source with the type of the data and the scale. */
export function parseFamousPeople(value: unknown, locale: Locale): FamousPerson[] {
	const { sources, people } = fieldsAt(value, 'file');
	const knownSources = fieldsAt(sources, 'sources');
	if (!Array.isArray(people)) fail('people', 'a list');

	return (people as unknown[]).map((person, index) => {
		const path = `people.${index}`;
		const { name, iq, source: sourceId } = fieldsAt(person, path);
		const sourcePath = `sources.${textAt(sourceId, `${path}.source`)}`;
		const source = fieldsAt(knownSources[sourceId as string], sourcePath);
		const type = famousScoreTypes.find((known) => known === source.type);
		const url = textAt(source.url, `${sourcePath}.url`);
		return {
			name: localizedAt(name, `${path}.name`, locale),
			iq: typeof iq === 'number' && Number.isFinite(iq) ? iq : fail(`${path}.iq`, 'a number'),
			type: type ?? fail(`${sourcePath}.type`, famousScoreTypes.join(' or ')),
			scale: localizedAt(source.scale, `${sourcePath}.scale`, locale),
			source: {
				title: textAt(source.title, `${sourcePath}.title`),
				url: url.startsWith('https://') ? url : fail(`${sourcePath}.url`, 'an https address')
			}
		};
	});
}

export const loadFamousPeople = (locale: Locale) => parseFamousPeople(file, locale);
