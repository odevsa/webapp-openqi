/** Description of one cell of a matrix. Generator, solver and drawing share only these types. */
export const plainShapes = ['circle', 'square', 'triangle', 'diamond', 'star', 'cross'] as const;
/** Shapes that look different in each of the eight directions. */
export const directionalShapes = ['arrow', 'half', 'drop', 'house', 'quarter'] as const;
/** Directional shapes with a clear tip, so a turn is visible between different shapes. */
export const pointingShapes = ['arrow', 'drop', 'house'] as const;
export const frames = ['circle', 'square', 'diamond', 'hexagon'] as const;
export const fills = ['outline', 'core', 'solid'] as const;

export type Shape = (typeof plainShapes)[number] | (typeof directionalShapes)[number];
export type FrameShape = (typeof frames)[number];
export type Fill = (typeof fills)[number];

/** Rotations and positions are eighths of a turn. */
export const turnSteps = 8;
export const sizeCount = 4;
export const maximumCount = 6;
export const elementCount = 8;

export interface Cell {
	shape?: Shape;
	fill?: Fill;
	count?: number;
	size?: number;
	rotation?: number;
	frame?: FrameShape;
	/** Place of a dot around the cell. */
	position?: number;
	/** Set of elements, one bit for each. */
	elements?: number;
}

export type Attribute = keyof Cell;
export type AttributeValue = string | number;

/** How the elements of every cell of an item are drawn. */
export const elementStyles = ['lines', 'tiles', 'dots', 'squares', 'triangles'] as const;
export type ElementStyle = (typeof elementStyles)[number];

/** Shape of the elements that go around the cell. The others are drawn in its center. */
export const markerShapes: Partial<Record<ElementStyle, Shape>> = {
	dots: 'circle',
	squares: 'square',
	triangles: 'triangle'
};
