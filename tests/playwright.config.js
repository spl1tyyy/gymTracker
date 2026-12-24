// Налаштування автотестів: Chromium з розміром екрана телефона.
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: '.',
  fullyParallel: true,
  // list — рядок на кожен тест; count-reporter.js — підсумок з кількістю перевірок
  reporter: [['list'], ['./count-reporter.js']],
  use: {
    browserName: 'chromium',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'uk-UA',
    timezoneId: 'Europe/Kyiv',
  },
});
