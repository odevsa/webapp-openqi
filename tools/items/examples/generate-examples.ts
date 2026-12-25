import type {
	Content,
	Example,
	FigureShape,
	Statements
} from '../../../src/lib/domain/test/question-bank.ts';
import type { SectionId } from '../../../src/lib/domain/test/blueprint.ts';
import { m } from '../../../src/lib/paraglide/messages.js';
import { locales, type Locale } from '../../../src/lib/paraglide/runtime.js';
import { cellFigure, matrixFigure } from '../figures/matrix.ts';
import { isSameObject, mirror, rotate, solidFigure, type Solid } from '../figures/solids.ts';

function example(
	section: SectionId,
	prompt: Content,
	options: Content[],
	solution: number
): Example {
	return {
		id: `example-${section}`,
		section,
		prompt,
		options: options.map((content, index) => ({ id: `example-${section}-${index + 1}`, content })),
		solutionId: `example-${section}-${solution + 1}`
	};
}

/** Each row repeats a shape and each column adds one. */
function matricesExample(): Example {
	const outlines = {
		circle: (x: number, y: number) => `M${x - 11} ${y}a11 11 0 1 0 22 0a11 11 0 1 0-22 0z`,
		square: (x: number, y: number) => `M${x - 10} ${y - 10}h20v20h-20z`,
		triangle: (x: number, y: number) => `M${x} ${y - 12}l12 21h-24z`
	};
	const cell = (shape: keyof typeof outlines, count: number): FigureShape[] =>
		Array.from({ length: count }, (_, index) => ({
			type: 'path',
			path: outlines[shape](50 + (index - (count - 1) / 2) * 27, 50),
			fill: 'foreground'
		}));
	const cells = (['circle', 'square', 'triangle'] as const).flatMap((shape) =>
		[1, 2, 3].map((count) => cell(shape, count))
	);
	const options = [
		cell('triangle', 2),
		cell('circle', 3),
		cell('square', 3),
		cell('triangle', 1),
		cell('square', 2),
		cell('triangle', 3),
		cell('circle', 2),
		cell('square', 1)
	];
	return example(
		'matrices',
		{ type: 'figure', figure: matrixFigure(cells.slice(0, 8)) },
		options.map((shapes) => ({ type: 'figure', figure: cellFigure(shapes) })),
		5
	);
}

function seriesExample(): Example {
	return example(
		'series',
		{ type: 'text', text: '2   4   6   8   ?' },
		['9', '12', '10', '8', '11', '16'].map((text) => ({ type: 'text', text })),
		2
	);
}

function rotationExample(): Example {
	const solid: Solid = [
		[0, 0, 0],
		[1, 0, 0],
		[2, 0, 0],
		[2, 1, 0],
		[0, 0, 1]
	];
	const withoutTower: Solid = [...solid.slice(0, 4), [1, 0, 1]];
	const longTower: Solid = [...solid.slice(0, 3), [0, 0, 1], [0, 0, 2]];
	const solution = 3;
	const options = [
		mirror(solid),
		withoutTower,
		rotate(mirror(solid), 'z', 3),
		rotate(solid, 'z', 3),
		longTower,
		rotate(withoutTower, 'z', 3)
	];
	options.forEach((option, index) => {
		if (isSameObject(solid, option) !== (index === solution))
			throw new Error(`Rotation example: option ${index + 1} is not what it should be`);
	});
	const draw = (object: Solid): Content => ({ type: 'figure', figure: solidFigure(object, 18) });
	return example('rotation', draw(solid), options.map(draw), solution);
}

function logicExample(): Example {
	const statement: Content = { type: 'statement' };
	return example(
		'logic',
		statement,
		Array.from({ length: 6 }, () => statement),
		1
	);
}

export function generateExamples() {
	const examples = [matricesExample(), seriesExample(), rotationExample(), logicExample()];
	const statements = Object.fromEntries(
		locales.map((locale): [Locale, Statements] => [
			locale,
			{
				'example-logic': m.example_logic_prompt({}, { locale }),
				'example-logic-1': m.example_logic_option_1({}, { locale }),
				'example-logic-2': m.example_logic_option_2({}, { locale }),
				'example-logic-3': m.example_logic_option_3({}, { locale }),
				'example-logic-4': m.example_logic_option_4({}, { locale }),
				'example-logic-5': m.example_logic_option_5({}, { locale }),
				'example-logic-6': m.example_logic_option_6({}, { locale })
			}
		])
	);
	return { examples, statements };
}
