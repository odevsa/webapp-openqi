import type { Ability } from './ability.ts';
import { normalCumulative } from './normal.ts';

export const iqMean = 100;
export const iqStandardDeviation = 15;
/** Standard errors on each side of the estimate in a 95% interval. */
export const intervalWidth = 1.96;

export interface Score extends Ability {
	iq: number;
	interval: { lower: number; upper: number };
	/** From 0 to 100. */
	percentile: number;
}

const toIq = (theta: number) => iqMean + iqStandardDeviation * theta;

/** Exact values: only the display rounds and limits them. */
export function toScore({ theta, standardError }: Ability): Score {
	return {
		theta,
		standardError,
		iq: toIq(theta),
		interval: {
			lower: toIq(theta - intervalWidth * standardError),
			upper: toIq(theta + intervalWidth * standardError)
		},
		percentile: normalCumulative(theta) * 100
	};
}
