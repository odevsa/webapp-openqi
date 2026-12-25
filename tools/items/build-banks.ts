import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AnswerKey } from '../../src/lib/domain/scoring/answer-key.ts';
import { parametersOf, parseParameterFile } from '../../src/lib/domain/scoring/parameters.ts';
import { bankSize } from '../../src/lib/domain/test/blueprint.ts';
import { findBankProblems, type Statements } from '../../src/lib/domain/test/question-bank.ts';
import { encodeAnswerKey } from '../../src/lib/infrastructure/scoring/answer-key-codec.ts';
import { assembleBank, type AssembledBank } from './assemble-bank.ts';
import { writeCatalogs } from './catalog.ts';
import { createItems } from './create-items.ts';
import { generateExamples } from './examples/generate-examples.ts';
import { generateFictitiousItems } from './fictitious/generate-items.ts';
import { findItemProblems } from './item-problems.ts';
import { approvedItems, isBankComplete, parseReviews, reviewsPath } from './item-reviews.ts';
import type { SourceItem } from './source-item.ts';

const root = 'static/banks';
const fictitiousSeed = 1;
const realSeed = 2;
const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
const parameterFile = parseParameterFile(readJson('data/item-parameters.json'));

/** Replaces the files of a directory, so the answer key of an old version does not stay. */
function writeDirectory(name: string, files: Record<string, string | Uint8Array>): void {
	const directory = `${root}/${name}`;
	rmSync(directory, { recursive: true, force: true });
	mkdirSync(directory, { recursive: true });
	for (const [file, content] of Object.entries(files))
		writeFileSync(`${directory}/${file}`, content);
}

const statementFiles = (statements: Record<string, Statements>) =>
	Object.fromEntries(
		Object.entries(statements).map(([locale, texts]) => [
			`statements.${locale}.json`,
			JSON.stringify(texts)
		])
	);

function toAnswerKey(entries: AssembledBank['answerKey']): AnswerKey {
	return Object.fromEntries(
		Object.entries(entries).map(([id, { sourceId, section, level, correctOptionId }]) => [
			id,
			{
				optionId: correctOptionId,
				parameters: parametersOf(parameterFile, { id: sourceId, section, level })
			}
		])
	);
}

/** Writes the files of a bank and returns its version. */
function writeBank(name: string, items: readonly SourceItem[], seed: number): string {
	const { questions, statements, answerKey } = assembleBank(items, seed, parameterFile.status);
	const problems = findBankProblems(questions);
	if (problems.length > 0) throw new Error(problems.join('\n'));
	writeDirectory(name, {
		'questions.json': JSON.stringify(questions),
		...statementFiles(statements),
		[`${questions.version}.bin`]: encodeAnswerKey(toAnswerKey(answerKey), questions.version)
	});
	return questions.version;
}

const items = createItems();
const problems = findItemProblems(items);
if (problems.length > 0) throw new Error(`Invalid items:\n${problems.join('\n')}`);
writeCatalogs(items);

const approved = approvedItems(items, parseReviews(readJson(reviewsPath)));
console.log(`Items: ${items.length} of ${bankSize} created, ${approved.length} approved`);
if (isBankComplete(approved))
	console.log(`Real bank ${writeBank('real', approved, realSeed)} written to ${root}`);
else rmSync(`${root}/real`, { recursive: true, force: true });

const fictitious = writeBank('fictitious', generateFictitiousItems(fictitiousSeed), fictitiousSeed);

const { examples, statements: exampleStatements } = generateExamples();
writeDirectory('examples', {
	'questions.json': JSON.stringify(examples),
	...statementFiles(exampleStatements)
});

console.log(`Fictitious bank ${fictitious} and examples written to ${root}`);
