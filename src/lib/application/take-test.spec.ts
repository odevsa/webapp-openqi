import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
	InvalidSubmissionError,
	scoreSubmission,
	type AnswerKey
} from '#lib/domain/scoring/answer-key.ts';
import { itemsPerSlot, sections } from '#lib/domain/test/blueprint.ts';
import type { QuestionBank } from '#lib/domain/test/question-bank.ts';
import * as transitions from '#lib/domain/test/session.ts';
import type { TestSession } from '#lib/domain/test/session.ts';
import { getResult } from './get-result.ts';
import type { QuestionSource, SessionStore } from './ports.ts';
import { findSavedTest, openTest, saveProgress } from './take-test.ts';

const bank: QuestionBank = {
	version: 'v1',
	calibration: 'provisional',
	sections: sections.map(({ id, slotCount, optionsPerQuestion }) => ({
		id,
		slots: Array.from({ length: slotCount }, (_, slot) =>
			Array.from({ length: itemsPerSlot }, (_, index) => ({
				id: `${id}-${slot}-${index}`,
				prompt: { type: 'statement' as const },
				options: Array.from({ length: optionsPerQuestion }, (_, option) => ({
					id: `${id}-${slot}-${index}-${option}`,
					content: { type: 'statement' as const }
				}))
			}))
		)
	}))
};
const answerKey: AnswerKey = Object.fromEntries(
	bank.sections
		.flatMap(({ slots }) => slots.flat())
		.map(({ id }) => [
			id,
			{ optionId: `${id}-0`, parameters: { discrimination: 1.3, difficulty: 0, guessing: 0.2 } }
		])
);
const questions: QuestionSource = {
	loadBank: () => Promise.resolve(bank),
	loadStatements: () => Promise.resolve({}),
	loadExamples: () => Promise.resolve([]),
	loadExampleStatements: () => Promise.resolve({})
};
const score = (submission: Parameters<typeof scoreSubmission>[0]) =>
	Promise.resolve(scoreSubmission(submission, answerKey));

let store: SessionStore;
let saved: unknown;
let seen: Set<string>;

beforeEach(() => {
	saved = null;
	seen = new Set();
	store = {
		isPersistent: true,
		read: () => saved,
		write: (session) => (saved = structuredClone(session)),
		clear: () => (saved = null),
		readSeen: () => seen,
		addSeen: (id) => seen.add(id),
		eraseAll: () => {
			saved = null;
			seen.clear();
		}
	};
});

const open = () => openTest(store, questions, () => 0);

function finish(session: TestSession, time: number): TestSession {
	let current = session;
	while (current.phase !== 'finished') {
		if (current.phase === 'instructions') current = transitions.startSection(current);
		else if (current.phase === 'transition') current = transitions.openNextSection(current);
		else {
			const answered = transitions.answer(current, `${transitions.currentItemId(current)}-0`);
			current = transitions.goForward(transitions.spendTime(answered, time));
		}
	}
	return current;
}

describe('openTest', () => {
	it('starts a test once and then continues it', async () => {
		const first = await open();
		saveProgress(store, transitions.startSection(first.session));
		const second = await open();
		expect(second.discarded).toBe(false);
		expect(second.session).toMatchObject({ itemIds: first.session.itemIds, phase: 'questions' });
	});

	it('prefers items not seen in a new attempt', async () => {
		const first = await open();
		saveProgress(store, transitions.startSection(first.session));
		store.clear();
		const second = await open();
		expect(second.session.itemIds[0]).not.toBe(first.session.itemIds[0]);
	});

	it.each([
		[
			'of another version of the bank',
			(session: TestSession) => ({ ...session, bankVersion: 'v0' })
		],
		[
			'with an unknown option',
			(session: TestSession) => ({ ...session, answers: { [session.itemIds[0]!]: 'x' } })
		],
		['that is damaged', () => 'x']
	])('discards a test %s', async (_name, change) => {
		saved = change((await open()).session);
		expect((await open()).discarded).toBe(true);
	});
});

describe('findSavedTest', () => {
	it('tells the state of the saved test', async () => {
		expect(findSavedTest(store)).toBe('none');
		const { session } = await open();
		expect(findSavedTest(store)).toBe('inProgress');
		store.write(finish(session, 5000));
		expect(findSavedTest(store)).toBe('finished');
		saved = { broken: true };
		expect(findSavedTest(store)).toBe('discarded');
		expect(saved).toBeNull();
	});
});

describe('getResult', () => {
	let finished: TestSession;
	beforeAll(() => {
		const itemIds = bank.sections.flatMap(({ slots }) => slots.map((slot) => slot[0]!.id));
		finished = finish(transitions.createSession('v1', itemIds), 5000);
	});

	it('scores a finished test, always with the same result', async () => {
		saved = finished;
		const result = await getResult(store, questions, score);
		expect(result).toMatchObject({ calibration: 'provisional', suggestsGuessing: false });
		expect(await getResult(store, questions, score)).toEqual(result);
	});

	it('warns about many fast answers', async () => {
		saved = { ...finished, times: {} };
		expect((await getResult(store, questions, score))?.suggestsGuessing).toBe(true);
	});

	it('has no result without a finished test', async () => {
		expect(await getResult(store, questions, score)).toBeNull();
		await open();
		expect(await getResult(store, questions, score)).toBeNull();
	});

	it('does not score a test with a missing answer', () => {
		const answers = { ...finished.answers };
		delete answers[finished.itemIds[0]!];
		expect(() => scoreSubmission({ itemIds: finished.itemIds, answers }, answerKey)).toThrow(
			InvalidSubmissionError
		);
	});
});
