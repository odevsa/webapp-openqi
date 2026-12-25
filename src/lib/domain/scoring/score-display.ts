import type { Score } from './score.ts';

export const displayedIqRange = { minimum: 55, maximum: 145 };
const displayedPercentileRange = { minimum: 0.1, maximum: 99.9 };

export interface DisplayedScore {
	iq: number;
	/** Tells whether the score is outside the range that the test can describe. */
	limit: 'orLess' | 'orMore' | null;
	interval: { lower: number; upper: number };
	percentile: number;
}

type Range = typeof displayedIqRange;

const clamp = (value: number, { minimum, maximum }: Range) =>
	Math.min(Math.max(value, minimum), maximum);

const displayIq = (iq: number) => Math.round(clamp(iq, displayedIqRange));

function limitOf(iq: number): DisplayedScore['limit'] {
	if (iq < displayedIqRange.minimum) return 'orLess';
	if (iq > displayedIqRange.maximum) return 'orMore';
	return null;
}

export function toDisplayedScore({ iq, interval, percentile }: Score): DisplayedScore {
	return {
		iq: displayIq(iq),
		limit: limitOf(iq),
		interval: { lower: displayIq(interval.lower), upper: displayIq(interval.upper) },
		percentile: Math.round(clamp(percentile, displayedPercentileRange) * 10) / 10
	};
}
