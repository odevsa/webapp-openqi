import { expect, test } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { answerQuestions } from './take-test.ts';

for (const { path, link, title, formulas } of [
	{
		path: '/',
		link: 'How it works',
		title: 'How the IQ is calculated',
		formulas: 'See the formulas'
	},
	{
		path: '/pt-BR/',
		link: 'Como funciona',
		title: 'Como o QI é calculado',
		formulas: 'Ver as fórmulas'
	}
])
	for (const colorScheme of ['light', 'dark'] as const)
		test(`explains the test from ${path} in ${colorScheme}`, async ({ page }) => {
			const requests: string[] = [];
			const errors: string[] = [];
			page.on('request', (request) => requests.push(request.url()));
			page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
			await page.emulateMedia({ colorScheme });
			await page.addInitScript(
				(locale) => localStorage.setItem('openqi.locale', locale),
				path === '/' ? 'en' : 'pt-BR'
			);

			await page.goto(path);
			await page.getByRole('link', { name: link }).click();
			await expect(page.getByRole('heading', { level: 1, name: link })).toBeVisible();
			await expect(page.getByRole('radio', { checked: true })).toHaveCount(4);
			await page.getByText(formulas).click();
			await expect(page.getByText('P(θ) = c')).toBeVisible();
			await expectAccessible(page);

			await page.getByRole('navigation').getByRole('link', { name: title }).click();
			await expect(page.getByRole('heading', { name: title })).toBeInViewport();
			// The examples do not need the bank, and links to references are only links.
			expect(requests.filter((url) => /banks\/(real|fictitious)/.test(url))).toEqual([]);
			expect(new Set(requests.map((url) => new URL(url).origin)).size).toBe(1);
			expect(errors).toEqual([]);
		});

test('erases the saved test after a confirmation and keeps the theme', async ({ page }) => {
	await page.goto('/?test');
	await page.evaluate(() => localStorage.setItem('openqi.theme', 'dark'));
	await page.getByRole('link', { name: 'Start the test' }).click();
	await answerQuestions(page, { to: 1 });
	await page.goto('/how-it-works/?test');
	const erase = page.getByRole('button', { name: 'Erase test data' });
	await erase.click();
	await page.getByRole('button', { name: 'Cancel' }).last().click();
	await expect(page.getByText('was erased from this browser')).toBeHidden();
	await erase.click();
	await page.getByRole('dialog').getByRole('button', { name: 'Erase test data' }).click();
	await expect(page.getByText('was erased from this browser')).toBeVisible();
	expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['openqi.theme']);

	await page.getByRole('link', { name: 'Back to the start' }).click();
	await expect(page).toHaveURL(/\/\?test$/);
	await expect(page.getByRole('link', { name: 'Start the test' })).toBeVisible();
});

test('offers to try again when the examples fail to download', async ({ page }) => {
	await page.route('**/banks/examples/questions.json', (route) => route.abort(), { times: 1 });
	await page.goto('/how-it-works/');
	await expect(page.getByRole('alert')).toContainText('could not be loaded');
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page.getByRole('radio', { checked: true })).toHaveCount(4);
});
