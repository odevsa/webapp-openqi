import { describe, expect, it } from 'vitest';
import { createSeededRandom } from '../../src/lib/domain/random.ts';
import { bankSize, questionCount, sections, slots } from '../../src/lib/domain/test/blueprint.ts';
import { drawTest } from '../../src/lib/domain/test/draw.ts';
import { findBankProblems } from '../../src/lib/domain/test/question-bank.ts';
import { assembleBank } from './assemble-bank.ts';
import { generateFictitiousItems } from './fictitious/generate-items.ts';

const source = generateFictitiousItems(1);
const { questions, statements, answerKey } = assembleBank(source, 1, 'provisional');
const items = questions.sections.flatMap((section) => section.slots.flat());
const slotIds = questions.sections.flatMap((section) =>
	section.slots.map((slot) => slot.map(({ id }) => id))
);
const familyBySourceId = new Map(source.map(({ id, family }) => [id, family]));

describe('drawing from the bank', () => {
	it('respects the blueprint and the families in 10 thousand draws', () => {
		const random = createSeededRandom(2);
		const expected = slots.map(({ section, level }) => `${section} ${level}`).join();
		const invalid = Array.from({ length: 10_000 }, () =>
			drawTest(slotIds, new Set(), random)
		).filter((ids) => {
			const drawn = ids.map((id) => answerKey[id]!);
			const families = new Set(drawn.map(({ sourceId }) => familyBySourceId.get(sourceId)));
			return (
				drawn.map(({ section, level }) => `${section} ${level}`).join() !== expected ||
				new Set(ids).size !== questionCount ||
				families.size !== questionCount
			);
		});
		expect(invalid).toEqual([]);
	});

	it('does not repeat a question in five attempts', () => {
		const random = createSeededRandom(3);
		const seen = new Set<string>();
		for (let attempt = 0; attempt < 5; attempt++)
			for (const id of drawTest(slotIds, seen, random)) seen.add(id);
		expect(seen.size).toBe(bankSize);
	});
});

describe('public package', () => {
	it('has the structure of the blueprint', () => {
		expect(findBankProblems(questions)).toEqual([]);
		expect(items).toHaveLength(bankSize);
	});

	it('has only public fields', () => {
		for (const item of items) {
			expect(Object.keys(item)).toEqual(['id', 'prompt', 'options']);
			for (const option of item.options) expect(Object.keys(option)).toEqual(['id', 'content']);
		}
		expect(JSON.stringify(questions)).not.toMatch(/fictitious|family|level|error|correct/i);
	});

	it('balances the position of the correct option in each section', () => {
		for (const { slots, id } of questions.sections) {
			const { optionsPerQuestion } = sections.find((section) => section.id === id)!;
			const uses = Array.from({ length: optionsPerQuestion }, () => 0);
			for (const item of slots.flat())
				uses[item.options.findIndex((o) => o.id === answerKey[item.id]!.correctOptionId)]!++;
			expect(Math.max(...uses) - Math.min(...uses)).toBeLessThanOrEqual(1);
		}
	});

	it('is deterministic', () => {
		expect(assembleBank(generateFictitiousItems(1), 1, 'provisional')).toEqual({
			questions,
			statements,
			answerKey
		});
	});
});

describe('fictitious statements', () => {
	it('show section, level and the answer in each language', () => {
		const item = questions.sections[1]!.slots[6]![0]!;
		expect(statements['pt-BR'][item.id]).toMatch(/^Séries · Nível 3 · Lorem ipsum/);
		expect(statements.en[item.id]).toMatch(/^Series · Level 3 · Lorem ipsum/);
		const { correctOptionId } = answerKey[item.id]!;
		expect(statements['pt-BR'][correctOptionId]).toBe('Correta');
		const texts = item.options.map(({ id }) => statements.en[id]).sort();
		expect(texts).toEqual(['Correct', 'Wrong 1', 'Wrong 2', 'Wrong 3', 'Wrong 4', 'Wrong 5']);
	});
});

describe('invalid sources', () => {
	it.each([
		['a family larger than a slot', source.map((item) => ({ ...item, family: item.section }))],
		['a missing item', source.slice(1)],
		[
			'an item with two correct options',
			source.map((item, index) =>
				index > 0
					? item
					: { ...item, options: item.options.map((option) => ({ ...option, error: null })) }
			)
		]
	])('rejects %s', (_name, invalid) => {
		expect(() => assembleBank(invalid, 1, 'provisional')).toThrow(
			/does not fit|incomplete|correct options/
		);
	});
});

it('reports a bank that differs from the blueprint', () => {
	const broken = structuredClone(questions);
	broken.sections[0]!.slots[0]!.pop();
	broken.sections[1]!.slots[0]![0]!.options.pop();
	expect(findBankProblems(broken)).toHaveLength(2);
});
