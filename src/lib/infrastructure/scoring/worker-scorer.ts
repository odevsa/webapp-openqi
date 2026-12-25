import type { Scorer } from '#lib/application/ports.ts';
import { bankFileUrl, DownloadError, type BankId } from '#lib/infrastructure/test/bank-files.ts';
import type { ScoringRequest, ScoringResponse } from '#lib/workers/scoring-messages.ts';

/** Scores in a Web Worker, which downloads the answer key only now. */
export function createWorkerScorer(bankId: BankId): Scorer {
	return (submission, bankVersion) =>
		new Promise((resolve, reject) => {
			const worker = new Worker(new URL('../../workers/scoring.worker.ts', import.meta.url), {
				type: 'module'
			});
			const fail = (reason: string) => reject(new DownloadError(`Could not score: ${reason}`));
			worker.addEventListener('message', ({ data }: MessageEvent<ScoringResponse>) => {
				if ('score' in data) resolve(data.score);
				else fail(data.error);
				worker.terminate();
			});
			worker.addEventListener('error', ({ message }) => {
				fail(message);
				worker.terminate();
			});
			worker.postMessage({
				keyUrl: bankFileUrl(`${bankId}/${bankVersion}.bin`),
				bankVersion,
				submission
			} satisfies ScoringRequest);
		});
}
