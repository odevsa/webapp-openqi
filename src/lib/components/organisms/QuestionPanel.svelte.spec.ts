import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import QuestionPanel from './QuestionPanel.svelte';

function setup(answer?: string) {
	const handlers = { onanswer: vi.fn(), onback: vi.fn(), onnext: vi.fn() };
	const rendered = render(QuestionPanel, {
		title: 'Question 1',
		sectionName: 'Series',
		progress: { value: 0, max: 60 },
		item: {
			id: 'i',
			prompt: { type: 'text', text: '1 2 ?' },
			options: ['2', '3'].map((text) => ({ id: text, content: { type: 'text' as const, text } }))
		},
		statements: {},
		answer,
		figureLabel: 'Figure',
		optionsLabel: 'Options',
		optionLabel: String,
		backLabel: 'Back',
		nextLabel: 'Next',
		canGoBack: false,
		...handlers
	});
	return { ...handlers, rendered };
}

describe('QuestionPanel', () => {
	it('needs an answer to go forward', async () => {
		const { rendered, onanswer } = setup();
		await rendered;
		await expect.element(page.getByRole('button', { name: 'Next' })).toBeDisabled();
		await expect.element(page.getByRole('button', { name: 'Back' })).toBeDisabled();
		await page.getByText('3', { exact: true }).click();
		expect(onanswer).toHaveBeenCalledExactlyOnceWith('3');
	});

	it('goes forward with Enter from an option', async () => {
		const { rendered, onnext } = setup('3');
		await rendered;
		page.getByRole('radio', { name: '3' }).element().focus();
		await userEvent.keyboard('{Enter}');
		expect(onnext).toHaveBeenCalledOnce();
	});
});
