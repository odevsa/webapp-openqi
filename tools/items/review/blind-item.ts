import { createSeededRandom } from '../../../src/lib/domain/random.ts';
import { hashItem, type ItemReview } from '../item-reviews.ts';
import type { SourceContent, SourceItem } from '../source-item.ts';
import { letterOf } from './letter-of.ts';

/** What the reviewer sees: nothing in it tells the rule, the level or the correct option. */
export interface BlindItem {
	/** Hash of the item, because its id has the name of the rule. */
	code: string;
	prompt: SourceContent;
	options: SourceContent[];
}

/** What the reviewer writes about an item. */
export interface ReviewerAnswer {
	/** Letter of the option that the reviewer chose. */
	answer: string;
	/** Letter of another option that is also defensible. */
	alternative: string | null;
	/** Defects of the drawing or of the text. */
	defects: string[];
}

/** Options in an order that depends only on the item. */
function shuffledOptions(item: SourceItem, code: string) {
	const random = createSeededRandom(parseInt(code.slice(0, 8), 16));
	return item.options
		.map((option) => ({ option, order: random() }))
		.sort((a, b) => a.order - b.order)
		.map(({ option }) => option);
}

const visible = ({ content, statement }: SourceContent): SourceContent => ({
	content,
	...(statement && { statement })
});

export function toBlindItem(item: SourceItem): BlindItem {
	const code = hashItem(item);
	return {
		code,
		prompt: visible(item.prompt),
		options: shuffledOptions(item, code).map(visible)
	};
}

export function parseAnswer(value: unknown, code: string): ReviewerAnswer {
	const { answer, alternative, defects } = (value ?? {}) as Record<string, unknown>;
	const isLetter = (letter: unknown) => typeof letter === 'string' && /^[A-H]$/.test(letter);
	if (
		!isLetter(answer) ||
		(alternative !== null && !isLetter(alternative)) ||
		!Array.isArray(defects) ||
		!defects.every((defect) => typeof defect === 'string')
	)
		throw new Error(`${code}: invalid or missing answer`);
	return { answer, alternative, defects } as ReviewerAnswer;
}

/** Approves an item only when the reviewer finds its answer, no other one and no defect. */
export function gradeAnswer(item: SourceItem, review: ReviewerAnswer): ItemReview {
	const hash = hashItem(item);
	const correct = shuffledOptions(item, hash).findIndex(({ error }) => error === null);
	const problems = [
		...(review.answer === letterOf(correct)
			? []
			: [`o revisor chegou a outra resposta (${review.answer})`]),
		...(review.alternative ? [`outra alternativa é defensável (${review.alternative})`] : []),
		...review.defects
	];
	return problems.length === 0
		? { hash, decision: 'approved' }
		: { hash, decision: 'rejected', note: problems.join('; ') };
}
