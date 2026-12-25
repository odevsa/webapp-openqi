import { expect, type Page } from '@playwright/test';

export const questionCount = 60;

export const nextButton = (page: Page) =>
	page.getByRole('button', { name: /^(Next|Finish the section)$/ });

/** Goes from any screen of the test to a question. */
export async function openQuestion(page: Page): Promise<void> {
	const start = page.getByRole('button', { name: 'Start the section' });
	const nextSection = page.getByRole('button', { name: 'Next section' });
	await expect(nextButton(page).or(start).or(nextSection)).toBeVisible();
	if (await nextSection.isVisible()) await nextSection.click();
	await expect(nextButton(page).or(start)).toBeVisible();
	if (await start.isVisible()) await start.click();
	await expect(nextButton(page)).toBeVisible();
}

/** Level written in the fictitious question on the screen. */
async function currentLevel(page: Page): Promise<number> {
	return Number(/Level (\d)/.exec(await page.getByText(/· Level \d ·/).innerText())?.[1]);
}

export async function answerQuestion(page: Page, correct: boolean): Promise<void> {
	await page
		.getByText(correct ? /^\s*Correct\s*$/ : /^\s*Wrong 1\s*$/)
		.locator('xpath=ancestor::label')
		.click();
}

/** Answers questions of the fictitious bank, starting at the one with the number `from`. */
export async function answerQuestions(
	page: Page,
	{ from = 1, to = questionCount, correctUpToLevel = 5 }
): Promise<void> {
	for (let number = from; number <= to; number++) {
		await openQuestion(page);
		await expect(
			page.getByRole('heading', { name: `Question ${number} of ${questionCount}` })
		).toBeVisible();
		await answerQuestion(page, (await currentLevel(page)) <= correctUpToLevel);
		await nextButton(page).click();
	}
}
