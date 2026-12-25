import { expect, it } from 'vitest';
import { drawTest } from './draw.ts';

const first = () => 0;

it('prefers items not seen and falls back to seen ones', () => {
	const slots = [
		['a', 'b'],
		['c', 'd']
	];
	expect(drawTest(slots, new Set(['a']), first)).toEqual(['b', 'c']);
	expect(drawTest(slots, new Set(['a', 'b']), first)).toEqual(['a', 'c']);
});

it('rejects an empty slot', () => {
	expect(() => drawTest([[]], new Set(), first)).toThrow(RangeError);
});
