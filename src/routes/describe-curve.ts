import { displayedIqRange, type DisplayedScore } from '#lib/domain/scoring/score-display.ts';
import { iqMean } from '#lib/domain/scoring/score.ts';
import { m } from '#lib/paraglide/messages.js';
import { formatNumber } from './format-number.ts';

/** Text with the same information as the normal curve. */
export const describeCurve = ({ interval, percentile }: DisplayedScore, iq: string) =>
	m.curve_description({
		...displayedIqRange,
		...interval,
		mean: iqMean,
		iq,
		percentile: formatNumber(percentile, 1)
	});
