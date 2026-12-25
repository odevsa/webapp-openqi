import type { Locale } from '../../../src/lib/paraglide/runtime.js';

/** What the solver understands from a sentence, equal in every language. */
export type Meaning =
	| { type: 'order'; first: string; last: string }
	/** At least one of the lamps is in the given state. */
	| { type: 'lamps'; states: { name: string; on: boolean }[] }
	/** Every member of a group is in the other, or out of it. */
	| { type: 'every'; subject: string; predicate: string; inside: boolean }
	/** At least one member of a group is in the other, or out of it. */
	| { type: 'some'; subject: string; predicate: string; inside: boolean };

type Pattern = [RegExp, (...groups: string[]) => Meaning];

const order = (first: string, last: string): Meaning => ({ type: 'order', first, last });
const lamps = (...states: [name: string, on: boolean][]): Meaning => ({
	type: 'lamps',
	states: states.map(([name, on]) => ({ name, on })).sort((a, b) => (a.name < b.name ? -1 : 1))
});
const group =
	(type: 'every' | 'some', inside: boolean) =>
	(subject: string, predicate: string): Meaning => ({ type, subject, predicate, inside });

const isOn = (word: string) => word === 'acesa' || word === 'on';
/** "If A, B" is the same as "not A, or B". */
const whenLit = (name: string, state: string, other: string, otherState: string) =>
	lamps([name, !isOn(state)], [other, isOn(otherState)]);
const single = (name: string, state: string) => lamps([name, isOn(state)]);
const either = (name: string, other: string, state: string) =>
	lamps([name, isOn(state)], [other, isOn(state)]);

/** Introduction and question of each language, with the sentences between them. */
const languages: Record<
	Locale,
	{ introductions: string[]; question: string; patterns: Pattern[] }
> = {
	'pt-BR': {
		introductions: [
			'Todas as pessoas chegaram em momentos diferentes.',
			'Cada lâmpada está acesa ou apagada.',
			'“Alguns” significa “pelo menos um”.'
		],
		question: 'O que se conclui?',
		patterns: [
			[/^([A-Z][a-z]+) chegou antes de ([A-Z][a-z]+)\.$/, order],
			[/^([A-Z][a-z]+) não chegou depois de ([A-Z][a-z]+)\.$/, order],
			[/^([A-Z][a-z]+) chegou depois de ([A-Z][a-z]+)\.$/, (a, b) => order(b, a)],
			[/^([A-Z][a-z]+) não chegou antes de ([A-Z][a-z]+)\.$/, (a, b) => order(b, a)],
			[/^A lâmpada ([A-Z]) está (acesa|apagada)\.$/, single],
			[
				/^Se a lâmpada ([A-Z]) está (acesa|apagada), a lâmpada ([A-Z]) está (acesa|apagada)\.$/,
				whenLit
			],
			[/^Pelo menos uma das lâmpadas ([A-Z]) e ([A-Z]) está (acesa|apagada)\.$/, either],
			[/^Todos os ([a-z]+) são ([a-z]+)\.$/, group('every', true)],
			[/^Nenhum ([a-z]+) é ([a-z]+)\.$/, (a, b) => group('every', false)(`${a}s`, `${b}s`)],
			[/^Alguns ([a-z]+) são ([a-z]+)\.$/, group('some', true)],
			[/^Alguns ([a-z]+) não são ([a-z]+)\.$/, group('some', false)]
		]
	},
	en: {
		introductions: [
			'Everyone arrived at a different time.',
			'Each lamp is either on or off.',
			'“Some” means “at least one”.'
		],
		question: 'What follows?',
		patterns: [
			[/^([A-Z][a-z]+) arrived before ([A-Z][a-z]+)\.$/, order],
			[/^([A-Z][a-z]+) did not arrive after ([A-Z][a-z]+)\.$/, order],
			[/^([A-Z][a-z]+) arrived after ([A-Z][a-z]+)\.$/, (a, b) => order(b, a)],
			[/^([A-Z][a-z]+) did not arrive before ([A-Z][a-z]+)\.$/, (a, b) => order(b, a)],
			[/^Lamp ([A-Z]) is (on|off)\.$/, single],
			[/^If lamp ([A-Z]) is (on|off), lamp ([A-Z]) is (on|off)\.$/, whenLit],
			[/^At least one of lamps ([A-Z]) and ([A-Z]) is (on|off)\.$/, either],
			[/^All ([a-z]+) are ([a-z]+)\.$/, group('every', true)],
			[/^No ([a-z]+) are ([a-z]+)\.$/, group('every', false)],
			[/^Some ([a-z]+) are ([a-z]+)\.$/, group('some', true)],
			[/^Some ([a-z]+) are not ([a-z]+)\.$/, group('some', false)]
		]
	}
};

export function readSentence(sentence: string, locale: Locale): Meaning {
	for (const [pattern, understand] of languages[locale].patterns) {
		const match = pattern.exec(sentence);
		if (match) return understand(...match.slice(1));
	}
	throw new Error(`Unknown sentence: ${sentence}`);
}

function readPrompt(text: string, locale: Locale): { topic: number; premises: Meaning[] } {
	const { introductions, question } = languages[locale];
	const lines = text.split('\n');
	const topic = introductions.indexOf(lines[0]!);
	if (topic < 0 || lines.at(-1) !== question) throw new Error('Unknown introduction or question');
	return { topic, premises: lines.slice(1, -1).map((line) => readSentence(line, locale)) };
}

/** Statements that are all true exactly when the given one is false. */
function negate(meaning: Meaning): Meaning[] {
	switch (meaning.type) {
		case 'order':
			return [order(meaning.last, meaning.first)];
		case 'lamps':
			return meaning.states.map(({ name, on }) => lamps([name, !on]));
		case 'every':
			return [{ ...meaning, type: 'some', inside: !meaning.inside }];
		case 'some':
			return [{ ...meaning, type: 'every', inside: !meaning.inside }];
	}
}

const only = <Type extends Meaning['type']>(meanings: readonly Meaning[], type: Type) =>
	meanings.filter((meaning): meaning is Extract<Meaning, { type: Type }> => meaning.type === type);

/** People can be put in a line when someone without anyone before them can always go next. */
function hasOrder(links: readonly { first: string; last: string }[]): boolean {
	if (links.length === 0) return true;
	const next = links.find(({ first }) => links.every(({ last }) => last !== first));
	return next !== undefined && hasOrder(links.filter(({ first }) => first !== next.first));
}

/** Every combination of true and false for some names. */
const combinations = (names: readonly string[]) =>
	Array.from(
		{ length: 2 ** names.length },
		(_, bits) => new Map(names.map((name, index) => [name, ((bits >> index) & 1) === 1]))
	);

function hasLampStates(clauses: readonly { states: { name: string; on: boolean }[] }[]): boolean {
	const names = [...new Set(clauses.flatMap(({ states }) => states.map(({ name }) => name)))];
	return combinations(names).some((lit) =>
		clauses.every(({ states }) => states.some(({ name, on }) => lit.get(name) === on))
	);
}

/**
 * Each combination of groups is a kind of individual. The rules about every member forbid some
 * kinds. If individuals of all the other kinds exist, each "some" only needs one of them.
 */
function hasIndividuals(meanings: readonly Meaning[], groupsHaveMembers: boolean): boolean {
	const every = only(meanings, 'every');
	const some = only(meanings, 'some');
	const names = [
		...new Set([...every, ...some].flatMap(({ subject, predicate }) => [subject, predicate]))
	];
	const kinds = combinations(names).filter((kind) =>
		every.every(
			({ subject, predicate, inside }) => !kind.get(subject) || kind.get(predicate) === inside
		)
	);
	return (
		some.every(({ subject, predicate, inside }) =>
			kinds.some((kind) => kind.get(subject) && kind.get(predicate) === inside)
		) &&
		(!groupsHaveMembers || names.every((name) => kinds.some((kind) => kind.get(name))))
	);
}

/** Whether some situation makes all the statements true. */
const isPossible = (meanings: readonly Meaning[], groupsHaveMembers: boolean) =>
	hasOrder(only(meanings, 'order')) &&
	hasLampStates(only(meanings, 'lamps')) &&
	hasIndividuals(meanings, groupsHaveMembers);

/** A statement follows when no situation makes the premises true and it false. */
const follows = (premises: readonly Meaning[], meaning: Meaning, groupsHaveMembers: boolean) =>
	!isPossible([...premises, ...negate(meaning)], groupsHaveMembers);

const subsets = <T>(values: readonly T[]): T[][] =>
	combinations(values.map((_, index) => String(index))).map((chosen) =>
		values.filter((_, index) => chosen.get(String(index)))
	);

export interface LogicSolution {
	/** Options that follow, even if only for someone who supposes that every group has members. */
	options: number[];
	/** Fewest premises that prove one of them without that supposition. */
	premisesNeeded: number;
}

/** Solves a problem from its texts, which must mean the same in every language. */
export function solveLogic(
	prompt: Record<Locale, string>,
	options: readonly Record<Locale, string>[]
): LogicSolution {
	const read = (locale: Locale) => ({
		...readPrompt(prompt[locale], locale),
		meanings: options.map((option) => readSentence(option[locale], locale))
	});
	const problem = read('pt-BR');
	if (JSON.stringify(problem) !== JSON.stringify(read('en')))
		throw new Error('The languages say different things');

	const { premises, meanings } = problem;
	if (!isPossible(premises, true)) throw new Error('The premises contradict each other');
	const correct = [...meanings.keys()].filter((index) => follows(premises, meanings[index]!, true));
	const sizes = subsets(premises)
		.filter((chosen) => correct.some((index) => follows(chosen, meanings[index]!, false)))
		.map(({ length }) => length);
	return { options: correct, premisesNeeded: Math.min(...sizes) };
}
