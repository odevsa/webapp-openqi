import { createRawSnippet } from 'svelte';
import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import Notice from './Notice.svelte';

it('exposes its text as a note', async () => {
	const children = createRawSnippet(() => ({ render: () => '<span>Read this</span>' }));
	await render(Notice, { children, tone: 'warning' });
	await expect.element(page.getByRole('note')).toHaveTextContent('Read this');
});
