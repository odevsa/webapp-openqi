import { describe, expect, it } from 'vitest';
import { generateFictitiousItems } from '../fictitious/generate-items.ts';
import { createMatrixItems } from '../matrices/create-matrix-items.ts';
import { gradeAnswer, parseAnswer, toBlindItem } from './blind-item.ts';
import { letterOf } from './letter-of.ts';

const items = generateFictitiousItems(1);
const item = items[0]!;
const correctLetterOf = (source: typeof item) => {
	const correct = source.options.find(({ error }) => error === null)!;
	const index = toBlindItem(source).options.findIndex(
		({ statement }) => statement?.en === correct.statement?.en
	);
	return letterOf(index);
};
const answer = { answer: correctLetterOf(item), alternative: null, defects: [] };

describe('blind item', () => {
	it('has nothing about the rule, the level or the answer', () => {
		for (const { item: matrix } of createMatrixItems()) {
			const blind = toBlindItem(matrix);
			expect(Object.keys(blind)).toEqual(['code', 'prompt', 'options']);
			for (const option of blind.options) expect(Object.keys(option)).toEqual(['content']);
			expect(blind.code).not.toContain(matrix.family);
		}
	});

	it('puts the correct option in every position', () => {
		expect(new Set(items.slice(0, 100).map(correctLetterOf)).size).toBe(8);
	});
});

describe('grade', () => {
	it('approves the right answer without other remarks', () => {
		expect(gradeAnswer(item, answer).decision).toBe('approved');
	});

	it.each([
		['another answer', { answer: answer.answer === 'A' ? 'B' : 'A' }],
		['a second defensible option', { alternative: 'C' }],
		['a defect', { defects: ['figura cortada'] }]
	])('rejects %s', (_name, change) => {
		const review = gradeAnswer(item, { ...answer, ...change });
		expect(review.decision).toBe('rejected');
		expect(review.note).toBeTruthy();
	});

	it.each([undefined, {}, { ...answer, answer: 'Z' }, { ...answer, defects: 'none' }])(
		'does not accept the incomplete answer %j',
		(value) => {
			expect(() => parseAnswer(value, 'code')).toThrow('code');
		}
	);
});
