import { questionCount, sections } from './blueprint.ts';

export const phases = ['instructions', 'questions', 'transition', 'finished'] as const;
export type Phase = (typeof phases)[number];

/** A test in progress or finished. It never knows which answers are correct. */
export interface TestSession {
	bankVersion: string;
	/** The drawn items, in the order they are taken. */
	itemIds: string[];
	/** Index of the current section. Previous sections are locked. */
	section: number;
	phase: Phase;
	/** Index of the current question in the whole test. */
	position: number;
	/** Chosen option by item. */
	answers: Record<string, string>;
	/** Milliseconds that each item was on the screen. */
	times: Record<string, number>;
}

export class InvalidTransitionError extends Error {
	override name = 'InvalidTransitionError';
}

/** First question of a section and the first one after it. */
export function sectionRange(section: number): { start: number; end: number } {
	const start = sections.slice(0, section).reduce((sum, { slotCount }) => sum + slotCount, 0);
	return { start, end: start + (sections[section]?.slotCount ?? 0) };
}

export function currentItemId({ itemIds, position }: TestSession): string {
	const id = itemIds[position];
	if (id === undefined) throw new InvalidTransitionError(`No question at position ${position}`);
	return id;
}

export const isFirstOfSection = ({ section, position }: TestSession) =>
	position === sectionRange(section).start;

export const isLastOfSection = ({ section, position }: TestSession) =>
	position === sectionRange(section).end - 1;

export const isCurrentAnswered = (session: TestSession) =>
	currentItemId(session) in session.answers;

function expectPhase(session: TestSession, phase: Phase): void {
	if (session.phase !== phase)
		throw new InvalidTransitionError(`Expected phase "${phase}", found "${session.phase}"`);
}

export function createSession(bankVersion: string, itemIds: string[]): TestSession {
	if (itemIds.length !== questionCount)
		throw new RangeError(`Expected ${questionCount} items, received ${itemIds.length}`);
	return {
		bankVersion,
		itemIds,
		section: 0,
		phase: 'instructions',
		position: 0,
		answers: {},
		times: {}
	};
}

export function startSection(session: TestSession): TestSession {
	expectPhase(session, 'instructions');
	return { ...session, phase: 'questions' };
}

/** Adds time to the question on the screen. */
export function spendTime(session: TestSession, milliseconds: number): TestSession {
	expectPhase(session, 'questions');
	const id = currentItemId(session);
	const time = (session.times[id] ?? 0) + Math.max(0, Math.round(milliseconds));
	return { ...session, times: { ...session.times, [id]: time } };
}

export function answer(session: TestSession, optionId: string): TestSession {
	expectPhase(session, 'questions');
	return { ...session, answers: { ...session.answers, [currentItemId(session)]: optionId } };
}

export function goBack(session: TestSession): TestSession {
	expectPhase(session, 'questions');
	if (isFirstOfSection(session)) throw new InvalidTransitionError('Previous sections are locked');
	return { ...session, position: session.position - 1 };
}

/** Goes to the next question. After the last one of the section, locks the section. */
export function goForward(session: TestSession): TestSession {
	expectPhase(session, 'questions');
	if (!isCurrentAnswered(session)) throw new InvalidTransitionError('The question has no answer');
	if (!isLastOfSection(session)) return { ...session, position: session.position + 1 };
	const isLastSection = session.section === sections.length - 1;
	return { ...session, phase: isLastSection ? 'finished' : 'transition' };
}

export function openNextSection(session: TestSession): TestSession {
	expectPhase(session, 'transition');
	const section = session.section + 1;
	return { ...session, section, phase: 'instructions', position: sectionRange(section).start };
}
