import { expect, test } from '@playwright/test';

test('タイトルとペース計算の結果が表示される', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'ペース計算ツール' })).toBeVisible();
  await page.getByLabel('距離（km）', { exact: true }).fill('10');
  await page.getByLabel('時間（分）', { exact: true }).fill('50');
  await expect(page.getByLabel('ペース計算の結果', { exact: true })).toContainText(`5'00"/km`);
  await expect(page.getByLabel('ペース計算の結果', { exact: true })).toContainText('12.00 km/h');
});

test('入力が再読み込みしても残る', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('時間（分）', { exact: true }).fill('40');
  await page.reload();
  await expect(page.getByLabel('時間（分）', { exact: true })).toHaveValue('40');
});
