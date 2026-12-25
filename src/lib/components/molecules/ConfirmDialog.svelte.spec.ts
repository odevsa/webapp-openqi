import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import ConfirmDialog from './ConfirmDialog.svelte';

it('confirms only with its button', async () => {
	const [onconfirm, oncancel] = [vi.fn(), vi.fn()];
	await render(ConfirmDialog, {
		title: 'Sure?',
		description: 'It erases.',
		confirmLabel: 'Erase',
		cancelLabel: 'Cancel',
		open: true,
		onconfirm,
		oncancel
	});
	await page.getByRole('button', { name: 'Cancel' }).last().click();
	expect(oncancel).toHaveBeenCalledOnce();
	expect(onconfirm).not.toHaveBeenCalled();
	await page.getByRole('button', { name: 'Erase' }).click();
	expect(onconfirm).toHaveBeenCalledOnce();
});
