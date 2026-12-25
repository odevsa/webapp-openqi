import type { Submission } from '#lib/domain/scoring/answer-key.ts';
import type { Score } from '#lib/domain/scoring/score.ts';

export interface ScoringRequest {
	keyUrl: string;
	bankVersion: string;
	submission: Submission;
}

export type ScoringResponse = { score: Score } | { error: string };
