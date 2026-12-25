import { createRawSnippet } from 'svelte';
import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import PageTemplate from './PageTemplate.svelte';

it('offers a link that skips to the main content', async () => {
	const snippet = (text: string) => createRawSnippet(() => ({ render: () => `<p>${text}</p>` }));
	await render(PageTemplate, {
		skipLabel: 'Skip',
		header: snippet('Header'),
		children: snippet('Content')
	});
	await expect
		.element(page.getByRole('link', { name: 'Skip' }))
		.toHaveAttribute('href', '#content');
	await expect.element(page.getByRole('main')).toHaveAttribute('id', 'content');
});
