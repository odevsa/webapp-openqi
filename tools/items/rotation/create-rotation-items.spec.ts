import { describe, expect, it } from 'vitest';
import type { Content, Figure } from '../../../src/lib/domain/test/question-bank.ts';
import { interpret, solveRotation } from '../solvers/rotation.ts';
import { createRotationItems } from './create-rotation-items.ts';

const figureOf = (content: Content): Figure => {
	if (content.type !== 'figure') throw new Error('Expected a figure');
	return content.figure;
};
const items = createRotationItems().map(({ id, level, prompt, options }) => ({
	id,
	level,
	cubes: Number(/(\d)-cubes/.exec(id)![1]),
	prompt: figureOf(prompt.content),
	options: options.map(({ content }) => figureOf(content)),
	correct: options.findIndex(({ error }) => error === null)
}));

/** Length of the edge of a cube in a drawing. */
function edgeOf({ shapes }: Figure): number {
	const [shape] = shapes;
	if (shape?.type !== 'path') throw new Error('Expected a path');
	const [a, b] = shape.path
		.slice(1, -1)
		.split('L')
		.map((point) => point.split(' ').map(Number));
	return Math.hypot(a![0]! - b![0]!, a![1]! - b![1]!);
}

describe.each(items)('$id', ({ level, cubes, prompt, options, correct }) => {
	it('has one answer, even if a drawing hides a cube', () => {
		expect(solveRotation(prompt, options)).toEqual([correct]);
	});

	it('has a correct option that looks different from the question', () => {
		expect(options[correct]!.shapes).not.toEqual(prompt.shapes);
	});

	it('shows every cube clearly, in the same scale', () => {
		for (const figure of [prompt, ...options]) {
			const { simplest, fewestCubes, leastVisible } = interpret(figure);
			expect([simplest.size, fewestCubes]).toEqual([1, cubes]);
			expect(leastVisible).toBeGreaterThanOrEqual(2);
			// An option is 78 pixels wide on a screen of 320, so an edge has at least 11.
			expect(edgeOf(figure)).toBeGreaterThan(15);
			expect(Math.abs(edgeOf(figure) - edgeOf(prompt))).toBeLessThan(0.2);
		}
	});

	it('has options that do not reveal the answer without the question', () => {
		const objects = options.map((option) => [...interpret(option).simplest][0]!);
		expect(new Set(objects).size).toBe(options.length);
		// In the harder levels, every object comes with its mirror image.
		const mirrored = options.map((option) => [...interpret(mirrorOf(option)).simplest][0]);
		const withPair = mirrored.filter((object) => objects.includes(object!)).length;
		if (level >= 3) expect(withPair).toBe(options.length);
	});
});

/** Flips a drawing, which exchanges the two sides of the cubes and their tones. */
function mirrorOf(figure: Figure): Figure {
	const tones = { border: 'muted', muted: 'border' } as const;
	return {
		...figure,
		shapes: figure.shapes.map((shape) => {
			if (shape.type !== 'path') return shape;
			const points = shape.path
				.slice(1, -1)
				.split('L')
				.map((point) => point.split(' ').map(Number) as [number, number]);
			const fill =
				shape.fill === 'border' || shape.fill === 'muted' ? tones[shape.fill] : shape.fill;
			return {
				...shape,
				...(fill && { fill }),
				path: `M${points.map(([x, y]) => `${(figure.width - x).toFixed(1)} ${y}`).join('L')}Z`
			};
		})
	};
}
