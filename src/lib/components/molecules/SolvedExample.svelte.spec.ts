import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import SolvedExample from './SolvedExample.svelte';

it('marks the solution, explains it and does not let the person change it', async () => {
	await render(SolvedExample, {
		title: 'Series',
		description: 'About series.',
		example: {
			id: 'e',
			section: 'series',
			prompt: { type: 'text', text: '1 2 ?' },
			options: ['2', '3'].map((text) => ({ id: text, content: { type: 'text' as const, text } })),
			solutionId: '3'
		},
		explanation: 'It adds 1.',
		statements: {},
		figureLabel: 'Figure',
		optionsLabel: 'Options',
		optionLabel: String,
		headingLevel: 3
	});
	await expect.element(page.getByRole('heading', { name: 'Series', level: 3 })).toBeVisible();
	await expect.element(page.getByText('It adds 1.')).toBeVisible();
	await expect.element(page.getByRole('radio', { name: '3' })).toBeChecked();
	await expect.element(page.getByRole('radio', { name: '2' })).toBeDisabled();
});
