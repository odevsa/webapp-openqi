import { createSeededRandom } from '../../../src/lib/domain/random.ts';
import { itemsPerSlot } from '../../../src/lib/domain/test/blueprint.ts';
import { cellFigure, matrixFigure } from '../figures/matrix.ts';
import {
	createMatrix,
	matrixFamilies,
	type Matrix,
	type MatrixFamily
} from '../generators/matrices.ts';
import { visualKey } from '../figures/visual-key.ts';
import { solveMatrix } from '../solvers/matrices.ts';
import type { SourceItem } from '../source-item.ts';
import { drawCell } from './draw-cell.ts';

const attemptsPerItem = 1000;

export interface MatrixItem {
	item: SourceItem;
	/** What the drawings of the item show. */
	matrix: Matrix;
}

function toSourceItem(
	family: MatrixFamily,
	index: number,
	seed: number,
	matrix: Matrix
): SourceItem {
	const draw = (cell: Matrix['cells'][number]) => drawCell(cell, matrix.elementStyle);
	return {
		id: `matrices-${family.level}-${family.id}-${index + 1}`,
		section: 'matrices',
		level: family.level,
		family: family.id,
		rules: Object.entries(family.rules).map(([attribute, rule]) => `${attribute}: ${rule}`),
		seed,
		prompt: { content: { type: 'figure', figure: matrixFigure(matrix.cells.map(draw)) } },
		options: matrix.options.map(({ cell, error }) => ({
			content: { type: 'figure', figure: cellFigure(draw(cell)) },
			error
		}))
	};
}

/** The solver finds only the correct option, and no two options look the same. */
function isValid({ matrix, item }: MatrixItem): boolean {
	const solutions = solveMatrix(
		matrix.cells,
		matrix.options.map(({ cell }) => cell)
	);
	return (
		solutions.length === 1 &&
		matrix.options[solutions[0]!]!.error === null &&
		new Set(item.options.map(({ content }) => visualKey(content))).size === item.options.length
	);
}

/** Every matrix of the bank. Each item uses the first seed of its range that gives a valid one. */
export function createMatrixItems(): MatrixItem[] {
	const prompts = new Set<string>();
	return matrixFamilies.flatMap((family, familyIndex) =>
		Array.from({ length: itemsPerSlot }, (_, index) => {
			const firstSeed = (familyIndex * itemsPerSlot + index) * attemptsPerItem;
			for (let seed = firstSeed; seed < firstSeed + attemptsPerItem; seed++) {
				const matrix = createMatrix(family, index, createSeededRandom(seed));
				const item = toSourceItem(family, index, seed, matrix);
				const prompt = visualKey(item.prompt.content);
				if (!isValid({ item, matrix }) || prompts.has(prompt)) continue;
				prompts.add(prompt);
				return { item, matrix };
			}
			throw new Error(`${family.id}: no valid matrix for item ${index + 1}`);
		})
	);
}
