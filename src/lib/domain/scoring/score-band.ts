import { normalCumulative } from './normal.ts';
import { iqMean, iqStandardDeviation } from './score.ts';

export type ScoreBand = 'farBelow' | 'below' | 'average' | 'above' | 'farAbove';

/** The band of the average goes one standard deviation to each side of the mean. */
export const averageBand = {
	lower: iqMean - iqStandardDeviation,
	upper: iqMean + iqStandardDeviation,
	/** Percentage of people in it. */
	share: Math.round((normalCumulative(1) - normalCumulative(-1)) * 100)
};

/** Position of a displayed IQ, in standard deviations from the mean. */
export function bandOf(iq: number): ScoreBand {
	const deviations = (iq - iqMean) / iqStandardDeviation;
	if (deviations < -2) return 'farBelow';
	if (deviations < -1) return 'below';
	if (deviations <= 1) return 'average';
	if (deviations <= 2) return 'above';
	return 'farAbove';
}
