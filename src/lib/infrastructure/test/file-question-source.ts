import type { QuestionSource } from '#lib/application/ports.ts';
import {
	findBankProblems,
	type Example,
	type QuestionBank,
	type Statements
} from '#lib/domain/test/question-bank.ts';
import { getLocale } from '#lib/paraglide/runtime.js';
import { bankFileUrl, DownloadError, type BankId } from './bank-files.ts';

async function download<T>(path: string): Promise<T> {
	try {
		// The names do not change with the content, so the browser must ask for changes.
		const response = await fetch(bankFileUrl(path), { cache: 'no-cache' });
		if (!response.ok) throw new Error(`Status ${response.status}`);
		return (await response.json()) as T;
	} catch (cause) {
		throw new DownloadError(`Could not download ${path}`, { cause });
	}
}

/** Remembers a successful download. After a failure, the next call tries again. */
function once<T>(load: () => Promise<T>): () => Promise<T> {
	let loading: Promise<T> | undefined;
	return () => {
		loading ??= load().catch((error: unknown) => {
			loading = undefined;
			throw error;
		});
		return loading;
	};
}

export function createFileQuestionSource(bankId: BankId): QuestionSource {
	const statementsOf = (directory: string) =>
		download<Statements>(`${directory}/statements.${getLocale()}.json`);
	const loadExampleStatements = once(() => statementsOf('examples'));
	return {
		loadBank: once(async () => {
			const bank = await download<QuestionBank>(`${bankId}/questions.json`);
			const problems = findBankProblems(bank);
			if (problems.length > 0) throw new DownloadError(`Invalid bank: ${problems.join('; ')}`);
			return bank;
		}),
		loadStatements: once(async () => {
			const [items, examples] = await Promise.all([statementsOf(bankId), loadExampleStatements()]);
			return { ...items, ...examples };
		}),
		loadExamples: once(() => download<Example[]>('examples/questions.json')),
		loadExampleStatements
	};
}
