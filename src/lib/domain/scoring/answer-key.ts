import { questionCount } from '../test/blueprint.ts';
import { createAbilityEstimator } from './ability.ts';
import type { ItemParameters } from './item-response.ts';
import { toScore, type Score } from './score.ts';

/** Protected data: the correct option and the parameters of each item of the bank. */
export type AnswerKey = Record<string, { optionId: string; parameters: ItemParameters }>;

export interface Submission {
	itemIds: string[];
	/** Chosen option by item. */
	answers: Record<string, string>;
}

export class InvalidSubmissionError extends Error {
	override name = 'InvalidSubmissionError';
}

export function scoreSubmission({ itemIds, answers }: Submission, key: AnswerKey): Score {
	if (new Set(itemIds).size !== questionCount || itemIds.length !== questionCount)
		throw new InvalidSubmissionError(`A test has ${questionCount} different items`);
	const entries = itemIds.map((id) => {
		const entry = key[id];
		const chosen = answers[id];
		if (!entry) throw new InvalidSubmissionError(`Item ${id} is not in the answer key`);
		if (chosen === undefined) throw new InvalidSubmissionError(`Item ${id} has no answer`);
		return { parameters: entry.parameters, correct: chosen === entry.optionId };
	});
	const estimate = createAbilityEstimator(entries.map(({ parameters }) => parameters));
	return toScore(estimate(entries.map(({ correct }) => correct)));
}
