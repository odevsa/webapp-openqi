import type { Level } from '../../../src/lib/domain/test/blueprint.ts';

/**
 * Solves a series from the text that the person reads. It does not know the rules of the
 * generator: it tries every simple rule and keeps the ones that explain all the terms.
 */
export interface Explanation {
	next: number;
	/** Level of the product specification whose rules include this one. */
	level: Level;
}

type Terms = readonly number[];

const alphabetSize = 26;
const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79];

const allEqual = (values: Terms) => values.every((value) => value === values[0]);
const differences = (terms: Terms) => terms.slice(1).map((term, index) => term - terms[index]!);
const ratios = (terms: Terms) => terms.slice(1).map((term, index) => term / terms[index]!);
const last = (terms: Terms) => terms[terms.length - 1]!;

/** Same difference or same ratio. */
function steadyNext(terms: Terms): number[] {
	if (terms.length < 3) return [];
	const steps = differences(terms);
	const factors = ratios(terms);
	return [
		...(allEqual(steps) ? [last(terms) + steps[0]!] : []),
		...(allEqual(factors) ? [last(terms) * factors[0]!] : [])
	];
}

/** Differences or ratios that follow a steady rule themselves. */
function growingNext(terms: Terms): number[] {
	if (terms.length < 4) return [];
	return [
		...steadyNext(differences(terms)).map((step) => last(terms) + step),
		...steadyNext(ratios(terms)).map((factor) => last(terms) * factor)
	];
}

/** Two or three operations that take turns. Each one must appear at least twice. */
function alternatingNext(terms: Terms): number[] {
	return [2, 3].flatMap((period) => {
		const turn = (values: Terms, start: number) =>
			values.filter((_, index) => index % period === start);
		const explains = (values: Terms) => values.length > 1 && allEqual(values);
		const turns = Array.from({ length: period }, (_, start) => ({
			steps: turn(differences(terms), start),
			factors: turn(ratios(terms), start)
		}));
		if (!turns.every(({ steps, factors }) => explains(steps) || explains(factors))) return [];
		const { steps, factors } = turns[(terms.length - 1) % period]!;
		return [
			...(explains(steps) ? [last(terms) + steps[0]!] : []),
			...(explains(factors) ? [last(terms) * factors[0]!] : [])
		];
	});
}

/** Each term is an operation on the one or two before it, plus a constant. */
function recurrentNext(terms: Terms): number[] {
	if (terms.length < 5) return [];
	const weights = [
		[1, 1],
		[-1, 1],
		[1, 2],
		[2, 1],
		[2, 0],
		[3, 0]
	] as const;
	return weights.flatMap(([previous, older]) => {
		const combine = (index: number) => previous * terms[index - 1]! + older * terms[index - 2]!;
		const rest = terms.slice(2).map((term, index) => term - combine(index + 2));
		return allEqual(rest) ? [combine(terms.length) + rest[0]!] : [];
	});
}

function primeNext(terms: Terms): number[] {
	const start = primes.indexOf(terms[0]!);
	const follows = start >= 0 && terms.every((term, index) => primes[start + index] === term);
	return follows ? [primes[start + terms.length]!] : [];
}

/**
 * Continues a short series that grows like another one. Alone, two differences prove little, but
 * the same differences in both series make a rule that a person can defend.
 */
function sharedGrowthNext(own: Terms, other: Terms): number[] {
	const steps = differences(own);
	const otherSteps = differences(other);
	if (steps.length < 2 || !steps.every((step, index) => step === otherSteps[index])) return [];
	const known = otherSteps[steps.length];
	const [before, current] = steps.slice(-2) as [number, number];
	const nextSteps =
		known === undefined ? [2 * current - before, (current * current) / before] : [known];
	return nextSteps.map((step) => last(own) + step);
}

/** Two series in turns. The next term continues the first or the second of them. */
function interleavedNext(terms: Terms): Explanation[] {
	const parity = terms.length % 2;
	const own = terms.filter((_, index) => index % 2 === parity);
	const other = terms.filter((_, index) => index % 2 !== parity);
	const isArithmetic = (series: Terms) => series.length > 2 && allEqual(differences(series));
	const nextOf = (series: Terms) => [...steadyNext(series), ...growingNext(series)];
	const shared = sharedGrowthNext(own, other).map((next): Explanation => ({ next, level: 5 }));
	if (nextOf(other).length === 0) return shared;
	const level: Level = isArithmetic(own) && isArithmetic(other) ? 4 : 5;
	return [...nextOf(own).map((next) => ({ next, level })), ...shared];
}

export function explainTerms(terms: Terms): Explanation[] {
	const at = (level: Level) => (next: number) => ({ next, level });
	return [
		...steadyNext(terms).map(at(1)),
		...growingNext(terms).map(at(2)),
		...alternatingNext(terms).map(at(3)),
		...interleavedNext(terms),
		...recurrentNext(terms).map(at(5)),
		...primeNext(terms).map(at(5))
	];
}

const isLetter = (text: string) => /^[A-Z]$/.test(text);
const valueOf = (text: string) => (isLetter(text) ? text.charCodeAt(0) - 64 : Number(text));
/** After Z comes A, in case someone reads the alphabet as a circle. */
const inAlphabet = (value: number) =>
	((((value - 1) % alphabetSize) + alphabetSize) % alphabetSize) + 1;

export interface SeriesSolution {
	/** Indexes of the options that some rule justifies. A valid item has only one. */
	options: number[];
	/** Level of the easiest rule that solves the series. */
	level: Level | undefined;
}

export function solveSeries(prompt: string, options: readonly string[]): SeriesSolution {
	const texts = prompt.trim().split(/\s+/);
	if (texts.pop() !== '?') throw new Error(`"${prompt}" does not end with the missing term`);
	const letters = texts.every(isLetter);
	const explanations = explainTerms(texts.map(valueOf)).map(({ next, level }) => ({
		next: letters ? inAlphabet(next) : next,
		level
	}));
	const solved = explanations.filter(({ next }) => options.map(valueOf).includes(next));
	return {
		options: options.flatMap((option, index) =>
			solved.some(({ next }) => next === valueOf(option)) ? [index] : []
		),
		level: solved.map(({ level }) => level).sort((a, b) => a - b)[0]
	};
}
