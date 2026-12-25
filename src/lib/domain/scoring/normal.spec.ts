import { expect, it } from 'vitest';
import { normalCumulative } from './normal.ts';

it.each([
	[0, 0.5],
	[1, 0.8413447460685429],
	[-1.96, 0.024997895148220435],
	[3.2081, 0.9993319],
	[-4, 0.00003167124183311986],
	[9, 1],
	[-9, 0]
])('cumulative of %d is %d', (x, expected) => {
	expect(normalCumulative(x)).toBeCloseTo(expected, 6);
});
