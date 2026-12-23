// Спільний стан, збереження (localStorage + хмара акаунта) та допоміжні функції.
// ==================================================================
// БЛОК 1. ДАНІ ЗАСТОСУНКУ ТА ЛОКАЛЬНЕ ЗБЕРЕЖЕННЯ
// Тут оголошується стан (S) і змінні інтерфейсу, дані завантажуються
// з пам’яті браузера, а save() записує їх назад.
// ==================================================================
// $('#id') — коротка заміна document.querySelector.
const $ = (s) => document.querySelector(s);
// S — уся інформація користувача: заміри (m), програма (p), дні (days),
// поточний день (cd), профіль для плану (prof), журнал тренувань (log), активне тренування (ses),
// власні вправи (cx).
// Решта змінних — стан інтерфейсу: tab = відкрита вкладка, metric = вибраний замір, grp = фільтр
// груп,
// arm = «підтвердження видалення дня», err/note = повідомлення.
let S = { m: [], p: [], days: [], cd: null, prof: {}, log: [], ses: null, cx: [] },
  tab = 'h',
  metric = 'w',
  grp = 'Усі',
  arm = false,
  err = '',
  note = '';
// Завантаження збережених даних із пам’яті браузера (ключ gym1).
try {
  const r = localStorage.getItem('gym1');
  if (r) S = Object.assign(S, JSON.parse(r));
} catch (e) {}
// Страхування: хоча б один день, поточний день існує, у кожної вправи є день, у профілі є
// значення за замовчуванням.
if (!Array.isArray(S.cx)) S.cx = [];
if (!S.days.length) S.days = [{ id: 'd1', n: 'День 1' }];
if (!S.days.some((d) => d.id === S.cd)) S.cd = S.days[0].id;
S.p.forEach((it) => {
  if (!it.day) it.day = S.days[0].id;
});
S.prof = Object.assign(
  {
    sex: 'Чоловік',
    exp: 'Новачок',
    goal: 'Підтримка форми',
    days: 3,
    mode: 'Додати до поточної програми',
  },
  S.prof || {}
);
// save() — зберегти стан у браузері та поставити його в чергу на збереження в акаунті.
const save = () => {
  try {
    localStorage.setItem('gym1', JSON.stringify(S));
  } catch (e) {}
  cloudQ();
};
// ==================================================================
// БЛОК 2. ХМАРНЕ ЗБЕРЕЖЕННЯ В АКАУНТІ
// Дублює дані в приватну базу акаунта, щоб вони не зникали при очищенні браузера.
// Запис відкладається на 0,9 с (cloudQ), щоб не зберігати після кожного натискання.
// ==================================================================
// Хмарне збереження: приватна база акаунта (працює, лише коли надано доступ), localStorage
// лишається резервом.
// Стан синхронізації (sync): local / cloud / err; DB, UID — підключення до бази; pushed —
// тренування, які вже записані.
let sync = 'local',
  DB = null,
  UID = null,
  tmr = null,
  purge = false,
  bk = { msg: '', pend: null, text: '' };
const pushed = new Set();
// syncMsg() — напис про те, де зберігаються дані (внизу головної).
const syncMsg = () =>
  `<p class="mu" style="text-align:center;margin:18px 0
    0">${{ cloud: '☁ Дані збережено в акаунті і не зникнуть при очищенні браузера',
    err: 'Не вдалося зберегти в акаунт. Дані поки лишаються на цьому пристрої',
    local: 'Дані зберігаються лише на цьому пристрої' }[sync]}</p>`;
// setSync() — змінює стан синхронізації й оновлює головну сторінку.
function setSync(v) {
  if (sync != v) {
    sync = v;
    if (tab == 'h') render();
  }
}
// cloudQ() — планує запис у хмару через 0,9 с після останньої зміни.
function cloudQ() {
  if (!DB) return;
  clearTimeout(tmr);
  tmr = setTimeout(cloudW, 900);
}
// cloudW() — записує дані в хмару: основний документ, потім нові тренування з журналу.
async function cloudW() {
  try {
    // 1) основний документ: заміри, програма, дні, профіль, активне тренування, власні вправи
    const base = DB.doc('data/users/' + UID + '/core');
    await base.set({
      m: S.m,
      p: S.p,
      days: S.days,
      cd: S.cd,
      prof: S.prof,
      ses: S.ses,
      cx: S.cx,
    });
    // 2) після відновлення з файлу видаляємо з хмари тренування, яких уже немає
    if (purge) {
      const col = base.collection('log'),
        keep = new Set(S.log.map((l) => l.id));
      for (const d of (await col.get()).docs) if (!keep.has(d.id)) await col.doc(d.id).delete();
      purge = false;
    }
    // 3) дописуємо в хмару тренування, яких там ще немає
    for (const l of S.log) {
      if (!pushed.has(l.id)) {
        await base.collection('log').doc(l.id).set(l);
        pushed.add(l.id);
      }
    }
    setSync('cloud');
  } catch (e) {
    setSync('err');
  }
}
// cloudInit() — при відкритті застосунку підтягує дані з акаунта. Якщо там порожньо — створює
// перший запис із локальних даних.
async function cloudInit() {
  try {
    // перевірка, чи доступне хмарне сховище (інакше працюємо лише локально)
    if (!(window.cloudApi && cloudApi.use)) return;
    const [db, user] = await Promise.all([cloudApi.use('db'), cloudApi.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const base = db.doc('data/users/' + id + '/core');
    let snap, logs;
    // до 3 спроб отримати свіжі дані (не з кешу)
    for (let i = 0; i < 3; i++) {
      snap = await base.get();
      logs = await base.collection('log').get();
      if (!snap.metadata.fromCache) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
    if (snap.metadata.fromCache) return;
    DB = db;
    UID = id;
    // дані в акаунті вже є: замінюємо ними локальні та оновлюємо екран
    if (snap.exists) {
      const c = JSON.parse(JSON.stringify(snap.data()));
      S.m = c.m || [];
      S.p = c.p || [];
      if (c.days && c.days.length) S.days = c.days;
      S.cd = c.cd || S.cd;
      S.prof = Object.assign(S.prof, c.prof || {});
      S.ses = c.ses || null;
      S.cx = c.cx || S.cx || [];
      syncCx();
      S.log = logs.docs
        .map((d) => JSON.parse(JSON.stringify(d.data())))
        .sort((a, b) => (a.id < b.id ? -1 : 1));
      S.log.forEach((l) => pushed.add(l.id));
      if (!S.days.some((d) => d.id == S.cd)) S.cd = S.days[0].id;
      try {
        localStorage.setItem('gym1', JSON.stringify(S));
      } catch (e) {}
      setSync('cloud');
      render();
    } else {
      await cloudW();
      render();
    }
  } catch (e) {
    setSync('err');
  }
}
// ==================================================================
// БЛОК 5. ДОПОМІЖНІ ФУНКЦІЇ
// Невеликі інструменти, якими користуються всі вкладки.
// ==================================================================
// fmt() — дата з 2025-01-31 у вигляд 31.01.2025.
const fmt = (d) => {
  const a = d.split('-');
  return a[2] + '.' + a[1] + '.' + a[0];
};
// num() — перетворює введений текст на число (приймає кому), інакше повертає null.
const num = (v) => {
  v = parseFloat(String(v).replace(',', '.'));
  return isNaN(v) ? null : v;
};
// esc() — безпечно вставляє текст у HTML (екранує спецсимволи).
const esc = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
