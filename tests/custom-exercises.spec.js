// Власні вправи та їх редагування: TC-12, TC-13, TC-16 … TC-29.
const { test, expect, openApp, saved, goTab, card, row, createExercise } = require('./helpers');

// Готові дані: одна власна вправа, уже додана в програму.
const MY = {
  days: [{ id: 'd1', n: 'День 1' }],
  cd: 'd1',
  cx: [{ id: 'u1', n: 'Моя вправа', g: 'Спина', t: 0, d: 'Мій опис' }],
  p: [{ id: 'u1', s: 3, r: 10, day: 'd1' }],
};
const openList = async (page) => {
  await goTab(page, 'Програма');
  await page.getByRole('button', { name: '+ Додати вправу' }).click();
};
const openEdit = async (page) => {
  await openList(page);
  await row(page, 'Моя вправа').getByRole('button', { name: 'Редагувати вправу' }).click();
};
const saveForm = (page) => page.getByRole('button', { name: 'Зберегти', exact: true }).click();

test('TC-12 Назва «!!!» і дубль назви відхиляються', async ({ page }) => {
  await openApp(page);
  await createExercise(page, '!!!');
  await expect(page.locator('#cxm')).toHaveText('Назва має містити літери або цифри.');
  await page.locator('#cxn').fill('планка');
  await saveForm(page);
  await expect(page.locator('#cxm')).toHaveText('Вправа з такою назвою вже є.');
  await page.locator('#cxn').fill('Моя планка');
  await saveForm(page);
  await expect(row(page, 'Моя планка')).toBeVisible();
  expect((await saved(page)).cx).toHaveLength(1);
});

test('TC-13 HTML-код у назві показується як текст', async ({ page }) => {
  const code = '<img src=x onerror=hacked=1>';
  await openApp(page);
  await createExercise(page, code);
  await expect(card(page, code)).toBeVisible();
  await goTab(page, 'Вправи');
  await expect(card(page, code)).toBeVisible();
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  expect(await page.evaluate(() => window.hacked)).toBeUndefined();
});

test('TC-16 Вправа з порожньою назвою не створюється', async ({ page }) => {
  await openApp(page);
  await createExercise(page, '   ');
  await expect(page.locator('#cxm')).toHaveText('Введіть назву вправи.');
  await expect(page.locator('.pk')).toHaveCount(27);
});

test('TC-17 Власна вправа зберігається, є в програмі й каталозі', async ({ page }) => {
  await openApp(page);
  await createExercise(page, 'Моя вправа', { group: 'Спина', type: 'Хвилини' });
  const data = await saved(page);
  expect(data.cx).toHaveLength(1);
  expect(data.cx[0]).toMatchObject({ n: 'Моя вправа', g: 'Спина', t: 2 });
  await expect(card(page, 'Моя вправа')).toBeVisible();
  await goTab(page, 'Вправи');
  await page.getByRole('button', { name: 'Спина', exact: true }).click();
  await expect(card(page, 'Моя вправа')).toBeVisible();
});

test('TC-18 Вправа на секунди отримує стандартні 30 с', async ({ page }) => {
  await openApp(page);
  await createExercise(page, 'Моя вправа', { type: 'Секунди' });
  await expect(card(page, 'Моя вправа').getByLabel('Секунди')).toHaveValue('30');
  await expect(card(page, 'Моя вправа')).toContainText('3×30 с');
});

test('TC-19 Тренування з власною вправою зберігається', async ({ page }) => {
  await openApp(page, MY);
  await goTab(page, 'Програма');
  await page.getByRole('button', { name: 'Почати тренування' }).click();
  await expect(card(page, 'Моя вправа')).toBeVisible();
  await page.getByRole('button', { name: 'Підхід 1 виконано' }).click();
  await page.getByRole('button', { name: 'Завершити тренування' }).click();
  await expect(page.getByText('Тренування збережено')).toBeVisible();
  const { log } = await saved(page);
  expect(log).toHaveLength(1);
  expect(log[0].ex[0].id).toBe('u1');
});

test('TC-20 Перше натискання «✕» лише просить підтвердження', async ({ page }) => {
  await openApp(page, MY);
  await openList(page);
  const del = row(page, 'Моя вправа').getByRole('button', { name: 'Видалити вправу' });
  await expect(del).toHaveText('✕');
  await del.click();
  await expect(del).toHaveText('Видалити?');
  expect((await saved(page)).cx).toHaveLength(1);
});

test('TC-21 Друге натискання прибирає вправу з каталогу й програми', async ({ page }) => {
  await openApp(page, MY);
  await openList(page);
  const del = row(page, 'Моя вправа').getByRole('button', { name: 'Видалити вправу' });
  await del.click();
  await del.click();
  await expect(row(page, 'Моя вправа')).toHaveCount(0);
  await expect(card(page, 'Моя вправа')).toHaveCount(0);
  const data = await saved(page);
  expect(data.cx).toEqual([]);
  expect(data.p).toEqual([]);
});

test('TC-22 Кнопка видалення є лише біля власних вправ', async ({ page }) => {
  await openApp(page, MY);
  await openList(page);
  await expect(page.locator('.pk')).toHaveCount(28);
  await expect(page.getByRole('button', { name: 'Видалити вправу' })).toHaveCount(1);
  await expect(row(page, 'Моя вправа').getByRole('button', { name: 'Видалити вправу' })).toBeVisible();
});

test('TC-23 Форма редагування заповнена збереженими значеннями', async ({ page }) => {
  await openApp(page, MY);
  await openEdit(page);
  await expect(page.locator('#cxn')).toHaveValue('Моя вправа');
  await expect(page.locator('#cxg')).toHaveValue('Спина');
  await expect(page.locator('#cxt')).toHaveValue('');
  await expect(page.locator('#cxd')).toHaveValue('Мій опис');
});

test('TC-24 Зміна назви, групи й типу оновлює наявну вправу', async ({ page }) => {
  await openApp(page, MY);
  await openEdit(page);
  await page.locator('#cxn').fill('Нова назва');
  await page.locator('#cxg').selectOption('Ноги');
  await page.locator('#cxt').selectOption('Хвилини');
  await saveForm(page);
  const { cx } = await saved(page);
  expect(cx).toHaveLength(1);
  expect(cx[0]).toMatchObject({ id: 'u1', n: 'Нова назва', g: 'Ноги', t: 2 });
  await goTab(page, 'Вправи');
  await expect(card(page, 'Нова назва')).toContainText('Ноги');
  await expect(card(page, 'Моя вправа')).toHaveCount(0);
});

test('TC-25 Зміна типу на «секунди» ставить 30 с у програмі', async ({ page }) => {
  await openApp(page, MY);
  await openEdit(page);
  await page.locator('#cxt').selectOption('Секунди');
  await saveForm(page);
  await expect(card(page, 'Моя вправа').getByLabel('Секунди')).toHaveValue('30');
  expect((await saved(page)).p[0].r).toBe(30);
});

test('TC-26 Форма редагування відкривається з картки програми', async ({ page }) => {
  await openApp(page, MY);
  await goTab(page, 'Програма');
  await card(page, 'Моя вправа').getByRole('button', { name: 'Редагувати вправу' }).click();
  await expect(page.getByRole('heading', { name: 'Редагувати вправу' })).toBeVisible();
  await expect(page.locator('#cxn')).toHaveValue('Моя вправа');
});

test('TC-27 Редагування з порожньою назвою не зберігається', async ({ page }) => {
  await openApp(page, MY);
  await openEdit(page);
  await page.locator('#cxn').fill('');
  await saveForm(page);
  await expect(page.locator('#cxm')).toHaveText('Введіть назву вправи.');
  expect((await saved(page)).cx[0].n).toBe('Моя вправа');
});

test('TC-28 Скасування редагування нічого не змінює', async ({ page }) => {
  await openApp(page, MY);
  await openEdit(page);
  await page.locator('#cxn').fill('Інша назва');
  await page.locator('#cxt').selectOption('Секунди');
  await page.getByRole('button', { name: 'Скасувати' }).click();
  await expect(page.locator('#cxn')).toHaveCount(0);
  await expect(row(page, 'Моя вправа')).toBeVisible();
  expect((await saved(page)).cx).toEqual(MY.cx);
});

test('TC-29 Після редагування форма нової вправи порожня', async ({ page }) => {
  await openApp(page, MY);
  await openEdit(page);
  await saveForm(page);
  await page.getByRole('button', { name: '+ Створити свою вправу' }).click();
  await expect(page.locator('#cxn')).toHaveValue('');
  await expect(page.locator('#cxd')).toHaveValue('');
  await page.locator('#cxn').fill('Друга вправа');
  await saveForm(page);
  expect((await saved(page)).cx.map((c) => c.n)).toEqual(['Моя вправа', 'Друга вправа']);
});
