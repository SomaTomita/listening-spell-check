import { expect, test, type Page } from '@playwright/test';

/**
 * Word (single-item dictation) mode.
 * The question word is random, so each test learns the answer by intercepting
 * the /api/tts request the app fires after the 3-2-1 countdown: its `text`
 * query parameter is exactly the word being asked.
 */

async function startRoundAndGetWord(page: Page): Promise<string> {
  const reqPromise = page.waitForRequest((r) => r.url().includes('/api/tts'), { timeout: 15_000 });
  await page.getByRole('button', { name: 'Play' }).click();
  const req = await reqPromise; // fires when the countdown finishes
  const word = new URL(req.url()).searchParams.get('text');
  expect(word).toBeTruthy();
  return word as string;
}

const input = (page: Page) => page.getByPlaceholder(/Type and press Enter/);

test.describe('word practice', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Start practice' }).click();
  });

  test('play -> countdown -> type the exact word -> graded correct', async ({ page }) => {
    const word = await startRoundAndGetWord(page);
    await input(page).fill(word);
    await input(page).press('Enter');
    await expect(page.getByText('Correct!')).toBeVisible();
    await expect(page.getByText(`Spelling: ${word}`)).toBeVisible();
  });

  test('wrong answer shows Incorrect with the right spelling', async ({ page }) => {
    const word = await startRoundAndGetWord(page);
    await input(page).fill('zzzzzz');
    await input(page).press('Enter');
    await expect(page.getByText('Incorrect')).toBeVisible();
    await expect(page.getByText(`Spelling: ${word}`)).toBeVisible();
  });

  test('grading absorbs case (and hyphen/space) variation', async ({ page }) => {
    const word = await startRoundAndGetWord(page);
    // Uppercase always applies; words containing a space also get the
    // hyphen-variation treatment (e.g. "air conditioning" -> "AIR-CONDITIONING").
    const variant = word.includes(' ') ? word.toUpperCase().replace(/ /g, '-') : word.toUpperCase();
    await input(page).fill(variant);
    await input(page).press('Enter');
    await expect(page.getByText('Correct!')).toBeVisible();
  });

  test('replay is blocked after the single playback', async ({ page }) => {
    await startRoundAndGetWord(page);
    await page.getByRole('button', { name: 'Play' }).click();
    await expect(page.getByText('This word plays only once')).toBeVisible();
  });

  test('cmd+enter before grading shows a guard', async ({ page }) => {
    await startRoundAndGetWord(page);
    await page.keyboard.press('Meta+Enter');
    await expect(page.getByText('Press Enter to grade first')).toBeVisible();
  });

  test('cmd+enter after grading advances to a new round (auto play)', async ({ page }) => {
    const word = await startRoundAndGetWord(page);
    await input(page).fill(word);
    await input(page).press('Enter');
    await expect(page.getByText('Correct!')).toBeVisible();

    // Next round auto-starts and must fire a fresh TTS request.
    const nextReq = page.waitForRequest((r) => r.url().includes('/api/tts'), { timeout: 15_000 });
    await page.keyboard.press('Meta+Enter');
    await nextReq;
    await expect(page.getByText('Correct!')).not.toBeVisible();
    await expect(input(page)).toHaveValue('');
  });
});
