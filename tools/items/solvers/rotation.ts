import type { Figure } from '../../../src/lib/domain/test/question-bank.ts';

/**
 * Solves a rotation item from its drawings. It does not know the objects of the generator: it
 * compares each drawing with the one of every object of up to seven joined cubes, and an option
 * is right when it may show the same object as the question, turned.
 */
type Cube = readonly [x: number, y: number, z: number];
type Cubes = readonly Cube[];

const largestObject = 7;

const compareCubes = (a: Cube, b: Cube) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** Moves the cubes to the origin and sorts them, so equal objects have equal texts. */
function normalize(cubes: Cubes): Cube[] {
	const minimum = [0, 1, 2].map((axis) => Math.min(...cubes.map((cube) => cube[axis]!)));
	return cubes
		.map(([x, y, z]): Cube => [x - minimum[0]!, y - minimum[1]!, z - minimum[2]!])
		.sort(compareCubes);
}

const neighbors: readonly Cube[] = [
	[1, 0, 0],
	[-1, 0, 0],
	[0, 1, 0],
	[0, -1, 0],
	[0, 0, 1],
	[0, 0, -1]
];

/** Short text of normalized cubes, whose coordinates are always below 16. */
const cubesKey = (cubes: Cubes) =>
	String.fromCharCode(...cubes.map(([x, y, z]) => x * 256 + y * 16 + z));

function growOnce(objects: readonly Cubes[]): Cube[][] {
	const grown = new Map<string, Cube[]>();
	for (const cubes of objects) {
		const taken = new Set(cubes.map(String));
		for (const [x, y, z] of cubes)
			for (const [dx, dy, dz] of neighbors) {
				const added: Cube = [x + dx, y + dy, z + dz];
				if (taken.has(String(added))) continue;
				const next = normalize([...cubes, added]);
				grown.set(cubesKey(next), next);
			}
	}
	return [...grown.values()];
}

const tones = ['surface', 'border', 'muted'] as const;
type Tone = (typeof tones)[number];

/** The triangles of the three visible faces of a cube, by the corners in the drawing plane. */
const faceTriangles: readonly (readonly [Tone, readonly (readonly [number, number])[]])[] = [
	[
		'surface',
		[
			[0, -2],
			[1, -1],
			[0, 0]
		]
	],
	[
		'surface',
		[
			[0, -2],
			[0, 0],
			[-1, -1]
		]
	],
	[
		'border',
		[
			[1, -1],
			[1, 1],
			[0, 0]
		]
	],
	[
		'border',
		[
			[1, 1],
			[0, 2],
			[0, 0]
		]
	],
	[
		'muted',
		[
			[-1, -1],
			[0, 0],
			[-1, 1]
		]
	],
	[
		'muted',
		[
			[0, 0],
			[0, 2],
			[-1, 1]
		]
	]
];

interface Triangle {
	/** Sum of the corners, in half units of the grid. */
	x: number;
	y: number;
	tone: Tone;
}

/** Number of a place. Coordinates stay far below the factor. */
const place = ({ x, y }: { x: number; y: number }) => x * 1024 + y;

/** What is seen of an object, by place. The nearest cube to the viewer covers the others. */
function view(cubes: Cubes): Map<number, Triangle & { cube: number }> {
	const seen = new Map<number, Triangle & { cube: number }>();
	const order = cubes
		.map((cube, index) => ({ cube, index }))
		.sort((a, b) => a.cube[0] + a.cube[1] + a.cube[2] - (b.cube[0] + b.cube[1] + b.cube[2]));
	for (const { cube, index } of order) {
		const [x, y, z] = cube;
		for (const [tone, corners] of faceTriangles) {
			const triangle = {
				x: corners.reduce((sum, corner) => sum + corner[0], 0) + 3 * (x - y),
				y: corners.reduce((sum, corner) => sum + corner[1], 0) + 3 * (x + y - 2 * z),
				tone,
				cube: index
			};
			seen.set(place(triangle), triangle);
		}
	}
	return seen;
}

/** The same text for the same drawing, wherever it is. */
function pictureKey(triangles: Iterable<Triangle>): string {
	const all = [...triangles];
	const left = Math.min(...all.map(({ x }) => x));
	const top = Math.min(...all.map(({ y }) => y));
	const codes = all.map(
		({ x, y, tone }) => ((x - left) * 128 + (y - top)) * tones.length + tones.indexOf(tone)
	);
	return String.fromCharCode(...codes.sort((a, b) => a - b));
}

/** Reads the visible triangles from the paths, in the order they cover each other. */
function readPicture(figure: Figure): string {
	const seen = new Map<number, Triangle>();
	for (const shape of figure.shapes) {
		if (shape.type !== 'path') throw new Error('Expected only paths');
		const corners = shape.path
			.slice(1, -1)
			.split('L')
			.map((point) => point.split(' ').map(Number) as [number, number]);
		const [a, b, c, d] = corners as [
			[number, number],
			[number, number],
			[number, number],
			[number, number]
		];
		const distance = (p: readonly number[], q: readonly number[]) =>
			Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!);
		const edge = distance(a, b);
		// The short diagonal cuts the face in two triangles of the grid.
		const halves =
			distance(a, c) < distance(b, d)
				? [
						[a, b, c],
						[a, c, d]
					]
				: [
						[a, b, d],
						[b, c, d]
					];
		for (const half of halves) {
			const sum = (axis: 0 | 1) => half.reduce((total, point) => total + point[axis], 0);
			const triangle = {
				x: sum(0) / (edge * Math.cos(Math.PI / 6)),
				y: sum(1) / (edge / 2),
				tone: shape.fill as Tone
			};
			// Drawings are not aligned with the origin, so places are rounded from the first one.
			seen.set(place(roundFrom(seen, triangle)), roundFrom(seen, triangle));
		}
	}
	return pictureKey(seen.values());
}

const origins = new WeakMap<object, { x: number; y: number }>();
function roundFrom(picture: object, triangle: Triangle): Triangle {
	const origin = origins.get(picture) ?? { x: triangle.x, y: triangle.y };
	origins.set(picture, origin);
	return {
		...triangle,
		x: Math.round(triangle.x - origin.x),
		y: Math.round(triangle.y - origin.y)
	};
}

const turnX = ([x, y, z]: Cube): Cube => [x, -z, y];
const turnZ = ([x, y, z]: Cube): Cube => [-y, x, z];

/** Text that is the same for an object in any orientation, but not for its mirror image. */
function objectKey(cubes: Cubes): string {
	const keys = new Set<string>();
	const pending: Cubes[] = [cubes];
	while (pending.length > 0) {
		const current = normalize(pending.pop()!);
		const key = cubesKey(current);
		if (keys.has(key)) continue;
		keys.add(key);
		pending.push(current.map(turnX), current.map(turnZ));
	}
	return [...keys].sort()[0]!;
}

let objectsByPicture: Map<string, Cubes[]> | undefined;

function allObjects(): Map<string, Cubes[]> {
	if (objectsByPicture) return objectsByPicture;
	objectsByPicture = new Map();
	let objects: Cubes[] = [[[0, 0, 0]]];
	for (let size = 1; size <= largestObject; size++) {
		for (const cubes of objects) {
			const key = pictureKey(view(cubes).values());
			const same = objectsByPicture.get(key);
			if (same) same.push(cubes);
			else objectsByPicture.set(key, [cubes]);
		}
		if (size < largestObject) objects = growOnce(objects);
	}
	return objectsByPicture;
}

/** Objects that a drawing may show, turned to a common orientation. */
export interface Interpretation {
	/** With hidden cubes too. */
	possible: Set<string>;
	/** Only with the fewest cubes that explain the drawing. */
	simplest: Set<string>;
	/** Cubes of the simplest objects. */
	fewestCubes: number;
	/** The fewest triangles that any cube of the simplest objects shows, out of six. */
	leastVisible: number;
}

const interpretations = new Map<string, Interpretation>();

export function interpret(figure: Figure): Interpretation {
	const picture = readPicture(figure);
	const known = interpretations.get(picture);
	if (known) return known;
	const objects = allObjects().get(picture) ?? [];
	const fewest = Math.min(...objects.map((cubes) => cubes.length));
	const simplest = objects.filter((cubes) => cubes.length === fewest);
	const visibleOf = (cubes: Cubes) => {
		const shown = cubes.map(() => 0);
		for (const { cube } of view(cubes).values()) shown[cube]!++;
		return Math.min(...shown);
	};
	const interpretation = {
		possible: new Set(objects.map(objectKey)),
		simplest: new Set(simplest.map(objectKey)),
		fewestCubes: fewest,
		leastVisible: Math.min(...simplest.map(visibleOf))
	};
	interpretations.set(picture, interpretation);
	return interpretation;
}

/** Indexes of the options that may show the object of the question. A valid item has only one. */
export function solveRotation(prompt: Figure, options: readonly Figure[]): number[] {
	const { possible } = interpret(prompt);
	return options.flatMap((option, index) =>
		[...interpret(option).possible].some((object) => possible.has(object)) ? [index] : []
	);
}
