import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { themes, themeStorageKey } from '../../src/lib/styles/themes.ts';

const pages = [
	{ path: '/', lang: 'en', theme: 'Theme' },
	{ path: '/pt-BR/', lang: 'pt-BR', theme: 'Tema' }
];

for (const { path, lang, theme: themeLabel } of pages) {
	for (const { id } of themes) {
		test(`${path} is accessible and fits the screen in ${id}`, async ({ page }) => {
			const errors: string[] = [];
			page.on('console', (message) => {
				if (message.type() === 'error') errors.push(message.text());
			});
			page.on('pageerror', (error) => errors.push(error.message));
			await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [
				themeStorageKey,
				id
			] as const);

			await page.goto(path);
			await expect(page.locator('html')).toHaveAttribute('lang', lang);
			await expect(page.locator('html')).toHaveAttribute('data-theme', id);
			await expect(page.getByRole('combobox', { name: themeLabel })).toHaveValue(id);
			await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations).toEqual([]);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(overflow).toBe(0);
			expect(errors).toEqual([]);
		});
	}
}

test('follows the system theme, then keeps the chosen one', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	await page.getByRole('combobox', { name: 'Theme' }).selectOption('light');
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('switches the language', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'português' }).click();
	await expect(page).toHaveURL(/\/pt-BR\/$/);
	await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
});

test('makes no request to third parties', async ({ page, baseURL }) => {
	const origins = new Set<string>();
	page.on('request', (request) => origins.add(new URL(request.url()).origin));
	await page.goto('/', { waitUntil: 'networkidle' });
	expect([...origins]).toEqual([baseURL]);
});

test('reaches the content with the keyboard', async ({ page }) => {
	await page.goto('/');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('main')).toBeFocused();
});
