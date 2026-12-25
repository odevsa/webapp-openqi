import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import Skeleton from './Skeleton.svelte';

it('announces the loading', async () => {
	await render(Skeleton, { label: 'Loading' });
	await expect.element(page.getByRole('status')).toHaveTextContent('Loading');
});
