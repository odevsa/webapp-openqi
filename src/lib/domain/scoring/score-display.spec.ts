import { describe, expect, it } from 'vitest';
import { toDisplayedScore } from './score-display.ts';
import { toScore } from './score.ts';

const display = (theta: number, standardError: number) =>
	toDisplayedScore(toScore({ theta, standardError }));

describe('toDisplayedScore', () => {
	it('rounds a score inside the range', () => {
		expect(display(0.3823, 0.2772)).toEqual({
			iq: 106,
			limit: null,
			interval: { lower: 98, upper: 114 },
			percentile: 64.9
		});
	});

	it('limits a score above the range', () => {
		expect(display(3.2081, 0.4145)).toEqual({
			iq: 145,
			limit: 'orMore',
			interval: { lower: 136, upper: 145 },
			percentile: 99.9
		});
	});

	it('limits a score below the range', () => {
		expect(display(-3.3217, 0.3803)).toEqual({
			iq: 55,
			limit: 'orLess',
			interval: { lower: 55, upper: 61 },
			percentile: 0.1
		});
	});
});
