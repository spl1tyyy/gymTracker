// Вкладка «Заміри».
// ==================================================================
// БЛОК 3. ДОВІДНИКИ ТА КАТАЛОГ ВПРАВ
// Назви замірів, список вправ з описом техніки, групи м’язів.
// ==================================================================
// MET — типи замірів: [назва, одиниця].
const MET = { w: ['Вага', 'кг'], c: ['Груди', 'см'], t: ['Талія', 'см'], h: ['Стегна', 'см'] };
// ==================================================================
// БЛОК 6. ВКЛАДКА «ЗАМІРИ»
// Форма внесення замірів, зведення «зараз / за тиждень / з початку», графік та історія.
// ==================================================================
// chart() — малює лінійний графік вибраного заміру.
function chart(k) {
  const d = S.m.filter((r) => r[k] != null).sort((a, b) => (a.d < b.d ? -1 : 1));
  if (d.length < 2)
    return '<p class="mu">Додайте щонайменше два заміри, і тут з’явиться графік.</p>';
  const v = d.map((r) => r[k]),
    mn = Math.min(...v),
    mx = Math.max(...v),
    sp = mx - mn || 1,
    W = 300,
    H = 140;
  const X = (i) => 24 + (i * (W - 48)) / (d.length - 1),
    Y = (x) => H - 26 - ((x - mn) / sp) * (H - 56);
  const pts = d.map((r, i) => X(i) + ',' + Y(r[k])).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%" role="img"
    aria-label="Графік: ${MET[k][0]}"><polyline points="${pts}" fill="none" stroke="var(--ac)"
    stroke-width="3" stroke-linejoin="round"/>${d.map((r, i) => `<circle cx="${X(i)}" cy="${Y(r[k])}"
    r="4" fill="var(--ac)"/><text x="${X(i)}" y="${Y(r[k]) - 9}" font-size="10" text-anchor="middle"
    fill="var(--tx)">${r[k]}</text>`).join('')}<text x="${X(0)}" y="${H - 6}" font-size="10"
    text-anchor="middle" fill="var(--mu)">${fmt(d[0].d).slice(0, 5)}</text><text x="${X(d.length - 1)}"
    y="${H - 6}" font-size="10" text-anchor="middle" fill="var(--mu)">${fmt(d[d.length - 1].d).slice(0,
    5)}</text></svg>`;
}
// summary() — поточне значення заміру та його зміна за тиждень і з початку.
function summary(k) {
  const d = S.m.filter((r) => r[k] != null).sort((a, b) => (a.d < b.d ? -1 : 1));
  if (!d.length) return '<p class="mu">Ще немає замірів. Внесіть перший вище.</p>';
  const last = d[d.length - 1][k],
    u = MET[k][1];
  const dl = (a, b) => {
    const x = Math.round((a - b) * 10) / 10;
    return `<b class="${x <= 0 ? 'up' : 'dn'}">${x > 0 ? '+' : ''}${x} ${u}</b>`;
  };
  return `<div class="row"><div><div class="big">${last} <span
    style="font-size:18px">${u}</span></div><div class="mu">${MET[k][0]}, зараз</div></div><div
    style="text-align:right">${d.length > 1 ? `<div>${dl(last, d[d.length - 2][k])} <span class="mu">за
    тиждень</span></div><div>${dl(last, d[0][k])} <span class="mu">з
    початку</span></div>` : ''}</div></div>`;
}
// viewM() — розмітка всієї вкладки «Заміри».
function viewM() {
  const today = ymd(new Date());
  const hist = [...S.m]
    .sort((a, b) => (a.d < b.d ? 1 : -1))
    .map(
      (r) =>
        `<div class="hist"><span><b>${fmt(r.d)}</b></span><span class="mu">${['w', 'c', 't',
          'h'].map((k) => MET[k][0].toLowerCase() + ' ' + (r[k] ?? '–')).join(' · ')}</span><button
          class="g" onclick="delM('${r.id}')"
          aria-label="Видалити заміри за ${fmt(r.d)}">✕</button></div>`
    )
    .join('');
  return `<h1>Заміри тіла</h1><p class="mu">Вносьте заміри раз на тиждень, у той самий день і час.</p>
 <div class="card"><div class="grid"><label>Дата<input type="date" id="fd"
   value="${today}" min="2000-01-01" max="${today}"></label><label>Вага, кг<input id="fw" inputmode="decimal"
   placeholder="75.5"></label><label>Груди, см<input id="fc" inputmode="decimal"></label><label>Талія,
   см<input id="ft" inputmode="decimal"></label><label>Стегна, см<input id="fh"
   inputmode="decimal"></label></div><p class="er" id="fe" role="alert"></p><button class="w"
   onclick="addM()">Зберегти заміри</button></div>
 <h2>Прогрес</h2><div class="chips">${Object.keys(MET)
   .map(
     (k) =>
       `<button class="chip ${k == metric ? 'on' : ''}"
         onclick="metric='${k}';render()">${MET[k][0]}</button>`
   )
   .join('')}</div>
 <div class="card">${summary(metric)}${chart(metric)}</div>
 <h2>Історія</h2><div class="card" style="padding-top:5px">${hist ||
   '<p class="mu">Поки порожньо.</p>'}</div>`;
}
// addM() — зберігає заміри з форми (на одну дату — один запис, дублі заборонені).
function addM() {
  const r = { id: Date.now() + '', d: $('#fd').value },
    errs = [];
  let first = null;
  // кожен показник перевіряємо окремо; помилкові поля підсвічуємо
  if (!okDate(r.d)) {
    errs.push('Дата: від 2000 року до сьогодні.');
    first = '#fd';
  } else if (S.m.some((x) => x.d === r.d)) {
    errs.push('На ' + fmt(r.d) + ' заміри вже є. Оберіть іншу дату або спершу видаліть той запис в історії.');
    first = '#fd';
  }
  $('#fd').classList.toggle('bad', first === '#fd');
  [['w', 'fw'], ['c', 'fc'], ['t', 'ft'], ['h', 'fh']].forEach(([k, id]) => {
    const c = chkN($('#' + id).value, LIM[k], MET[k][0]);
    $('#' + id).classList.toggle('bad', !!c.e);
    if (c.e) {
      errs.push(c.e);
      first = first || '#' + id;
    } else r[k] = c.v == null ? null : Math.round(c.v * 10) / 10;
  });
  if (!errs.length && [r.w, r.c, r.t, r.h].every((x) => x == null)) {
    errs.push('Введіть хоча б один показник.');
    first = '#fw';
  }
  if (errs.length) {
    $('#fe').textContent = errs.join(' ');
    $(first).focus();
    return;
  }
  S.m.push(r);
  save();
  render();
}
// delM() — видаляє запис замірів після підтвердження.
function delM(id) {
  const r = S.m.find((x) => x.id === id);
  if (!r) return;
  askDel('Видалити заміри?', 'Запис за ' + fmt(r.d) + ' буде видалено. Повернути його не вийде.', () => {
    S.m = S.m.filter((x) => x.id !== id);
    save();
    render();
  });
}
