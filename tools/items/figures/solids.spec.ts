import { expect, it } from 'vitest';
import {
	isSameObject,
	mirror,
	orientationKey,
	orientationsOf,
	rotate,
	solidFigure,
	type Solid
} from './solids.ts';

/** It has no symmetry, so every orientation is different. */
const chiral: Solid = [
	[0, 0, 0],
	[1, 0, 0],
	[2, 0, 0],
	[2, 1, 0],
	[0, 0, 1],
	[0, 0, 2]
];

it('has 24 different orientations', () => {
	expect(new Set(orientationsOf(chiral).map(orientationKey)).size).toBe(24);
});

it('recognizes the object after any rotation, but not its mirror image', () => {
	const rotated = rotate(rotate(rotate(chiral, 'x'), 'y', 2), 'z', 3);
	expect(isSameObject(chiral, rotated)).toBe(true);
	expect(isSameObject(chiral, mirror(chiral))).toBe(false);
});

it('rejects a scale that cuts the solid', () => {
	expect(solidFigure(chiral, 10).shapes).toHaveLength(chiral.length * 3);
	expect(() => solidFigure(chiral, 40)).toThrow(RangeError);
});
