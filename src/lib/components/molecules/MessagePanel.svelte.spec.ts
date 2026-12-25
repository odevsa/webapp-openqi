import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import MessagePanel from './MessagePanel.svelte';

it('announces an urgent message', async () => {
	await render(MessagePanel, { title: 'It failed', description: 'Try again', urgent: true });
	await expect.element(page.getByRole('alert')).toMatchTextContent(/It failed/);
});
