import { describe, expect, it } from 'vitest';
import file from '../../../../data/item-parameters.json' with { type: 'json' };
import { sections } from '../test/blueprint.ts';
import { InvalidParametersError, parametersOf, parseParameterFile } from './parameters.ts';

describe('parameter file', () => {
	it('is provisional and guesses by the number of options', () => {
		const { status, general } = parseParameterFile(file);
		expect(status).toBe('provisional');
		for (const { id, optionsPerQuestion } of sections)
			expect(general.guessingBySection[id]).toBeCloseTo(1 / optionsPerQuestion, 15);
	});

	it('gives priority to the parameters of the item', () => {
		const own = { discrimination: 0.9, difficulty: 0.4, guessing: 0.2 };
		const parsed = parseParameterFile({ ...file, status: 'calibrated', items: { a: own } });
		expect(parametersOf(parsed, { id: 'a', section: 'logic', level: 5 })).toEqual(own);
		expect(parametersOf(parsed, { id: 'b', section: 'logic', level: 5 }).difficulty).toBe(2);
	});

	it.each([
		['null', null, 'file'],
		['unknown status', { ...file, status: 'official' }, 'status'],
		['calibrated without items', { ...file, status: 'calibrated' }, 'items'],
		['missing level', { ...file, general: { ...file.general, difficultyByLevel: {} } }, 'general'],
		[
			'impossible guessing',
			{ ...file, items: { a: { discrimination: 1, difficulty: 0, guessing: 1 } } },
			'items.a.guessing'
		]
	])('rejects %s', (_name, value, path) => {
		expect(() => parseParameterFile(value)).toThrow(InvalidParametersError);
		expect(() => parseParameterFile(value)).toThrow(path);
	});
});
