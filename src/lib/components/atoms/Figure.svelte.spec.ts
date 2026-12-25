import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import type { Figure as FigureData } from '#lib/domain/test/question-bank.ts';
import Figure from './Figure.svelte';

const figure: FigureData = {
	width: 100,
	height: 50,
	shapes: [
		{ type: 'path', path: 'M0 0h10v10z', x: 20, y: 5, fill: 'foreground' },
		{ type: 'statement', x: 50, y: 25, size: 10 }
	]
};

it('draws the shapes and has only the given name', async () => {
	const { container } = await render(Figure, { figure, label: 'Option 1', statement: 'Text' });
	await expect.element(page.getByRole('img', { name: 'Option 1' })).toBeVisible();
	expect(container.querySelector('path')?.getAttribute('transform')).toBe('translate(20 5)');
	expect(container.querySelector('text')?.textContent?.trim()).toBe('Text');
	expect(container.querySelector('title, desc')).toBeNull();
});

it('is hidden from assistive technology without a name', async () => {
	const { container } = await render(Figure, { figure });
	expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
});
