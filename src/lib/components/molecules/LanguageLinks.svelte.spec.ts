import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import LanguageLinks from './LanguageLinks.svelte';

it('names each language in itself and marks the current one', async () => {
	await render(LanguageLinks, {
		label: 'Language',
		links: [
			{ locale: 'en', href: '/', current: false },
			{ locale: 'pt-BR', href: '/pt-BR/', current: true }
		]
	});
	const portuguese = page.getByRole('link', { name: 'português' });
	await expect.element(portuguese).toHaveAttribute('aria-current', 'true');
	await expect.element(portuguese).toHaveAttribute('href', '/pt-BR/');
	await expect
		.element(page.getByRole('link', { name: 'English' }))
		.not.toHaveAttribute('aria-current');
});
