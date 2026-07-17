import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

/**
 * Sentence (Section 1 & 4 passage) mode.
 * Passage content is a private asset, so tests never hardcode answers: they
 * read the first passage from /api/sentences at runtime and derive the
 * expected blanks from it.
 */

type Blank = { n: number; answer: string };
type Passage = { title: string; section: number; blanks: Blank[] };

async function firstPassage(request: APIRequestContext): Promise<Passage> {
  const res = await request.get('http://localhost:3001/api/sentences');
  expect(res.status()).toBe(200);
  const body = await res.json();
  const passages = body.data.sets.flatMap((s: { passages: Passage[] }) => s.passages);
  expect(passages.length).toBeGreaterThan(0);
  return passages[0];
}

async function openSentenceMode(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sentence practice (Section 1 & 4)' }).click();
}

async function playPassage(page: Page) {
  const reqPromise = page.waitForRequest((r) => r.url().includes('/api/tts'), { timeout: 15_000 });
  await page.getByRole('button', { name: 'Play' }).click();
  await reqPromise; // countdown done, passage played
}

const gap = (page: Page, n: number) => page.getByLabel(`Blank ${n}`, { exact: true });

test.describe('sentence practice', () => {
  test('renders the first passage with its gaps', async ({ page, request }) => {
    const passage = await firstPassage(request);
    await openSentenceMode(page);

    await expect(page.getByText(passage.title)).toBeVisible();
    await expect(page.getByText(/plays only once/)).toBeVisible();
    for (const b of passage.blanks) {
      await expect(gap(page, b.n)).toBeVisible();
    }
    await expect(page.getByText(`Passage 1 / 4`)).toBeVisible();
  });

  test('all correct answers grade as fully correct', async ({ page, request }) => {
    const passage = await firstPassage(request);
    await openSentenceMode(page);
    await playPassage(page);

    for (const b of passage.blanks) {
      await gap(page, b.n).fill(b.answer);
    }
    await gap(page, passage.blanks[0].n).press('Enter');

    await expect(page.getByText('Correct!')).toBeVisible();
    await expect(page.getByText(`${passage.blanks.length} / ${passage.blanks.length}`)).toBeVisible();
  });

  test('a wrong blank is reported with its correct spelling', async ({ page, request }) => {
    const passage = await firstPassage(request);
    await openSentenceMode(page);
    await playPassage(page);

    const [first, ...rest] = passage.blanks;
    await gap(page, first.n).fill('zzzzzz');
    for (const b of rest) {
      await gap(page, b.n).fill(b.answer);
    }
    await gap(page, first.n).press('Enter');

    await expect(page.getByText('Incorrect')).toBeVisible();
    await expect(page.getByText(`${passage.blanks.length - 1} / ${passage.blanks.length}`)).toBeVisible();
    // The overlay summary names the missed blank with its correct answer.
    await expect(page.getByText(new RegExp(`${first.n}: ${first.answer}`))).toBeVisible();
  });

  test('replay is blocked after the single playback', async ({ page }) => {
    await openSentenceMode(page);
    await playPassage(page);
    await page.getByRole('button', { name: 'Play' }).click();
    await expect(page.getByText('This passage plays only once')).toBeVisible();
  });

  test('grading before playing shows a guard', async ({ page }) => {
    await openSentenceMode(page);
    await page.getByRole('button', { name: 'Grade' }).click();
    await expect(page.getByText('Play the passage first')).toBeVisible();
  });

  test('cmd+enter before grading shows a guard', async ({ page }) => {
    await openSentenceMode(page);
    await playPassage(page);
    await page.keyboard.press('Meta+Enter');
    await expect(page.getByText('Press Enter to grade first')).toBeVisible();
  });

  test('cmd+enter after grading advances to the next passage', async ({ page, request }) => {
    const passage = await firstPassage(request);
    await openSentenceMode(page);
    await playPassage(page);

    for (const b of passage.blanks) {
      await gap(page, b.n).fill(b.answer);
    }
    await gap(page, passage.blanks[0].n).press('Enter');
    await expect(page.getByText('Correct!')).toBeVisible();

    await page.keyboard.press('Meta+Enter');
    await expect(page.getByText('Passage 2 / 4')).toBeVisible();
    await expect(page.getByText('Correct!')).not.toBeVisible();
  });
});
