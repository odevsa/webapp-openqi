import type { Figure, FigureShape } from '../../../src/lib/domain/test/question-bank.ts';

export type Cube = readonly [x: number, y: number, z: number];
/** An object made of unit cubes. */
export type Solid = readonly Cube[];

const quarterTurns = {
	x: ([x, y, z]: Cube): Cube => [x, -z, y],
	y: ([x, y, z]: Cube): Cube => [z, y, -x],
	z: ([x, y, z]: Cube): Cube => [-y, x, z]
};

export function rotate(solid: Solid, axis: keyof typeof quarterTurns, turns = 1): Solid {
	return Array.from({ length: turns }).reduce<Solid>(
		(rotated) => rotated.map(quarterTurns[axis]),
		solid
	);
}

export const mirror = (solid: Solid): Solid => solid.map(([x, y, z]): Cube => [-x, y, z]);

/** Text that is equal for solids in the same orientation, wherever they are. */
export function orientationKey(solid: Solid): string {
	const minimum = [0, 1, 2].map((axis) => Math.min(...solid.map((cube) => cube[axis]!)));
	return solid
		.map((cube) => cube.map((value, axis) => value - minimum[axis]!).join())
		.sort()
		.join(' ');
}

/** The 24 orientations of a solid. */
export function orientationsOf(solid: Solid): Solid[] {
	const turns = [0, 1, 2, 3];
	const upright = [
		...turns.map((count) => rotate(solid, 'x', count)),
		rotate(solid, 'y'),
		rotate(solid, 'y', 3)
	];
	return upright.flatMap((side) => turns.map((count) => rotate(side, 'z', count)));
}

export function isSameObject(a: Solid, b: Solid): boolean {
	const key = orientationKey(b);
	return orientationsOf(a).some((oriented) => orientationKey(oriented) === key);
}

const horizontal = Math.cos(Math.PI / 6);
const vertical = Math.sin(Math.PI / 6);

/** Isometric projection, seen from the positive side of the three axes. */
const project = ([x, y, z]: Cube) =>
	[(x - y) * horizontal, (x + y) * vertical - z] as [number, number];

/** The three faces that can be seen, by the corners of a unit cube, with a tone for each. */
const visibleFaces = [
	{
		tone: 'surface',
		corners: [
			[0, 0, 1],
			[1, 0, 1],
			[1, 1, 1],
			[0, 1, 1]
		]
	},
	{
		tone: 'border',
		corners: [
			[1, 0, 0],
			[1, 1, 0],
			[1, 1, 1],
			[1, 0, 1]
		]
	},
	{
		tone: 'muted',
		corners: [
			[0, 1, 0],
			[1, 1, 0],
			[1, 1, 1],
			[0, 1, 1]
		]
	}
] as const;

const depth = ([x, y, z]: Cube) => x + y + z;

/** Draws a solid centered in a square. The scale is the same for solids of the same size. */
export function solidFigure(solid: Solid, scale: number): Figure {
	const side = 100;
	// Farther cubes are drawn first, and nearer ones cover them.
	const faces = [...solid]
		.sort((a, b) => depth(a) - depth(b))
		.flatMap(([x, y, z]) =>
			visibleFaces.map(({ tone, corners }) => ({
				tone,
				points: corners.map(([cx, cy, cz]) => project([x + cx, y + cy, z + cz]))
			}))
		);
	const all = faces.flatMap(({ points }) => points);
	const middle = (axis: 0 | 1) => {
		const values = all.map((point) => point[axis]);
		return (Math.min(...values) + Math.max(...values)) / 2;
	};
	const [centerX, centerY] = [middle(0), middle(1)];
	const reach = Math.max(
		...all.flatMap(([x, y]) => [Math.abs(x - centerX), Math.abs(y - centerY)])
	);
	if (reach * scale > side / 2 - 2) throw new RangeError('The solid does not fit in the figure');
	const format = ([x, y]: [number, number]) =>
		`${(side / 2 + (x - centerX) * scale).toFixed(1)} ${(side / 2 + (y - centerY) * scale).toFixed(1)}`;

	return {
		width: side,
		height: side,
		shapes: faces.map(({ tone, points }): FigureShape => ({
			type: 'path',
			path: `M${points.map(format).join('L')}Z`,
			fill: tone,
			stroke: 'foreground'
		}))
	};
}
