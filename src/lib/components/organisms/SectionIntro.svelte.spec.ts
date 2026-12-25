import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import SectionIntro from './SectionIntro.svelte';

it('shows the solved example and starts the section', async () => {
	const onstart = vi.fn();
	await render(SectionIntro, {
		progress: '1',
		title: 'Series',
		description: 'Find the rule.',
		advice: 'Answer all.',
		exampleTitle: 'Example',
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
		startLabel: 'Start',
		onstart
	});
	await expect.element(page.getByRole('radio', { name: '3' })).toBeChecked();
	await page.getByRole('button', { name: 'Start' }).click();
	expect(onstart).toHaveBeenCalledOnce();
});
