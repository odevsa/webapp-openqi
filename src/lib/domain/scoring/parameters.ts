import { levels, sections, type Level, type SectionId } from '../test/blueprint.ts';
import type { ItemParameters } from './item-response.ts';

export interface GeneralParameters {
	discrimination: number;
	difficultyByLevel: Record<Level, number>;
	guessingBySection: Record<SectionId, number>;
}

export type CalibrationStatus = 'provisional' | 'calibrated';

export interface ParameterFile {
	version: number;
	/** "calibrated" requires real data, a report and an approved ADR. */
	status: CalibrationStatus;
	general: GeneralParameters;
	/** Parameters of single items. They have priority over the general ones. */
	items: Record<string, ItemParameters>;
}

export class InvalidParametersError extends Error {
	override name = 'InvalidParametersError';
}

type Fields = Record<string, unknown>;

function fail(path: string, expected: string): never {
	throw new InvalidParametersError(`${path}: expected ${expected}`);
}

function fieldsAt(value: unknown, path: string): Fields {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(path, 'an object');
	return value as Fields;
}

function numberAt(fields: Fields, key: string | number, path: string): number {
	const value = fields[key];
	return typeof value === 'number' && Number.isFinite(value)
		? value
		: fail(`${path}.${key}`, 'a number');
}

function discriminationAt(fields: Fields, path: string): number {
	const value = numberAt(fields, 'discrimination', path);
	return value > 0 ? value : fail(`${path}.discrimination`, 'a positive number');
}

function guessingAt(fields: Fields, key: string, path: string): number {
	const value = numberAt(fields, key, path);
	return value >= 0 && value < 1 ? value : fail(`${path}.${key}`, 'a number from 0 to below 1');
}

function parseItem(value: unknown, path: string): ItemParameters {
	const fields = fieldsAt(value, path);
	return {
		discrimination: discriminationAt(fields, path),
		difficulty: numberAt(fields, 'difficulty', path),
		guessing: guessingAt(fields, 'guessing', path)
	};
}

/** Reads the parameters that every item without its own ones uses. */
export function parseGeneralParameters(value: unknown): GeneralParameters {
	const fields = fieldsAt(value, 'general');
	const difficulties = fieldsAt(fields.difficultyByLevel, 'general.difficultyByLevel');
	const guessing = fieldsAt(fields.guessingBySection, 'general.guessingBySection');
	return {
		discrimination: discriminationAt(fields, 'general'),
		difficultyByLevel: Object.fromEntries(
			levels.map((level) => [level, numberAt(difficulties, level, 'general.difficultyByLevel')])
		) as Record<Level, number>,
		guessingBySection: Object.fromEntries(
			sections.map(({ id }) => [id, guessingAt(guessing, id, 'general.guessingBySection')])
		) as Record<SectionId, number>
	};
}

export function parseParameterFile(value: unknown): ParameterFile {
	const fields = fieldsAt(value, 'file');
	const { status } = fields;
	if (status !== 'provisional' && status !== 'calibrated')
		fail('status', '"provisional" or "calibrated"');

	const items = Object.fromEntries(
		Object.entries(fieldsAt(fields.items, 'items')).map(([id, item]) => [
			id,
			parseItem(item, `items.${id}`)
		])
	);
	if (status === 'calibrated' && Object.keys(items).length === 0)
		fail('items', 'the parameters of each item when the status is "calibrated"');

	return {
		version: numberAt(fields, 'version', 'file'),
		status,
		general: parseGeneralParameters(fields.general),
		items
	};
}

export function generalParametersOf(
	{ discrimination, difficultyByLevel, guessingBySection }: GeneralParameters,
	{ section, level }: { section: SectionId; level: Level }
): ItemParameters {
	return {
		discrimination,
		difficulty: difficultyByLevel[level],
		guessing: guessingBySection[section]
	};
}

export function parametersOf(
	file: ParameterFile,
	item: { id: string; section: SectionId; level: Level }
): ItemParameters {
	return file.items[item.id] ?? generalParametersOf(file.general, item);
}
