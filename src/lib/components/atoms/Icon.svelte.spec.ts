import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Icon from './Icon.svelte';

it('is hidden from assistive technology', async () => {
	const { container } = await render(Icon, { name: 'check' });
	expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
});
