import { mkdirSync, rmSync } from 'node:fs';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { chromium } from 'playwright';
import { createServer, type Plugin } from 'vite';
import { createItems } from '../create-items.ts';
import { approvedItems } from '../item-reviews.ts';
import { batchesDirectory, batchSize, readReviews } from './batches.ts';
import { toBlindItem, type BlindItem } from './blind-item.ts';

/** Draws every item that is not approved, for the reviewer to solve without the answers. */
const created = createItems();
const approved = new Set(approvedItems(created, readReviews()));
const items = created
	.filter((item) => !approved.has(item))
	.map(toBlindItem)
	// The code has no relation with the level or the family, so the order hides them.
	.sort((a, b) => (a.code < b.code ? -1 : 1));

const itemsApi = (blindItems: readonly BlindItem[]): Plugin => ({
	name: 'items-api',
	configureServer(server) {
		server.middlewares.use('/api/items', (_request, response) => {
			response.setHeader('content-type', 'application/json');
			response.end(JSON.stringify(blindItems));
		});
	}
});

rmSync(batchesDirectory, { recursive: true, force: true });
if (items.length > 0) {
	const server = await createServer({
		configFile: false,
		root: import.meta.dirname,
		cacheDir: '../../../node_modules/.vite-review',
		logLevel: 'warn',
		plugins: [tailwindcss(), svelte({ configFile: false }), itemsApi(items)],
		server: { host: 'localhost', fs: { allow: ['../../..'] } }
	});
	const browser = await chromium.launch();
	try {
		await server.listen();
		const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
		await page.goto(server.resolvedUrls!.local[0]!);
		await page.locator('body[data-ready]').waitFor();
		for (const [index, { code }] of items.entries()) {
			const batch = `${batchesDirectory}/batch-${Math.floor(index / batchSize) + 1}`;
			mkdirSync(batch, { recursive: true });
			await page.locator(`#item-${code}`).screenshot({ path: `${batch}/${code}.png` });
		}
	} finally {
		await browser.close();
		await server.close();
	}
}
console.log(
	`${items.length} items to review in ${Math.ceil(items.length / batchSize)} batches in ${batchesDirectory}`
);
