import type { Locale } from '../../../src/lib/paraglide/runtime.js';

/** State of a lamp. */
export interface Lamp {
	name: string;
	on: boolean;
}

export type Quantifier = 'all' | 'no' | 'some' | 'some-not';
export type Relation = 'before' | 'after' | 'not-before' | 'not-after';

/** Something that is true or false, without a language. */
export type Statement =
	| { type: 'arrival'; person: string; relation: Relation; other: string }
	| { type: 'lamp'; lamp: Lamp }
	| { type: 'condition'; when: Lamp; then: Lamp }
	/** At least one of two lamps is in a state. */
	| { type: 'either'; names: [string, string]; on: boolean }
	/** Names are plurals that end in "s" in every language. */
	| { type: 'category'; quantifier: Quantifier; subject: string; predicate: string };

type Topic = 'arrival' | 'lamp' | 'category';

const topicOf = ({ type }: Statement): Topic =>
	type === 'arrival' || type === 'category' ? type : 'lamp';

interface Language {
	/** What the person needs to know before the premises. */
	introductions: Record<Topic, string>;
	question: string;
	write: (statement: Statement) => string;
}

const portugueseLamp = ({ name, on }: Lamp) => `a lâmpada ${name} está ${on ? 'acesa' : 'apagada'}`;
const englishLamp = ({ name, on }: Lamp) => `lamp ${name} is ${on ? 'on' : 'off'}`;
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const portugueseRelations: Record<Relation, string> = {
	before: 'chegou antes de',
	after: 'chegou depois de',
	'not-before': 'não chegou antes de',
	'not-after': 'não chegou depois de'
};
const englishRelations: Record<Relation, string> = {
	before: 'arrived before',
	after: 'arrived after',
	'not-before': 'did not arrive before',
	'not-after': 'did not arrive after'
};

function writePortuguese(statement: Statement): string {
	switch (statement.type) {
		case 'arrival':
			return `${statement.person} ${portugueseRelations[statement.relation]} ${statement.other}.`;
		case 'lamp':
			return `${capitalize(portugueseLamp(statement.lamp))}.`;
		case 'condition':
			return `Se ${portugueseLamp(statement.when)}, ${portugueseLamp(statement.then)}.`;
		case 'either':
			return `Pelo menos uma das lâmpadas ${statement.names.join(' e ')} está ${statement.on ? 'acesa' : 'apagada'}.`;
		case 'category': {
			const { quantifier, subject, predicate } = statement;
			if (quantifier === 'all') return `Todos os ${subject} são ${predicate}.`;
			if (quantifier === 'no') return `Nenhum ${subject.slice(0, -1)} é ${predicate.slice(0, -1)}.`;
			return `Alguns ${subject} ${quantifier === 'some' ? 'são' : 'não são'} ${predicate}.`;
		}
	}
}

function writeEnglish(statement: Statement): string {
	switch (statement.type) {
		case 'arrival':
			return `${statement.person} ${englishRelations[statement.relation]} ${statement.other}.`;
		case 'lamp':
			return `${capitalize(englishLamp(statement.lamp))}.`;
		case 'condition':
			return `If ${englishLamp(statement.when)}, ${englishLamp(statement.then)}.`;
		case 'either':
			return `At least one of lamps ${statement.names.join(' and ')} is ${statement.on ? 'on' : 'off'}.`;
		case 'category': {
			const { quantifier, subject, predicate } = statement;
			if (quantifier === 'all') return `All ${subject} are ${predicate}.`;
			if (quantifier === 'no') return `No ${subject} are ${predicate}.`;
			return `Some ${subject} ${quantifier === 'some' ? 'are' : 'are not'} ${predicate}.`;
		}
	}
}

const languages: Record<Locale, Language> = {
	'pt-BR': {
		introductions: {
			arrival: 'Todas as pessoas chegaram em momentos diferentes.',
			lamp: 'Cada lâmpada está acesa ou apagada.',
			category: '“Alguns” significa “pelo menos um”.'
		},
		question: 'O que se conclui?',
		write: writePortuguese
	},
	en: {
		introductions: {
			arrival: 'Everyone arrived at a different time.',
			lamp: 'Each lamp is either on or off.',
			category: '“Some” means “at least one”.'
		},
		question: 'What follows?',
		write: writeEnglish
	}
};

const inEveryLanguage = (write: (language: Language) => string): Record<Locale, string> => ({
	'pt-BR': write(languages['pt-BR']),
	en: write(languages.en)
});

export const writeStatement = (statement: Statement) =>
	inEveryLanguage(({ write }) => write(statement));

/** One line for each premise, between the introduction and the question. */
export const writePrompt = (premises: readonly [Statement, ...Statement[]]) =>
	inEveryLanguage(({ introductions, question, write }) =>
		[introductions[topicOf(premises[0])], ...premises.map(write), question].join('\n')
	);
