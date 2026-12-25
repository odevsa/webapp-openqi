import type { QuestionSource, Scorer, SessionStore } from '#lib/application/ports.ts';
import { createWorkerScorer } from '#lib/infrastructure/scoring/worker-scorer.ts';
import { bankFor, type BankId, type PageUrl } from './bank-files.ts';
import { createBrowserSessionStore } from './browser-session-store.ts';
import { createFileQuestionSource } from './file-question-source.ts';

export interface TestEnvironment {
	store: SessionStore;
	questions: QuestionSource;
	score: Scorer;
}

const environments = new Map<BankId, TestEnvironment>();

/** Adapters of the bank chosen by the address. Pages share them, and so the progress in memory. */
export function environmentFor(url: PageUrl): TestEnvironment {
	const bankId = bankFor(url);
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
