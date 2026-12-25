import { expect, it } from 'vitest';
import { suggestsGuessing } from './rapid-responses.ts';

it.each([
	[12, 2_999, true],
	[11, 2_999, false],
	[60, 3_000, false]
])('%i answers in %i ms: %s', (count, time, expected) => {
	const others = Array.from({ length: 60 - count }, () => 20_000);
	expect(suggestsGuessing([...Array.from({ length: count }, () => time), ...others])).toBe(
		expected
	);
});
