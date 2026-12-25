import { describe, expect, it } from 'vitest';
import { readSentence, solveLogic, type Meaning } from '../solvers/logic.ts';
import { createLogicItems } from './create-logic-items.ts';

const items = createLogicItems().map(({ id, level, prompt, options }) => ({
	id,
	level,
	prompt: prompt.statement!,
	options: options.map(({ statement }) => statement!),
	correct: options.findIndex(({ error }) => error === null)
}));

const solutions = new Map(
	items.map(({ id, prompt, options }) => [id, solveLogic(prompt, options)])
);

it.each(items)('$id has one answer, the same in both languages', ({ id, correct }) => {
	expect(solutions.get(id)!.options).toEqual([correct]);
});

it('needs more premises in the harder levels', () => {
	const average = (level: number) => {
		const needed = items
			.filter((item) => item.level === level)
			.map(({ id }) => solutions.get(id)!.premisesNeeded);
		return needed.reduce((total, value) => total + value, 0) / needed.length;
	};
	const averages = [1, 2, 3, 4, 5].map(average);
	expect(averages).toEqual([...averages].sort((a, b) => a - b));
	expect(new Set(averages).size).toBe(5);
});

describe('options without the question', () => {
	const read = items.map(({ options, correct }) => ({
		correct,
		meanings: options.map((option) => readSentence(option.en, 'en'))
	}));

	it('are pairs of opposites, so none stands out', () => {
		const isOpposite = (a: Meaning, b: Meaning): boolean => {
			if (a.type === 'order' && b.type === 'order') return a.first === b.last && a.last === b.first;
			if (a.type === 'lamps' && b.type === 'lamps')
				return a.states[0]!.name === b.states[0]!.name && a.states[0]!.on !== b.states[0]!.on;
			return (
				(a.type === 'every' || a.type === 'some') &&
				(b.type === 'every' || b.type === 'some') &&
				a.type !== b.type &&
				a.subject === b.subject &&
				a.predicate === b.predicate &&
				a.inside !== b.inside
			);
		};
		for (const { meanings } of read)
			for (const meaning of meanings)
				expect(meanings.filter((other) => isOpposite(meaning, other))).toHaveLength(1);
	});

	it.each([
		['lamps that are on', (meaning: Meaning) => meaning.type === 'lamps' && meaning.states[0]!.on],
		['lamps that are off', (meaning: Meaning) => meaning.type === 'lamps' && !meaning.states[0]!.on]
	])('do not reveal the answer to who picks %s', (_name, picks) => {
		const about = read.filter(({ meanings }) => meanings[0]!.type === 'lamps');
		const hits = about.filter(({ meanings, correct }) => picks(meanings[correct]!)).length;
		// Half of the 20 problems, more or less.
		expect(hits).toBeGreaterThanOrEqual(6);
		expect(hits).toBeLessThanOrEqual(14);
	});
});
