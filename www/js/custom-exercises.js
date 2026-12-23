// Свої вправи: створення, зберігання, видалення.
// ==================================================================
// БЛОК 13. СВОЇ ВПРАВИ
// Користувач може створити й відредагувати власну вправу (назва, група, тип, опис). Вони зберігаються в S.cx,
// додаються до загального каталогу EX і працюють у програмі, тренуванні, прогресі та копії даних.
// Форма створення та редагування знаходиться у списку «Додати вправу» (вкладка «Програма»).
// ==================================================================
// cxOpen — форма створення відкрита; cxArm — id вправи, яку збираємось видалити (друге натискання);
// cxEdit — id вправи, яку редагуємо (null — створюємо нову).
let cxOpen = false,
  cxArm = null,
  cxEdit = null;
// CXT — що рахуємо в підходах: повторення (за замовчуванням), секунди чи хвилини.
const CXT = [
  ['', 'Повторення'],
  ['1', 'Секунди'],
  ['2', 'Хвилини'],
];
// syncCx() — переносить власні вправи (S.cx) у загальний каталог EX.
// Тексти екрануються, бо потім вставляються в HTML. Власні вправи позначені u:1.
function syncCx() {
  const h = (s) =>
    String(s || '').replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]
    );
  for (let i = EX.length - 1; i >= 0; i--) if (EX[i].u) EX.splice(i, 1);
  S.cx.forEach((c) => {
    const x = {
      id: c.id,
      u: 1,
      n: h(c.n),
      g: c.g,
      mu: 'Власна вправа',
      d: h(c.d) || 'Власна вправа.',
    };
    if (c.t) x.t = c.t;
    EX.push(x);
  });
  EX.sort((a, b) => GO.indexOf(a.g) - GO.indexOf(b.g));
}
// cxForm() — кнопка «Створити свою вправу» або сама форма (створення чи редагування).
const cxForm = () => {
  if (!cxOpen)
    return '<button class="w g" onclick="cxOpen=true;cxEdit=null;render()">+ Створити свою вправу</button>';
  const c = S.cx.find((x) => x.id == cxEdit),
    gsel = c ? c.g : pg == 'Усі' ? GO[0] : pg;
  return `<div class="card" style="background:var(--fig)"><h3>${c ? 'Редагувати вправу' : 'Своя вправа'}</h3>
      <label>Назва<input id="cxn" maxlength="40" placeholder="Наприклад, Жим у Сміті"
        value="${c ? esc(c.n) : ''}"></label>
      <div class="grid"><label>Група м’язів<select id="cxg">${GO.map(
        (g) => `<option ${g == gsel ? 'selected' : ''}>${g}</option>`
      ).join('')}</select></label><label>Що рахуємо<select id="cxt">${CXT.map(
        (t) =>
          `<option value="${t[0]}" ${c && (c.t || '') == t[0] ? 'selected' : ''}>${t[1]}</option>`
      ).join('')}</select></label></div>
      <label>Опис техніки (необов’язково)<input id="cxd" maxlength="300"
        value="${c ? esc(c.d) : ''}"></label>
      <p class="dn" id="cxm" style="margin:8px 0 0"></p>
      <div class="grid" style="margin-top:10px"><button onclick="addCx()">Зберегти</button><button
        class="g" onclick="cxOpen=false;cxEdit=null;render()">Скасувати</button></div></div>`;
};
// cxEditStart() — відкриває форму з даними вправи для редагування (разом зі списком «Додати вправу»).
function cxEditStart(id) {
  cxEdit = id;
  cxOpen = true;
  cxArm = null;
  pick = true;
  render();
  const e = $('#cxn');
  if (e) e.scrollIntoView({ block: 'center' });
}
// addCx() — зберігає вправу з форми: створює нову (і додає в поточний день) або оновлює відредаговану.
function addCx() {
  const n = $('#cxn').value.trim().slice(0, 40),
    bad = !n
      ? 'Введіть назву вправи.'
      : !/[\p{L}\p{N}]/u.test(n)
        ? 'Назва має містити літери або цифри.'
        : EX.some((x) => x.id != cxEdit && x.n.toLowerCase() == esc(n).toLowerCase())
          ? 'Вправа з такою назвою вже є.'
          : '';
  if (bad) {
    $('#cxm').textContent = bad;
    $('#cxn').focus();
    return;
  }
  const g = $('#cxg').value,
    t = +$('#cxt').value,
    f = {
      n,
      g: GO.includes(g) ? g : GO[0],
      t: t == 1 || t == 2 ? t : 0,
      d: $('#cxd').value.trim().slice(0, 300),
    },
    old = S.cx.find((c) => c.id == cxEdit);
  if (old) {
    // якщо змінився тип (повтори / секунди / хвилини) — у програмі ставимо відповідне стандартне число
    if ((old.t || 0) != f.t)
      S.p.forEach((p) => {
        if (p.id == old.id) p.r = { 1: 30, 2: 20 }[f.t] || 10;
      });
    Object.assign(old, f);
    syncCx();
    cxOpen = false;
    cxEdit = null;
    save();
    render();
    return;
  }
  const id = 'u' + Date.now().toString(36);
  S.cx.push({ id, ...f });
  syncCx();
  cxOpen = false;
  addP(id);
}
// delCx() — видаляє власну вправу (з підтвердженням) і прибирає її з програми. Журнал лишається.
function delCx(id) {
  if (cxArm != id) {
    cxArm = id;
    render();
    return;
  }
  cxArm = null;
  S.cx = S.cx.filter((c) => c.id != id);
  S.p = S.p.filter((p) => p.id != id);
  if (S.ses) {
    S.ses.ex = S.ses.ex.filter((x) => x.id != id);
    if (!S.ses.ex.length) S.ses = null;
  }
  syncCx();
  save();
  render();
}
