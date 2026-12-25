import type { RandomSource } from '../../src/lib/domain/random.ts';

/** Whole number between two others, both included. */
export const integer = (random: RandomSource, from: number, to: number) =>
	from + Math.floor(random() * (to - from + 1));

export function shuffle<T>(values: readonly T[], random: RandomSource): T[] {
	const shuffled = [...values];
	for (let last = shuffled.length - 1; last > 0; last--) {
		const other = integer(random, 0, last);
		[shuffled[last], shuffled[other]] = [shuffled[other]!, shuffled[last]!];
	}
	return shuffled;
}

const attemptsPerItem = 1000;

/** First seed of the range of an item that gives a valid one. The index is unique in its section. */
export function createFromFirstValidSeed<T>(
	index: number,
	create: (seed: number) => T | undefined
): T {
	const firstSeed = index * attemptsPerItem;
	for (let seed = firstSeed; seed < firstSeed + attemptsPerItem; seed++) {
		const created = create(seed);
		if (created !== undefined) return created;
	}
	throw new Error(`No valid item from seed ${firstSeed}`);
}
