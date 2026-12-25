import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import ScoreSummary from './ScoreSummary.svelte';

it('shows the score and its details', async () => {
	await render(ScoreSummary, {
		title: 'Estimated IQ',
		score: '106',
		sentence: 'Above most.',
		details: [{ label: 'Percentile', value: '64.9' }]
	});
	await expect.element(page.getByRole('heading', { name: 'Estimated IQ' })).toBeVisible();
	await expect.element(page.getByRole('definition')).toHaveTextContent('64.9');
});
