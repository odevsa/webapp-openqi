import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { answerQuestions } from './take-test.ts';

test.setTimeout(60_000);

/** Replaces the sharing window of the device, which tests cannot open. */
async function fakeSharing(page: Page, errorName?: string) {
	await page.addInitScript((name) => {
		const shared: string[] = [];
		Object.assign(window, { shared });
		navigator.canShare = () => true;
		navigator.share = (data) => {
			if (name) return Promise.reject(new DOMException('', name));
			shared.push(...(data?.files ?? []).map((file) => `${file.name} ${file.type}`));
			return Promise.resolve();
		};
	}, errorName);
}

async function openSharing(page: Page) {
	await page.goto('/?test');
	await page.getByRole('link', { name: 'Start the test' }).click();
	await answerQuestions(page, { correctUpToLevel: 3 });
	const share = page.getByRole('button', { name: 'Share the result' });
	await expect(share).toBeInViewport({ ratio: 1 });
	await share.click();
	await expect(page.getByRole('button', { name: 'Download image' })).toBeEnabled();
}

test('downloads the card, in both themes and languages', async ({ page, baseURL }) => {
	const requests: string[] = [];
	const errors: string[] = [];
	page.on('request', (request) => requests.push(request.url()));
	page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
	await page.addInitScript(() => {
		navigator.canShare = () => false;
	});
	await openSharing(page);

	const dialog = page.getByRole('dialog', { name: 'Share the result' });
	const card = dialog.getByRole('img');
	await expect(card).toHaveAccessibleName(/fictitious.*Estimated IQ: 106.*98 to 114/);
	await expect(card).toHaveAccessibleName(new RegExp(`${new URL(baseURL!).host}$`));
	await expect(dialog.getByRole('button', { name: 'Share', exact: true })).toHaveCount(0);
	await expect(dialog).toBeInViewport({ ratio: 1 });
	await expectAccessible(page);

	const downloading = page.waitForEvent('download');
	await dialog.getByRole('button', { name: 'Download image' }).press('Enter');
	const download = await downloading;
	expect(download.suggestedFilename()).toBe('openqi-result.png');
	const png = await readFile(await download.path());
	expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1080]);

	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(page.getByRole('button', { name: 'Share the result' })).toBeFocused();

	await page.emulateMedia({ colorScheme: 'dark' });
	await page.evaluate(() => localStorage.setItem('openqi.locale', 'pt-BR'));
	await page.goto('/pt-BR/result/?test');
	await page.getByRole('button', { name: 'Compartilhar resultado' }).click();
	await expect(page.getByRole('button', { name: 'Baixar imagem' })).toBeEnabled();
	await expect(page.getByRole('dialog').getByRole('img')).toHaveAccessibleName(
		/QI estimado: 106.*98 a 114/
	);
	await expectAccessible(page);

	const remote = requests.filter((url) => !url.startsWith('blob:'));
	expect(new Set(remote.map((url) => new URL(url).origin)).size).toBe(1);
	expect(errors).toEqual([]);
});

test('shares the card with the window of the device', async ({ page }) => {
	await fakeSharing(page);
	await openSharing(page);
	await page.getByRole('button', { name: 'Share', exact: true }).click();
	await expect
		.poll(() => page.evaluate(() => (window as unknown as { shared: string[] }).shared))
		.toEqual(['openqi-result.png image/png']);
});

for (const { errorName, notices } of [
	{ errorName: 'AbortError', notices: 0 },
	{ errorName: 'NotAllowedError', notices: 1 }
])
	test(`handles ${errorName} when sharing`, async ({ page }) => {
		await fakeSharing(page, errorName);
		await openSharing(page);
		await page.getByRole('button', { name: 'Share', exact: true }).click();
		await expect(page.getByText('The image could not be shared')).toHaveCount(notices);
		await expect(page.getByRole('button', { name: 'Download image' })).toBeEnabled();
	});
