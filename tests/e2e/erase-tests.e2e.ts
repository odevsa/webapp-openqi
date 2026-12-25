import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { answerQuestions } from './take-test.ts';

const eraseButton = (page: Page) =>
	page.getByRole('dialog', { name: 'Settings' }).getByRole('button', { name: 'Erase test data' });
const confirmation = (page: Page) => page.getByRole('dialog', { name: 'Erase the test data?' });

async function startTest(page: Page) {
	await page.goto('/?test');
	await page.evaluate(() => localStorage.setItem('openqi.theme', 'dark'));
	await page.getByRole('link', { name: 'Start the test' }).click();
	await answerQuestions(page, { to: 1 });
}

async function expectErased(page: Page) {
	await expect(page.getByText('was erased from this browser')).toBeVisible();
	await expect(page).toHaveURL(/\/\?test$/);
	await expect(page.getByRole('link', { name: 'Start the test' })).toBeVisible();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['openqi.theme']);
}

test('erases a test in progress after a confirmation and keeps the theme', async ({ page }) => {
	await startTest(page);
	await page.getByRole('button', { name: 'Settings' }).click();
	await eraseButton(page).click();
	await expect(confirmation(page)).toBeVisible();
	await expectAccessible(page);

	await page.keyboard.press('Escape');
	await expect(confirmation(page)).toBeHidden();
	await expect(eraseButton(page)).toBeFocused();
	expect(await page.evaluate(() => 'openqi.session.fictitious' in localStorage)).toBe(true);

	await eraseButton(page).click();
	await confirmation(page).getByRole('button', { name: 'Erase test data' }).click();
	await expectErased(page);
});

test('updates the start page when the data is erased there', async ({ page }) => {
	await startTest(page);
	await page.goto('/?test');
	await expect(page.getByRole('link', { name: 'Continue' })).toBeVisible();
	await page.getByRole('button', { name: 'Settings' }).click();
	await eraseButton(page).click();
	await confirmation(page).getByRole('button', { name: 'Erase test data' }).click();
	await expectErased(page);
});
