import { createSeededRandom, type RandomSource } from '../../../src/lib/domain/random.ts';
import { itemsPerSlot, sections, slots } from '../../../src/lib/domain/test/blueprint.ts';
import type { Content } from '../../../src/lib/domain/test/question-bank.ts';
import { m } from '../../../src/lib/paraglide/messages.js';
import { locales, type Locale } from '../../../src/lib/paraglide/runtime.js';
import type { SourceContent, SourceItem } from '../source-item.ts';

const words =
	'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation'.split(
		' '
	);

function loremIpsum(random: RandomSource): string {
	const count = 8 + Math.floor(random() * 6);
	const picked = Array.from({ length: count }, () => words[Math.floor(random() * words.length)]);
	return `Lorem ipsum ${picked.join(' ')}.`;
}

function translate(message: (locale: Locale) => string): Record<Locale, string> {
	return Object.fromEntries(locales.map((locale) => [locale, message(locale)])) as Record<
		Locale,
		string
	>;
}

/** A square with the statement inside, in the place of the real figures. */
const labeledFigure: Content = {
	type: 'figure',
	figure: {
		width: 100,
		height: 100,
		shapes: [
			{ type: 'path', path: 'M8 8h84v84h-84z', stroke: 'foreground' },
			{ type: 'statement', x: 50, y: 50, size: 15 }
		]
	}
};

const visualSections = new Set(['matrices', 'rotation']);

/** Items with random text and the answer in plain sight, to try the app (section 2.10). */
export function generateFictitiousItems(seed: number): SourceItem[] {
	const random = createSeededRandom(seed);
	return slots.flatMap(({ section, level }, slot) => {
		const { optionsPerQuestion } = sections.find(({ id }) => id === section)!;
		const optionContent: Content = visualSections.has(section)
			? labeledFigure
			: { type: 'statement' };

		return Array.from({ length: itemsPerSlot }, (_, index): SourceItem => {
			const text = loremIpsum(random);
			const prompt: SourceContent = {
				content: { type: 'statement' },
				statement: translate((locale) =>
					m.fictitious_prompt(
						{ section: m[`section_${section}`]({}, { locale }), level, text },
						{ locale }
					)
				)
			};
			return {
				id: `fictitious-${slot}-${index}`,
				section,
				level,
				family: `fictitious-${slot}`,
				rules: [],
				seed,
				prompt,
				options: Array.from({ length: optionsPerQuestion }, (_, number) => ({
					content: optionContent,
					error: number === 0 ? null : 'fictitious',
					statement: translate((locale) =>
						number === 0
							? m.fictitious_correct({}, { locale })
							: m.fictitious_wrong({ number }, { locale })
					)
				}))
			};
		});
	});
}
