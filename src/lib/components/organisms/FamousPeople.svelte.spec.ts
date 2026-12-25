import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import FamousPeople from './FamousPeople.svelte';

it('shows the score, the kind of data, the scale and the source of each person', async () => {
	await render(FamousPeople, {
		title: 'Similar scores',
		description: 'Only for curiosity.',
		people: [
			{
				name: 'Some Person',
				iq: 'IQ 119',
				kind: 'Historical estimate',
				scale: 'Some scale',
				source: { label: 'Source: Book', url: 'https://example.com/book' }
			}
		]
	});
	const item = page.getByRole('listitem');
	for (const text of ['Some Person', 'IQ 119', 'Historical estimate', 'Some scale'])
		await expect.element(item.getByText(text, { exact: true })).toBeVisible();
	await expect
		.element(page.getByRole('link', { name: 'Source: Book' }))
		.toHaveAttribute('href', 'https://example.com/book');
});
