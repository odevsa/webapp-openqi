import { createRawSnippet } from 'svelte';
import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import TextLink from './TextLink.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Go</span>' }));

it('hides the origin only from other sites', async () => {
	const { rerender } = await render(TextLink, { children, href: '#a' });
	const link = page.getByRole('link', { name: 'Go' });
	await expect.element(link).not.toHaveAttribute('rel');
	await rerender({ href: 'https://example.com', external: true });
	await expect.element(link).toHaveAttribute('rel', 'external noreferrer');
});
