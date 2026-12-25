import { createHash } from 'node:crypto';
import { createSeededRandom, type RandomSource } from '../../src/lib/domain/random.ts';
import {
	itemsPerSlot,
	levels,
	sections,
	type Level,
	type SectionId
} from '../../src/lib/domain/test/blueprint.ts';
import type { CalibrationStatus } from '../../src/lib/domain/scoring/parameters.ts';
import type { Item, QuestionBank, Statements } from '../../src/lib/domain/test/question-bank.ts';
import { locales, type Locale } from '../../src/lib/paraglide/runtime.js';
import type { SourceContent, SourceItem } from './source-item.ts';

export interface AnswerKeyEntry {
	sourceId: string;
	section: SectionId;
	level: Level;
	correctOptionId: string;
}

export interface AssembledBank {
	questions: QuestionBank;
	statements: Record<Locale, Statements>;
	/** By the public id of the item. */
	answerKey: Record<string, AnswerKeyEntry>;
}

function shuffle<T>(values: readonly T[], random: RandomSource): T[] {
	const shuffled = [...values];
	for (let last = shuffled.length - 1; last > 0; last--) {
		const other = Math.floor(random() * (last + 1));
		[shuffled[last], shuffled[other]] = [shuffled[other]!, shuffled[last]!];
	}
	return shuffled;
}

/** Fills the slots with whole families, the largest ones first. */
function groupInSlots(items: readonly SourceItem[], slotCount: number, name: string) {
	const families = [...Map.groupBy(items, ({ family }) => family).entries()].sort(
		([, a], [, b]) => b.length - a.length
	);
	const slots = Array.from({ length: slotCount }, (): SourceItem[] => []);
	for (const [family, members] of families) {
		const slot = slots.find((filled) => filled.length + members.length <= itemsPerSlot);
		if (!slot)
			throw new Error(`${name}: family "${family}" with ${members.length} items does not fit`);
		slot.push(...members);
	}
	const incomplete = slots.filter((slot) => slot.length < itemsPerSlot).length;
	if (incomplete > 0) throw new Error(`${name}: ${incomplete} slots are incomplete`);
	return slots;
}

/**
 * Turns complete items into the public package, the statements of each language and the answer
 * key. The same items and seed always produce the same result.
 */
export function assembleBank(
	items: readonly SourceItem[],
	seed: number,
	calibration: CalibrationStatus
): AssembledBank {
	const random = createSeededRandom(seed);
	const statements = Object.fromEntries(
		locales.map((locale) => [locale, {}])
	) as AssembledBank['statements'];
	const answerKey: AssembledBank['answerKey'] = {};

	const opaqueId = (...parts: (string | number)[]) =>
		createHash('sha256')
			.update([seed, ...parts].join('/'))
			.digest('hex')
			.slice(0, 12);

	function publish(id: string, { content, statement }: SourceContent) {
		if (statement) for (const locale of locales) statements[locale][id] = statement[locale];
		return content;
	}

	function publishItem(source: SourceItem, correctPosition: number): Item {
		const correct = source.options.filter(({ error }) => error === null);
		if (correct.length !== 1)
			throw new Error(`${source.id}: ${correct.length} correct options instead of 1`);
		const options = shuffle(
			source.options.filter(({ error }) => error !== null),
			random
		);
		options.splice(correctPosition, 0, correct[0]!);

		const id = opaqueId(source.id);
		const optionIds = options.map((option) => opaqueId(source.id, source.options.indexOf(option)));
		answerKey[id] = {
			sourceId: source.id,
			section: source.section,
			level: source.level,
			correctOptionId: optionIds[correctPosition]!
		};
		return {
			id,
			prompt: publish(id, source.prompt),
			options: options.map((option, index) => {
				const optionId = optionIds[index]!;
				return { id: optionId, content: publish(optionId, option) };
			})
		};
	}

	const publishedSections = sections.map(({ id, questionsPerLevel, optionsPerQuestion }) => {
		const slots = levels.flatMap((level) =>
			groupInSlots(
				items.filter((item) => item.section === id && item.level === level),
				questionsPerLevel,
				`${id}, level ${level}`
			)
		);
		// Every position is used the same number of times, with a difference of at most one.
		const positions = shuffle(
			slots.flat().map((_, index) => index % optionsPerQuestion),
			random
		);
		return {
			id,
			slots: slots.map((slot) =>
				shuffle(slot, random).map((item) => publishItem(item, positions.pop()!))
			)
		};
	});

	const content = { sections: publishedSections };
	const version = createHash('sha256').update(JSON.stringify(content)).digest('hex').slice(0, 12);
	return { questions: { version, calibration, ...content }, statements, answerKey };
}
