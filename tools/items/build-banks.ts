import { mkdirSync, writeFileSync } from 'node:fs';
import { findBankProblems } from '../../src/lib/domain/test/question-bank.ts';
import { assembleBank } from './assemble-bank.ts';
import { generateFictitiousItems } from './fictitious/generate-items.ts';

const fictitiousSeed = 1;
const directory = 'static/banks/fictitious';

const { questions, statements } = assembleBank(
	generateFictitiousItems(fictitiousSeed),
	fictitiousSeed
);
const problems = findBankProblems(questions);
if (problems.length > 0) throw new Error(problems.join('\n'));

const write = (name: string, content: unknown) =>
	writeFileSync(`${directory}/${name}.json`, JSON.stringify(content));

mkdirSync(directory, { recursive: true });
write('questions', questions);
for (const [locale, texts] of Object.entries(statements)) write(`statements.${locale}`, texts);
console.log(`Fictitious bank ${questions.version} written to ${directory}`);
