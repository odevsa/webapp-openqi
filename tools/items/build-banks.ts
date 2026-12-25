import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AnswerKey } from '../../src/lib/domain/scoring/answer-key.ts';
import { parametersOf, parseParameterFile } from '../../src/lib/domain/scoring/parameters.ts';
import { findBankProblems, type Statements } from '../../src/lib/domain/test/question-bank.ts';
import { encodeAnswerKey } from '../../src/lib/infrastructure/scoring/answer-key-codec.ts';
import { assembleBank, type AssembledBank } from './assemble-bank.ts';
import { generateExamples } from './examples/generate-examples.ts';
import { generateFictitiousItems } from './fictitious/generate-items.ts';

const root = 'static/banks';
const fictitiousSeed = 1;
const parameterFile = parseParameterFile(
	JSON.parse(readFileSync('data/item-parameters.json', 'utf8'))
);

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

const { questions, statements, answerKey } = assembleBank(
	generateFictitiousItems(fictitiousSeed),
	fictitiousSeed,
	parameterFile.status
);
const problems = findBankProblems(questions);
if (problems.length > 0) throw new Error(problems.join('\n'));

writeDirectory('fictitious', {
	'questions.json': JSON.stringify(questions),
	...statementFiles(statements),
	[`${questions.version}.bin`]: encodeAnswerKey(toAnswerKey(answerKey), questions.version)
});

const { examples, statements: exampleStatements } = generateExamples();
writeDirectory('examples', {
	'questions.json': JSON.stringify(examples),
	...statementFiles(exampleStatements)
});

console.log(`Fictitious bank ${questions.version} and examples written to ${root}`);
