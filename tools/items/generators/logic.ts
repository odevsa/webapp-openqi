import type { RandomSource } from '../../../src/lib/domain/random.ts';
import type { Level } from '../../../src/lib/domain/test/blueprint.ts';
import type { Lamp, Quantifier, Relation, Statement } from '../logic/statement.ts';
import { shuffle } from '../random-tools.ts';

/** A statement that the premises leave open, and why someone would take it as certain. */
interface Trap {
	statement: Statement;
	reason: string;
}

interface Draft {
	premises: Statement[];
	conclusion: Statement;
	traps: [Trap, Trap];
}

export interface LogicFamily {
	id: string;
	level: Level;
	rules: string[];
	/** Fewest premises that lead to the conclusion. */
	premisesNeeded: number;
	create: (random: RandomSource) => Draft;
}

export interface LogicProblem {
	premises: [Statement, ...Statement[]];
	/** The first one is the correct one. */
	options: { statement: Statement; error: string | null }[];
}

const people = 'Arvi Bexu Dalmi Firu Kelu Lomi Moxi Nepi Rodu Suvi Tavu Zeni'.split(' ');
const categories =
	'binclos dravos farlos gorvos lurbos mefos nibos pultros ruldos tilpos vimbos zentos'.split(' ');
/** Without letters that are also words. */
const lamps = [...'BDFGHKLMPRTV'];

const chance = (random: RandomSource) => random() < 0.5;

const opposites: Record<Quantifier, Quantifier> = {
	all: 'some-not',
	'some-not': 'all',
	some: 'no',
	no: 'some'
};

/** The statement that is true exactly when another one is false. */
function contradict(statement: Statement): Statement {
	switch (statement.type) {
		case 'arrival':
			return { ...statement, person: statement.other, other: statement.person };
		case 'lamp':
			return { type: 'lamp', lamp: opposite(statement.lamp) };
		case 'category':
			return { ...statement, quantifier: opposites[statement.quantifier] };
		default:
			throw new Error(`"${statement.type}" is not used in options`);
	}
}

const opposite = ({ name, on }: Lamp): Lamp => ({ name, on: !on });
const isOn = (lamp: Lamp): Statement => ({ type: 'lamp', lamp });
const condition = (when: Lamp, then: Lamp): Statement => ({ type: 'condition', when, then });
const category = (quantifier: Quantifier, subject: string, predicate: string): Statement => ({
	type: 'category',
	quantifier,
	subject,
	predicate
});
const before = (person: string, other: string): Statement => ({
	type: 'arrival',
	person,
	relation: 'before',
	other
});

const swapped: Record<Relation, boolean> = {
	before: false,
	after: true,
	'not-before': true,
	'not-after': false
};
/** Says with any of the relations that a person arrived before another. */
const arrival = (first: string, last: string, relation: Relation): Statement => ({
	type: 'arrival',
	person: swapped[relation] ? last : first,
	relation,
	other: swapped[relation] ? first : last
});

/** Lamps in a random state, which each family treats as its "true" state. */
const drawLamps = (random: RandomSource) =>
	shuffle(lamps, random).map((name): Lamp => ({ name, on: chance(random) }));

const openOrder = 'compara pessoas que as afirmações não ligam';
const converse = 'afirma o consequente';
const inverse = 'nega o antecedente';
const sharedCategory = 'liga dois grupos só porque estão no mesmo grupo maior';

/** A chain of people, one more person tied to one end of it, and the same in the other direction. */
function orderInChain(
	random: RandomSource,
	length: number,
	relations: readonly Relation[]
): Pick<Draft, 'premises' | 'conclusion' | 'traps'> {
	const names = shuffle(people, random).slice(0, length + 1);
	const extra = names.pop()!;
	const reversed = chance(random);
	const link = (person: string, other: string): [string, string] =>
		reversed ? [other, person] : [person, other];
	const links = names.slice(1).map((name, index) => link(names[index]!, name));
	links.push(link(extra, names.at(-1)!));
	const used = shuffle(relations, random);
	return {
		premises: links.map(([first, last], index) => arrival(first, last, used[index % used.length]!)),
		conclusion: before(...link(names[0]!, names.at(-1)!)),
		traps: [
			{ statement: before(extra, names[0]!), reason: openOrder },
			{ statement: before(extra, names[1]!), reason: openOrder }
		]
	};
}

/** Families with the easiest first. Each one fills a slot of the section. */
export const logicFamilies: LogicFamily[] = [
	{
		id: 'order-two-steps',
		level: 1,
		rules: ['ordem em dois passos'],
		premisesNeeded: 2,
		create: (random) => orderInChain(random, 3, ['before'])
	},
	{
		id: 'condition',
		level: 1,
		rules: ['condição cumprida'],
		premisesNeeded: 2,
		create: (random) => {
			const [cause, effect, other, far] = drawLamps(random) as [Lamp, Lamp, Lamp, Lamp];
			return {
				premises: [
					isOn(cause),
					condition(cause, effect),
					condition(other, effect),
					condition(far, other)
				],
				conclusion: isOn(effect),
				traps: [
					{ statement: isOn(other), reason: converse },
					{ statement: isOn(far), reason: converse }
				]
			};
		}
	},
	{
		id: 'nested-categories',
		level: 2,
		rules: ['grupo dentro de grupo'],
		premisesNeeded: 2,
		create: (random) => {
			const [inner, middle, outer, other] = shuffle(categories, random) as [
				string,
				string,
				string,
				string
			];
			const quantifier = chance(random) ? 'all' : 'no';
			return {
				premises: [
					category('all', inner, middle),
					category(quantifier, middle, outer),
					category(quantifier, other, outer)
				],
				conclusion: category(quantifier, inner, outer),
				traps: [
					{ statement: category(quantifier, inner, other), reason: sharedCategory },
					{ statement: category(quantifier, other, middle), reason: sharedCategory }
				]
			};
		}
	},
	{
		id: 'order-three-steps',
		level: 2,
		rules: ['ordem em três passos', 'antes e depois'],
		premisesNeeded: 3,
		create: (random) => orderInChain(random, 4, ['before', 'after'])
	},
	{
		id: 'denied-condition',
		level: 3,
		rules: ['condição negada em dois passos'],
		premisesNeeded: 3,
		create: (random) => {
			const [first, second, third, other, far] = drawLamps(random) as [
				Lamp,
				Lamp,
				Lamp,
				Lamp,
				Lamp
			];
			return {
				premises: [
					condition(first, second),
					condition(second, third),
					isOn(opposite(third)),
					condition(third, other),
					condition(far, other)
				],
				conclusion: isOn(opposite(first)),
				traps: [
					{ statement: isOn(opposite(other)), reason: inverse },
					{ statement: isOn(opposite(far)), reason: inverse }
				]
			};
		}
	},
	{
		id: 'order-with-negations',
		level: 3,
		rules: ['ordem em três passos', 'negação'],
		premisesNeeded: 3,
		create: (random) => {
			const [first, second, third, last, early, late] = shuffle(people, random) as [
				string,
				string,
				string,
				string,
				string,
				string
			];
			const relations = shuffle<Relation>(
				['not-before', 'not-before', 'not-after', 'before', 'after'],
				random
			);
			const links: [string, string][] = [
				[first, second],
				[second, third],
				[third, last],
				[early, last],
				[first, late]
			];
			return {
				premises: links.map(([a, b], index) => arrival(a, b, relations[index]!)),
				conclusion: before(first, last),
				traps: [
					{ statement: before(early, first), reason: openOrder },
					{ statement: before(late, last), reason: openOrder }
				]
			};
		}
	},
	{
		id: 'some-in-categories',
		level: 4,
		rules: ['parte de um grupo', 'grupo dentro de grupo'],
		premisesNeeded: 3,
		create: (random) => {
			const [part, group, outer, last, other] = shuffle(categories, random) as [
				string,
				string,
				string,
				string,
				string
			];
			const excluded = chance(random);
			return {
				premises: [
					category('some', part, group),
					category('all', group, outer),
					category(excluded ? 'no' : 'all', outer, last),
					category('all', other, outer)
				],
				conclusion: category(excluded ? 'some-not' : 'some', part, last),
				traps: [
					{ statement: category('some', part, other), reason: sharedCategory },
					{ statement: category('all', other, group), reason: sharedCategory }
				]
			};
		}
	},
	{
		id: 'one-of-two',
		level: 4,
		rules: ['condição negada', 'uma de duas', 'condição cumprida'],
		premisesNeeded: 4,
		create: (random) => {
			const [denied, drawn, result, effect, other, far] = drawLamps(random) as [
				Lamp,
				Lamp,
				Lamp,
				Lamp,
				Lamp,
				Lamp
			];
			const chosen = { ...drawn, on: denied.on };
			return {
				premises: [
					{ type: 'either', names: [denied.name, chosen.name], on: denied.on },
					condition(denied, result),
					isOn(opposite(result)),
					condition(chosen, effect),
					condition(other, effect),
					condition(far, other)
				],
				conclusion: isOn(effect),
				traps: [
					{ statement: isOn(other), reason: converse },
					{ statement: isOn(far), reason: converse }
				]
			};
		}
	},
	{
		id: 'both-cases',
		level: 5,
		rules: ['dois casos com o mesmo fim', 'condição invertida', 'condição cumprida'],
		premisesNeeded: 4,
		create: (random) => {
			const [open, middle, second, end, other] = drawLamps(random) as [
				Lamp,
				Lamp,
				Lamp,
				Lamp,
				Lamp
			];
			return {
				premises: [
					condition(open, middle),
					condition(opposite(open), second),
					condition(opposite(middle), opposite(second)),
					condition(middle, end),
					condition(other, end)
				],
				conclusion: isOn(end),
				traps: [
					{ statement: isOn(open), reason: 'escolhe um dos casos' },
					{ statement: isOn(other), reason: converse }
				]
			};
		}
	},
	{
		id: 'some-outside-categories',
		level: 5,
		rules: ['parte fora de um grupo', 'grupo dentro de grupo em três passos'],
		premisesNeeded: 4,
		create: (random) => {
			const [part, outer, third, second, inner, other] = shuffle(categories, random) as [
				string,
				string,
				string,
				string,
				string,
				string
			];
			return {
				premises: [
					category('some-not', part, outer),
					category('all', third, outer),
					category('all', second, third),
					category('all', inner, second),
					category('all', other, outer)
				],
				conclusion: category('some-not', part, inner),
				traps: [
					{
						statement: category('some', part, other),
						reason: 'entende “alguns não” como “alguns sim”'
					},
					{ statement: category('all', other, third), reason: sharedCategory }
				]
			};
		}
	}
];

/**
 * Creates the premises and three pairs of opposite options: the conclusion and two statements
 * that the premises leave open. So the options alone do not reveal the answer.
 */
export function createLogicProblem(family: LogicFamily, random: RandomSource): LogicProblem {
	const { premises, conclusion, traps } = family.create(random);
	return {
		premises: shuffle(premises, random) as LogicProblem['premises'],
		options: [
			{ statement: conclusion, error: null },
			{ statement: contradict(conclusion), error: 'nega a conclusão' },
			...traps.flatMap(({ statement, reason }) => [
				{ statement, error: reason },
				{ statement: contradict(statement), error: `${reason}, no sentido oposto` }
			])
		]
	};
}
