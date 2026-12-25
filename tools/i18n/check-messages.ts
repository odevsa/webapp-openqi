import { readFileSync } from 'node:fs';
import { compareMessages, type Messages } from './compare-messages.ts';

interface InlangSettings {
	baseLocale: string;
	locales: string[];
}

const readJson = <T>(path: string) => JSON.parse(readFileSync(path, 'utf8')) as T;
const readMessages = (locale: string) => readJson<Messages>(`messages/${locale}.json`);

const { baseLocale, locales } = readJson<InlangSettings>('project.inlang/settings.json');
const base = readMessages(baseLocale);

const problems = locales.flatMap((locale) =>
	compareMessages(base, readMessages(locale)).map((problem) => `${locale}: ${problem}`)
);

if (problems.length > 0) {
	console.error(problems.join('\n'));
	process.exitCode = 1;
} else {
	console.log(`Messages complete in ${locales.join(', ')}`);
}
