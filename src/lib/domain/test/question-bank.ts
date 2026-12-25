import type { CalibrationStatus } from '../scoring/parameters.ts';
import { itemsPerSlot, sections, type SectionId } from './blueprint.ts';

/** Meaning of a color. The interface maps it to a theme token. */
export type FigureTone = 'foreground' | 'muted' | 'border' | 'surface' | 'primary';

export type FigureShape =
	| {
			type: 'path';
			path: string;
			/** Offset of the whole path. */
			x?: number;
			y?: number;
			fill?: FigureTone;
			stroke?: FigureTone;
			dashed?: boolean;
	  }
	/** Draws the statement of the item or option that owns the figure, centered on the point. */
	| { type: 'statement'; x: number; y: number; size: number };

export interface Figure {
	width: number;
	height: number;
	shapes: FigureShape[];
}

export type Content =
	/** Same text in every language, such as a series of numbers. */
	| { type: 'text'; text: string }
	/** Text found in the statements of the current language, by the id of its owner. */
	| { type: 'statement' }
	| { type: 'figure'; figure: Figure };

export interface Option {
	id: string;
	content: Content;
}

export interface Item {
	id: string;
	prompt: Content;
	options: Option[];
}

/** Public package of questions. It has nothing that points to the correct options (ADR 0006). */
export interface QuestionBank {
	version: string;
	/** Whether the item parameters come from real data. */
	calibration: CalibrationStatus;
	sections: { id: SectionId; slots: Item[][] }[];
}

/** Solved question of the instructions of a section. It is not in the bank and is not scored. */
export interface Example extends Item {
	section: SectionId;
	solutionId: string;
}

/** Statements of one language, by the id of the item or option. */
export type Statements = Record<string, string>;

/** Lists where a bank differs from the blueprint of the test. */
export function findBankProblems(bank: QuestionBank): string[] {
	const problems: string[] = [];
	const check = (valid: boolean, problem: string) => {
		if (!valid) problems.push(problem);
	};

	check(
		bank.sections.map(({ id }) => id).join() === sections.map(({ id }) => id).join(),
		'sections differ from the blueprint'
	);
	for (const { id, optionsPerQuestion, slotCount } of sections) {
		const slots = bank.sections.find((section) => section.id === id)?.slots ?? [];
		check(slots.length === slotCount, `${id}: ${slots.length} slots instead of ${slotCount}`);
		for (const [index, items] of slots.entries())
			check(
				items.length === itemsPerSlot,
				`${id}: slot ${index} has ${items.length} items instead of ${itemsPerSlot}`
			);
		for (const { id: itemId, options } of slots.flat())
			check(
				options.length === optionsPerQuestion,
				`${id}: item ${itemId} has ${options.length} options instead of ${optionsPerQuestion}`
			);
	}

	const items = bank.sections.flatMap((section) => section.slots.flat());
	const ids = items.flatMap((item) => [item.id, ...item.options.map((option) => option.id)]);
	check(new Set(ids).size === ids.length, 'repeated ids');
	return problems;
}
