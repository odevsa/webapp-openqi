import { describe, expect, it } from 'vitest';
import type { Content } from '../../../src/lib/domain/test/question-bank.ts';
import { solveSeries } from '../solvers/series.ts';
import { createSeriesItems } from './create-series-items.ts';

const textOf = (content: Content) => (content.type === 'text' ? content.text : '');
const items = createSeriesItems().map(({ id, level, prompt, options }) => ({
	id,
	level,
	prompt: textOf(prompt.content),
	options: options.map(({ content }) => textOf(content)),
	correct: options.findIndex(({ error }) => error === null)
}));

it.each(items)('$id has one answer and no easier rule', ({ prompt, options, correct, level }) => {
	expect(solveSeries(prompt, options)).toEqual({ options: [correct], level });
});

it('fits a screen of 320 pixels in at most two lines', () => {
	for (const { prompt } of items) expect(prompt.length).toBeLessThanOrEqual(40);
});

describe('options without the question', () => {
	const values = items.map(({ options, correct }) => ({
		correct,
		numbers: options.map((text) => (/[A-Z]/.test(text) ? text.charCodeAt(0) : Number(text)))
	}));
	const distances = (numbers: number[], value: number) =>
		numbers.map((other) => Math.abs(other - value)).sort((a, b) => a - b);
	const strategies: [string, (value: number, numbers: number[]) => number][] = [
		['smallest', (value) => value],
		['largest', (value) => -value],
		['closest to the others', (value, all) => distances(all, value).reduce((a, b) => a + b)],
		['between two neighbors', (value, all) => distances(all, value)[2]!]
	];

	it.each(strategies)('do not reveal the answer to who picks the %s', (_name, cost) => {
		const hits = values.reduce((total, { numbers, correct }) => {
			const costs = numbers.map((value) => cost(value, numbers));
			const best = Math.min(...costs);
			const picks = costs.filter((each) => each === best).length;
			return total + (costs[correct] === best ? 1 / picks : 0);
		}, 0);
		// Chance gives 12.5 of 75.
		expect(hits).toBeLessThan(20);
	});
});
