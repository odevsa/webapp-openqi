import { expect, it } from 'vitest';
import { bankSize, levels, questionCount, sections, slots } from './blueprint.ts';

it('has the quantities of the product specification', () => {
	const perSection = sections.map(({ id }) => slots.filter(({ section }) => section === id).length);
	expect(perSection).toEqual([20, 15, 15, 10]);
	expect(questionCount).toBe(60);
	expect(bankSize).toBe(300);
	for (const level of levels) expect(slots.filter((slot) => slot.level === level)).toHaveLength(12);
});
