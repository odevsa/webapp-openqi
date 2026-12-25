export type Messages = Record<string, unknown>;

const metadataKey = '$schema';

function variablesOf(message: unknown): string {
	const text = JSON.stringify(message);
	return [...new Set([...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]))].sort().join(',');
}

/** Lists the differences in keys and variables between a locale and the base locale. */
export function compareMessages(base: Messages, locale: Messages): string[] {
	const problems: string[] = [];
	const keysOf = (messages: Messages) => Object.keys(messages).filter((key) => key !== metadataKey);

	for (const key of keysOf(base)) {
		if (!(key in locale)) problems.push(`missing key "${key}"`);
		else if (locale[key] === '') problems.push(`empty message "${key}"`);
		else if (variablesOf(base[key]) !== variablesOf(locale[key]))
			problems.push(`different variables in "${key}"`);
	}
	for (const key of keysOf(locale)) {
		if (!(key in base)) problems.push(`unknown key "${key}"`);
	}
	return problems;
}
