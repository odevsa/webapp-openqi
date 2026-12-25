import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Checks the page as it is now, without accessibility problems nor horizontal scroll. */
export async function expectAccessible(page: Page): Promise<void> {
	await page.evaluate(async () => {
		const running = () => document.getAnimations().filter((a) => a.playState === 'running');
		// A cancelled animation rejects, but it is over too. Another one may have taken its place.
		while (running().length > 0) await Promise.allSettled(running().map((a) => a.finished));
	});
	expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow).toBe(0);
}
