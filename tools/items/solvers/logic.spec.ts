import { describe, expect, it } from 'vitest';
import type { Locale } from '../../../src/lib/paraglide/runtime.js';
import { readSentence, solveLogic } from './logic.ts';

type Text = Record<Locale, string>;
const text = (portuguese: string, english: string): Text => ({ 'pt-BR': portuguese, en: english });
const join = (...lines: Text[]) =>
	text(lines.map((line) => line['pt-BR']).join('\n'), lines.map(({ en }) => en).join('\n'));

const question = text('O que se conclui?', 'What follows?');
const people = text(
	'Todas as pessoas chegaram em momentos diferentes.',
	'Everyone arrived at a different time.'
);
const groups = text('“Alguns” significa “pelo menos um”.', '“Some” means “at least one”.');
const lamps = text('Cada lâmpada está acesa ou apagada.', 'Each lamp is either on or off.');

const before = (a: string, b: string) =>
	text(`${a} chegou antes de ${b}.`, `${a} arrived before ${b}.`);
const all = (a: string, b: string) => text(`Todos os ${a} são ${b}.`, `All ${a} are ${b}.`);
const some = (a: string, b: string) => text(`Alguns ${a} são ${b}.`, `Some ${a} are ${b}.`);
const someNot = (a: string, b: string) =>
	text(`Alguns ${a} não são ${b}.`, `Some ${a} are not ${b}.`);
const lit = (a: string) => text(`A lâmpada ${a} está acesa.`, `Lamp ${a} is on.`);
const dark = (a: string) => text(`A lâmpada ${a} está apagada.`, `Lamp ${a} is off.`);
const when = (a: string, b: string) =>
	text(
		`Se a lâmpada ${a} está acesa, a lâmpada ${b} está acesa.`,
		`If lamp ${a} is on, lamp ${b} is on.`
	);

describe('problems solved by hand', () => {
	it('orders people', () => {
		const prompt = join(
			people,
			before('Xa', 'Yo'),
			before('Yo', 'Zu'),
			before('Wi', 'Zu'),
			question
		);
		expect(
			solveLogic(prompt, [
				before('Zu', 'Xa'),
				before('Xa', 'Zu'),
				before('Xa', 'Wi'),
				before('Wi', 'Xa')
			])
		).toEqual({ options: [1], premisesNeeded: 2 });
	});

	it('follows a condition only in the valid directions', () => {
		const forward = join(lamps, when('P', 'Q'), lit('P'), question);
		expect(solveLogic(forward, [lit('Q'), dark('Q')]).options).toEqual([0]);
		const backward = join(lamps, when('P', 'Q'), lit('Q'), question);
		expect(solveLogic(backward, [lit('P'), dark('P')]).options).toEqual([]);
		const denied = join(lamps, when('P', 'Q'), dark('Q'), question);
		expect(solveLogic(denied, [lit('P'), dark('P')]).options).toEqual([1]);
	});

	it('chooses the other of two lamps', () => {
		const either = text(
			'Pelo menos uma das lâmpadas P e Q está acesa.',
			'At least one of lamps P and Q is on.'
		);
		expect(solveLogic(join(lamps, either, dark('P'), question), [lit('Q')])).toEqual({
			options: [0],
			premisesNeeded: 2
		});
		expect(
			solveLogic(join(lamps, either, lit('P'), question), [lit('Q'), dark('Q')]).options
		).toEqual([]);
	});

	it('puts groups inside groups', () => {
		const prompt = join(groups, all('xas', 'yos'), all('yos', 'zus'), question);
		expect(
			solveLogic(prompt, [all('zus', 'xas'), all('xas', 'zus'), someNot('xas', 'zus')])
		).toEqual({
			options: [1],
			premisesNeeded: 2
		});
	});

	it('does not take "some" as "not all", nor join two parts of a group', () => {
		const prompt = join(groups, some('xas', 'yos'), some('zus', 'yos'), question);
		expect(solveLogic(prompt, [someNot('xas', 'yos'), some('xas', 'zus')]).options).toEqual([]);
	});

	it('warns when an option depends on groups having members', () => {
		const prompt = join(groups, all('xas', 'yos'), question);
		expect(solveLogic(prompt, [some('xas', 'yos')])).toEqual({
			options: [0],
			premisesNeeded: Infinity
		});
	});
});

describe('texts', () => {
	it.each([
		['Xa não chegou antes de Yo.', 'Xa did not arrive before Yo.', { first: 'Yo', last: 'Xa' }],
		['Xa não chegou depois de Yo.', 'Xa did not arrive after Yo.', { first: 'Xa', last: 'Yo' }],
		['Xa chegou depois de Yo.', 'Xa arrived after Yo.', { first: 'Yo', last: 'Xa' }]
	])('understands "%s"', (portuguese, english, order) => {
		expect(readSentence(portuguese, 'pt-BR')).toEqual({ type: 'order', ...order });
		expect(readSentence(english, 'en')).toEqual({ type: 'order', ...order });
	});

	it('refuses languages that differ, unknown sentences and contradictions', () => {
		const different = text(before('Xa', 'Yo')['pt-BR'], before('Yo', 'Xa').en);
		expect(() => solveLogic(join(people, different, question), [before('Xa', 'Yo')])).toThrow(
			'different things'
		);
		expect(() => readSentence('Xa arrived.', 'en')).toThrow('Unknown sentence');
		expect(() =>
			solveLogic(join(people, before('Xa', 'Yo'), before('Yo', 'Xa'), question), [])
		).toThrow('contradict');
	});
});
