import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createItems } from '../create-items.ts';
import { hashItem, reviewsPath, type ItemReviews } from '../item-reviews.ts';
import { answersFile, batchesDirectory, readReviews } from './batches.ts';
import { gradeAnswer, parseAnswer } from './blind-item.ts';

/** Compares the answers of the reviewer with the key. It does not print answers. */
const items = createItems();
const byCode = new Map(items.map((item) => [hashItem(item), item]));
const known = new Set(items.map(({ id }) => id));
const reviews: ItemReviews = Object.fromEntries(
	Object.entries(readReviews()).filter(([id]) => known.has(id))
);
const count = { approved: 0, rejected: 0 };

for (const batch of readdirSync(batchesDirectory).sort()) {
	const path = `${batchesDirectory}/${batch}/${answersFile}`;
	if (!existsSync(path)) {
		console.warn(`${batch}: no answers yet`);
		continue;
	}
	const answers = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
	const codes = readdirSync(`${batchesDirectory}/${batch}`)
		.filter((file) => file.endsWith('.png'))
		.map((file) => file.slice(0, -'.png'.length));
	for (const code of codes) {
		const item = byCode.get(code);
		if (!item) throw new Error(`${code}: the item changed after the batches were prepared`);
		const review = gradeAnswer(item, parseAnswer(answers[code], code));
		reviews[item.id] = review;
		count[review.decision]++;
		if (review.decision === 'rejected') console.log(`rejected: ${item.id}`);
	}
}

const sorted = Object.fromEntries(Object.entries(reviews).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(reviewsPath, `${JSON.stringify(sorted, null, '\t')}\n`);
console.log(`${count.approved} approved and ${count.rejected} rejected`);
