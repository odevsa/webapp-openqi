import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { levels, sections } from '../../../src/lib/domain/test/blueprint.ts';
import { catalogDirectory, catalogOf } from '../catalog.ts';
import { matrixFamilies } from '../generators/matrices.ts';
import { findItemProblems } from '../item-problems.ts';
import { solveMatrix } from '../solvers/matrices.ts';
import type { Attribute, Cell } from './cell.ts';
import { createMatrixItems } from './create-matrix-items.ts';

const created = createMatrixItems();
const items = created.map(({ item }) => item);
const { questionsPerLevel } = sections.find(({ id }) => id === 'matrices')!;

describe('matrices of the bank', () => {
	it('has 20 valid items for each level', () => {
		expect(findItemProblems(items)).toEqual([]);
		for (const level of levels)
			expect(items.filter((item) => item.level === level)).toHaveLength(questionsPerLevel * 5);
	});

	it('is deterministic and matches the versioned catalog', () => {
		expect(createMatrixItems()).toEqual(created);
		expect(readFileSync(`${catalogDirectory}/matrices.json`, 'utf8')).toBe(catalogOf(items));
	});

	it.each(created.map(({ item, matrix }) => [item.id, matrix] as const))(
		'%s has one answer',
		(_id, { cells, options }) => {
			const solutions = solveMatrix(
				cells,
				options.map(({ cell }) => cell)
			);
			expect(solutions).toEqual([options.findIndex(({ error }) => error === null)]);
		}
	);

	it('has the rules of each level', () => {
		const simple = new Set(['constant', 'progression']);
		const special = new Set(['and', 'or', 'xor', 'distribution-of-two']);
		for (const { level, rules } of matrixFamilies) {
			const used = Object.values(rules);
			const hard = used.filter((rule) => !simple.has(rule));
			if (level <= 2) expect([used.length, hard.length]).toEqual([level, 0]);
			if (level === 3) expect([used.length, hard.length]).toEqual([2, 1]);
			if (level === 4) expect(used).toHaveLength(3);
			if (level === 5) {
				expect(used.length).toBeGreaterThanOrEqual(3);
				expect(used.some((rule) => special.has(rule))).toBe(true);
			}
		}
	});
});

describe('options without the question', () => {
	const cellsOf = created.map(({ matrix }) => matrix.options.map(({ cell }) => cell));

	it('use each value of an attribute the same number of times', () => {
		for (const cells of cellsOf)
			for (const attribute of Object.keys(cells[0]!) as Attribute[]) {
				const uses = [...Map.groupBy(cells, (cell) => cell[attribute]).values()].map(
					(group) => group.length
				);
				expect(new Set(uses).size).toBe(1);
			}
	});

	it('do not reveal the answer to who picks the one most similar to the others', () => {
		const bits = (set: number) => set.toString(2).replaceAll('0', '').length;
		const similarity = (a: Cell, b: Cell) =>
			(Object.keys(a) as Attribute[]).reduce((total, attribute) => {
				if (attribute === 'elements') return total + 1 - bits(a.elements! ^ b.elements!) / 8;
				return total + (a[attribute] === b[attribute] ? 1 : 0);
			}, 0);
		const expectedHits = cellsOf.reduce((hits, cells) => {
			const totals = cells.map((a) => cells.reduce((sum, b) => sum + similarity(a, b), 0));
			const best = Math.max(...totals);
			const picks = totals.flatMap((total, index) => (best - total < 1e-9 ? [index] : []));
			return hits + (picks.includes(0) ? 1 / picks.length : 0);
		}, 0);
		// Chance gives 12.5 of 100.
		expect(expectedHits).toBeLessThan(18);
	});
});
