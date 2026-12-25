import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { storageKeys } from '../../src/lib/infrastructure/preferences/boot-script.ts';
import { themes } from '../../src/lib/styles/themes.ts';

const pages = [
	{ path: '/', lang: 'en', settings: 'Settings', language: 'Language' },
	{ path: '/pt-BR/', lang: 'pt-BR', settings: 'Configurações', language: 'Idioma' }
];

const html = (page: Page) => page.locator('html');

for (const { path, lang, settings, language } of pages) {
	for (const { id } of themes) {
		test(`${path} is accessible and fits the screen in ${id}`, async ({ page }) => {
			const errors: string[] = [];
			page.on('console', (message) => {
				if (message.type() === 'error') errors.push(message.text());
			});
			page.on('pageerror', (error) => errors.push(error.message));
			const expectAccessible = async () => {
				await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
				const { violations } = await new AxeBuilder({ page }).analyze();
				expect(violations).toEqual([]);
				const overflow = await page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth
				);
				expect(overflow).toBe(0);
			};
			await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [
				storageKeys.theme,
				id
			] as const);

			await page.goto(path);
			await expect(html(page)).toHaveAttribute('lang', lang);
			await expect(html(page)).toHaveAttribute('data-theme', id);
			await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
			await expectAccessible();

			await page.getByRole('button', { name: settings }).click();
			await page.getByRole('combobox', { name: language }).click();
			await expect(page.getByRole('listbox', { name: language })).toBeVisible();
			await expectAccessible();
			expect(errors).toEqual([]);
		});
	}
}

test.describe('theme', () => {
	const choose = async (page: Page, option: string) => {
		await page.getByRole('button', { name: 'Settings' }).click();
		await page.getByRole('combobox', { name: 'Theme' }).click();
		await page.getByRole('option', { name: option }).click();
		await page.keyboard.press('Escape');
	};

	test('follows the system, also while the page is open', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.goto('/');
		await expect(html(page)).toHaveAttribute('data-theme', 'dark');
		await page.emulateMedia({ colorScheme: 'light' });
		await expect(html(page)).toHaveAttribute('data-theme', 'light');
	});

	test('keeps the choice until it is automatic again', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.goto('/');
		await choose(page, 'Light');
		await expect(html(page)).toHaveAttribute('data-theme', 'light');
		await page.reload();
		await expect(html(page)).toHaveAttribute('data-theme', 'light');
		await choose(page, 'Automatic');
		await expect(html(page)).toHaveAttribute('data-theme', 'dark');
	});

	test('applies the choice when storage is blocked', async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(window, 'localStorage', {
				get: () => {
					throw new DOMException('blocked', 'SecurityError');
				}
			});
		});
		await page.emulateMedia({ colorScheme: 'light' });
		await page.goto('/');
		await choose(page, 'Dark');
		await expect(html(page)).toHaveAttribute('data-theme', 'dark');
	});
});

test.describe('language', () => {
	for (const [system, path] of [
		['pt-BR', '/pt-BR/'],
		['pt-PT', '/pt-BR/'],
		['en-GB', '/'],
		['ja-JP', '/']
	] as const) {
		test.describe(`system in ${system}`, () => {
			test.use({ locale: system });
			test(`opens ${path} and keeps the query`, async ({ page, baseURL }) => {
				await page.goto('/?test');
				await expect(page).toHaveURL(`${baseURL}${path}?test`);
			});
		});
	}

	test.describe('system in Portuguese', () => {
		test.use({ locale: 'pt-BR' });
		test('keeps the choice until it is automatic again', async ({ page, baseURL }) => {
			await page.goto('/?test');
			await page.getByRole('button', { name: 'Configurações' }).click();
			await page.getByRole('combobox', { name: 'Idioma' }).click();
			await page.getByRole('option', { name: 'English' }).click();
			await expect(page).toHaveURL(`${baseURL}/?test`);
			await page.goto('/pt-BR/');
			await expect(page).toHaveURL(`${baseURL}/`);

			await page.getByRole('button', { name: 'Settings' }).click();
			await page.getByRole('combobox', { name: 'Language' }).click();
			await page.getByRole('option', { name: 'Automatic' }).click();
			await expect(page).toHaveURL(`${baseURL}/pt-BR/`);
		});
	});
});

test('makes no request to third parties', async ({ page, baseURL }) => {
	const origins = new Set<string>();
	page.on('request', (request) => origins.add(new URL(request.url()).origin));
	await page.goto('/', { waitUntil: 'networkidle' });
	expect([...origins]).toEqual([baseURL]);
});

test('works with the keyboard and returns the focus', async ({ page }) => {
	await page.goto('/');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('main')).toBeFocused();

	const settings = page.getByRole('button', { name: 'Settings' });
	await settings.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
	await expect(settings).toBeFocused();
});
