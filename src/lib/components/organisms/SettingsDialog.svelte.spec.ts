import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import SettingsDialog from './SettingsDialog.svelte';

it('reports each choice, and Escape closes the list before the dialog', async () => {
	const options = [
		{ value: 'auto', label: 'Automatic' },
		{ value: 'x', label: 'Other' }
	];
	const setting = (label: string) => ({ label, value: 'auto', options, onchange: vi.fn() });
	const [language, theme, onclose] = [setting('Language'), setting('Theme'), vi.fn()];
	await render(SettingsDialog, {
		title: 'Settings',
		closeLabel: 'Close',
		open: true,
		onclose,
		language,
		theme
	});

	await page.getByRole('combobox', { name: 'Theme' }).click();
	await page.getByRole('option', { name: 'Other' }).click();
	expect(theme.onchange).toHaveBeenCalledExactlyOnceWith('x');
	expect(language.onchange).not.toHaveBeenCalled();

	await page.getByRole('combobox', { name: 'Language' }).click();
	await userEvent.keyboard('{Escape}');
	await expect
		.element(page.getByRole('combobox', { name: 'Language' }))
		.toHaveAttribute('aria-expanded', 'false');
	expect(onclose).not.toHaveBeenCalled();
	await userEvent.keyboard('{Escape}');
	await vi.waitFor(() => expect(onclose).toHaveBeenCalledOnce());
});
