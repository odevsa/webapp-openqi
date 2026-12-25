import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import type { Content } from '#lib/domain/test/question-bank.ts';
import Prompt from './Prompt.svelte';

it.each<[Content, string]>([
	[{ type: 'text', text: '2 4 6' }, '2 4 6'],
	[{ type: 'statement' }, 'A statement']
])('shows %o', async (content, text) => {
	await render(Prompt, { content, statement: 'A statement', figureLabel: 'Figure' });
	await expect.element(page.getByText(text)).toBeVisible();
});
