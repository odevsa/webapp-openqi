import { createSeededRandom } from '../../../src/lib/domain/random.ts';
import { itemsPerSlot, sections } from '../../../src/lib/domain/test/blueprint.ts';
import { createSeries, seriesFamilies } from '../generators/series.ts';
import { createFromFirstValidSeed } from '../random-tools.ts';
import { solveSeries } from '../solvers/series.ts';
import type { SourceItem } from '../source-item.ts';

const { optionsPerQuestion } = sections.find(({ id }) => id === 'series')!;

/**
 * Every series of the bank. The solver must find only the correct option, and no rule of an
 * easier level may solve the series.
 */
export function createSeriesItems(): SourceItem[] {
	const prompts = new Set<string>();
	return seriesFamilies.flatMap((family, familyIndex) =>
		Array.from({ length: itemsPerSlot }, (_, index) => {
			const position = familyIndex * itemsPerSlot + index;
			return createFromFirstValidSeed(position, (seed): SourceItem | undefined => {
				const series = createSeries(
					family,
					position % optionsPerQuestion,
					createSeededRandom(seed)
				);
				if (!series) return undefined;
				const text = `${series.terms.join('  ')}  ?`;
				const solution = solveSeries(
					text,
					series.options.map((option) => option.text)
				);
				const valid =
					solution.options.join() === '0' && solution.level === family.level && !prompts.has(text);
				if (!valid) return undefined;
				prompts.add(text);
				return {
					id: `series-${family.level}-${family.id}-${index + 1}`,
					section: 'series',
					level: family.level,
					family: family.id,
					rules: family.rules,
					seed,
					prompt: { content: { type: 'text', text } },
					options: series.options.map((option) => ({
						content: { type: 'text', text: option.text },
						error: option.error
					}))
				};
			});
		})
	);
}
