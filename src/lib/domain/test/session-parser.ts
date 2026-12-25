import { questionCount, sections } from './blueprint.ts';
import type { QuestionBank } from './question-bank.ts';
import { phases, sectionRange, type TestSession } from './session.ts';

const isRecordOf = <T>(value: unknown, isValue: (entry: unknown) => entry is T) =>
	typeof value === 'object' &&
	value !== null &&
	!Array.isArray(value) &&
	Object.values(value).every(isValue);

const isString = (value: unknown): value is string => typeof value === 'string';
const isTime = (value: unknown): value is number =>
	typeof value === 'number' && Number.isFinite(value) && value >= 0;

function hasSessionShape(value: unknown): value is TestSession {
	if (typeof value !== 'object' || value === null) return false;
	const { bankVersion, itemIds, section, phase, position, answers, times } = value as Partial<
		Record<keyof TestSession, unknown>
	>;
	return (
		isString(bankVersion) &&
		Array.isArray(itemIds) &&
		itemIds.every(isString) &&
		Number.isInteger(section) &&
		Number.isInteger(position) &&
		phases.some((known) => known === phase) &&
		isRecordOf(answers, isString) &&
		isRecordOf(times, isTime)
	);
}

function isConsistent({ itemIds, section, phase, position, answers, times }: TestSession): boolean {
	const { start, end } = sectionRange(section);
	const sectionIsOver = phase === 'transition' || phase === 'finished';
	const required = itemIds.slice(0, sectionIsOver ? end : position);
	const known = new Set(itemIds);
	return (
		known.size === questionCount &&
		itemIds.length === questionCount &&
		section >= 0 &&
		section < sections.length &&
		position >= start &&
		position < end &&
		(phase !== 'finished' || section === sections.length - 1) &&
		required.every((id) => id in answers) &&
		[...Object.keys(answers), ...Object.keys(times)].every((id) => known.has(id))
	);
}

/** Reads a saved session. Returns null when it is damaged or was changed by hand. */
export function parseSession(value: unknown): TestSession | null {
	return hasSessionShape(value) && isConsistent(value) ? value : null;
}

/** Tells whether the items and options of the session exist in the bank, in the same slots. */
export function belongsToBank(session: TestSession, bank: QuestionBank): boolean {
	if (session.bankVersion !== bank.version) return false;
	const slots = bank.sections.flatMap((section) => section.slots);
	return session.itemIds.every((id, index) => {
		const item = slots[index]?.find((candidate) => candidate.id === id);
		const chosen = session.answers[id];
		return (
			item !== undefined &&
			(chosen === undefined || item.options.some((option) => option.id === chosen))
		);
	});
}
