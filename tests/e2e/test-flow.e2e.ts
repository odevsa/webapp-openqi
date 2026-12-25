import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { answerQuestion, answerQuestions, nextButton, openQuestion } from './take-test.ts';

test.setTimeout(60_000);

const isAnswerKey = (url: string) => url.endsWith('.bin');

async function start(page: Page, address = '/?test') {
	await page.goto(address);
	await page.getByRole('link', { name: 'Start the test' }).click();
	await expect(page.getByRole('heading', { name: 'Matrices' })).toBeVisible();
}

const expectAccessible = async (page: Page) => {
	await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
	expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow).toBe(0);
};

test('takes the whole test and shows the IQ of levels 1 to 3', async ({ page }) => {
	const requests: string[] = [];
	const errors: string[] = [];
	page.on('request', (request) => requests.push(request.url()));
	page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

	await start(page);
	await expectAccessible(page);
	await answerQuestions(page, { to: 59, correctUpToLevel: 3 });
	await answerQuestion(page, false);
	expect(requests.filter(isAnswerKey)).toEqual([]);
	await nextButton(page).click();

	await expect(page.getByRole('heading', { name: 'Estimated IQ' })).toBeVisible();
	await expect(page.getByText('106', { exact: true }).first()).toBeVisible();
	await expect(page.getByText('98 to 114', { exact: true })).toBeVisible();
	await expect(page.getByText('Above about 65% of people.')).toBeVisible();
	await expect(page.getByText('This result comes from fictitious questions')).toBeVisible();
	await expect(page.getByText('Many answers took less than 3 seconds')).toBeVisible();
	await expect(page.getByText('have not been tested yet')).toBeVisible();
	await expect(page.getByText('is not a diagnosis')).toBeVisible();
	const people = page.getByRole('listitem');
	await expect(people).toHaveText([
		/J\. D\. Salinger.*IQ 104.*Reported test/s,
		/Miguel de Cervantes.*IQ 110.*Historical estimate/s
	]);
	await expect(people.getByRole('link', { name: /^Source: / })).toHaveCount(2);
	expect(new Set(requests.map((url) => new URL(url).origin)).size).toBe(1);
	expect(requests.filter(isAnswerKey)).toHaveLength(1);
	expect(errors).toEqual([]);
	await expectAccessible(page);

	await page.reload();
	await expect(page.getByText('98 to 114', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Take the test again' }).click();
	await expect(page.getByText('Scores tend to rise with practice')).toBeVisible();
	await page.getByRole('dialog').getByRole('button', { name: 'Take the test again' }).click();
	await expect(page.getByRole('heading', { name: 'Matrices' })).toBeVisible();
	await expect(page).toHaveURL(/\/test\/\?test$/);
});

test('continues at question 37 after a reload and a change of language', async ({ page }) => {
	await start(page);
	await answerQuestions(page, { to: 36 });
	await page.getByRole('button', { name: 'Start the section' }).or(nextButton(page)).waitFor();
	const saved = () =>
		page.evaluate(
			() =>
				JSON.parse(localStorage.getItem('openqi.session.fictitious')!) as {
					answers: object;
					itemIds: string[];
				}
		);
	const before = await saved();
	expect(Object.keys(before)).toEqual([
		'bankVersion',
		'itemIds',
		'section',
		'phase',
		'position',
		'answers',
		'times'
	]);

	await page.reload();
	await expect(page.getByRole('heading', { name: 'Question 37 of 60' })).toBeVisible();
	const after = await saved();
	expect(Object.keys(after.answers)).toHaveLength(36);
	expect(after.itemIds).toEqual(before.itemIds);

	await page.goto('/pt-BR/test/?test');
	await expect(page.getByRole('heading', { name: 'Questão 37 de 60' })).toBeVisible();
	await expect(page.getByText(/Rotação espacial · Nível \d · Lorem/)).toBeVisible();
});

test('goes back inside the section and locks it at the end', async ({ page }) => {
	await start(page);
	await answerQuestions(page, { to: 2 });
	await page.getByRole('button', { name: 'Back' }).click();
	await expect(page.getByRole('heading', { name: 'Question 2 of 60' })).toBeVisible();
	await expect(page.getByRole('radio', { checked: true })).toHaveCount(1);
	await answerQuestions(page, { from: 2, to: 20 });
	await expect(page.getByRole('heading', { name: 'Section 1 of 4 finished' })).toBeVisible();
	await page.getByRole('button', { name: 'Next section' }).click();
	await page.getByRole('button', { name: 'Start the section' }).click();
	await expect(page.getByRole('heading', { name: 'Question 21 of 60' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Back' })).toBeDisabled();
});

test('can be taken only with the keyboard', async ({ page }) => {
	await page.goto('/?test');
	await page.getByRole('link', { name: 'Start the test' }).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('heading', { name: 'Matrices' })).toBeFocused();
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	for (let number = 1; number <= 20; number++) {
		await expect(page.getByRole('heading', { name: `Question ${number} of 60` })).toBeFocused();
		await page.keyboard.press('Tab');
		await page.keyboard.press('Space');
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Enter');
	}
	await expect(page.getByRole('heading', { name: 'Section 1 of 4 finished' })).toBeFocused();
});

test('gives every option the same structure', async ({ page }) => {
	await start(page);
	for (let number = 1; number <= 24; number++) {
		await openQuestion(page);
		const structures = await page.locator('fieldset label').evaluateAll((labels) =>
			labels.map((label) =>
				label.outerHTML
					.replace(/value="[^"]*"/, '')
					.replace(/aria-label="Option \d"/, '')
					.replace(/Correct|Wrong \d/, '')
			)
		);
		expect(new Set(structures).size).toBe(1);
		await answerQuestions(page, { from: number, to: number });
	}
});

test('offers to continue or to start over, after a confirmation', async ({ page }) => {
	await start(page);
	await answerQuestions(page, { to: 1 });
	await page.goto('/?test');
	await page.getByRole('link', { name: 'Continue the test' }).click();
	await expect(page.getByRole('heading', { name: 'Question 2 of 60' })).toBeVisible();
	await page.getByRole('link', { name: 'OpenQI' }).click();
	await expect(page).toHaveURL(/\/\?test$/);
	await page.getByRole('button', { name: 'Start over' }).click();
	await page.getByRole('button', { name: 'Erase and start over' }).click();
	await expect(page.getByRole('heading', { name: 'Matrices' })).toBeVisible();
});

test('discards damaged data with a notice', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('openqi.session.fictitious', '{"a":1}'));
	await page.goto('/?test');
	await expect(page.getByText('so it was discarded')).toBeVisible();
});

test('goes to the start when there is no result', async ({ page }) => {
	await page.goto('/result/?test');
	await expect(page.getByText('There is no finished test yet')).toBeVisible();
	await expect(page).toHaveURL(/\/\?test$/);
});

test('offers to try again when a download fails', async ({ page }) => {
	await page.route('**/banks/fictitious/questions.json', (route) => route.abort(), { times: 1 });
	await page.goto('/test/?test');
	await expect(page.getByRole('alert')).toContainText('could not be loaded');
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page.getByRole('heading', { name: 'Matrices' })).toBeVisible();
});

test('keeps the answers when the answer key fails to download', async ({ page, context }) => {
	await context.route('**/*.bin', (route) => route.abort(), { times: 1 });
	await start(page);
	await answerQuestions(page, {});
	await expect(page.getByRole('alert')).toContainText('could not be calculated');
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page.getByText('145 or more', { exact: true })).toBeVisible();
	await expect(page.getByText('Well-known people')).toBeHidden();
});

test('works in memory when the browser blocks storage', async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(window, 'localStorage', {
			get: () => {
				throw new DOMException('blocked', 'SecurityError');
			}
		});
	});
	await start(page);
	await expect(page.getByText('This browser blocks storage')).toBeVisible();
	await answerQuestions(page, { to: 2 });
	await expect(page.getByRole('heading', { name: 'Question 3 of 60' })).toBeVisible();
});
