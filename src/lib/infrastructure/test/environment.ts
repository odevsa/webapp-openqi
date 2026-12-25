import type { QuestionSource, Scorer, SessionStore } from '#lib/application/ports.ts';
import { createWorkerScorer } from '#lib/infrastructure/scoring/worker-scorer.ts';
import { bankFor, bankIds, type BankId, type PageUrl } from './bank-files.ts';
import { createBrowserSessionStore } from './browser-session-store.ts';
import { createFileQuestionSource } from './file-question-source.ts';

export interface TestEnvironment {
	store: SessionStore;
	questions: QuestionSource;
	score: Scorer;
}

const environments = new Map<BankId, TestEnvironment>();

/** Pages share the adapters of a bank, and so the progress in memory. */
function environmentOf(bankId: BankId): TestEnvironment {
	const existing = environments.get(bankId);
	if (existing) return existing;
	const created = {
		store: createBrowserSessionStore(bankId),
		questions: createFileQuestionSource(bankId),
		score: createWorkerScorer(bankId)
	};
	environments.set(bankId, created);
	return created;
}

/** Adapters of the bank chosen by the address. */
export const environmentFor = (url: PageUrl) => environmentOf(bankFor(url));

/** Erases the tests of every bank from this browser. */
export const eraseSavedTests = () =>
	bankIds.forEach((bankId) => environmentOf(bankId).store.eraseAll());
