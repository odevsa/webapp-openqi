import type { Score } from '#lib/domain/scoring/score.ts';
import type { Submission } from '#lib/domain/scoring/answer-key.ts';
import type { Example, QuestionBank, Statements } from '#lib/domain/test/question-bank.ts';
import type { TestSession } from '#lib/domain/test/session.ts';

/** Keeps the test between visits. The content is untrusted when read. */
export interface SessionStore {
	/** False when the browser blocks storage: the test lasts until the page closes. */
	readonly isPersistent: boolean;
	read(): unknown;
	write(session: TestSession): void;
	clear(): void;
	/** Items shown in any attempt. */
	readSeen(): ReadonlySet<string>;
	addSeen(itemId: string): void;
	/** Erases the test and the items shown in any attempt. */
	eraseAll(): void;
}

export interface QuestionSource {
	loadBank(): Promise<QuestionBank>;
	/** Statements of the bank and of the examples in the current language. */
	loadStatements(): Promise<Statements>;
	loadExamples(): Promise<Example[]>;
	/** Statements of the examples only, for pages that do not need the bank. */
	loadExampleStatements(): Promise<Statements>;
}

export type Scorer = (submission: Submission, bankVersion: string) => Promise<Score>;
