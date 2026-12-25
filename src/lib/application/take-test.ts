import type { RandomSource } from '#lib/domain/random.ts';
import { drawTest } from '#lib/domain/test/draw.ts';
import type { QuestionBank } from '#lib/domain/test/question-bank.ts';
import { belongsToBank, parseSession } from '#lib/domain/test/session-parser.ts';
import { createSession, currentItemId, type TestSession } from '#lib/domain/test/session.ts';
import type { QuestionSource, SessionStore } from './ports.ts';

/** State of the saved test, for the start page. Damaged data is removed. */
export function findSavedTest(
	store: SessionStore
): 'none' | 'inProgress' | 'finished' | 'discarded' {
	const saved = store.read();
	if (saved === null) return 'none';
	const session = parseSession(saved);
	if (!session) {
		store.clear();
		return 'discarded';
	}
	return session.phase === 'finished' ? 'finished' : 'inProgress';
}

export interface OpenedTest {
	bank: QuestionBank;
	session: TestSession;
	/** The saved test was damaged or from another version of the bank, and a new one started. */
	discarded: boolean;
}

/** Continues the saved test or starts a new one. */
export async function openTest(
	store: SessionStore,
	questions: QuestionSource,
	random: RandomSource
): Promise<OpenedTest> {
	const bank = await questions.loadBank();
	const saved = store.read();
	const session = parseSession(saved);
	if (session && belongsToBank(session, bank)) return { bank, session, discarded: false };

	const slots = bank.sections.flatMap((section) =>
		section.slots.map((items) => items.map(({ id }) => id))
	);
	const created = createSession(bank.version, drawTest(slots, store.readSeen(), random));
	store.write(created);
	return { bank, session: created, discarded: saved !== null };
}

export function saveProgress(store: SessionStore, session: TestSession): void {
	store.write(session);
	if (session.phase === 'questions') store.addSeen(currentItemId(session));
}
