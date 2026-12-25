import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bankSize } from '../../src/lib/domain/test/blueprint.ts';
import { createItems } from './create-items.ts';
import { generateFictitiousItems } from './fictitious/generate-items.ts';
import { findItemProblems } from './item-problems.ts';
import {
	approvedItems,
	hashItem,
	isBankComplete,
	parseReviews,
	reviewsPath,
	type ItemReviews
} from './item-reviews.ts';

const items = generateFictitiousItems(1);
const item = items[0]!;
const approval = { hash: hashItem(item), decision: 'approved' } as const;

it('has the approval of the reviewer for every item created', () => {
	const created = createItems();
	const reviews = parseReviews(JSON.parse(readFileSync(reviewsPath, 'utf8')));
	expect(approvedItems(created, reviews).map(({ id }) => id)).toEqual(created.map(({ id }) => id));
});

describe('approved items', () => {
	it('are only the ones the reviewer approved', () => {
		expect(approvedItems(items, {})).toEqual([]);
		expect(approvedItems(items, { [item.id]: approval })).toEqual([item]);
		expect(approvedItems(items, { [item.id]: { ...approval, decision: 'rejected' } })).toEqual([]);
	});

	it('need another review after any change', () => {
		const changed = { ...item, options: item.options.toReversed() };
		expect(approvedItems([changed], { [item.id]: approval })).toEqual([]);
	});

	it('complete the bank only when all are approved', () => {
		const reviews: ItemReviews = Object.fromEntries(
			items.map((each) => [each.id, { hash: hashItem(each), decision: 'approved' }])
		);
		expect(items).toHaveLength(bankSize);
		expect(isBankComplete(approvedItems(items, reviews))).toBe(true);
		delete reviews[item.id];
		expect(isBankComplete(approvedItems(items, reviews))).toBe(false);
	});
});

it.each([[[]], [null], [{ a: null }], [{ a: { hash: 'x', decision: 'maybe' } }]])(
	'rejects the invalid reviews %j',
	(value) => {
		expect(() => parseReviews(value)).toThrow('data/item-reviews.json');
	}
);

describe('item problems', () => {
	it('finds none in valid items', () => {
		expect(findItemProblems(items)).toEqual([]);
	});

	it('finds repeated items, repeated options and wrong quantities', () => {
		const [first, second] = item.options;
		const broken = [
			item,
			{ ...item },
			{ ...items[1]!, options: item.options.slice(1) },
			{ ...items[2]!, options: [first!, { ...second!, statement: first!.statement! }] }
		];
		expect(findItemProblems(broken)).toEqual([
			`${item.id}: repeated id`,
			`${item.id}: same question as ${item.id}`,
			`${items[1]!.id}: 7 options instead of 8`,
			`${items[1]!.id}: needs exactly one correct option`,
			`${items[2]!.id}: 2 options instead of 8`,
			`${items[2]!.id}: two options look the same`
		]);
	});
});
