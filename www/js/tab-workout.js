// Журнал тренувань і прогрес вправ (вага або тривалість).
// @@workout
// ==================================================================
// БЛОК 12. ЖУРНАЛ ТРЕНУВАНЬ ТА ПРОГРЕС
// Проведення тренування, запис результатів, графік прогресу кожної вправи.
// ==================================================================
// lastSets() — підходи останнього тренування з цією вправою (підказка «минулого разу»).
function lastSets(id) {
  for (let i = S.log.length - 1; i >= 0; i--) {
    const x = S.log[i].ex.find((e) => e.id == id);
    if (x) return x.sets;
  }
  return null;
}
// unitOf() — одиниця прогресу вправи: кг, с або хв.
const unitOf = (id) => {
  const e = EX.find((q) => q.id == id);
  return e && e.t == 2 ? 'хв' : e && e.t == 1 ? 'с' : 'кг';
};
// hist() — історія вправи по датах: найбільша вага (або найдовша тривалість для вправ на час).
function hist(id) {
  const e = EX.find((q) => q.id == id),
    tm = e && e.t;
  return S.log
    .map((l) => {
      const x = l.ex.find((z) => z.id == id);
      if (!x) return null;
      const v = x.sets.map((s) => (tm ? s.r : s.w)).filter((n) => n > 0);
      return v.length ? { d: l.d, w: Math.max(...v) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (a.d < b.d ? -1 : 1));
}
// lineSvg() — малює графік прогресу вправи.
function lineSvg(d) {
  if (d.length < 2)
    return '<p class="mu">Графік з’явиться після другого тренування з цією вправою.</p>';
  const v = d.map((r) => r[1]),
    mn = Math.min(...v),
    mx = Math.max(...v),
    sp = mx - mn || 1,
    W = 300,
    H = 140,
    X = (i) => 24 + (i * (W - 48)) / (d.length - 1),
    Y = (x) => H - 26 - ((x - mn) / sp) * (H - 56);
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%" role="img"
    aria-label="Графік робочої ваги"><polyline points="${d.map((r,
    i) => X(i) + ',' + Y(r[1])).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="3"
    stroke-linejoin="round"/>${d.map((r, i) => `<circle cx="${X(i)}" cy="${Y(r[1])}" r="4"
    fill="var(--ac)"/><text x="${X(i)}" y="${Y(r[1]) - 9}" font-size="10" text-anchor="middle"
    fill="var(--tx)">${r[1]}</text>`).join('')}<text x="${X(0)}" y="${H - 6}" font-size="10"
    text-anchor="middle" fill="var(--mu)">${fmt(d[0][0]).slice(0, 5)}</text><text
    x="${X(d.length - 1)}" y="${H - 6}" font-size="10" text-anchor="middle"
    fill="var(--mu)">${fmt(d[d.length - 1][0]).slice(0, 5)}</text></svg>`;
}
// prog() — блок «Мій прогрес»: старт → зараз, зміна, рекорд і графік.
function prog(id) {
  const h = hist(id),
    u = unitOf(id);
  if (!h.length)
    return (
      '<p class="mu">Поки немає записів. Проведіть тренування у вкладці «Програма»' +
      (u == 'кг' ? ' з вагою.' : '.') +
      '</p>'
    );
  const f = h[0].w,
    l = h[h.length - 1].w,
    rec = Math.max(...h.map((x) => x.w)),
    dl = Math.round((l - f) * 10) / 10;
  return `<div class="row" style="margin-top:10px"><div><div class="big">${f} → ${l} ${u}</div><div
    class="mu">старт → зараз${u == 'кг' ? '' : ' (найкраща тривалість за тренування)'}</div></div><div
    style="text-align:right"><b class="${dl >= 0 ? 'up' : 'dn'}">${dl > 0 ? '+' : ''}${dl} ${u}</b><div
    class="mu">рекорд ${rec} ${u}</div></div></div>${lineSvg(h.map((x) => [x.d, x.w]))}`;
}
// startS() — починає (або продовжує) тренування обраного дня; підставляє ваги з минулого разу.
function startS() {
  if (S.ses && S.ses.day == S.cd) {
    go('l');
    return;
  }
  S.ses = {
    day: S.cd,
    ex: S.p
      .filter((p) => p.day == S.cd)
      .map((it) => {
        const ls = lastSets(it.id);
        return {
          id: it.id,
          sets: Array.from({ length: it.s }, (_, j) => {
            const q = ls && (ls[j] || ls[ls.length - 1]);
            return { w: q && q.w ? q.w : (it.w ?? ''), r: it.r, ok: false };
          }),
        };
      }),
  };
  save();
  go('l');
}
// ls() — записує вагу/повторення підходу або позначає підхід виконаним.
function ls(xi, si, k, v, el) {
  const q = S.ses.ex[xi].sets[si];
  if (k == 'ok') {
    q.ok = !q.ok;
    save();
    render();
    return;
  }
  // перевіряємо значення; якщо воно хибне — повертаємо в поле попереднє
  const lim = repLim(EX.find((z) => z.id == S.ses.ex[xi].id)),
    c = k == 'w' ? chkN(v, LIM.lw, 'Вага') : chkN(v, [0, lim[0][1], lim[0][2]], lim[1]);
  if (c.e) {
    toast(c.e);
    if (el) el.value = q[k];
    return;
  }
  q[k] = k == 'w' ? (c.v == null ? '' : Math.round(c.v * 10) / 10) : Math.round(c.v ?? 0);
  if (el) el.value = q[k];
  save();
}
// finS() — завершує тренування: додає в журнал, оновлює робочі ваги в програмі, пропонує зберегти
// копію.
function finS() {
  const s = S.ses,
    ex = s.ex
      .map((x) => ({
        id: x.id,
        sets: x.sets.filter((q) => q.ok).map((q) => ({ w: q.w === '' ? 0 : +q.w, r: +q.r || 0 })),
      }))
      .filter((x) => x.sets.length);
  if (!ex.length) {
    err = 'Позначте хоча б один виконаний підхід кнопкою ✓.';
    render();
    return;
  }
  S.log.push({ id: Date.now() + '', d: today(), day: s.day, ex });
  ex.forEach((x) => {
    const mx = Math.max(...x.sets.map((q) => q.w)),
      it = S.p.find((p) => p.id == x.id && p.day == s.day);
    if (it && mx > 0) it.w = mx;
  });
  S.ses = null;
  save();
  err = '';
  bk = { msg: '', pend: null, text: '' };
  note =
    '<div class="card"><h3>Тренування збережено</h3><p class="mu" ' +
    'style="margin:6px 0 0">Робочі ваги в програмі оновлено. Графіки прогресу ' +
    'дивіться в картках вправ.</p><button class="w" ' +
    'onclick="exportData()">Зберегти копію даних</button></div>';
  tab = 'p';
  render();
  window.scrollTo(0, 0);
}
// cancS() — скасувати тренування без запису.
function cancS() {
  S.ses = null;
  save();
  go('p');
}
// viewL() — розмітка екрана активного тренування.
function viewL() {
  const s = S.ses;
  if (!s)
    return '<p>Немає активного тренування.</p><button onclick="go(\'p\')">До програми</button>';
  const dn = S.days.find((d) => d.id == s.day);
  return (
    `<button class="g" onclick="go('p')">← До програми</button><h1
      style="margin-top:12px">${esc(dn ? dn.n : 'Тренування')}</h1><p class="mu">Вкажіть фактичні вагу
      та повторення й позначайте виконані підходи кнопкою ✓.</p>` +
    s.ex
      .map((x, xi) => {
        const e = EX.find((q) => q.id == x.id),
          l = lastSets(x.id);
        return `<div class="card"><h3>${e.n}</h3>${l ? `<div class="mu">Минулого
          разу: ${l.map((q) => (q.w ? q.w + '×' + q.r : q.r)).join(', ')}</div>` : ''}${x.sets.map((q,
          si) => `<div class="lg"><b>${si + 1}</b>${e.t ? '' : `<input type="number" step="0.5" min="0"
          inputmode="decimal" placeholder="кг" aria-label="Вага, кг" value="${q.w}"
          onchange="ls(${xi},${si},'w',this.value,this)">`}<input type="number" min="0" inputmode="numeric"
          placeholder="${e.t == 2 ? 'хв' : e.t ? 'с' : 'повт.'}"
          aria-label="${e.t == 2 ? 'Хвилини' : e.t ? 'Секунди' : 'Повторення'}" value="${q.r}"
          onchange="ls(${xi},${si},'r',this.value,this)"><button class="${q.ok ? '' : 'g'}"
          onclick="ls(${xi},${si},'ok')"
          aria-label="Підхід ${si + 1} виконано">✓</button></div>`).join('')}</div>`;
      })
      .join('') +
    `${err ? `<p class="dn"><b>${err}</b></p>` : ''}<button class="w" onclick="finS()">Завершити
      тренування</button><button class="g w" onclick="cancS()">Скасувати</button>`
  );
}
