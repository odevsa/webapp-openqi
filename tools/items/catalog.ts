import { mkdirSync, writeFileSync } from 'node:fs';
import { hashItem } from './item-reviews.ts';
import type { SourceItem } from './source-item.ts';

export const catalogDirectory = 'data/items';

/** Readable record of the items of a section: how each one was made and what each option means. */
export function catalogOf(items: readonly SourceItem[]): string {
	const entries = items.map((item) => {
		const { id, section, family, level, rules, seed, options } = item;
		return {
			id,
			section,
			family,
			level,
			rules,
			seed,
			hash: hashItem(item),
			correctOption: options.findIndex(({ error }) => error === null) + 1,
			errors: options.flatMap(({ error }, index) =>
				error === null ? [] : [`${index + 1}. ${error}`]
			)
		};
	});
	return `${JSON.stringify(entries, null, '\t')}\n`;
}

/** The catalogs are versioned, so a change in a generator shows which items it changed. */
export function writeCatalogs(items: readonly SourceItem[]): void {
	mkdirSync(catalogDirectory, { recursive: true });
	for (const [section, members] of Map.groupBy(items, ({ section }) => section))
		writeFileSync(`${catalogDirectory}/${section}.json`, catalogOf(members));
}
