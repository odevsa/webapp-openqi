import { normalDensity } from './normal.ts';
import { displayedIqRange } from './score-display.ts';
import { iqMean, iqStandardDeviation } from './score.ts';

interface CurveArea {
	width: number;
	/** Space at the left and at the right of the axis. */
	margin: number;
	/** Height of the highest point of the curve. */
	top: number;
	/** Height of the axis. */
	baseline: number;
}

const { minimum, maximum } = displayedIqRange;
const values = Array.from({ length: maximum - minimum + 1 }, (_, index) => minimum + index);

/** IQs written on the axis, one for each standard deviation. */
export const curveMarks = values.filter((value) => (value - minimum) % iqStandardDeviation === 0);

/** Shapes of the normal curve, as SVG paths, for any drawing of a score. */
export function createNormalCurve({ width, margin, top, baseline }: CurveArea) {
	const xOf = (iq: number) =>
		margin + ((iq - minimum) / (maximum - minimum)) * (width - 2 * margin);
	const yOf = (iq: number) => {
		const density = normalDensity((iq - iqMean) / iqStandardDeviation) / normalDensity(0);
		return baseline - density * (baseline - top);
	};
	const lineThrough = (points: number[]) =>
		points.map((value) => `${xOf(value).toFixed(2)} ${yOf(value).toFixed(2)}`).join('L');

	return {
		xOf,
		line: `M${lineThrough(values)}`,
		/** Area under the curve at the left of a score. */
		areaUpTo: (iq: number) =>
			`M${xOf(minimum)} ${baseline}L${lineThrough([...values.filter((value) => value < iq), iq])}L${xOf(iq)} ${baseline}Z`
	};
}
