import { expect, test } from '@playwright/test';

test.describe('home navigation', () => {
  test('shows entries for both practice modes', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'IELTS Listening - Spelling Practice' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start practice' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sentence practice (Section 1 & 4)' })).toBeVisible();
  });

  test('navigates into each mode and back home', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Start practice' }).click();
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
    await page.getByRole('button', { name: '← Home' }).click();
    await expect(page.getByRole('button', { name: 'Start practice' })).toBeVisible();

    await page.getByRole('button', { name: 'Sentence practice (Section 1 & 4)' }).click();
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
    await page.getByRole('button', { name: '← Home' }).click();
    await expect(page.getByRole('button', { name: 'Sentence practice (Section 1 & 4)' })).toBeVisible();
  });
});
