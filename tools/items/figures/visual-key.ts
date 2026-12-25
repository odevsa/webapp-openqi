import type { Content, FigureShape } from '../../../src/lib/domain/test/question-bank.ts';

function shapeKey(shape: FigureShape): string {
	if (shape.type === 'statement') return JSON.stringify(shape);
	const { path, x = 0, y = 0, fill, stroke, dashed } = shape;
	// Polygons are the same whatever their first point, so the points are sorted.
	const points = /^M[\d .L-]+z$/.test(path)
		? path
				.slice(1, -1)
				.split('L')
				.map((point) => point.split(' ').map(Number))
				.map(([px = 0, py = 0]) => `${Math.round(px + x)},${Math.round(py + y)}`)
				.sort()
				.join(' ')
		: `${path}@${x},${y}`;
	return [points, fill, stroke, dashed].join('|');
}

/** The same key means the same look. The order matters, because shapes cover the ones before. */
export const visualKey = (content: Content): string =>
	content.type === 'figure'
		? content.figure.shapes.map(shapeKey).join('\n')
		: JSON.stringify(content);
