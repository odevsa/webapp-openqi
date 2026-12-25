import { createRawSnippet } from 'svelte';
import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import logo from '#lib/assets/logo.svg';
import SiteHeader from './SiteHeader.svelte';

it('links the name to the start page and shows the controls', async () => {
	const controls = createRawSnippet(() => ({ render: () => '<button>Control</button>' }));
	await render(SiteHeader, { name: 'Name', logo, homeHref: '/pt-BR/', controls });
	await expect.element(page.getByRole('link', { name: 'Name' })).toHaveAttribute('href', '/pt-BR/');
	await expect.element(page.getByRole('button', { name: 'Control' })).toBeVisible();
});
