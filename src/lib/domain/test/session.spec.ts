import { describe, expect, it } from 'vitest';
import { questionCount } from './blueprint.ts';
import { parseSession } from './session-parser.ts';
import {
	answer,
	createSession,
	currentItemId,
	goBack,
	goForward,
	InvalidTransitionError,
	openNextSection,
	spendTime,
	startSection,
	type TestSession
} from './session.ts';

const itemIds = Array.from({ length: questionCount }, (_, index) => `item-${index}`);

/** Answers questions, opening sections when needed, until the given position. */
function advanceTo(position: number): TestSession {
	let session = startSection(createSession('v1', itemIds));
	while (session.position < position) {
		session = goForward(answer(session, 'x'));
		if (session.phase === 'transition') session = startSection(openNextSection(session));
	}
	return session;
}

describe('session', () => {
	it('starts in the instructions of the first section', () => {
		expect(createSession('v1', itemIds)).toMatchObject({ section: 0, phase: 'instructions' });
		expect(() => createSession('v1', ['one'])).toThrow(RangeError);
	});

	it('only goes forward with an answer', () => {
		const session = advanceTo(3);
		expect(() => goForward(session)).toThrow(InvalidTransitionError);
		expect(goForward(answer(session, 'a')).position).toBe(4);
	});

	it('goes back and changes answers inside the section', () => {
		const changed = answer(goBack(advanceTo(3)), 'other');
		expect(changed.answers['item-2']).toBe('other');
	});

	it('locks a section when it ends', () => {
		const transition = goForward(answer(advanceTo(19), 'a'));
		expect(transition.phase).toBe('transition');
		expect(() => goBack(transition)).toThrow(InvalidTransitionError);
		const next = startSection(openNextSection(transition));
		expect(next).toMatchObject({ section: 1, position: 20 });
		expect(() => goBack(next)).toThrow(InvalidTransitionError);
	});

	it('finishes after the last question, with every answer', () => {
		const finished = goForward(answer(advanceTo(59), 'a'));
		expect(finished.phase).toBe('finished');
		expect(Object.keys(finished.answers)).toHaveLength(questionCount);
	});

	it('adds the time of each visit to the question', () => {
		const session = spendTime(spendTime(advanceTo(5), 1000.4), 500);
		expect(session.times[currentItemId(session)]).toBe(1500);
	});
});

describe('parseSession', () => {
	it('reads back what was saved, at question 37', () => {
		const session = spendTime(advanceTo(36), 100);
		const read = parseSession(JSON.parse(JSON.stringify(session)));
		expect(read).toEqual(session);
		expect(Object.keys(read!.answers)).toHaveLength(36);
	});

	const session = advanceTo(36);
	it.each([
		['null', null],
		['text', 'session'],
		['missing items', { ...session, itemIds: itemIds.slice(1) }],
		['repeated items', { ...session, itemIds: itemIds.map(() => 'item-0') }],
		['unknown phase', { ...session, phase: 'paused' }],
		['position in another section', { ...session, position: 2 }],
		['skipped question', { ...session, position: 40 }],
		['finished too early', { ...session, phase: 'finished' }],
		['answer to an unknown item', { ...session, answers: { ...session.answers, other: 'x' } }],
		['negative time', { ...session, times: { 'item-0': -1 } }]
	])('rejects %s', (_name, value) => {
		expect(parseSession(value)).toBeNull();
	});
});
