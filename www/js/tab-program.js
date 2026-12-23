// Вкладка «Програма».
// ==================================================================
// БЛОК 7. ВКЛАДКА «ПРОГРАМА»
// Тут єдине місце редагування програми: дні тренувань, вправи, підходи, повтори, робоча вага.
// ==================================================================
// viewP() — розмітка вкладки «Програма» для поточного дня.
function viewP() {
  const items = S.p
    .map((it, i) => {
      if (it.day !== S.cd) return '';
      const x = EX.find((e) => e.id === it.id);
      return `<div class="card"><div class="row"><div><h3>${x.n}</h3><span
        class="tag">${x.mu}</span></div><span style="display:flex;gap:6px">${x.u ? `<button class="g" onclick="cxEditStart('${x.id}')"
        aria-label="Редагувати вправу">✎</button>` : ''}<button class="g" onclick="rmP(${i})"
        aria-label="Прибрати вправу">✕</button></span></div>
 <div class="sr" style="grid-template-columns:1fr 1fr 1fr"><label>Підходи<input type="number" min="1"
   inputmode="numeric" value="${it.s}"
   onchange="upP(${i},'s',this.value)"></label><label>${x.t == 2 ? 'Хвилини' : x.t ? 'Секунди' : 'Повторення'}<input
   type="number" min="1" inputmode="numeric" value="${it.r}"
   onchange="upP(${i},'r',this.value)"></label><label>Вага, кг<input type="number" min="0" step="0.5"
   inputmode="decimal" value="${it.w ?? ''}" placeholder="—"
   onchange="upW(${i},this.value)"></label></div><div class="big"
   style="margin-top:10px;font-size:32px">${it.s}×${it.r}${x.t == 2 ? ' хв' : x.t ? ' с' : ''}${it.w ? ` × ${it.w} кг` : ''}</div>
 <details><summary>Мій прогрес</summary>${prog(x.id)}</details><details><summary>Техніка
   виконання</summary>${fig(x)}<p class="mu" style="margin:0">${x.d}</p></details></div>`;
    })
    .join('');
  // кнопки «Почати тренування» і «+ Додати вправу» стоять угорі сторінки
  const top = `<div class="top2">${items ? `<button class="w"
    onclick="startS()">${S.ses &&
    S.ses.day == S.cd ? 'Продовжити тренування' : '▶ Почати тренування'}</button>` : ''}${pick ? '' : `<button
    class="w" onclick="pick=true;render()">+ Додати вправу</button>`}</div>`;
  return `<h1>Моя програма</h1>${note}${note ? bkNote() : ''}${top}${picker()}${dayBar(1)}${items ||
    '<p class="mu">У цьому дні ще немає вправ.</p>'}`;
}
// dayBar() — перемикач днів; з параметром 1 додає ще кнопку «+ День» та перейменування/видалення.
const dayBar = (ed) => {
  const c = S.days.find((d) => d.id === S.cd);
  return (
    `<div class="chips">${S.days.map((d) => `<button class="chip ${d.id === S.cd ? 'on' : ''}"
      onclick="S.cd='${d.id}';arm=false;save();render()">${esc(d.n)}</button>`).join('')}${ed ? '<button class="chip" onclick="addD()">+ День</button>' : ''}</div>` +
    (ed
      ? `<div class="card"><div class="sr" style="grid-template-columns:1fr auto"><label>Назва
        дня<input value="${esc(c.n)}" maxlength="30" onchange="renD(this.value)"></label><button
        class="g" ${S.days.length < 2 ? 'disabled' : ''} onclick="delD()">${arm ? 'Точно видалити?' : 'Видалити день'}</button></div></div>`
      : '')
  );
};
// pick, pg — стан вікна додавання вправи (відкрите / вибрана група).
let pick = false,
  pg = 'Усі';
// picker() — список вправ для додавання в поточний день (кнопка «+ Додати вправу» — у viewP).
const picker = () =>
  !pick
    ? ''
    : `<div class="card"><div class="row"><h3>Додати в
      «${esc(S.days.find((d) => d.id === S.cd).n)}»</h3><button class="g"
      onclick="pick=false;cxArm=null;render()">Готово</button></div>${cxForm()}<div class="chips">${['Усі',
      ...GO].map((g) => `<button class="chip ${g == pg ? 'on' : ''}"
      onclick="pg='${g}';render()">${g}</button>`).join('')}</div>${EX.filter(
        (x) => pg == 'Усі' || x.g == pg
      )
        .map((x) => {
          const a = S.p.some((p) => p.id === x.id && p.day === S.cd);
          return `<div class="pk"><div class="th">${thumb(x)}</div><div class="pi"><b>${x.n}</b>${
            x.u ? ' <span class="tag">своя</span>' : ''
          }<small>${x.mu}</small>${
            x.u
              ? `<div class="pt"><button class="g pe" onclick="cxEditStart('${x.id}')"
            aria-label="Редагувати вправу">✎</button><button class="g pe" onclick="delCx('${x.id}')"
            aria-label="Видалити вправу">${cxArm == x.id ? 'Видалити?' : '✕'}</button></div>`
              : ''
          }</div><button class="pa${a ? ' g' : ''}" ${a ? 'disabled' : ''} onclick="addP('${x.id}')"
            aria-label="${a ? 'Додано' : 'Додати'}: ${x.n}">${a ? '✓' : '+'}</button></div>`;
        })
        .join('')}</div>`;
// addD / renD / delD — додати, перейменувати та видалити день (видалення з підтвердженням).
function addD() {
  const id = 'd' + Date.now();
  S.days.push({ id, n: 'День ' + (S.days.length + 1) });
  S.cd = id;
  arm = false;
  save();
  render();
}
function renD(v) {
  v = v.trim().slice(0, 30);
  if (!v) toast('Назва дня не може бути порожньою.');
  else S.days.find((d) => d.id === S.cd).n = v;
  save();
  render();
}
function delD() {
  if (S.days.length < 2) return;
  if (!arm) {
    arm = true;
    render();
    return;
  }
  arm = false;
  S.p = S.p.filter((x) => x.day !== S.cd);
  S.days = S.days.filter((d) => d.id !== S.cd);
  S.cd = S.days[0].id;
  save();
  render();
}
// upW() — змінити робочу вагу вправи в програмі.
function upW(i, v) {
  const c = chkN(v, LIM.lw, 'Вага');
  if (c.e) {
    toast(c.e);
    render();
    return;
  }
  if (c.v == null) delete S.p[i].w;
  else S.p[i].w = Math.round(c.v * 10) / 10;
  save();
  render();
}
// addP() — додати вправу в день (3 підходи; для вправ на час — 30 с або 20 хв).
function addP(id) {
  if (!S.p.some((x) => x.id === id && x.day === S.cd))
    S.p.push({ id, s: 3, r: { 1: 30, 2: 20 }[EX.find((e) => e.id === id).t] || 10, day: S.cd });
  save();
  render();
}
// rmP() — прибрати вправу з програми після підтвердження.
function rmP(i) {
  const it = S.p[i];
  if (!it) return;
  const e = EX.find((x) => x.id === it.id);
  askDel('Прибрати вправу?', '«' + (e ? e.n : 'Вправа') + '» зникне з програми цього дня.', () => {
    S.p = S.p.filter((x) => x !== it);
    save();
    render();
  });
}
// upP() — змінити кількість підходів або повторень.
function upP(i, k, v) {
  const it = S.p[i],
    [lim, name] = k == 's' ? [LIM.s, 'Підходи'] : repLim(EX.find((e) => e.id === it.id)),
    c = chkN(v, lim, name);
  if (c.e || c.v == null) {
    toast(c.e || name + ': введіть число.');
    render();
    return;
  }
  it[k] = Math.round(c.v);
  save();
  render();
}
