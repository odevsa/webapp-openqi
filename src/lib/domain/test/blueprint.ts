export const levels = [1, 2, 3, 4, 5] as const;
export type Level = (typeof levels)[number];

export type SectionId = 'matrices' | 'series' | 'rotation' | 'logic';

export interface SectionBlueprint {
	id: SectionId;
	/** Questions of each level in one test. */
	questionsPerLevel: number;
	optionsPerQuestion: number;
	/** Questions of the section in one test. */
	slotCount: number;
}

/** Single source of the structure of the test, in the order it is taken (ADR 0003). */
export const sections: readonly SectionBlueprint[] = (
	[
		{ id: 'matrices', questionsPerLevel: 4, optionsPerQuestion: 8 },
		{ id: 'series', questionsPerLevel: 3, optionsPerQuestion: 6 },
		{ id: 'rotation', questionsPerLevel: 3, optionsPerQuestion: 6 },
		{ id: 'logic', questionsPerLevel: 2, optionsPerQuestion: 6 }
	] as const
).map((section) => ({ ...section, slotCount: section.questionsPerLevel * levels.length }));

export interface Slot {
	section: SectionId;
	level: Level;
}

/** One entry per question of a test. Inside a section, the easier ones come first. */
export const slots: readonly Slot[] = sections.flatMap(({ id, questionsPerLevel }) =>
	levels.flatMap((level) =>
		Array.from({ length: questionsPerLevel }, () => ({ section: id, level }))
	)
);

/** Interchangeable items in the bank for each slot. */
export const itemsPerSlot = 5;

/** Expected duration of the test. There is no time limit. */
export const estimatedMinutes = { minimum: 45, maximum: 60 };

export const questionCount = slots.length;
export const bankSize = questionCount * itemsPerSlot;
