import type { RandomSource } from '../../../src/lib/domain/random.ts';
import type { Level } from '../../../src/lib/domain/test/blueprint.ts';
import { integer, shuffle } from '../random-tools.ts';

interface Mistake {
	value: number;
	reason: string;
}

interface Draft {
	terms: number[];
	next: number;
	mistakes: Mistake[];
}

export interface SeriesFamily {
	id: string;
	level: Level;
	rules: string[];
	/** Letters are numbers from 1 to 26 until they are written. */
	letters: boolean;
	create: (random: RandomSource) => Draft;
}

export interface Series {
	terms: string[];
	/** The first one is the correct one. */
	options: { text: string; error: string | null }[];
}

type Step = (value: number, index: number) => number;

const alphabetSize = 26;
const largestNumber = 400;
const optionCount = 6;

/** Applies a step again and again. The step knows how many came before it. */
function follow(start: number, length: number, step: Step): number[] {
	const terms = [start];
	while (terms.length < length) terms.push(step(terms.at(-1)!, terms.length - 1));
	return terms;
}

/** Terms of each of two interleaved series. */
const interleavedLength = 6;
const arithmetic = (start: number, step: number) =>
	follow(start, interleavedLength, (value) => value + step);

const pick = <T>(random: RandomSource, values: readonly T[]) =>
	values[integer(random, 0, values.length - 1)]!;

function commonMistakes(terms: readonly number[]): Mistake[] {
	const [beforeLast, last] = terms.slice(-2) as [number, number];
	return [
		{ value: last + (last - beforeLast), reason: 'repete a última diferença' },
		{ value: last - (last - beforeLast), reason: 'volta ao penúltimo termo' }
	];
}

/** Series in which every term comes from the one before it. */
function draftOf(start: number, shown: number, step: Step, mistakes: Mistake[] = []): Draft {
	const [next, after] = follow(start, shown + 2, step).slice(shown) as [number, number];
	const terms = follow(start, shown, step);
	return {
		terms,
		next,
		mistakes: [
			...mistakes,
			...commonMistakes(terms),
			{ value: after, reason: 'avança um passo a mais' }
		]
	};
}

function interleave(first: number[], second: number[], shown: number): Draft {
	const all = first.flatMap((value, index) => [value, second[index]!]);
	const terms = all.slice(0, shown);
	const last = terms.at(-1)!;
	const [own, other] = shown % 2 === 0 ? [first, second] : [second, first];
	const index = Math.floor(shown / 2);
	const otherNext = other[index + (shown % 2)]!;
	return {
		terms,
		next: all[shown]!,
		mistakes: [
			{ value: otherNext, reason: 'continua a outra série' },
			{ value: own[index + 1]!, reason: 'avança um passo a mais na série certa' },
			{ value: own[index - 1]!, reason: 'repete o último termo da série certa' },
			{
				value: last + own[index]! - own[index - 1]!,
				reason: 'aplica a regra ao último termo, que é da outra série'
			},
			...commonMistakes(terms)
		]
	};
}

const signed = (random: RandomSource, from: number, to: number) =>
	integer(random, from, to) * pick(random, [1, -1]);

/** Three families for each level, as in section 2.4 of the product specification. */
export const seriesFamilies: readonly SeriesFamily[] = [
	{
		id: 'constant-difference',
		level: 1,
		rules: ['diferença constante'],
		letters: false,
		create(random) {
			const step = signed(random, 3, 12);
			const start = step > 0 ? integer(random, 2, 30) : integer(random, 70, 99);
			return draftOf(start, 5, (value) => value + step);
		}
	},
	{
		id: 'constant-ratio',
		level: 1,
		rules: ['razão constante'],
		letters: false,
		create(random) {
			const factor = pick(random, [2, 2, 3]);
			const start = integer(random, 1, factor === 2 ? 9 : 4);
			const rising = follow(start, 6, (value) => value * factor);
			return random() < 0.6
				? draftOf(start, 5, (value) => value * factor)
				: draftOf(rising.at(-1)!, 5, (value) => value / factor);
		}
	},
	{
		id: 'letters-constant-step',
		level: 1,
		rules: ['passo constante no alfabeto'],
		letters: true,
		create(random) {
			const step = signed(random, 2, 4);
			return draftOf(integer(random, 1, alphabetSize), 5, (value) => value + step);
		}
	},
	{
		id: 'growing-difference',
		level: 2,
		rules: ['diferença que muda sempre pelo mesmo valor'],
		letters: false,
		create(random) {
			const change = pick(random, [1, 2, 3, 4, -1, -2, -3]);
			const first = change > 0 ? integer(random, 1, 6) : integer(random, 14, 24);
			return draftOf(integer(random, 1, 25), 5, (value, index) => value + first + index * change);
		}
	},
	{
		id: 'multiplied-difference',
		level: 2,
		rules: ['diferença que dobra ou triplica'],
		letters: false,
		create(random) {
			const factor = pick(random, [2, 2, 3]);
			const first = integer(random, 1, factor === 2 ? 5 : 3);
			const direction = pick(random, [1, 1, -1]);
			const start = direction > 0 ? integer(random, 1, 20) : integer(random, 170, 260);
			return draftOf(start, 5, (value, index) => value + direction * first * factor ** index);
		}
	},
	{
		id: 'letters-growing-step',
		level: 2,
		rules: ['passo no alfabeto que muda de um em um'],
		letters: true,
		create(random) {
			const direction = pick(random, [1, -1]);
			const [first, change] = pick(random, [
				[1, 1],
				[2, 1],
				[6, -1],
				[7, -1]
			] as const);
			return draftOf(
				integer(random, 1, alphabetSize),
				5,
				(value, index) => value + direction * (first + index * change)
			);
		}
	},
	{
		id: 'alternating-additions',
		level: 3,
		rules: ['duas somas ou subtrações alternadas'],
		letters: false,
		create(random) {
			const steps = [integer(random, 5, 15), -integer(random, 2, 9)];
			if (random() < 0.5) steps.reverse();
			return alternate(integer(random, 10, 50), 6, [
				(value) => value + steps[0]!,
				(value) => value + steps[1]!
			]);
		}
	},
	{
		id: 'alternating-multiplication-addition',
		level: 3,
		rules: ['multiplicação e soma ou subtração alternadas'],
		letters: false,
		create(random) {
			const factor = pick(random, [2, 2, 3]);
			const step = signed(random, 1, 7);
			const operations = [(value: number) => value * factor, (value: number) => value + step];
			if (random() < 0.5) operations.reverse();
			return alternate(integer(random, 2, 9), 6, operations);
		}
	},
	{
		id: 'letters-alternating-steps',
		level: 3,
		rules: ['dois passos alternados no alfabeto'],
		letters: true,
		create(random) {
			const steps = [integer(random, 3, 7), signed(random, 1, 3)];
			const direction = pick(random, [1, -1]);
			if (random() < 0.5) steps.reverse();
			return alternate(integer(random, 1, alphabetSize), 6, [
				(value) => value + direction * steps[0]!,
				(value) => value + direction * steps[1]!
			]);
		}
	},
	{
		id: 'interleaved-same-direction',
		level: 4,
		rules: ['duas séries intercaladas de diferença constante, na mesma direção'],
		letters: false,
		create(random) {
			const direction = pick(random, [1, -1]);
			const [one, two] = shuffle([2, 3, 4, 5, 6, 7, 8, 9], random) as [number, number];
			const start = () => (direction > 0 ? integer(random, 1, 40) : integer(random, 45, 90));
			return interleave(
				arithmetic(start(), direction * one),
				arithmetic(start(), direction * two),
				pick(random, [7, 8])
			);
		}
	},
	{
		id: 'interleaved-opposite-directions',
		level: 4,
		rules: ['duas séries intercaladas de diferença constante, em direções opostas'],
		letters: false,
		create(random) {
			const rising = arithmetic(integer(random, 1, 40), integer(random, 2, 9));
			const falling = arithmetic(integer(random, 45, 90), -integer(random, 2, 9));
			const [first, second] = shuffle([rising, falling], random) as [number[], number[]];
			return interleave(first, second, pick(random, [7, 8]));
		}
	},
	{
		id: 'letters-interleaved',
		level: 4,
		rules: ['duas séries intercaladas de passo constante no alfabeto'],
		letters: true,
		create(random) {
			const step = () => signed(random, 1, 4);
			const [one, two] = [step(), step()];
			return interleave(
				arithmetic(integer(random, 1, alphabetSize), one),
				arithmetic(integer(random, 1, alphabetSize), two),
				pick(random, [7, 8])
			);
		}
	},
	{
		id: 'interleaved-difference-ratio',
		level: 5,
		rules: ['duas séries intercaladas: diferença constante e razão constante'],
		letters: false,
		create(random) {
			const step = signed(random, 3, 9);
			const steady = arithmetic(integer(random, 15, 70), step);
			const factor = pick(random, [2, 2, 3]);
			const start = integer(random, 1, factor === 2 ? 6 : 2);
			const geometric = follow(start, 6, (value) => value * factor);
			const [first, second] = shuffle([steady, geometric], random) as [number[], number[]];
			return interleave(first, second, pick(random, [7, 8]));
		}
	},
	{
		id: 'interleaved-difference-growing',
		level: 5,
		rules: ['duas séries intercaladas: diferença constante e diferença que cresce'],
		letters: false,
		create(random) {
			const step = signed(random, 3, 9);
			const steady = arithmetic(integer(random, 25, 70), step);
			const first = integer(random, 1, 4);
			const change = integer(random, 1, 4);
			const growing = follow(
				integer(random, 1, 20),
				6,
				(value, index) => value + first + index * change
			);
			// The growing series needs four terms to be clear, so it always starts.
			return interleave(growing, steady, pick(random, [8, 7]));
		}
	},
	{
		id: 'sum-of-two-previous',
		level: 5,
		rules: ['soma dos dois termos anteriores, mais um valor fixo'],
		letters: false,
		create(random) {
			const extra = pick(random, [1, 2, 3, -1, -2, 0]);
			const terms = [integer(random, 1, 9), integer(random, 2, 12)];
			while (terms.length < 8) terms.push(terms.at(-1)! + terms.at(-2)! + extra);
			const shown = terms.slice(0, 6);
			const next = terms[6]!;
			return {
				terms: shown,
				next,
				mistakes: [
					{ value: next - extra, reason: 'esquece o valor fixo' },
					{ value: next - 2 * extra, reason: 'troca o sinal do valor fixo' },
					{ value: shown[5]! + shown[3]! + extra, reason: 'soma os termos errados' },
					{ value: 2 * shown[5]!, reason: 'dobra o último termo' },
					...commonMistakes(shown)
				]
			};
		}
	}
];

function alternate(
	start: number,
	shown: number,
	operations: readonly ((value: number) => number)[]
): Draft {
	const last = follow(start, shown, (value, index) => operations[index % 2]!(value)).at(-1)!;
	return draftOf(start, shown, (value, index) => operations[index % 2]!(value), [
		{ value: operations[shown % 2]!(last), reason: 'aplica a operação errada das duas' }
	]);
}

/**
 * Creates a series with a given number of wrong options below the correct one. When that number
 * varies evenly, neither the middle nor the extremes of the options reveal the answer. Returns
 * nothing when the terms do not fit the limits.
 */
export function createSeries(
	family: SeriesFamily,
	optionsBelow: number,
	random: RandomSource
): Series | undefined {
	const { terms, next, mistakes } = family.create(random);
	const limit = family.letters ? alphabetSize : largestNumber;
	const fits = (value: number) => Number.isInteger(value) && value >= 1 && value <= limit;
	if (![...terms, next].every(fits)) return undefined;

	const slips = [1, 2, 3, 4, 5, 10].flatMap((distance): Mistake[] =>
		[next - distance, next + distance].map((value) => ({
			value,
			reason: `erra a conta por ${distance}`
		}))
	);
	const seen = new Set([next]);
	const candidates = [...shuffle(mistakes, random), ...slips].filter(({ value }) => {
		if (seen.has(value) || !fits(value)) return false;
		seen.add(value);
		return true;
	});
	const below = candidates.filter(({ value }) => value < next).slice(0, optionsBelow);
	const above = candidates
		.filter(({ value }) => value > next)
		.slice(0, optionCount - 1 - optionsBelow);
	if (below.length + above.length !== optionCount - 1) return undefined;

	const write = (value: number) =>
		family.letters ? String.fromCharCode(64 + value) : String(value);
	return {
		terms: terms.map(write),
		options: [
			{ text: write(next), error: null },
			...[...below, ...above].map(({ value, reason }) => ({ text: write(value), error: reason }))
		]
	};
}
