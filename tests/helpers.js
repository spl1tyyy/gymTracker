// Спільні функції для всіх тестів.
const path = require('path');
const { pathToFileURL } = require('url');
const { test: base, expect } = require('@playwright/test');

const APP = pathToFileURL(path.join(__dirname, '..', 'www', 'index.html')).href;

// Кожен тест додатково перевіряє, що під час сценарію не було помилок JavaScript у консолі.
const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await use(page);
    expect(errors, 'помилки JavaScript у консолі').toEqual([]);
  },
});

// openApp() — відкриває застосунок. data — початкові дані (як у localStorage, ключ gym1).
// Дані записуються лише один раз, щоб перезавантаження сторінки їх не скидало.
async function openApp(page, data) {
  if (data)
    await page.addInitScript((d) => {
      if (!localStorage.getItem('gym1')) localStorage.setItem('gym1', JSON.stringify(d));
    }, data);
  await page.goto(APP);
}

// saved() — те, що застосунок зберіг у пам’яті пристрою.
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('gym1')));

// goTab() — перейти на вкладку через нижнє меню.
const goTab = (page, name) => page.locator('#nav button', { hasText: name }).click();

// setField() — ввести значення й вийти з поля (застосунок перевіряє його після виходу).
async function setField(field, value) {
  await field.fill(value);
  await field.blur();
}

// card() — картка вправи з указаною назвою; row() — рядок у списку «Додати вправу».
const card = (page, name) =>
  page.locator('.card').filter({ has: page.getByRole('heading', { name, exact: true }) });
const row = (page, name) =>
  page.locator('.pk').filter({ has: page.locator('.pi > b').getByText(name, { exact: true }) });

// createExercise() — створити власну вправу через форму на вкладці «Програма».
async function createExercise(page, name, { group = 'Груди', type = 'Повторення' } = {}) {
  await goTab(page, 'Програма');
  const add = page.getByRole('button', { name: '+ Додати вправу' });
  if (await add.isVisible()) await add.click();
  await page.getByRole('button', { name: '+ Створити свою вправу' }).click();
  await page.locator('#cxn').fill(name);
  await page.locator('#cxg').selectOption(group);
  await page.locator('#cxt').selectOption(type);
  await page.getByRole('button', { name: 'Зберегти', exact: true }).click();
}

// fakePhone() — підміняє плагіни Android: замість меню «Поділитися» файл копії
// потрапляє у window.savedFile, звідки тест його читає.
const fakePhone = (page) =>
  page.addInitScript(() => {
    window.Capacitor = {
      Plugins: {
        App: { addListener() {}, minimizeApp() {} },
        Filesystem: {
          async writeFile(file) {
            window.savedFile = file;
            return { uri: 'file:///' + file.path };
          },
        },
        Share: { async share() {} },
      },
    };
  });

// saveBackup() — натиснути «Зберегти копію» і повернути вміст файлу.
async function saveBackup(page) {
  await goTab(page, 'Головна');
  await page.getByRole('button', { name: 'Зберегти копію' }).click();
  await expect(page.getByText('Копію підготовлено')).toBeVisible();
  return page.evaluate(() => JSON.parse(window.savedFile.data));
}

// restoreBackup() — вибрати файл копії та підтвердити заміну даних.
async function restoreBackup(page, backup) {
  await goTab(page, 'Головна');
  await page.locator('#imp').setInputFiles({
    name: 'copy.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page.getByRole('button', { name: 'Замінити' }).click();
  await expect(page.getByText('Дані відновлено з файлу.')).toBeVisible();
}

module.exports = {
  test, expect, openApp, saved, goTab, setField, card, row,
  createExercise, fakePhone, saveBackup, restoreBackup,
};
