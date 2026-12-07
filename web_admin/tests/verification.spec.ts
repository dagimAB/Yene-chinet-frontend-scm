import { test, expect } from '@playwright/test';

test.describe('Screen 4: KYC & Document Verification Hub', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@yenechinet.com');
    await page.fill('input[type="password"]', 'abcdefg123');
    await page.click('button:has-text("Sign In to Dashboard")');
    await expect(page).toHaveURL('/');
    await page.goto('/verification');
  });

  test('should render KYC Hub tabs and filter dropdowns', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /KYC & Document Verification Hub/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Driver & User Documents/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Vehicle Inspection & Insurance/i })).toBeVisible();

    await expect(page.getByRole('columnheader', { name: /Applicant/i })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /Document Type/i })).toBeVisible();
  });

  test('should change user document filter without errors', async ({ page }) => {
    const select = page.locator('select').first();
    await select.selectOption('all');
    await expect(page.getByRole('columnheader', { name: /Document Type/i })).toBeVisible();
    await select.selectOption('approved');
    await expect(page.getByRole('columnheader', { name: /Document Type/i })).toBeVisible();
    await select.selectOption('rejected');
    await expect(page.getByRole('columnheader', { name: /Document Type/i })).toBeVisible();
    await select.selectOption('pending');
    await expect(page.getByRole('columnheader', { name: /Document Type/i })).toBeVisible();
  });

  test('should switch to Vehicle Documents tab and change filter', async ({ page }) => {
    await page.getByRole('button', { name: /Vehicle Inspection & Insurance/i }).click();
    await expect(page.getByText('Vehicle Documentation Queue')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /Vehicle Plate/i })).toBeVisible();

    const select = page.locator('select').first();
    await select.selectOption('all');
    await expect(page.getByRole('columnheader', { name: /Document Type/i })).toBeVisible();
    await select.selectOption('approved');
    await expect(page.getByRole('columnheader', { name: /Document Type/i })).toBeVisible();
    await select.selectOption('expired');
    await expect(page.getByRole('columnheader', { name: /Rejection Reason/i })).toBeVisible();
  });

  test('should show document side and rejection reason columns', async ({ page }) => {
    await expect(page.getByRole('columnheader', { name: /Rejection Reason/i })).toBeVisible();
  });
});
