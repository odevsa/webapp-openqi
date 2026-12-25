import type { Figure, FigureShape } from '../../../src/lib/domain/test/question-bank.ts';

const cellSize = 100;
const cellsPerSide = 3;

function translate(shape: FigureShape, x: number, y: number): FigureShape {
	return shape.type === 'path'
		? { ...shape, x: (shape.x ?? 0) + x, y: (shape.y ?? 0) + y }
		: { ...shape, x: shape.x + x, y: shape.y + y };
}

export function cellFigure(shapes: FigureShape[]): Figure {
	return { width: cellSize, height: cellSize, shapes };
}

/** Draws the first eight cells in a grid of three by three. The last one is empty and dashed. */
export function matrixFigure(cells: readonly FigureShape[][]): Figure {
	const side = cellSize * cellsPerSide;
	const position = (index: number) =>
		[(index % cellsPerSide) * cellSize, Math.floor(index / cellsPerSide) * cellSize] as const;
	const lines = [1, 2]
		.map((line) => `M${line * cellSize} 0V${side}M0 ${line * cellSize}H${side}`)
		.join('');
	const [x, y] = position(cells.length);
	return {
		width: side,
		height: side,
		shapes: [
			{ type: 'path', path: lines, stroke: 'border' },
			...cells.flatMap((shapes, index) =>
				shapes.map((shape) => translate(shape, ...position(index)))
			),
			{
				type: 'path',
				path: `M14 14h72v72h-72z`,
				x,
				y,
				stroke: 'primary',
				dashed: true
			}
		]
	};
}
