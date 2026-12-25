import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import type { Option } from '#lib/domain/test/question-bank.ts';
import OptionGroup from './OptionGroup.svelte';

const common = {
	label: 'Options',
	optionLabel: (number: number) => `Option ${number}`,
	statements: { a: 'First', b: 'Second' },
	value: undefined
};
const statements: Option[] = ['a', 'b'].map((id) => ({ id, content: { type: 'statement' } }));

describe('OptionGroup', () => {
	it('reports the chosen option, with the pointer and the keyboard', async () => {
		const onchange = vi.fn();
		await render(OptionGroup, { ...common, options: statements, onchange });
		await page.getByText('First').click();
		expect(onchange).toHaveBeenLastCalledWith('a');
		await userEvent.keyboard('{ArrowDown}');
		expect(onchange).toHaveBeenLastCalledWith('b');
	});

	it('names figures only by their number', async () => {
		const options: Option[] = ['a', 'b'].map((id) => ({
			id,
			content: { type: 'figure', figure: { width: 10, height: 10, shapes: [] } }
		}));
		await render(OptionGroup, { ...common, options });
		await expect.element(page.getByRole('radio', { name: 'Option 2' })).toBeInTheDocument();
	});

	it('cannot be changed when it is read only', async () => {
		await render(OptionGroup, { ...common, options: statements, value: 'a', readonly: true });
		await expect.element(page.getByRole('radio', { name: 'First' })).toBeChecked();
		await expect.element(page.getByRole('radio', { name: 'Second' })).toBeDisabled();
	});
});
