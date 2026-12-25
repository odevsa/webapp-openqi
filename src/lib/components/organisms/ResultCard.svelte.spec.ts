import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import logo from '#lib/assets/logo.svg';
import { themes } from '#lib/styles/themes.ts';
import '#lib/styles/app.css';
import ResultCard from './ResultCard.svelte';

const content = {
	appName: 'Name',
	logo,
	title: 'Estimated IQ',
	score: '106',
	sentence: 'Above 65% of people.',
	intervalText: 'Interval: 98 to 114',
	disclaimer: 'Not a diagnosis.',
	domain: 'example.com',
	iq: 106,
	interval: { lower: 98, upper: 114 },
	curveDescription: 'Curve at 106'
};

const fillText = vi.spyOn(CanvasRenderingContext2D.prototype, 'fillText');

beforeEach(() => {
	fillText.mockClear();
});
afterEach(() => {
	delete document.documentElement.dataset.theme;
});

async function renderCard(changes: Partial<typeof content> & { warning?: string } = {}) {
	const onrender = vi.fn<(image: Blob) => void>();
	const onerror = vi.fn();
	await render(ResultCard, { content: { ...content, ...changes }, onrender, onerror });
	// The logo and the fonts may take longer than the default second in a busy machine.
	await vi.waitFor(() => expect(onrender.mock.calls.length + onerror.mock.calls.length).toBe(1), {
		timeout: 10_000
	});
	return { image: onrender.mock.calls[0]?.[0], onerror };
}

it('creates a square PNG with every text', async () => {
	const { image } = await renderCard({ warning: 'Fictitious' });
	expect(image?.type).toBe('image/png');
	const { width, height } = await createImageBitmap(image!);
	expect([width, height]).toEqual([1080, 1080]);
	const written = fillText.mock.calls.map(([text]) => text);
	for (const text of ['Name', 'Fictitious', 'Estimated IQ', '106', 'example.com', '55', '145'])
		expect(written).toContain(text);
	for (const text of [content.sentence, content.intervalText, content.disclaimer])
		expect(written).toContain(text);
});

it('describes the card', async () => {
	await renderCard();
	const name =
		'Name. Estimated IQ: 106. Above 65% of people. Interval: 98 to 114. Curve at 106. Not a diagnosis. example.com';
	await expect.element(page.getByRole('img', { name, exact: true })).toBeVisible();
});

it('keeps long texts inside the card', async () => {
	const edges: number[] = [];
	fillText.mockImplementation(function (this: CanvasRenderingContext2D, text, x) {
		const { actualBoundingBoxLeft, actualBoundingBoxRight } = this.measureText(text);
		const { e } = this.getTransform();
		edges.push(e + x - actualBoundingBoxLeft, e + x + actualBoundingBoxRight);
	});
	await renderCard({
		score: '145 or more, with a longer text',
		domain: `${'long-domain.'.repeat(10)}example.com`,
		warning: 'A warning that is much longer than the others. '.repeat(3)
	});
	fillText.mockReset();
	expect(Math.min(...edges)).toBeGreaterThanOrEqual(46);
	expect(Math.max(...edges)).toBeLessThanOrEqual(1034);
});

it.each(themes)('uses the colors of the theme $id', async ({ id, colorScheme }) => {
	document.documentElement.dataset.theme = id;
	const { image } = await renderCard();
	const canvas = new OffscreenCanvas(1, 1);
	const context = canvas.getContext('2d')!;
	context.drawImage(await createImageBitmap(image!), 0, 0);
	const [red] = context.getImageData(0, 0, 1, 1).data;
	expect(red! > 127).toBe(colorScheme === 'light');
});

it('tells when the card cannot be created', async () => {
	const { image, onerror } = await renderCard({ logo: '/missing.svg' });
	expect(image).toBeUndefined();
	expect(onerror).toHaveBeenCalledOnce();
});
