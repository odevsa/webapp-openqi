import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import NormalCurve from './NormalCurve.svelte';

/** The axis goes from 55, at 16, to 145, at 304. */
const xOf = (iq: number) => 16 + ((iq - 55) / 90) * 288;

it.each([
	[106, 98, 114],
	[55, 55, 61],
	[145, 136, 145]
])('places the score %i, its area and its interval', async (iq, lower, upper) => {
	const { container } = await render(NormalCurve, {
		iq,
		interval: { lower, upper },
		description: 'Description'
	});
	await expect.element(page.getByRole('img', { name: 'Description' })).toBeVisible();

	const part = (name: string) =>
		container.querySelector<SVGGraphicsElement>(`[data-part="${name}"]`)!.getBBox();
	expect(part('score').x).toBeCloseTo(xOf(iq), 1);
	expect(part('area').x + part('area').width).toBeCloseTo(xOf(iq), 1);
	expect(part('interval').x).toBeCloseTo(xOf(lower), 1);
	expect(part('interval').x + part('interval').width).toBeCloseTo(xOf(upper), 1);

	for (const label of container.querySelectorAll('text')) {
		const box = label.getBBox();
		expect(box.x).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width).toBeLessThanOrEqual(320);
	}
});
