// Резервна копія: TC-36 … TC-38, TC-43.
const {
  test, expect, openApp, saved, goTab, card, row, createExercise, fakePhone, saveBackup, restoreBackup,
} = require('./helpers');

test.beforeEach(({ page }) => fakePhone(page));

const copy = (data) => ({ app: 'gym-tracker', v: 1, data });

test('TC-36 Файл копії містить власні вправи', async ({ page }) => {
  await openApp(page);
  await createExercise(page, 'Моя вправа', { group: 'Спина' });
  const file = await saveBackup(page);
  expect(file.app).toBe('gym-tracker');
  expect(file.data.cx).toHaveLength(1);
  expect(file.data.cx[0]).toMatchObject({ n: 'Моя вправа', g: 'Спина' });
  expect(file.data.p[0].id).toBe(file.data.cx[0].id);
});

test('TC-37 Хибні записи у файлі копії відкидаються або виправляються', async ({ page }) => {
  await openApp(page);
  await restoreBackup(page, copy({
    days: [{ id: 'd1', n: 'День 1' }],
    cd: 'd1',
    cx: [
      { id: 'u1', n: 'Моя вправа', g: 'Немає такої групи', t: 7 },
      { id: 'u2', n: '' }, // порожня назва
      { id: 'x3', n: 'Чужа вправа' }, // id власної вправи має починатися з «u»
    ],
    p: [
      { id: 'u1', s: 4, r: 12, day: 'd1' },
      { id: 'bench', s: 3, r: 10, day: 'd1' },
      { id: 'unknown', s: 3, r: 10, day: 'd1' }, // такої вправи немає
    ],
  }));
  const data = await saved(page);
  expect(data.cx).toHaveLength(1);
  expect(data.cx[0]).toMatchObject({ id: 'u1', n: 'Моя вправа', g: 'Груди', t: 0 });
  expect(data.p.map((x) => x.id)).toEqual(['u1', 'bench']);
  await goTab(page, 'Програма');
  await expect(card(page, 'Моя вправа')).toContainText('4×12');
});

test('TC-38 Дані відновлюються з копії', async ({ page }) => {
  await openApp(page);
  await createExercise(page, 'Моя вправа');
  const file = await saveBackup(page);

  // чистий застосунок, як після перевстановлення
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await goTab(page, 'Програма');
  await expect(card(page, 'Моя вправа')).toHaveCount(0);

  await restoreBackup(page, file);
  await goTab(page, 'Програма');
  await expect(card(page, 'Моя вправа')).toBeVisible();
  await goTab(page, 'Вправи');
  await expect(card(page, 'Моя вправа')).toBeVisible();
});

test('TC-43 Підходи видаленої власної вправи не зникають після відновлення', async ({ page }) => {
  await openApp(page);
  await createExercise(page, 'Моя вправа');

  // проводимо тренування з двома виконаними підходами
  await page.getByRole('button', { name: 'Почати тренування' }).click();
  await page.getByRole('button', { name: 'Підхід 1 виконано' }).click();
  await page.getByRole('button', { name: 'Підхід 2 виконано' }).click();
  await page.getByRole('button', { name: 'Завершити тренування' }).click();
  const before = (await saved(page)).log;

  // видаляємо вправу (список «Додати вправу» ще відкритий після створення)
  const del = row(page, 'Моя вправа').getByRole('button', { name: 'Видалити вправу' });
  await del.click();
  await del.click();
  await expect(row(page, 'Моя вправа')).toHaveCount(0);

  const file = await saveBackup(page);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await restoreBackup(page, file);

  expect((await saved(page)).log).toEqual(before);
  await page.locator('.cal .has').click();
  await expect(page.locator('.hist')).toContainText('Вправа (2)');
});
