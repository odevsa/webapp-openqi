import type { CalibrationStatus } from '#lib/domain/scoring/parameters.ts';
import { suggestsGuessing } from '#lib/domain/scoring/rapid-responses.ts';
import type { Score } from '#lib/domain/scoring/score.ts';
import { belongsToBank, parseSession } from '#lib/domain/test/session-parser.ts';
import type { QuestionSource, Scorer, SessionStore } from './ports.ts';

export interface TestResult {
	score: Score;
	calibration: CalibrationStatus;
	suggestsGuessing: boolean;
}

/** Scores the finished test. Returns null when there is none. */
export async function getResult(
	store: SessionStore,
	questions: QuestionSource,
	score: Scorer
): Promise<TestResult | null> {
	const session = parseSession(store.read());
	if (session?.phase !== 'finished') return null;
	const bank = await questions.loadBank();
	if (!belongsToBank(session, bank)) return null;

	const { itemIds, answers, times } = session;
	return {
		score: await score({ itemIds, answers }, bank.version),
		calibration: bank.calibration,
		suggestsGuessing: suggestsGuessing(itemIds.map((id) => times[id] ?? 0))
	};
}
