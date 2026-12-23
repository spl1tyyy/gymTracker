// Перевірка введених даних.
// ==================================================================
// БЛОК 16. ПЕРЕВІРКА ВВЕДЕНИХ ДАНИХ
// Допустимі межі значень, суворий розбір чисел і підказки про помилки (toast).
// ==================================================================
// LIM — допустимі межі: [мінімум, максимум, одиниця].
const LIM = {
  w: [30, 300, 'кг'], // вага тіла
  c: [50, 200, 'см'], // груди
  t: [40, 200, 'см'], // талія
  h: [50, 200, 'см'], // стегна
  s: [1, 20], // підходи
  reps: [1, 100], // повторення
  sec: [1, 3600, 'с'], // секунди
  min: [1, 300, 'хв'], // хвилини
  lw: [0, 500, 'кг'], // вага снаряда
};
// parseN() — суворий розбір числа: порожньо → null, не число → NaN (кома теж підходить).
const parseN = (v) => {
  v = String(v ?? '')
    .trim()
    .replace(',', '.');
  return v === '' ? null : /^\d+(\.\d+)?$/.test(v) ? +v : NaN;
};
// chkN() — перевіряє число в межах lim: повертає { v } (null, якщо порожньо) або { e: текст помилки }.
function chkN(raw, lim, name) {
  const n = parseN(raw);
  if (n === null) return { v: null };
  if (Number.isNaN(n)) return { e: name + ': введіть число без літер і мінуса.' };
  if (n < lim[0] || n > lim[1])
    return { e: `${name}: від ${lim[0]} до ${lim[1]}${lim[2] ? ' ' + lim[2] : ''}.` };
  return { v: n };
}
// repLim() — межі й назва поля «повторення» залежно від типу вправи.
const repLim = (x) =>
  x.t == 2 ? [LIM.min, 'Хвилини'] : x.t ? [LIM.sec, 'Секунди'] : [LIM.reps, 'Повторення'];
// okDate() — дата в форматі РРРР-ММ-ДД, не раніше 2000 року і не пізніше за сьогодні.
const okDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= '2000-01-01' && d <= today();
// toast() — коротке повідомлення про помилку внизу екрана.
let toastT;
function toast(msg) {
  let t = $('#toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.setAttribute('role', 'alert');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 3200);
}
// askDel() — вікно підтвердження видалення (системний confirm() у вбудованому вікні не працює).
// Фокус стоїть на «Скасувати», тому випадкове Enter нічого не видаляє.
let dlgFn = null;
function askDel(title, text, fn) {
  let o = $('#dlg');
  if (!o) {
    o = document.createElement('div');
    o.id = 'dlg';
    o.onclick = (e) => {
      if (e.target === o) dlgNo();
    };
    document.body.appendChild(o);
  }
  dlgFn = fn;
  o.innerHTML = `<div class="box" role="alertdialog" aria-modal="true" aria-labelledby="dlgT"
    aria-describedby="dlgP"><h3 id="dlgT">${title}</h3><p id="dlgP">${text}</p><div class="bt"><button
    class="g" id="dlgNo" onclick="dlgNo()">Скасувати</button><button class="dg"
    onclick="dlgYes()">Видалити</button></div></div>`;
  o.classList.add('on');
  $('#dlgNo').focus();
}
// dlgNo() — закриває вікно без видалення.
function dlgNo() {
  const o = $('#dlg');
  if (o) o.classList.remove('on');
  dlgFn = null;
}
// dlgYes() — закриває вікно і виконує відкладене видалення.
function dlgYes() {
  const f = dlgFn;
  dlgNo();
  if (f) f();
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') dlgNo();
});
