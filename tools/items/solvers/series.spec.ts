import { describe, expect, it } from 'vitest';
import { explainTerms, solveSeries } from './series.ts';

describe('explanations, from series solved by hand', () => {
	it.each([
		['constant difference', [3, 7, 11, 15, 19], 23, 1],
		['constant ratio', [48, 24, 12, 6], 3, 1],
		['growing difference', [1, 2, 4, 7, 11], 16, 2],
		['multiplied difference', [1, 3, 7, 15, 31], 63, 2],
		['alternating operations', [3, 6, 5, 10, 9, 18], 17, 3],
		['interleaved, same rule', [1, 50, 4, 45, 7, 40], 10, 4],
		['interleaved, different rules', [2, 10, 4, 13, 8, 16, 16, 19], 32, 5],
		['sum of the two before', [1, 2, 4, 7, 12, 20], 33, 5]
	] as const)('%s', (_name, terms, next, level) => {
		expect(explainTerms(terms)).toContainEqual({ next, level });
	});

	it('gives every continuation of an ambiguous series', () => {
		const nexts = explainTerms([1, 2, 4]).map(({ next }) => next);
		expect(nexts).toContain(8);
		expect(explainTerms([2, 3, 5, 7, 11]).map(({ next }) => next)).toContain(13);
	});

	it('sees two interleaved series that grow in the same way', () => {
		const nexts = explainTerms([3, 20, 4, 21, 6, 23]).map(({ next }) => next);
		expect(nexts).toContain(9);
	});

	it('finds nothing without a rule', () => {
		expect(explainTerms([5, 1, 17, 4, 90, 3])).toEqual([]);
	});
});

describe('solution', () => {
	it('has the options that a rule justifies and the easiest level', () => {
		expect(solveSeries('2  4  6  8  ?', ['9', '10', '12'])).toEqual({ options: [1], level: 1 });
	});

	it('reads letters, also as a circle', () => {
		expect(solveSeries('B  D  F  H  ?', ['I', 'J'])).toEqual({ options: [1], level: 1 });
		expect(solveSeries('T  V  X  Z  ?', ['A', 'B'])).toEqual({ options: [1], level: 1 });
	});

	it('needs the missing term at the end', () => {
		expect(() => solveSeries('1  2  3', ['4'])).toThrow('missing term');
	});
});
