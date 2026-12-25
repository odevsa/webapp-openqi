import type { FigureShape } from '../../../src/lib/domain/test/question-bank.ts';
import { markerShapes, type Cell, type ElementStyle, type Fill, type Shape } from './cell.ts';

type Point = readonly [x: number, y: number];

const center = 50;
const ringRadius = 33;
const markerRadius = 6;

/** Points on an arc, in degrees clockwise from the top. */
const arc = (from: number, to: number, steps: number, radius = 1): Point[] =>
	Array.from({ length: steps + 1 }, (_, index) => {
		const angle = ((from + ((to - from) * index) / steps) * Math.PI) / 180;
		return [radius * Math.sin(angle), -radius * Math.cos(angle)];
	});

/** Outlines around the origin, with a radius close to one. */
const outlines: Record<Exclude<Shape, 'circle'> | 'hexagon' | 'rhombus', readonly Point[]> = {
	square: [
		[-0.85, -0.85],
		[0.85, -0.85],
		[0.85, 0.85],
		[-0.85, 0.85]
	],
	triangle: [
		[0, -1],
		[1, 0.8],
		[-1, 0.8]
	],
	diamond: [
		[0, -1.1],
		[0.8, 0],
		[0, 1.1],
		[-0.8, 0]
	],
	hexagon: arc(0, 300, 5),
	/** Diamond as wide as it is tall, with room for what goes inside a frame. */
	rhombus: arc(0, 270, 3),
	star: arc(0, 324, 9).map(([x, y], index) => {
		const scale = index % 2 === 0 ? 1.1 : 0.45;
		return [x * scale, y * scale];
	}),
	cross: [
		[-0.33, -1],
		[0.33, -1],
		[0.33, -0.33],
		[1, -0.33],
		[1, 0.33],
		[0.33, 0.33],
		[0.33, 1],
		[-0.33, 1],
		[-0.33, 0.33],
		[-1, 0.33],
		[-1, -0.33],
		[-0.33, -0.33]
	],
	arrow: [
		[0, -1],
		[0.85, 0],
		[0.35, 0],
		[0.35, 1],
		[-0.35, 1],
		[-0.35, 0],
		[-0.85, 0]
	],
	half: arc(-90, 90, 16).map(([x, y]) => [x, y + 0.45]),
	drop: [[0, -1.15] as const, ...arc(60, 300, 14, 0.75)].map(([x, y]) => [x, y + 0.2]),
	house: [
		[0, -1.15],
		[0.55, -0.2],
		[0.55, 0.95],
		[-0.55, 0.95],
		[-0.55, -0.2]
	],
	quarter: [[0, 0] as const, ...arc(0, 90, 10, 1.7)].map(([x, y]) => [x - 0.7, y + 0.7])
};

const round = (value: number) => Math.round(value * 100) / 100;

function outlinePath(
	shape: keyof typeof outlines | 'circle',
	[x, y]: Point,
	radius: number,
	rotation = 0
): string {
	if (shape === 'circle') {
		const r = round(radius);
		return `M${round(x - radius)} ${round(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
	}
	const angle = (rotation * Math.PI) / 4;
	const points = outlines[shape].map(([px, py]) => [
		round(x + radius * (px * Math.cos(angle) - py * Math.sin(angle))),
		round(y + radius * (px * Math.sin(angle) + py * Math.cos(angle)))
	]);
	return `M${points.map((point) => point.join(' ')).join('L')}z`;
}

function drawShape(
	shape: Shape,
	fill: Fill,
	at: Point,
	radius: number,
	rotation: number
): FigureShape[] {
	const outline: FigureShape = {
		type: 'path',
		path: outlinePath(shape, at, radius, rotation),
		stroke: 'foreground'
	};
	if (fill === 'solid') return [{ ...outline, fill: 'foreground' }];
	if (fill === 'outline') return [outline];
	const core = outlinePath(shape, at, radius * 0.5, rotation);
	return [outline, { type: 'path', path: core, fill: 'foreground' }];
}

/** Places around the cell, clockwise from the top. */
const ring: readonly Point[] = (
	[
		[0, -1],
		[1, -1],
		[1, 0],
		[1, 1],
		[0, 1],
		[-1, 1],
		[-1, 0],
		[-1, -1]
	] as const
).map(([x, y]) => [center + x * ringRadius, center + y * ringRadius]);

const groupSpacing = 28;
/** Places of a group of shapes, in units of the spacing. */
const groups: Record<number, readonly Point[]> = {
	1: [[0, 0]],
	2: [
		[-0.5, 0],
		[0.5, 0]
	],
	3: [
		[0, -0.5],
		[-0.5, 0.5],
		[0.5, 0.5]
	],
	4: [
		[-0.5, -0.5],
		[0.5, -0.5],
		[-0.5, 0.5],
		[0.5, 0.5]
	],
	5: [
		[-0.8, -0.8],
		[0.8, -0.8],
		[0, 0],
		[-0.8, 0.8],
		[0.8, 0.8]
	],
	6: [
		[-1, -0.5],
		[0, -0.5],
		[1, -0.5],
		[-1, 0.5],
		[0, 0.5],
		[1, 0.5]
	]
};

const sizes = {
	alone: [9, 15, 23, 34],
	surrounded: [7, 11, 16, 23]
} as const;

function centerRadius(cell: Cell, surrounded: boolean): number {
	if (cell.size !== undefined) return sizes[surrounded ? 'surrounded' : 'alone'][cell.size]!;
	if (cell.count !== undefined) return 11.5;
	if (surrounded) return 17;
	return cell.frame ? 20 : 30;
}

/** Segments of the "lines" style: sides, diagonals and middle lines of a square. */
const segments = (
	['0 0H2', '2 0V2', '0 2H2', '0 0V2', '0 0L2 2', '2 0L0 2', '1 0V2', '0 1H2'] as const
).map((segment) => {
	const half = 18;
	return `M${segment.replace(/\d/g, (digit) => String(center + (Number(digit) - 1) * half))}`;
});

function drawElement(index: number, style: ElementStyle): FigureShape {
	if (style === 'lines') return { type: 'path', path: segments[index]!, stroke: 'foreground' };
	if (style === 'tiles') {
		const [x, y] = ring[index]!;
		const scale = 14 / ringRadius;
		const at: Point = [center + (x - center) * scale, center + (y - center) * scale];
		return { type: 'path', path: outlinePath('square', at, 6.5), fill: 'foreground' };
	}
	return {
		type: 'path',
		path: outlinePath(markerShapes[style]!, ring[index]!, markerRadius),
		fill: 'foreground'
	};
}

export function drawCell(cell: Cell, elementStyle: ElementStyle = 'dots'): FigureShape[] {
	const { shape, fill = 'solid', count = 1, rotation = 0, frame, position, elements } = cell;
	const shapes: FigureShape[] = [];
	if (frame)
		shapes.push({
			type: 'path',
			path: outlinePath(frame === 'diamond' ? 'rhombus' : frame, [center, center], 43),
			stroke: 'foreground'
		});
	if (position !== undefined) {
		const side = 2 * ringRadius;
		const start = center - ringRadius;
		shapes.push(
			{ type: 'path', path: `M${start} ${start}h${side}v${side}h${-side}z`, stroke: 'border' },
			{
				type: 'path',
				path: outlinePath('circle', ring[position]!, markerRadius),
				fill: 'foreground'
			}
		);
	}
	if (elements !== undefined)
		for (let index = 0; index < ring.length; index++)
			if (elements & (1 << index)) shapes.push(drawElement(index, elementStyle));
	if (shape) {
		const surrounded = position !== undefined || elements !== undefined;
		const radius = centerRadius(cell, surrounded);
		for (const [x, y] of groups[count]!)
			shapes.push(
				...drawShape(
					shape,
					fill,
					[center + x * groupSpacing, center + y * groupSpacing],
					radius,
					rotation
				)
			);
	}
	return shapes;
}
