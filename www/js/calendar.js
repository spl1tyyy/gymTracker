// Календар тренувань та серії днів на головній сторінці.
// ==================================================================
// БЛОК 14. КАЛЕНДАР ТРЕНУВАНЬ ТА СЕРІЇ
// Картка на головній: серія днів поспіль, рекорд, тижні поспіль і місячний календар.
// Усе рахується з журналу тренувань (S.log); день із тренуванням підсвічений лаймом.
// ==================================================================
const MON = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень',
];
const MON_G = [
  'січня',
  'лютого',
  'березня',
  'квітня',
  'травня',
  'червня',
  'липня',
  'серпня',
  'вересня',
  'жовтня',
  'листопада',
  'грудня',
];
const WDN = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'п’ятниця', 'субота'];
// ymd() — дата за місцевим часом у вигляді РРРР-ММ-ДД; today() — сьогоднішня дата.
const ymd = (d) =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
const today = () => ymd(new Date());
// dayNum() — номер дня від 1970 року (щоб рахувати різницю між датами без проблем з часовими поясами).
const dayNum = (s) =>
  Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
// streaks() — cur: днів поспіль до сьогодні (серія жива, якщо тренувались сьогодні або вчора),
// best: найдовша серія, wc: тижнів поспіль, у кожному з яких було хоча б одне тренування.
function streaks() {
  const days = [...new Set(S.log.map((l) => dayNum(l.d)))].sort((a, b) => a - b),
    set = new Set(days),
    t = dayNum(today());
  let best = 0,
    run = 0,
    prev = null;
  days.forEach((d) => {
    run = prev !== null && d - prev == 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  });
  let cur = 0,
    k = set.has(t) ? t : t - 1;
  while (set.has(k)) {
    cur++;
    k--;
  }
  const wk = (d) => Math.floor((d + 3) / 7),
    weeks = new Set(days.map(wk));
  let wc = 0,
    w = weeks.has(wk(t)) ? wk(t) : wk(t) - 1;
  while (weeks.has(w)) {
    wc++;
    w--;
  }
  return { cur, best, wc };
}
// calM — показаний місяць {y, m}; calSel — вибраний день (РРРР-ММ-ДД) для підсумку під календарем.
let calM = null,
  calSel = null;
const calCur = () => calM || { y: new Date().getFullYear(), m: new Date().getMonth() };
// calGo() — перемикає місяць (−1 назад, +1 вперед, у майбутнє не можна).
function calGo(d) {
  const c = calCur(),
    n = new Date();
  let m = c.m + d,
    y = c.y;
  if (m < 0) (m = 11), y--;
  if (m > 11) (m = 0), y++;
  if (y > n.getFullYear() || (y == n.getFullYear() && m > n.getMonth())) return;
  calM = { y, m };
  calSel = null;
  render();
}
// calPick() — вибрати день (повторне натискання знімає вибір).
function calPick(k) {
  calSel = calSel == k ? null : k;
  render();
}
// calCard() — розмітка картки «Календар» для головної сторінки.
function calCard() {
  const c = calCur(),
    s = streaks(),
    td = today(),
    n = new Date(),
    done = {};
  S.log.forEach((l) => (done[l.d] = done[l.d] || []).push(l));
  const first = (new Date(Date.UTC(c.y, c.m, 1)).getUTCDay() + 6) % 7,
    dim = new Date(Date.UTC(c.y, c.m + 1, 0)).getUTCDate(),
    atEnd = c.y == n.getFullYear() && c.m == n.getMonth();
  let cells = '<span></span>'.repeat(first),
    cnt = 0;
  for (let d = 1; d <= dim; d++) {
    const k = c.y + '-' + String(c.m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'),
      has = !!done[k];
    if (has) cnt++;
    cells += `<button class="cd${has ? ' has' : ''}${k == td ? ' today' : ''}${k == calSel ? ' sel' : ''}"
      ${k > td ? 'disabled' : ''} onclick="calPick('${k}')"
      aria-label="${d} ${MON_G[c.m]}${has ? ', було тренування' : ''}">${d}</button>`;
  }
  let det = '';
  if (calSel) {
    const p = calSel.split('-'),
      ls = done[calSel] || [],
      wd = WDN[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()];
    det = `<div class="hist" style="display:block"><b>${+p[2]} ${MON_G[+p[1] - 1]}, ${wd}</b>${
      ls.length
        ? ls
            .map((l) => {
              const dn = S.days.find((x) => x.id == l.day);
              return `<div class="mu" style="margin-top:6px"><b>${dn ? esc(dn.n) : 'Тренування'}</b>: ${l.ex
                .map((x) => {
                  const e = EX.find((q) => q.id == x.id);
                  return (e ? e.n : 'Вправа') + ' (' + x.sets.length + ')';
                })
                .join(', ')}</div>`;
            })
            .join('')
        : '<div class="mu" style="margin-top:6px">У цей день тренувань не було.</div>'
    }</div>`;
  }
  return `<h2>Календар тренувань</h2><div class="card"><div class="stats"><div><div
    class="n">${s.cur}${s.cur ? ' 🔥' : ''}</div><div class="l">Серія днів</div></div><div><div
    class="n">${s.best}</div><div class="l">Рекорд серії</div></div><div><div
    class="n">${s.wc}</div><div class="l">Тижнів поспіль</div></div></div>
    <div class="row" style="margin:16px 0 8px"><button class="g cn" onclick="calGo(-1)"
    aria-label="Попередній місяць">‹</button><b class="cm">${MON[c.m]} ${c.y}</b><button
    class="g cn" ${atEnd ? 'disabled' : ''} onclick="calGo(1)"
    aria-label="Наступний місяць">›</button></div><div class="cal">${[
      'Пн',
      'Вт',
      'Ср',
      'Чт',
      'Пт',
      'Сб',
      'Нд',
    ]
      .map((w) => `<i>${w}</i>`)
      .join(
        ''
      )}${cells}</div><p class="mu" style="margin:10px 0 0">Тренувань у цьому місяці: ${cnt}</p>${det}</div>`;
}
