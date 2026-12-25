import { describe, expect, it } from 'vitest';
import type { AttributeValue } from '../matrices/cell.ts';
import { justifiedValues, solveMatrix } from './matrices.ts';

const values = (attribute: 'count' | 'shape' | 'elements' | 'rotation', cells: AttributeValue[]) =>
	[
		...justifiedValues(
			cells.map((value) => ({ [attribute]: value })),
			attribute
		)
	].sort();

describe('justified values, from matrices solved by hand', () => {
	it.each([
		[
			'constant row',
			'shape',
			['star', 'star', 'star', 'cross', 'cross', 'cross', 'circle', 'circle'],
			['circle']
		],
		['progression', 'count', [1, 2, 3, 3, 4, 5, 2, 3], [4]],
		['progression in a cycle', 'rotation', [0, 3, 6, 5, 0, 3, 4, 7], [2]],
		[
			'distribution of three',
			'shape',
			['star', 'cross', 'circle', 'cross', 'circle', 'star', 'circle', 'star'],
			['cross']
		],
		['sum', 'count', [1, 2, 3, 1, 4, 5, 2, 2], [4]],
		[
			'union',
			'elements',
			[0b0011, 0b0110, 0b0111, 0b1001, 0b0011, 0b1011, 0b1100, 0b0110],
			[0b1110]
		],
		[
			'intersection',
			'elements',
			[0b0011, 0b0110, 0b0010, 0b1001, 0b0011, 0b0001, 0b1100, 0b0110],
			[0b0100]
		],
		[
			'exclusive or',
			'elements',
			[0b0011, 0b0110, 0b0101, 0b1001, 0b0011, 0b1010, 0b1100, 0b0110],
			[0b1010]
		],
		[
			'subtraction',
			'elements',
			[0b0111, 0b0010, 0b0101, 0b1011, 0b0011, 0b1000, 0b1110, 0b0110],
			[0b1000]
		]
	] as const)('%s', (_name, attribute, cells, expected) => {
		expect(values(attribute, [...cells])).toEqual(expected);
	});

	it('reads the columns too', () => {
		expect(values('count', [1, 3, 2, 2, 4, 3, 3, 5])).toEqual([4]);
	});

	it('finds nothing without a rule', () => {
		expect(
			values('shape', ['star', 'star', 'cross', 'cross', 'star', 'star', 'circle', 'star'])
		).toEqual([]);
	});

	it('gives every value when two rules explain the cells', () => {
		// Without elements in common, union and exclusive or are the same in the complete rows.
		const cells = [0b0001, 0b0010, 0b0011, 0b0100, 0b1000, 0b1100, 0b0011, 0b0110];
		expect(values('elements', cells)).toEqual([0b0101, 0b0111]);
	});
});

it('accepts only the options that are right in every attribute', () => {
	const shapes = ['star', 'cross', 'circle'] as const;
	const cells = [0, 1, 2, 3, 4, 5, 6, 7].map((index) => ({
		shape: shapes[Math.floor(index / 3)]!,
		count: (index % 3) + 1
	}));
	const options = [
		{ shape: 'star', count: 3 },
		{ shape: 'circle', count: 3 },
		{ shape: 'circle', count: 2 }
	] as const;
	expect(solveMatrix(cells, options)).toEqual([1]);
});
