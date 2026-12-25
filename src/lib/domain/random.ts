/** Returns numbers from 0 (inclusive) to 1 (exclusive), like Math.random. */
export type RandomSource = () => number;

/** Mulberry32: the same seed always produces the same sequence. */
export function createSeededRandom(seed: number): RandomSource {
	let state = seed | 0;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
	};
}
