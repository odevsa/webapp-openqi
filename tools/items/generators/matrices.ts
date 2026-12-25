import type { RandomSource } from '../../../src/lib/domain/random.ts';
import type { Level } from '../../../src/lib/domain/test/blueprint.ts';
import {
	directionalShapes,
	elementCount,
	fills,
	frames,
	markerShapes,
	maximumCount,
	plainShapes,
	pointingShapes,
	sizeCount,
	turnSteps,
	type Attribute,
	type AttributeValue,
	type Cell,
	type ElementStyle
} from '../matrices/cell.ts';

type RuleId =
	| 'constant'
	| 'progression'
	| 'distribution-of-three'
	| 'distribution-of-two'
	| 'sum'
	| 'addition'
	| 'subtraction'
	| 'and'
	| 'or'
	| 'xor';

export interface MatrixFamily {
	id: string;
	level: Level;
	/** Rule of each attribute along the rows. */
	rules: Partial<Record<Attribute, RuleId>>;
	/** Attributes that never change, one look for each item of the family. */
	looks: readonly { cell: Cell; elementStyle?: ElementStyle }[];
}

export interface MatrixOption {
	cell: Cell;
	error: string | null;
}

export interface Matrix {
	/** The eight visible cells, row by row. */
	cells: Cell[];
	/** The first one is the correct one. */
	options: MatrixOption[];
	elementStyle: ElementStyle | undefined;
}

const solid = { fill: 'solid' } as const;
const outline = { fill: 'outline' } as const;
const core = { fill: 'core' } as const;
const fillLooks = [solid, outline, core, solid, outline].map((cell) => ({ cell }));
const plainLooks = (['triangle', 'star', 'square', 'diamond', 'cross'] as const).map((shape) => ({
	cell: { shape }
}));
const directionalLooks = directionalShapes.map((shape) => ({ cell: { shape } }));
const ringLooks = (['dots', 'squares', 'triangles', 'dots', 'squares'] as const).map(
	(elementStyle) => ({ cell: {}, elementStyle })
);
const withFills = (looks: readonly { cell: Cell; elementStyle?: ElementStyle }[]) =>
	looks.map((look, index) => ({ ...look, cell: { ...look.cell, ...fillLooks[index]!.cell } }));

/** Four families for each level, as in section 2.4 of the product specification. */
export const matrixFamilies: readonly MatrixFamily[] = [
	{
		id: 'count-progression',
		level: 1,
		rules: { count: 'progression' },
		looks: withFills(plainLooks)
	},
	{
		id: 'rotation-progression',
		level: 1,
		rules: { rotation: 'progression' },
		looks: withFills(directionalLooks)
	},
	{
		id: 'position-progression',
		level: 1,
		rules: { position: 'progression' },
		looks: withFills(plainLooks)
	},
	{ id: 'shape-constant', level: 1, rules: { shape: 'constant' }, looks: fillLooks },
	{
		id: 'count-progression-shape-constant',
		level: 2,
		rules: { count: 'progression', shape: 'constant' },
		looks: fillLooks
	},
	{
		id: 'rotation-progression-fill-constant',
		level: 2,
		rules: { rotation: 'progression', fill: 'constant' },
		looks: directionalLooks
	},
	{
		id: 'position-progression-shape-constant',
		level: 2,
		rules: { position: 'progression', shape: 'constant' },
		looks: fillLooks
	},
	{
		id: 'size-progression-shape-constant',
		level: 2,
		rules: { size: 'progression', shape: 'constant' },
		looks: fillLooks
	},
	{
		id: 'count-progression-shape-distribution',
		level: 3,
		rules: { count: 'progression', shape: 'distribution-of-three' },
		looks: fillLooks
	},
	{
		id: 'elements-addition-frame-constant',
		level: 3,
		rules: { elements: 'addition', frame: 'constant' },
		looks: (['lines', 'tiles', 'lines', 'tiles', 'lines'] as const).map((elementStyle) => ({
			cell: {},
			elementStyle
		}))
	},
	{
		id: 'rotation-progression-fill-distribution',
		level: 3,
		rules: { rotation: 'progression', fill: 'distribution-of-three' },
		looks: directionalLooks
	},
	{
		id: 'count-sum-shape-constant',
		level: 3,
		rules: { count: 'sum', shape: 'constant' },
		looks: fillLooks
	},
	{
		id: 'count-progression-shape-fill-distribution',
		level: 4,
		rules: {
			count: 'progression',
			shape: 'distribution-of-three',
			fill: 'distribution-of-three'
		},
		looks: fillLooks.map(() => ({ cell: {} }))
	},
	{
		id: 'elements-subtraction-shape-distribution-fill-constant',
		level: 4,
		rules: { elements: 'subtraction', shape: 'distribution-of-three', fill: 'constant' },
		looks: ringLooks
	},
	{
		id: 'rotation-progression-frame-distribution-shape-constant',
		level: 4,
		rules: { rotation: 'progression', frame: 'distribution-of-three', shape: 'constant' },
		looks: fillLooks
	},
	{
		id: 'position-progression-shape-fill-distribution',
		level: 4,
		rules: {
			position: 'progression',
			shape: 'distribution-of-three',
			fill: 'distribution-of-three'
		},
		looks: fillLooks.map(() => ({ cell: {} }))
	},
	{
		id: 'elements-xor-shape-fill-distribution',
		level: 5,
		rules: { elements: 'xor', shape: 'distribution-of-three', fill: 'distribution-of-three' },
		looks: ringLooks
	},
	{
		id: 'elements-and-rotation-progression-fill-distribution',
		level: 5,
		rules: { elements: 'and', rotation: 'progression', fill: 'distribution-of-three' },
		looks: ringLooks.map((look, index) => ({ ...look, cell: directionalLooks[index]!.cell }))
	},
	{
		id: 'elements-distribution-of-two-size-shape-distribution',
		level: 5,
		rules: {
			elements: 'distribution-of-two',
			size: 'distribution-of-three',
			shape: 'distribution-of-three'
		},
		looks: withFills(ringLooks)
	},
	{
		id: 'elements-or-rotation-progression-shape-distribution-fill-constant',
		level: 5,
		rules: {
			elements: 'or',
			rotation: 'progression',
			shape: 'distribution-of-three',
			fill: 'constant'
		},
		looks: ringLooks
	}
];

const integer = (random: RandomSource, from: number, to: number) =>
	from + Math.floor(random() * (to - from + 1));

function shuffle<T>(values: readonly T[], random: RandomSource): T[] {
	const shuffled = [...values];
	for (let last = shuffled.length - 1; last > 0; last--) {
		const other = integer(random, 0, last);
		[shuffled[last], shuffled[other]] = [shuffled[other]!, shuffled[last]!];
	}
	return shuffled;
}

const range = (from: number, to: number) =>
	Array.from({ length: to - from + 1 }, (_, index) => from + index);
const allElements = 2 ** elementCount - 1;
const cycle = (value: number) => ((value % turnSteps) + turnSteps) % turnSteps;
const isCyclic = (attribute: Attribute) => attribute === 'rotation' || attribute === 'position';

function domainOf(
	attribute: Attribute,
	family: MatrixFamily,
	elementStyle: ElementStyle | undefined
): readonly AttributeValue[] {
	switch (attribute) {
		case 'shape':
			if (family.rules.rotation)
				return family.rules.shape === 'constant' ? directionalShapes : pointingShapes;
			// A small shape in the center would look like one of the elements around it.
			return plainShapes.filter((shape) => !elementStyle || shape !== markerShapes[elementStyle]);
		case 'fill':
			return fills;
		case 'frame':
			return frames;
		case 'size':
			return range(0, sizeCount - 1);
		case 'count':
			return range(1, maximumCount);
		case 'rotation':
		case 'position':
			return range(0, turnSteps - 1);
		case 'elements':
			return range(1, allElements);
	}
}

const bitsIn = (set: number) => range(0, elementCount - 1).filter((bit) => set & (1 << bit)).length;
const between = (value: number, from: number, to: number) => value >= from && value <= to;

/** Operation of the rules that join two cells, and the operands that show it clearly. */
const setRules = {
	addition: {
		apply: (a: number, b: number) => a | b,
		shows: (a: number, b: number) =>
			(a & b) === 0 && between(bitsIn(a), 1, 3) && between(bitsIn(b), 1, 3) && bitsIn(a | b) > 2
	},
	subtraction: {
		apply: (a: number, b: number) => a & ~b,
		shows: (a: number, b: number) =>
			(a & b) === b && between(bitsIn(a), 4, 6) && between(bitsIn(b), 1, 3)
	},
	and: {
		apply: (a: number, b: number) => a & b,
		shows: (a: number, b: number) =>
			between(bitsIn(a), 3, 5) &&
			between(bitsIn(b), 3, 5) &&
			between(bitsIn(a & b), 1, 3) &&
			(a & ~b) !== 0 &&
			(b & ~a) !== 0
	},
	or: {
		apply: (a: number, b: number) => a | b,
		shows: (a: number, b: number) =>
			between(bitsIn(a), 2, 4) &&
			between(bitsIn(b), 2, 4) &&
			(a & b) !== 0 &&
			bitsIn(a | b) < 7 &&
			(a & ~b) !== 0 &&
			(b & ~a) !== 0
	},
	xor: {
		apply: (a: number, b: number) => a ^ b,
		shows: (a: number, b: number) =>
			between(bitsIn(a), 2, 5) &&
			between(bitsIn(b), 2, 5) &&
			(a & b) !== 0 &&
			between(bitsIn(a ^ b), 2, 5)
	}
} as const;

function setRow(rule: keyof typeof setRules, random: RandomSource): number[] {
	const { apply, shows } = setRules[rule];
	for (;;) {
		const a = integer(random, 1, allElements);
		const b = integer(random, 1, allElements);
		if (shows(a, b)) return [a, b, apply(a, b)];
	}
}

/** Three figures, each one in two of the three cells. */
function distributionOfTwoRow(random: RandomSource): number[] {
	const [a, b, c, d] = shuffle(range(0, elementCount - 1), random).map((bit) => 1 << bit);
	return shuffle([a! | d! | b!, a! | d! | c!, b! | c!], random);
}

/** Values of the nine cells for one attribute, row by row. */
function createRows(
	attribute: Attribute,
	rule: RuleId,
	domain: readonly AttributeValue[],
	/** Direction of the shift between rows. Opposite directions make two attributes independent. */
	shift: 1 | 2,
	level: Level,
	random: RandomSource
): AttributeValue[][] {
	switch (rule) {
		case 'constant':
			return shuffle(domain, random)
				.slice(0, 3)
				.map((value) => [value, value, value]);
		case 'distribution-of-three': {
			const values = shuffle(domain, random).slice(0, 3);
			return [0, 1, 2].map((row) => [0, 1, 2].map((column) => values[(column + row * shift) % 3]!));
		}
		case 'progression': {
			if (isCyclic(attribute)) {
				const step = shuffle(level === 1 ? [1, 2, -1, -2] : [1, 2, 3, -1, -2, -3], random)[0]!;
				return shuffle(domain as number[], random)
					.slice(0, 3)
					.map((start) => [0, 1, 2].map((column) => cycle(start + column * step)));
			}
			const values = domain as number[];
			const starts = shuffle(values.slice(0, -2), random);
			// Attributes with few values repeat a start.
			const rows = [0, 1, 2].map((row) => {
				const start = starts[row % starts.length]!;
				return [start, start + 1, start + 2];
			});
			return random() < 0.5 ? rows : rows.map((row) => row.reverse());
		}
		case 'sum': {
			const pairs = range(1, maximumCount - 1).flatMap((a) =>
				range(1, maximumCount - a).map((b) => [a, b, a + b])
			);
			return shuffle(pairs, random).slice(0, 3);
		}
		case 'distribution-of-two':
			return [0, 1, 2].map(() => distributionOfTwoRow(random));
		default:
			return [0, 1, 2].map(() => setRow(rule, random));
	}
}

interface WrongValue {
	value: AttributeValue;
	reason: string;
}

const otherOperations = [
	['junta todos os elementos', (a: number, b: number) => a | b],
	['mantém só os elementos em comum', (a: number, b: number) => a & b],
	['mantém só os elementos não repetidos', (a: number, b: number) => a ^ b],
	['tira da primeira célula os elementos da segunda', (a: number, b: number) => a & ~b],
	['tira da segunda célula os elementos da primeira', (a: number, b: number) => b & ~a]
] as const;

/** Values that a person reaches by a plausible mistake, without repetition. */
function wrongValues(
	attribute: Attribute,
	rule: RuleId,
	rows: AttributeValue[][],
	domain: readonly AttributeValue[],
	random: RandomSource
): WrongValue[] {
	const [first, second, correct] = rows[2]! as [AttributeValue, AttributeValue, AttributeValue];
	const above = rows[1]![2]!;
	const mistakes: WrongValue[] = [
		{ value: second, reason: 'repete a célula ao lado' },
		{ value: above, reason: 'repete a célula de cima' },
		{ value: first, reason: 'repete a primeira célula da linha' }
	];
	const fallbacks: WrongValue[] = [];

	if (attribute === 'elements') {
		for (const [reason, apply] of otherOperations)
			mistakes.push({ value: apply(first as number, second as number), reason });
		for (const bit of range(0, elementCount - 1))
			fallbacks.push({
				value: (correct as number) ^ (1 << bit),
				reason: (correct as number) & (1 << bit) ? 'esquece um elemento' : 'acrescenta um elemento'
			});
	} else if (rule === 'progression') {
		const step = (correct as number) - (second as number);
		const next = (correct as number) + step;
		mistakes.push({
			value: isCyclic(attribute) ? cycle(next) : next,
			reason: 'avança um passo a mais'
		});
	} else if (rule === 'sum') {
		mistakes.push(
			{
				value: Math.abs((first as number) - (second as number)),
				reason: 'subtrai em vez de somar'
			},
			{ value: (correct as number) - 1, reason: 'erra a soma por um' },
			{ value: (correct as number) + 1, reason: 'erra a soma por um' }
		);
	}
	if (attribute !== 'elements')
		for (const value of domain)
			fallbacks.push({
				value,
				reason: rows.flat().includes(value)
					? 'usa um valor de outra parte da matriz'
					: 'usa um valor que não aparece na matriz'
			});

	const seen = new Set<AttributeValue>([correct]);
	return [...shuffle(mistakes, random), ...shuffle(fallbacks, random)].filter(({ value }) => {
		if (seen.has(value) || !domain.includes(value)) return false;
		seen.add(value);
		return true;
	});
}

const attributeNames: Record<Attribute, string> = {
	shape: 'forma',
	fill: 'preenchimento',
	count: 'quantidade',
	size: 'tamanho',
	rotation: 'rotação',
	frame: 'moldura',
	position: 'posição',
	elements: 'elementos'
};

/** One change of an attribute, or null to keep the correct value. */
type Choice = WrongValue | null;

/**
 * Combines the choices so that each value of an attribute appears the same number of times.
 * Without this balance, the option with the most common values would be the correct one.
 */
function combineChoices(wrong: WrongValue[][]): Choice[][] {
	const keep = (values: WrongValue[], count: number): Choice[] => [null, ...values.slice(0, count)];
	const product = (sets: Choice[][]) =>
		sets.reduce<Choice[][]>(
			(combinations, set) =>
				combinations.flatMap((combination) => set.map((choice) => [...combination, choice])),
			[[]]
		);
	if (wrong.length === 1) return product([keep(wrong[0]!, 7)]);
	if (wrong.length === 2) return product([keep(wrong[0]!, 3), keep(wrong[1]!, 1)]);
	const pairs = product(wrong.map((values) => keep(values, 1)));
	// With four attributes, half of the combinations is enough and is still balanced.
	return wrong.length === 3
		? pairs
		: pairs.filter((choices) => choices.filter(Boolean).length % 2 === 0);
}

export function createMatrix(
	family: MatrixFamily,
	lookIndex: number,
	random: RandomSource
): Matrix {
	const look = family.looks[lookIndex]!;
	const cells: Cell[] = Array.from({ length: 9 }, () => ({ ...look.cell }));
	const candidates: { attribute: Attribute; wrong: WrongValue[] }[] = [];
	let distributions = 0;

	for (const [name, rule] of Object.entries(family.rules)) {
		const attribute = name as Attribute;
		const domain = domainOf(attribute, family, look.elementStyle);
		if (rule === 'distribution-of-three') distributions++;
		const shift = distributions % 2 === 1 ? 1 : 2;
		const rows = createRows(attribute, rule, domain, shift, family.level, random);
		rows.flat().forEach((value, index) => Object.assign(cells[index]!, { [attribute]: value }));
		candidates.push({ attribute, wrong: wrongValues(attribute, rule, rows, domain, random) });
	}

	if (candidates.length === 1 && candidates[0]!.wrong.length < 7) {
		// The attribute has too few values for eight options, so a fixed one also changes.
		const wrong = shuffle(
			fills.filter((fill) => fill !== look.cell.fill),
			random
		).map((value) => ({ value, reason: 'muda algo que é igual em toda a matriz' }));
		candidates.push({ attribute: 'fill', wrong });
	}
	if (candidates.length === 2) candidates.sort((a, b) => b.wrong.length - a.wrong.length);

	const correct = cells[8]!;
	const options = combineChoices(candidates.map(({ wrong }) => wrong)).map(
		(choices): MatrixOption => {
			const changes = choices.flatMap((choice, index) =>
				choice ? [{ ...choice, attribute: candidates[index]!.attribute }] : []
			);
			return {
				cell: {
					...correct,
					...Object.fromEntries(changes.map(({ attribute, value }) => [attribute, value]))
				},
				error:
					changes
						.map(({ attribute, reason }) => `${attributeNames[attribute]}: ${reason}`)
						.join('; ') || null
			};
		}
	);
	return { cells: cells.slice(0, 8), options, elementStyle: look.elementStyle };
}
