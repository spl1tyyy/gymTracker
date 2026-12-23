// Індивідуальний план.
// ==================================================================
// БЛОК 10. ІНДИВІДУАЛЬНИЙ ПЛАН
// Анкета (стать, вік, ріст, вага, досвід, ціль, днів на тиждень) і автоматичне складання програми.
// ==================================================================
// GOALS — параметри цілей: підходи (s), повторення основних (r1) і допоміжних (r2) вправ, хвилини
// кардіо (cd), коефіцієнт калорій (m), білок на кг ваги (p).
const GOALS = {
  'Схуднення': { s: 3, r1: 12, r2: 15, cd: 15, m: 0.85, p: 2 },
  'Набір маси': { s: 4, r1: 8, r2: 12, cd: 0, m: 1.1, p: 1.8 },
  'Підтримка форми': { s: 3, r1: 10, r2: 12, cd: 10, m: 1, p: 1.6 },
  'Сила': { s: 5, r1: 5, r2: 8, cd: 0, m: 1.05, p: 1.8 },
};
// WD — назви днів тижня для кожної кількості тренувань.
const WD = {
  2: ['Понеділок', 'Четвер'],
  3: ['Понеділок', 'Середа', 'П’ятниця'],
  4: ['Понеділок', 'Вівторок', 'Четвер', 'П’ятниця'],
  5: ['Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П’ятниця'],
  6: ['Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П’ятниця', 'Субота'],
};
// EXPL — рівні досвіду; ALT — полегшені заміни для новачків; CF — кардіо-вправи для плану.
const EXPL = ['Новачок', 'Середній', 'Досвідчений'],
  ALT = { dead: 'rdl', pull: 'pdown', ohpb: 'ohp' },
  CF = ['run', 'bike', 'ellip', 'rowm', 'rope'];
// TPL() — шаблони тренувальних днів для 2–6 днів на тиждень (які вправи в який день).
function TPL(d, ei) {
  const FA = ['squat', 'bench', 'row', 'fraise', 'plank'],
    FB = ['rdl', 'ohp', 'pdown', 'curl', 'crunch'],
    FC = ['legext', 'push', 'row', 'bridge', 'pushd'];
  const PU = ['bench', 'ohp', 'fraise', 'pushd', 'skull'],
    PL = ['pull', 'row', 'pdown', 'curl', 'bcurl'],
    LG = ['squat', 'rdl', 'legext', 'bridge', 'lraise'];
  const P2 = ['push', 'ohpb', 'fraise', 'skull', 'pushd'],
    L2 = ['pdown', 'row', 'pull', 'bcurl', 'curl'],
    G2 = ['dead', 'legext', 'bridge', 'rdl', 'crunch'];
  if (d == 2)
    return [
      ['Все тіло A', FA],
      ['Все тіло B', FB],
    ];
  if (d == 3)
    return ei == 0
      ? [
          ['Все тіло A', FA],
          ['Все тіло B', FB],
          ['Все тіло C', FC],
        ]
      : [
          ['Жим', PU],
          ['Тяга', PL],
          ['Ноги', LG],
        ];
  if (d == 4)
    return [
      ['Верх A', ['bench', 'row', 'ohp', 'pdown', 'bcurl', 'pushd']],
      ['Низ A', ['squat', 'rdl', 'legext', 'bridge', 'crunch']],
      ['Верх B', ['push', 'pdown', 'ohpb', 'row', 'curl', 'skull']],
      ['Низ B', ['dead', 'legext', 'bridge', 'lraise', 'plank']],
    ];
  const five = [
    ['Груди + трицепс', ['bench', 'push', 'skull', 'pushd', 'crunch']],
    ['Спина + біцепс', ['pull', 'row', 'pdown', 'curl', 'bcurl']],
    ['Ноги', LG],
    ['Плечі + прес', ['ohp', 'ohpb', 'fraise', 'plank', 'crunch']],
  ];
  if (d == 5) return [...five, ['Все тіло', ['dead', 'bench', 'pdown', 'fraise', 'bridge']]];
  return [
    ['Жим A', PU],
    ['Тяга A', PL],
    ['Ноги A', LG],
    ['Жим B', P2],
    ['Тяга B', L2],
    ['Ноги B', G2],
  ];
}
// pf() — записує відповідь анкети в профіль.
function pf(k, v, r) {
  S.prof[k] = v;
  save();
  if (r) render();
}
// viewW() — розмітка екрана анкети.
function viewW() {
  const P = S.prof,
    seg = (k, o) =>
      `<div class="chips">${o.map((v) => `<button class="chip ${P[k] == v ? 'on' : ''}"
        onclick="pf('${k}','${v}',1)">${v}</button>`).join('')}</div>`;
  // num() — перетворює введений текст на число (приймає кому), інакше повертає null.
  const num = (k, l, st) =>
    `<label>${l}<input type="number" inputmode="decimal" ${st || ''} value="${P[k] ?? ''}"
      onchange="pf('${k}',this.value)"></label>`;
  return `<button class="g" onclick="go('h')">← Назад</button><h1
    style="margin-top:12px">Індивідуальний план</h1><p class="mu">Введіть дані та ціль. Програму буде
    додано у вкладку «Програма».</p>
 <div class="card"><label>Стать</label>${seg('sex', ['Чоловік', 'Жінка'])}<div class="grid"
   style="grid-template-columns:1fr 1fr 1fr">${num('age', 'Вік')}${num('h', 'Ріст, см')}${num('w',
   'Вага, кг', 'step="0.1"')}</div></div>
 <div class="card"><label>Досвід тренувань</label>${seg('exp', EXPL)}<label>Ціль</label>${seg('goal',
   Object.keys(GOALS))}<label>Днів на тиждень</label>${seg('days', [2, 3, 4, 5, 6])}<label>Поточна
   програма<select onchange="pf('mode',this.value)">${['Додати до поточної програми',
   'Замінити поточну програму'].map((o) => `<option ${P.mode == o ? 'selected' : ''}>${o}</option>`).join('')}</select></label></div>
 ${err ? `<p class="dn"><b>${err}</b></p>` : ''}<button class="w" onclick="genPlan()">Скласти
   програму</button>`;
}
// genPlan() — перевіряє дані, рахує ІМТ/калорії/білок, створює дні й вправи та відкриває
// «Програму».
function genPlan() {
  const P = S.prof,
    a = +P.age,
    h = +P.h,
    w = +P.w,
    d = +P.days,
    ei = EXPL.indexOf(P.exp),
    g = GOALS[P.goal];
  const bad = [];
  if (!(a >= 14 && a <= 80)) bad.push('вік 14–80');
  if (!(h >= 120 && h <= 230)) bad.push('ріст 120–230 см');
  if (!(w >= 30 && w <= 250)) bad.push('вага 30–250 кг');
  if (bad.length) {
    err = 'Перевірте дані: ' + bad.join(', ') + '.';
    render();
    return;
  }
  err = '';
  // ІМТ, орієнтовні калорії (формула Міффліна — Сан-Жеора) і білок
  const bmi = w / (h / 100) ** 2,
    bmr = 10 * w + 6.25 * h - 5 * a + (P.sex == 'Чоловік' ? 5 : -161),
    kc = Math.round((bmr * (1.3 + 0.05 * d) * g.m) / 50) * 50,
    pr = Math.round((w * g.p) / 5) * 5;
  // режим «Замінити» — спочатку очищаємо поточну програму
  if (P.mode.startsWith('Замінити')) {
    S.days = [];
    S.p = [];
  }
  const base = Date.now(),
    off = S.days.length;
  let first = null;
  // для кожного дня шаблону: створюємо день і додаємо вправи (+ кардіо за ціллю)
  TPL(d, ei).forEach(([n, ids], i) => {
    const id = 'd' + base + i;
    if (!first) first = id;
    S.days.push({ id, n: WD[d][i] });
    ids = ids
      .map((x) => (ei == 0 && ALT[x] ? ALT[x] : x))
      .filter((x, j, r) => r.indexOf(x) == j && EX.some((e) => e.id == x));
    if (ei == 0) ids = ids.slice(0, 5);
    ids.forEach((x, j) => {
      const e = EX.find((q) => q.id == x);
      let s = j < 2 ? g.s : 3,
        r = j < 2 ? g.r1 : g.r2;
      if (ei == 0) s = Math.min(s, 3);
      if (ei == 2 && j < 2) s = Math.min(s + 1, 5);
      if (e.t == 1) r = [30, 45, 60][ei];
      S.p.push({ id: x, s, r, day: id });
    });
    if (g.cd && (P.goal == 'Схуднення' || i % 2 == 0))
      S.p.push({ id: CF[i % CF.length], s: 1, r: g.cd + (ei == 2 ? 5 : 0), day: id });
  });
  S.cd = first;
  note = `<div class="card"><h3>План готовий</h3><p style="margin:6px 0">Ціль: ${P.goal}, днів на
    тиждень: ${d}. Вагу для кожної вправи підберіть самі, перший підхід робіть легким.</p><p class="mu"
    style="margin:0">ІМТ ${bmi.toFixed(1)}. Орієнтовно: ${kc} ккал і ${pr} г білка на
    день. ${bmi < 18.5 &&
    P.goal == 'Схуднення' ? 'ІМТ нижче 18,5, тож схуднення не рекомендується, зверніться до лікаря. ' : ''}Це
    загальні оцінки, вони не замінюють поради лікаря чи тренера.</p></div>`;
  save();
  tab = 'p';
  render();
  window.scrollTo(0, 0);
}
