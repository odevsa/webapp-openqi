import { itemsPerSlot, sections } from '../../src/lib/domain/test/blueprint.ts';
import { visualKey } from './figures/visual-key.ts';
import type { SourceContent, SourceItem } from './source-item.ts';

const lookOf = ({ content, statement }: SourceContent) =>
	`${visualKey(content)}\n${JSON.stringify(statement ?? null)}`;

function repeated(values: readonly string[]): string[] {
	const seen = new Set<string>();
	return values.filter((value) => seen.size === seen.add(value).size);
}

/** Checks that apply to the items of every section. The solver of each one checks the answer. */
export function findItemProblems(items: readonly SourceItem[]): string[] {
	const problems = repeated(items.map(({ id }) => id)).map((id) => `${id}: repeated id`);

	const prompts = new Map<string, string>();
	for (const { id, section, prompt, options } of items) {
		const look = lookOf(prompt);
		const twin = prompts.get(look);
		if (twin) problems.push(`${id}: same question as ${twin}`);
		prompts.set(look, id);

		const expected = sections.find((blueprint) => blueprint.id === section)!.optionsPerQuestion;
		if (options.length !== expected)
			problems.push(`${id}: ${options.length} options instead of ${expected}`);
		if (options.filter(({ error }) => error === null).length !== 1)
			problems.push(`${id}: needs exactly one correct option`);
		if (options.some(({ error }) => error === ''))
			problems.push(`${id}: an option does not say its mistake`);
		if (repeated(options.map(lookOf)).length > 0) problems.push(`${id}: two options look the same`);
	}

	for (const [family, members] of Map.groupBy(items, ({ family }) => family))
		if (members.length > itemsPerSlot)
			problems.push(`${family}: ${members.length} items, more than ${itemsPerSlot}`);
	return problems;
}
