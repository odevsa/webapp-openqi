import { expect, it } from 'vitest';
import { createNormalCurve, curveMarks } from './normal-curve.ts';

const curve = createNormalCurve({ width: 200, margin: 10, top: 20, baseline: 100 });

it('marks each standard deviation', () => {
	expect(curveMarks).toEqual([55, 70, 85, 100, 115, 130, 145]);
});

it('places the scores between the margins', () => {
	expect([55, 100, 145].map(curve.xOf)).toEqual([10, 100, 190]);
});

it('has its highest point at the mean', () => {
	expect(curve.line).toContain('L100.00 20.00L');
});

it('closes the area at the score', () => {
	expect(curve.areaUpTo(100)).toMatch(/^M10 100L.*L100\.00 20\.00L100 100Z$/);
});
