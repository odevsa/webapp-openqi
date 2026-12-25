import { createHash } from 'node:crypto';
import { bankSize } from '../../src/lib/domain/test/blueprint.ts';
import type { SourceItem } from './source-item.ts';

export const decisions = ['approved', 'rejected'] as const;
export type Decision = (typeof decisions)[number];

/** Decision about an item (ADR 0011). It is valid only for the item with the same hash. */
export interface ItemReview {
	hash: string;
	decision: Decision;
	note?: string;
}

/** By the id of the item. */
export type ItemReviews = Record<string, ItemReview>;

export const reviewsPath = 'data/item-reviews.json';

export function parseReviews(value: unknown): ItemReviews {
	if (typeof value !== 'object' || value === null || Array.isArray(value))
		throw new Error(`${reviewsPath}: expected an object`);
	for (const [id, review] of Object.entries(value as Record<string, unknown>)) {
		const { hash, decision, note } = (review ?? {}) as Record<string, unknown>;
		if (
			typeof hash !== 'string' ||
			!decisions.includes(decision as Decision) ||
			(note !== undefined && typeof note !== 'string')
		)
			throw new Error(`${reviewsPath}: invalid review of "${id}"`);
	}
	return value as ItemReviews;
}

/** Any change in what the reviewer saw changes the hash, and the item needs another review. */
export const hashItem = ({ section, level, family, rules, prompt, options }: SourceItem): string =>
	createHash('sha256')
		.update(JSON.stringify([section, level, family, rules, prompt, options]))
		.digest('hex')
		.slice(0, 16);

/** The review of the item as it is now, if there is one. */
export function reviewOf(item: SourceItem, reviews: ItemReviews): ItemReview | undefined {
	const review = reviews[item.id];
	return review?.hash === hashItem(item) ? review : undefined;
}

export const approvedItems = (items: readonly SourceItem[], reviews: ItemReviews): SourceItem[] =>
	items.filter((item) => reviewOf(item, reviews)?.decision === 'approved');

/** The real bank exists only with every item approved (ADR 0010). */
export const isBankComplete = (approved: readonly SourceItem[]) => approved.length === bankSize;
