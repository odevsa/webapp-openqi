import { createRawSnippet } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import Dialog from './Dialog.svelte';

describe('Dialog', () => {
	const onclose = vi.fn();
	const children = createRawSnippet(() => ({ render: () => '<p>Content</p>' }));

	beforeEach(async () => {
		onclose.mockClear();
		await render(Dialog, { title: 'Title', closeLabel: 'Close', open: true, onclose, children });
	});

	it('is a modal named by its title', async () => {
		const dialog = page.getByRole('dialog', { name: 'Title' });
		await expect.element(dialog).toBeVisible();
		expect(dialog.element().matches(':modal')).toBe(true);
	});

	it('asks to close with the button', async () => {
		await page.getByRole('button', { name: 'Close' }).click();
		expect(onclose).toHaveBeenCalledOnce();
	});

	it('asks to close with Escape', async () => {
		await userEvent.keyboard('{Escape}');
		await vi.waitFor(() => expect(onclose).toHaveBeenCalledOnce());
	});
});
