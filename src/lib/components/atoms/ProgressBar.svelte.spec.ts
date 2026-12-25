import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import ProgressBar from './ProgressBar.svelte';

it('exposes the progress', async () => {
	await render(ProgressBar, { label: 'Progress', value: 12, max: 60 });
	const bar = page.getByRole('progressbar', { name: 'Progress' });
	await expect.element(bar).toHaveAttribute('value', '12');
	await expect.element(bar).toHaveAttribute('max', '60');
});
