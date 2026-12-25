import { scoreSubmission } from '#lib/domain/scoring/answer-key.ts';
import { decodeAnswerKey } from '#lib/infrastructure/scoring/answer-key-codec.ts';
import type { ScoringRequest, ScoringResponse } from './scoring-messages.ts';

async function score({ keyUrl, bankVersion, submission }: ScoringRequest) {
	const response = await fetch(keyUrl);
	if (!response.ok) throw new Error(`Status ${response.status}`);
	const key = decodeAnswerKey(new Uint8Array(await response.arrayBuffer()), bankVersion);
	return scoreSubmission(submission, key);
}

/** The answer key never leaves the worker: only the score does. */
addEventListener('message', ({ data }: MessageEvent<ScoringRequest>) => {
	score(data).then(
		(result) => postMessage({ score: result } satisfies ScoringResponse),
		(error: unknown) => postMessage({ error: String(error) } satisfies ScoringResponse)
	);
});
