import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { itemsPerSlot, levels, sections } from '../../src/lib/domain/test/blueprint.ts';
import { catalogDirectory, catalogOf } from './catalog.ts';
import { createItems } from './create-items.ts';
import { findItemProblems } from './item-problems.ts';
import { approvedItems, parseReviews, reviewsPath } from './item-reviews.ts';

const items = createItems();
const bySection = [...Map.groupBy(items, ({ section }) => section)];

it('creates valid items, always the same', () => {
	expect(findItemProblems(items)).toEqual([]);
	expect(createItems()).toEqual(items);
	// It creates the whole bank again, which takes some seconds in a slow machine.
}, 60_000);

it('has the approval of the reviewer for every item', () => {
	const reviews = parseReviews(JSON.parse(readFileSync(reviewsPath, 'utf8')));
	expect(approvedItems(items, reviews).map(({ id }) => id)).toEqual(items.map(({ id }) => id));
});

describe.each(bySection)('%s', (section, members) => {
	it('fills every slot of each level', () => {
		const { questionsPerLevel } = sections.find(({ id }) => id === section)!;
		for (const level of levels)
			expect(members.filter((item) => item.level === level)).toHaveLength(
				questionsPerLevel * itemsPerSlot
			);
	});

	it('matches the versioned catalog', () => {
		expect(readFileSync(`${catalogDirectory}/${section}.json`, 'utf8')).toBe(catalogOf(members));
	});
});
