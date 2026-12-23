# Fitness Tracker: збірка Android-застосунку (APK)

Це та сама програма, упакована через Capacitor. Дані зберігаються на телефоні.
Хмарне збереження акаунта тут не працює, тому час від часу користуйтеся карткою «Копія даних» на головній.

## Що має лежати в репозиторії (корінь)
- `.github/workflows/android.yml`: інструкція збірки (папка прихована, див. нижче);
- `assets/`: іконка застосунку (3 файли);
- `www/`: сама програма, разом з `img` (фото вправ) і `fonts`;
- `capacitor.config.json`, `package.json`, `README.md`.

## Збірка APK через GitHub Actions
1. Створіть репозиторій на github.com (гілка `main`) і завантажте в нього **вміст** цієї папки: файли й папки лежать у корені, а не всередині ще однієї папки.
2. Перевірте, що є `.github/workflows/android.yml`. Якщо прихована папка `.github` не завантажилась: Add file > Create new file, введіть ім’я `.github/workflows/android.yml` і вставте вміст файлу `android.yml` з архіву.
3. Вкладка Actions > «Build Android APK» > Run workflow (або просто зробіть коміт).
4. Через 5–10 хвилин відкрийте завершений запуск і завантажте файл `fitness-tracker-apk`: там лежить `app-debug.apk`.
5. Перекиньте APK на телефон, відкрийте його і дозвольте встановлення з цього джерела.
   Якщо раніше вже була встановлена інша збірка і з’являється помилка «Застосунок не встановлено», спершу видаліть стару.

## Ярлик і назва
- Назва під іконкою: `appName` у `capacitor.config.json` («Fitness Tracker»).
- Іконка: `assets/icon-only.png`, `icon-foreground.png`, `icon-background.png` (1024×1024). Під час збірки крок `capacitor-assets generate` сам створює всі розміри. Головне розміщуйте ближче до центру: Android обрізає краї.

## Фото вправ
Лежать у `www/img/` (по два на вправу). Джерело: free-exercise-db (суспільне надбання, ліцензія Unlicense).

## Збірка на комп’ютері (необов’язково)
Потрібні Node.js 20, Java 21 та Android Studio.

    npm install
    npx cap add android
    npx capacitor-assets generate --android
    npx cap sync android
    npx cap open android

У Android Studio: Build > Build APK(s). Це debug-збірка для особистого використання; для Google Play потрібен підписаний release-пакет.
