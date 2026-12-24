// Програма, тренування, збереження даних, фото, список додавання: TC-08 … TC-11, TC-15, TC-39 … TC-42.
const { test, expect, openApp, saved, goTab, setField, card, row, createExercise } = require('./helpers');

const DAY = [{ id: 'd1', n: 'День 1' }];
const BENCH = { days: DAY, cd: 'd1', p: [{ id: 'bench', s: 3, r: 10, day: 'd1' }] };

test('TC-08 Підходи: межі 1–20', async ({ page }) => {
  await openApp(page, BENCH);
  await goTab(page, 'Програма');
  const sets = page.getByLabel('Підходи');
  for (const bad of ['0', '25']) {
    await setField(sets, bad);
    await expect(page.locator('#toast')).toContainText('Підходи: від 1 до 20');
    await expect(sets).toHaveValue('3');
  }
  await setField(sets, '5');
  await expect(sets).toHaveValue('5');
  expect((await saved(page)).p[0].s).toBe(5);
});

test('TC-09 Повторення й вага: межі, дробова та порожня вага', async ({ page }) => {
  await openApp(page, BENCH);
  await goTab(page, 'Програма');
  const reps = page.getByLabel('Повторення');
  const weight = page.getByLabel('Вага, кг');
  await setField(reps, '500');
  await expect(page.locator('#toast')).toContainText('Повторення: від 1 до 100');
  await expect(reps).toHaveValue('10');
  await setField(weight, '600');
  await expect(page.locator('#toast')).toContainText('Вага: від 0 до 500 кг');
  await expect(weight).toHaveValue('');
  // у числове поле тест вводить крапку: кома залежить від мови клавіатури телефона
  await setField(weight, '52.5');
  await expect(weight).toHaveValue('52.5');
  expect((await saved(page)).p[0].w).toBe(52.5);
  await setField(weight, '');
  await expect(weight).toHaveValue('');
  expect((await saved(page)).p[0].w).toBeUndefined();
});

test('TC-10 Назва дня: порожня відхиляється, довга обрізається до 30', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Програма');
  const name = page.getByLabel('Назва дня');
  await setField(name, '');
  await expect(page.locator('#toast')).toContainText('Назва дня не може бути порожньою');
  await expect(name).toHaveValue('День 1');
  await setField(name, 'Д'.repeat(45));
  await expect(name).toHaveValue('Д'.repeat(30));
  expect((await saved(page)).days[0].n).toHaveLength(30);
});

test('TC-11 Тренування: недопустимі значення відхиляються, допустимі зберігаються', async ({ page }) => {
  await openApp(page, BENCH);
  await goTab(page, 'Програма');
  await page.getByRole('button', { name: 'Почати тренування' }).click();
  const weight = page.getByLabel('Вага, кг').first();
  const reps = page.getByLabel('Повторення').first();
  await setField(weight, '900');
  await expect(page.locator('#toast')).toContainText('Вага: від 0 до 500 кг');
  await expect(weight).toHaveValue('');
  await setField(reps, '500');
  await expect(page.locator('#toast')).toContainText('Повторення: від 0 до 100');
  await expect(reps).toHaveValue('10');
  await setField(weight, '60');
  await setField(reps, '8');
  const set = (await saved(page)).ses.ex[0].sets[0];
  expect(set.w).toBe(60);
  expect(set.r).toBe(8);
});

test('TC-15 Дані лишаються після перезавантаження', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Заміри');
  await page.locator('#fw').fill('75');
  await page.getByRole('button', { name: 'Зберегти заміри' }).click();
  await createExercise(page, 'Моя вправа');
  await page.reload();
  await goTab(page, 'Заміри');
  await expect(page.locator('.hist')).toContainText('вага 75');
  await goTab(page, 'Програма');
  await expect(card(page, 'Моя вправа')).toBeVisible();
  await goTab(page, 'Вправи');
  await expect(card(page, 'Моя вправа')).toBeVisible();
});

test('TC-39 У каталозі завантажуються всі 52 фото', async ({ page }) => {
  const failed = [];
  page.on('requestfailed', (r) => failed.push(r.url()));
  await openApp(page);
  await goTab(page, 'Вправи');
  const photos = page.locator('#app img');
  await expect(photos).toHaveCount(52);
  // фото вантажаться під час прокручування, тому прокручуємо до кожного
  let loaded = 0;
  for (const img of await photos.all()) {
    await img.scrollIntoViewIfNeeded();
    if (await img.evaluate((el) => el.decode().then(() => el.naturalWidth > 0, () => false))) loaded++;
  }
  expect(loaded).toBe(52);
  expect(failed).toEqual([]);
  await expect(page.locator('#app svg')).toHaveCount(0);
});

test('TC-40 Планка й берпі мають по одному зображенню', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Вправи');
  await expect(card(page, 'Планка').locator('img')).toHaveCount(1);
  await expect(card(page, 'Берпі').locator('img')).toHaveCount(1);
  // берпі — колаж із кроками в одному файлі
  await expect(card(page, 'Берпі').locator('.sheet img')).toHaveAttribute('src', 'img/burpee.jpg');
});

test('TC-41 Список «Додати вправу»: 27 рядків, кнопка «+»', async ({ page }) => {
  await openApp(page);
  await goTab(page, 'Програма');
  await page.getByRole('button', { name: '+ Додати вправу' }).click();
  await expect(page.locator('.pk')).toHaveCount(27);
  await expect(page.locator('.pk .th img')).toHaveCount(27);
  await row(page, 'Планка').getByRole('button', { name: 'Додати: Планка' }).click();
  const added = row(page, 'Планка').getByRole('button', { name: 'Додано: Планка' });
  await expect(added).toBeDisabled();
  await expect(added).toHaveText('✓');
  await expect(card(page, 'Планка')).toBeVisible();
});

test('TC-42 Усі екрани відкриваються без помилок JavaScript', async ({ page }) => {
  // самі помилки ловить helpers.js — у цьому й у всіх інших тестах
  await openApp(page);
  await expect(page.locator('h1')).toHaveText('Fitness Tracker');
  await goTab(page, 'Заміри');
  await expect(page.locator('h1')).toHaveText('Заміри тіла');
  await goTab(page, 'Вправи');
  await expect(page.locator('h1')).toHaveText('Вправи');
  await goTab(page, 'Головна');
  await page.getByRole('button', { name: 'Підібрати індивідуальний план' }).click();
  await expect(page.locator('h1')).toHaveText('Індивідуальний план');
  await setField(page.getByLabel('Вік'), '20');
  await setField(page.getByLabel('Ріст, см'), '180');
  await setField(page.getByLabel('Вага, кг'), '75');
  await page.getByRole('button', { name: 'Скласти програму' }).click();
  await expect(page.locator('h1')).toHaveText('Моя програма');
  await expect(page.getByText('План готовий')).toBeVisible();
  await page.getByRole('button', { name: 'Почати тренування' }).click();
  await expect(page.locator('h1')).toHaveText('Понеділок');
});
