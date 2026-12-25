import type { Attribute, AttributeValue, Cell } from '../matrices/cell.ts';

/**
 * Solves a matrix from its eight cells and its options. It does not know the rules of the
 * generator: it tries every simple rule, by row and by column, and keeps the ones that explain
 * the two complete lines.
 */
type Line = readonly [AttributeValue, AttributeValue, AttributeValue];
/** Returns the values that a rule allows in the last cell, or none when it explains nothing. */
type Rule = (
	lines: readonly [Line, Line],
	first: AttributeValue,
	second: AttributeValue
) => AttributeValue[];

/** Rule given by an operation on the first two cells of a line. */
const operation =
	(apply: (a: number, b: number) => number): Rule =>
	(lines, first, second) =>
		lines.every(([a, b, c]) => apply(a as number, b as number) === c)
			? [apply(first as number, second as number)]
			: [];

const constant: Rule = (lines, first, second) =>
	lines.every(([a, b, c]) => a === b && b === c) && first === second ? [first] : [];

const repeatedFirst: Rule = (lines, first) => (lines.every(([a, , c]) => a === c) ? [first] : []);
const repeatedSecond: Rule = (lines, _, second) =>
	lines.every(([, b, c]) => b === c) ? [second] : [];

const sameThreeValues: Rule = ([one, two], first, second) => {
	const values = new Set(one);
	const valid =
		values.size === 3 &&
		new Set(two).size === 3 &&
		two.every((value) => values.has(value)) &&
		first !== second &&
		values.has(first) &&
		values.has(second);
	return valid ? [...values].filter((value) => value !== first && value !== second) : [];
};

/** The same step between neighbors in every line. In a cycle, the values return to the start. */
const progression =
	(cycle: number): Rule =>
	(lines, first, second) => {
		const step = (from: AttributeValue, to: AttributeValue) => {
			const difference = (to as number) - (from as number);
			return Number.isFinite(cycle) ? (difference + cycle) % cycle : difference;
		};
		const expected = step(first, second);
		const next = (second as number) + expected;
		return lines.every(([a, b, c]) => step(a, b) === expected && step(b, c) === expected)
			? [Number.isFinite(cycle) ? next % cycle : next]
			: [];
	};

const general = [constant, repeatedFirst, repeatedSecond, sameThreeValues];
const linear = progression(Infinity);
const cyclic = progression(8);

const rules: Record<Attribute, readonly Rule[]> = {
	shape: general,
	fill: general,
	frame: general,
	size: [...general, linear],
	count: [
		...general,
		linear,
		operation((a, b) => a + b),
		operation((a, b) => a - b),
		operation((a, b) => b - a)
	],
	rotation: [...general, cyclic],
	position: [...general, cyclic],
	elements: [
		...general,
		operation((a, b) => a | b),
		operation((a, b) => a & b),
		operation((a, b) => a ^ b),
		operation((a, b) => a & ~b),
		operation((a, b) => b & ~a)
	]
};

const rows = [
	[0, 1, 2],
	[3, 4, 5],
	[6, 7]
] as const;
const columns = [
	[0, 3, 6],
	[1, 4, 7],
	[2, 5]
] as const;

/** Every value that some rule justifies for the attribute in the empty cell. */
export function justifiedValues(
	cells: readonly Cell[],
	attribute: Attribute
): Set<AttributeValue | undefined> {
	const values = cells.map((cell) => cell[attribute]);
	if (values.every((value) => value === undefined)) return new Set([undefined]);
	if (values.some((value) => value === undefined))
		throw new Error(`"${attribute}" is missing in some cells`);
	const at = (index: number) => values[index]!;
	return new Set(
		[rows, columns].flatMap(([one, two, last]) =>
			rules[attribute].flatMap((rule) =>
				rule(
					[
						[at(one[0]), at(one[1]), at(one[2])],
						[at(two[0]), at(two[1]), at(two[2])]
					],
					at(last[0]),
					at(last[1])
				)
			)
		)
	);
}

/** Indexes of the options that some combination of rules justifies. A valid item has only one. */
export function solveMatrix(cells: readonly Cell[], options: readonly Cell[]): number[] {
	const justified = (Object.keys(rules) as Attribute[]).map(
		(attribute) => [attribute, justifiedValues(cells, attribute)] as const
	);
	return options.flatMap((option, index) =>
		justified.every(([attribute, values]) => values.has(option[attribute])) ? [index] : []
	);
}
