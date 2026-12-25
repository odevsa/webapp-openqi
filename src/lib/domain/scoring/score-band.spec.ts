import { expect, it } from 'vitest';
import { averageBand, bandOf } from './score-band.ts';

it.each([
	[55, 'farBelow'],
	[69, 'farBelow'],
	[70, 'below'],
	[84, 'below'],
	[85, 'average'],
	[115, 'average'],
	[116, 'above'],
	[130, 'above'],
	[131, 'farAbove']
])('IQ %i is %s', (iq, band) => {
	expect(bandOf(iq)).toBe(band);
});

it('describes the average band', () => {
	expect(averageBand).toEqual({ lower: 85, upper: 115, share: 68 });
});
