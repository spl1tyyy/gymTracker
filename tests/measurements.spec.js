// Заміри тіла: TC-01 … TC-07.
const { test, expect, openApp, saved, goTab } = require('./helpers');

const M = (id, d, w) => ({ id, d, w, c: null, t: null, h: null });
const save = (page) => page.getByRole('button', { name: 'Зберегти заміри' }).click();

test('TC-01 Вага з комою зберігається й округлюється до десятих', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Заміри');
  await page.locator('#fw').fill('75,55');
  await save(page);
  await expect(page.locator('.hist')).toContainText('вага 75.6 · груди – · талія – · стегна –');
  expect((await saved(page)).m[0].w).toBe(75.6);
});

test('TC-02 Вага «abc» відхиляється', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Заміри');
  await page.locator('#fw').fill('abc');
  await save(page);
  await expect(page.locator('#fw')).toHaveClass(/bad/);
  await expect(page.locator('#fe')).toContainText('введіть число');
  await expect(page.locator('.hist')).toHaveCount(0);
});

test('TC-03 Вага поза межами 30–300 кг відхиляється', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Заміри');
  await page.locator('#fw').fill('5');
  await save(page);
  await expect(page.locator('#fe')).toContainText('Вага: від 30 до 300 кг');
  await page.locator('#fw').fill('-70');
  await save(page);
  await expect(page.locator('#fe')).toContainText('без літер і мінуса');
  await expect(page.locator('.hist')).toHaveCount(0);
});

test('TC-04 Одна помилка блокує весь запис', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Заміри');
  await page.locator('#fw').fill('75');
  await page.locator('#ft').fill('500');
  await save(page);
  await expect(page.locator('#fe')).toContainText('Талія: від 40 до 200 см');
  await expect(page.locator('#ft')).toHaveClass(/bad/);
  await expect(page.locator('#fw')).not.toHaveClass(/bad/);
  await expect(page.locator('.hist')).toHaveCount(0);
});

test('TC-05 Дата в майбутньому відхиляється', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Заміри');
  await page.locator('#fd').fill('2099-01-01');
  await page.locator('#fw').fill('75');
  await save(page);
  await expect(page.locator('#fd')).toHaveClass(/bad/);
  await expect(page.locator('#fe')).toContainText('Дата: від 2000 року до сьогодні');
  await expect(page.locator('.hist')).toHaveCount(0);
});

test('TC-06 Другий замір на ту саму дату не додається', async ({ page }) => {
  await openApp(page, { m: [M('a', '2026-12-01', 80)] });
  await goTab(page, 'Заміри');
  await page.locator('#fd').fill('2026-12-01');
  await page.locator('#fw').fill('75');
  await save(page);
  await expect(page.locator('#fd')).toHaveClass(/bad/);
  await expect(page.locator('#fe')).toContainText('На 01.12.2026 заміри вже є');
  await expect(page.locator('.hist')).toHaveCount(1);
  await expect(page.locator('.hist')).toContainText('вага 80');

  // після видалення старого запису дату можна внести знову
  await page.getByRole('button', { name: 'Видалити заміри за 01.12.2026' }).click();
  await page.locator('#dlg').getByRole('button', { name: 'Видалити' }).click();
  await page.locator('#fd').fill('2026-12-01');
  await page.locator('#fw').fill('75');
  await save(page);
  await expect(page.locator('.hist')).toHaveCount(1);
  await expect(page.locator('.hist')).toContainText('вага 75');
});

test('TC-07 Запис видаляється лише після кнопки «Видалити»', async ({ page }) => {
  await openApp(page, { m: [M('a', '2026-12-01', 80), M('b', '2026-12-08', 79)] });
  await goTab(page, 'Заміри');
  const dialog = page.locator('#dlg');
  // чотири способи закрити вікно, які не повинні нічого видаляти
  const safe = {
    'Скасувати': () => dialog.getByRole('button', { name: 'Скасувати' }).click(),
    'Esc': () => page.keyboard.press('Escape'),
    'клік повз вікно': () => dialog.click({ position: { x: 5, y: 5 } }),
    'Enter': () => page.keyboard.press('Enter'),
  };
  for (const [name, close] of Object.entries(safe)) {
    await page.getByRole('button', { name: 'Видалити заміри за 01.12.2026' }).click();
    await expect(dialog, name).toBeVisible();
    await close();
    await expect(dialog, name).toBeHidden();
    await expect(page.locator('.hist'), name).toHaveCount(2);
  }
  await page.getByRole('button', { name: 'Видалити заміри за 01.12.2026' }).click();
  await dialog.getByRole('button', { name: 'Видалити' }).click();
  await expect(page.locator('.hist')).toHaveCount(1);
  await expect(page.locator('.hist')).toContainText('08.12.2026');
});
