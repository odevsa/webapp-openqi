import { beforeAll, describe, expect, it } from 'vitest';
import { mirror, rotate, solidFigure, type Solid } from '../figures/solids.ts';
import { interpret, solveRotation } from './rotation.ts';

const draw = (solid: Solid) => solidFigure(solid, 12);

/** An "L" of four cubes with a tower on its corner. It differs from its mirror image. */
const chiral: Solid = [
	[0, 0, 0],
	[1, 0, 0],
	[2, 0, 0],
	[0, 1, 0],
	[0, 0, 1],
	[2, 0, 1]
];
const other: Solid = [...chiral.slice(0, 5), [1, 0, 1]];

/** The first drawing builds the table of objects, which takes some seconds in a slow machine. */
beforeAll(() => void interpret(draw([[0, 0, 0]])), 60_000);

describe('reading a drawing', () => {
	it('gives the same object for every scale and orientation', () => {
		const [expected] = interpret(draw(chiral)).simplest;
		for (const solid of [chiral, rotate(chiral, 'z', 3), rotate(rotate(chiral, 'z'), 'x', 3)])
			expect(interpret(solidFigure(solid, 14)).possible).toContain(expected);
	});

	it('considers cubes that may be hidden', () => {
		// A fourth cube fits right behind the last one, joined to the first.
		const stairs: Solid = [
			[1, 0, 0],
			[1, 0, 1],
			[1, 1, 1]
		];
		const { possible, simplest, fewestCubes } = interpret(draw(stairs));
		expect([simplest.size, fewestCubes]).toEqual([1, 3]);
		expect(possible).toContain(
			[...interpret(draw(rotate([...stairs, [0, 0, 0]], 'z'))).simplest][0]
		);
	});

	it('tells how much of the least visible cube is seen', () => {
		expect(interpret(draw([[0, 0, 0]])).leastVisible).toBe(6);
		const column: Solid = [
			[0, 0, 0],
			[0, 0, 1]
		];
		expect(interpret(draw(column)).leastVisible).toBe(4);
	});
});

describe('solution', () => {
	it('accepts the turned object, but not its mirror image or another object', () => {
		const turned = rotate(chiral, 'z');
		const options = [mirror(chiral), other, turned, mirror(turned)].map(draw);
		expect(solveRotation(draw(chiral), options)).toEqual([2]);
	});
});
