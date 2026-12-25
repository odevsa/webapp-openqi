import type { RandomSource } from '../../../src/lib/domain/random.ts';
import type { Level } from '../../../src/lib/domain/test/blueprint.ts';
import {
	isSameObject,
	mirror,
	orientationKey,
	rotate,
	visibleParts,
	type Cube,
	type Solid
} from '../figures/solids.ts';
import { integer, shuffle } from '../random-tools.ts';

type Axis = 'x' | 'y' | 'z';
type Turn = readonly [axis: Axis, quarterTurns: number];

export interface RotationFamily {
	id: string;
	level: Level;
	cubes: number;
	/** Turns that lead to the correct option, one after the other. */
	turns: readonly Turn[];
	/** With mirror images, seeing which cubes there are is not enough. */
	mirrored: boolean;
	/** Each option is turned in its own way, so they cannot be compared with each other. */
	mixedTurns: boolean;
}

export interface RotationItem {
	object: Solid;
	/** The first one is the correct one. */
	options: { object: Solid; error: string | null }[];
}

const family = (
	level: Level,
	cubes: number,
	turns: readonly Turn[],
	{ mirrored = false, mixedTurns = false } = {}
): RotationFamily => ({
	id: `${cubes}-cubes-${turns.map(([axis, count]) => `${axis}${count * 90}`).join('-')}`,
	level,
	cubes,
	turns,
	mirrored,
	mixedTurns
});

const pairs = { mirrored: true };
const mixedPairs = { mirrored: true, mixedTurns: true };

/** Three families for each level. More cubes, axes and mirror images make an item harder. */
export const rotationFamilies: readonly RotationFamily[] = [
	family(1, 5, [['z', 1]]),
	family(1, 5, [['z', 3]]),
	family(1, 5, [['z', 2]]),
	family(2, 6, [['z', 1]]),
	family(2, 6, [['z', 2]]),
	family(2, 6, [['x', 1]]),
	family(3, 5, [['z', 1]], pairs),
	family(3, 6, [['z', 2]], pairs),
	family(3, 6, [['x', 3]], pairs),
	family(
		4,
		6,
		[
			['x', 1],
			['z', 1]
		],
		pairs
	),
	family(
		4,
		6,
		[
			['y', 3],
			['z', 2]
		],
		pairs
	),
	family(4, 7, [['y', 1]], pairs),
	family(
		5,
		7,
		[
			['x', 1],
			['z', 2]
		],
		mixedPairs
	),
	family(
		5,
		7,
		[
			['y', 1],
			['z', 3]
		],
		mixedPairs
	),
	family(
		5,
		7,
		[
			['x', 2],
			['z', 1]
		],
		mixedPairs
	)
];

const steps: readonly Cube[] = [
	[1, 0, 0],
	[-1, 0, 0],
	[0, 1, 0],
	[0, -1, 0],
	[0, 0, 1],
	[0, 0, -1]
];

/** Free places that touch a solid. */
function placesAround(solid: Solid): Cube[] {
	const places = new Map<string, Cube>();
	for (const [x, y, z] of solid)
		for (const [dx, dy, dz] of steps) {
			const place: Cube = [x + dx, y + dy, z + dz];
			places.set(String(place), place);
		}
	for (const cube of solid) places.delete(String(cube));
	return [...places.values()];
}

function randomBody(cubes: number, random: RandomSource): Solid {
	let body: Solid = [[0, 0, 0]];
	while (body.length < cubes) {
		const places = placesAround(body);
		body = [...body, places[integer(random, 0, places.length - 1)]!];
	}
	return body;
}

const turnAll = (solid: Solid, turns: readonly Turn[]) =>
	turns.reduce((turned, [axis, count]) => rotate(turned, axis, count), solid);

const elsewhere = 'um cubo está em outro lugar';
const reflected = 'é a imagem espelhada';

/** Every cube shows a third of its visible side, and at most one shows less than half. */
function isClear(solid: Solid): boolean {
	const [first, second] = visibleParts(solid) as [number, number];
	return first >= 2 && second >= 3;
}

/** Two turns that change the side that is seen, in a random order of attempts. */
function mixedTurnsOf(random: RandomSource): (readonly Turn[])[] {
	const all = (['x', 'y'] as const).flatMap((axis) =>
		[1, 2, 3].flatMap((first) =>
			[1, 2, 3].map((second): readonly Turn[] => [
				[axis, first],
				['z', second]
			])
		)
	);
	return shuffle(all, random);
}

/**
 * Every option is the same body with one more cube in a different place, alone or with its mirror
 * image. All of them have the same relation with the others, so none stands out as the correct one.
 * Returns nothing when the body does not have enough different places that show every cube.
 */
export function createRotation(
	{ cubes, turns, mirrored, mixedTurns }: RotationFamily,
	random: RandomSource
): RotationItem | undefined {
	const body = randomBody(cubes - 1, random);
	const chosen: { object: Solid; shown: { object: Solid; error: string | null }[] }[] = [];
	const needed = mirrored ? 3 : 6;

	/** The solid after its turns, or nothing when they hide a cube. */
	function show(solid: Solid, isCorrect: boolean): Solid | undefined {
		const attempts = isCorrect || !mixedTurns ? [turns] : mixedTurnsOf(random);
		return attempts.map((attempt) => turnAll(solid, attempt)).find(isClear);
	}

	for (const place of shuffle(placesAround(body), random)) {
		const object = [...body, place];
		const image = mirror(object);
		const isCorrect = chosen.length === 0;
		const known = chosen.flatMap(({ object: other }) =>
			mirrored ? [other, mirror(other)] : [other]
		);
		if (known.some((other) => isSameObject(other, object))) continue;
		if (mirrored && isSameObject(object, image)) continue;
		// A symmetric object may look the same after the turns.
		const looksTurned = orientationKey(turnAll(object, turns)) !== orientationKey(object);
		if (isCorrect && !(isClear(object) && looksTurned)) continue;

		const shown = show(object, isCorrect);
		const shownImage = mirrored ? show(image, false) : undefined;
		if (!shown || (mirrored && !shownImage)) continue;
		chosen.push({
			object,
			shown: [
				{ object: shown, error: isCorrect ? null : elsewhere },
				...(shownImage
					? [{ object: shownImage, error: isCorrect ? reflected : `${elsewhere}; ${reflected}` }]
					: [])
			]
		});
		if (chosen.length === needed)
			return { object: chosen[0]!.object, options: chosen.flatMap((each) => each.shown) };
	}
	return undefined;
}
