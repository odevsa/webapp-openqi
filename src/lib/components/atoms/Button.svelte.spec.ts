import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import Button from './Button.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Go</span>' }));

describe('Button', () => {
	it('calls onclick', async () => {
		const onclick = vi.fn();
		await render(Button, { children, onclick });
		await page.getByRole('button', { name: 'Go' }).click();
		expect(onclick).toHaveBeenCalledOnce();
	});

	it('is a link when it has href', async () => {
		await render(Button, { children, href: '/there' });
		await expect.element(page.getByRole('link', { name: 'Go' })).toHaveAttribute('href', '/there');
	});

	it('is a disabled button, not a link, when disabled', async () => {
		await render(Button, { children, href: '/there', disabled: true });
		await expect.element(page.getByRole('button', { name: 'Go' })).toBeDisabled();
	});
});
