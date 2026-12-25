import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import '#lib/styles/app.css';
import Select from './Select.svelte';

const options = [
	{ value: 'a', label: 'Apple' },
	{ value: 'b', label: 'Banana' },
	{ value: 'c', label: 'Cherry' }
];

describe('Select', () => {
	const onchange = vi.fn();
	const field = page.getByRole('combobox', { name: 'Fruit' });
	const list = page.getByRole('listbox', { name: 'Fruit' });

	beforeEach(async () => {
		onchange.mockClear();
		await render(Select, { label: 'Fruit', options, value: 'b', onchange });
	});

	it('shows the current value and marks it in the list', async () => {
		await expect.element(field).toHaveTextContent('Banana');
		await field.click();
		await expect
			.element(page.getByRole('option', { name: 'Banana' }))
			.toHaveAttribute('aria-selected', 'true');
	});

	it('reports the option chosen with the pointer and closes', async () => {
		await field.click();
		await page.getByRole('option', { name: 'Cherry' }).click();
		expect(onchange).toHaveBeenCalledExactlyOnceWith('c');
		await expect.element(field).toHaveAttribute('aria-expanded', 'false');
	});

	it.each([
		['arrow', '{ArrowDown}{ArrowDown}{Enter}', 'c'],
		['Home', '{Enter}{Home}{Enter}', 'a'],
		['typed letters', 'ch{Enter}', 'c'],
		['Tab', '{ArrowDown}{ArrowUp}{Tab}', 'a']
	])('chooses with the keyboard: %s', async (_name, keys, value) => {
		field.element().focus();
		await userEvent.keyboard(keys);
		expect(onchange).toHaveBeenCalledExactlyOnceWith(value);
	});

	it('closes with Escape without choosing', async () => {
		field.element().focus();
		await userEvent.keyboard('{ArrowDown}{ArrowDown}{Escape}');
		await expect.element(field).toHaveAttribute('aria-expanded', 'false');
		expect(onchange).not.toHaveBeenCalled();
	});

	it('draws the list with the width of the field', async () => {
		await field.click();
		await expect.element(list).toBeVisible();
		const [fieldBox, listBox] = [field, list].map((l) => l.element().getBoundingClientRect());
		expect(listBox?.left).toBe(fieldBox?.left);
		expect(listBox?.width).toBe(fieldBox?.width);
	});
});
