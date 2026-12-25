import type { Level, SectionId } from '../../src/lib/domain/test/blueprint.ts';
import type { Content } from '../../src/lib/domain/test/question-bank.ts';
import type { Locale } from '../../src/lib/paraglide/runtime.js';

export interface SourceContent {
	content: Content;
	/** Text of a "statement", in every language. */
	statement?: Record<Locale, string>;
}

export interface SourceOption extends SourceContent {
	/** Reasoning error that leads to this option, or null in the correct one. */
	error: string | null;
}

/** Complete item, as the generators create it. It never reaches the browser. */
export interface SourceItem {
	id: string;
	section: SectionId;
	level: Level;
	/** Items with the same rule and another look. */
	family: string;
	/** Rules that lead to the correct option. */
	rules: string[];
	seed: number;
	prompt: SourceContent;
	options: SourceOption[];
}
