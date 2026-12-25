import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import Select from './Select.svelte';

const options = [
	{ value: 'a', label: 'Option A' },
	{ value: 'b', label: 'Option B' }
];

describe('Select', () => {
	it('shows the current value and reports the chosen one', async () => {
		const onchange = vi.fn();
		await render(Select, { label: 'Label', options, value: 'b', onchange });
		const select = page.getByRole('combobox', { name: 'Label' });
		await expect.element(select).toHaveValue('b');
		await select.selectOptions('a');
		expect(onchange).toHaveBeenCalledExactlyOnceWith('a');
	});
});
