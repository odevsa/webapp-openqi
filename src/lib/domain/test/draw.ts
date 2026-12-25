import type { RandomSource } from '../random.ts';

/**
 * Draws one item for each slot. All the items of a family are in the same slot, so the test never
 * has two of them (ADR 0003). Items not seen in previous attempts come first.
 */
export function drawTest(
	slots: readonly (readonly string[])[],
	seen: ReadonlySet<string>,
	random: RandomSource
): string[] {
	return slots.map((items, index) => {
		const unseen = items.filter((id) => !seen.has(id));
		const candidates = unseen.length > 0 ? unseen : items;
		const drawn = candidates[Math.floor(random() * candidates.length)];
		if (drawn === undefined) throw new RangeError(`Slot ${index} has no items`);
		return drawn;
	});
}
