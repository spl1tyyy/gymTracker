// Календар і серії днів: TC-14, TC-30 … TC-35.
// Годинник браузера зупинено на 16.12.2026, тому результат не залежить від дня запуску.
const { test, expect, openApp } = require('./helpers');

test.beforeEach(({ page }) => page.clock.setFixedTime(new Date('2026-12-16T12:00:00+02:00')));

// journal() — журнал з одним тренуванням (планка, 2 підходи) на кожну дату.
const journal = (...dates) => ({
  log: dates.map((d) => ({
    id: d, d, day: 'd1', ex: [{ id: 'plank', sets: [{ w: 0, r: 30 }, { w: 0, r: 30 }] }],
  })),
});
// stat() — число над підписом лічильника.
const stat = (page, label) =>
  page.locator('.stats > div').filter({ hasText: label }).locator('.n');

test('TC-14 Серія триває або перервана', async ({ page, context }) => {
  await openApp(page, journal('2026-12-14', '2026-12-15'));
  await expect(stat(page, 'Серія днів')).toHaveText('2 🔥');

  const other = await context.newPage();
  await other.clock.setFixedTime(new Date('2026-12-17T12:00:00+02:00'));
  await openApp(other); // ті самі дані, але минув ще один день без тренування
  await expect(stat(other, 'Серія днів')).toHaveText('0');
});

test('TC-30 Три тренування поспіль: серія 3, рекорд 3', async ({ page }) => {
  await openApp(page, journal('2026-12-14', '2026-12-15', '2026-12-16'));
  await expect(stat(page, 'Серія днів')).toHaveText('3 🔥');
  await expect(stat(page, 'Рекорд серії')).toHaveText('3');
});

test('TC-31 Дні з тренуваннями підсвічені, підсумок дня показує вправи', async ({ page }) => {
  await openApp(page, journal('2026-12-03', '2026-12-10'));
  await expect(page.locator('.cal .has')).toHaveText(['3', '10']);
  await expect(page.getByText('Тренувань у цьому місяці: 2')).toBeVisible();
  await page.getByRole('button', { name: '10 грудня, було тренування' }).click();
  await expect(page.locator('.hist')).toContainText('10 грудня, четвер');
  await expect(page.locator('.hist')).toContainText('Планка (2)');
});

test('TC-32 Перемикання місяців: у майбутнє перейти не можна', async ({ page }) => {
  await openApp(page);
  const month = page.locator('.cm');
  const next = page.getByRole('button', { name: 'Наступний місяць' });
  await expect(month).toHaveText('Грудень 2026');
  await expect(next).toBeDisabled();
  await page.getByRole('button', { name: 'Попередній місяць' }).click();
  await expect(month).toHaveText('Листопад 2026');
  await next.click();
  await expect(month).toHaveText('Грудень 2026');
  await expect(next).toBeDisabled();
});

test('TC-33 Без тренувань усі лічильники дорівнюють 0', async ({ page }) => {
  await openApp(page);
  await expect(page.locator('.stats .n')).toHaveText(['0', '0', '0']);
  await expect(page.getByText('Тренувань у цьому місяці: 0')).toBeVisible();
});

test('TC-34 Останнє тренування вчора: серія жива', async ({ page }) => {
  await openApp(page, journal('2026-12-15'));
  await expect(stat(page, 'Серія днів')).toHaveText('1 🔥');
});

test('TC-35 Пропущено вчора й сьогодні: серія перервана', async ({ page }) => {
  await openApp(page, journal('2026-12-13', '2026-12-14'));
  await expect(stat(page, 'Серія днів')).toHaveText('0');
  await expect(stat(page, 'Рекорд серії')).toHaveText('2');
});
