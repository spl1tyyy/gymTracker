// Резервна копія даних у JSON: збереження у файл і відновлення з файлу.
// @@backup
// ==================================================================
// БЛОК 11. РЕЗЕРВНА КОПІЯ ДАНИХ
// Збереження даних у файл і відновлення з файлу.
// ==================================================================
// cleanBackup() — перевіряє і очищає файл копії перед відновленням (відкидає невідомі вправи та
// дати в неправильному форматі).
function cleanBackup(o) {
  if (!o || o.app !== 'gym-tracker' || !o.data) throw new Error('format');
  const d = o.data,
    n = (x) => {
      const v = parseFloat(x);
      return isFinite(v) ? v : null;
    },
    ds = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s),
    id = (s) =>
      String(s || '')
        .replace(/[^\w:.-]/g, '')
        .slice(0, 40),
    has = (i) => EX.some((e) => e.id == i && !e.u) || cxIds.has(i);
  // власні вправи з файлу (id починається з «u», назва обов’язкова)
  const cx = (d.cx || [])
    .map((c) => ({
      id: id(c.id),
      n: String(c.n || '').slice(0, 40),
      g: GO.includes(c.g) ? c.g : GO[0],
      t: +c.t == 1 || +c.t == 2 ? +c.t : 0,
      d: String(c.d || '').slice(0, 300),
    }))
    .filter((c) => /^u/.test(c.id) && c.n);
  const cxIds = new Set(cx.map((c) => c.id));
  const days = (d.days || [])
    .map((x) => ({ id: id(x.id), n: String(x.n || '').slice(0, 40) }))
    .filter((x) => x.id);
  if (!days.length) days.push({ id: 'd1', n: 'День 1' });
  const ok = new Set(days.map((x) => x.id));
  const p = (d.p || [])
    .filter((x) => has(x.id) && ok.has(id(x.day)))
    .map((x) => {
      const q = {
          id: x.id,
          s: Math.max(1, parseInt(x.s) || 3),
          r: Math.max(1, parseInt(x.r) || 10),
          day: id(x.day),
        },
        w = n(x.w);
      if (w != null) q.w = w;
      return q;
    });
  const m = (d.m || [])
    .filter((x) => ds(x.d))
    .map((x) => ({ id: id(x.id) || x.d, d: x.d, w: n(x.w), c: n(x.c), t: n(x.t), h: n(x.h) }));
  const log = (d.log || [])
    .filter((l) => ds(l.d) && id(l.id))
    .map((l) => ({
      id: id(l.id),
      d: l.d,
      day: id(l.day),
      ex: (l.ex || [])
        .filter((x) => has(x.id))
        .map((x) => ({
          id: x.id,
          sets: (x.sets || []).map((q) => ({ w: n(q.w) || 0, r: parseInt(q.r) || 0 })),
        })),
    }));
  return { m, p, days, cd: ok.has(id(d.cd)) ? id(d.cd) : days[0].id, log, cx };
}
// exportData() — зберігає копію даних файлом (а якщо завантаження недоступне — показує текст для
// копіювання).
async function exportData() {
  const json = JSON.stringify(
    {
      app: 'gym-tracker',
      v: 1,
      saved: new Date().toISOString(),
      data: { m: S.m, p: S.p, days: S.days, cd: S.cd, log: S.log, cx: S.cx },
    },
    null,
    2
  );
  bk = { msg: '', pend: null, text: '' };
  try {
    const CP = window.Capacitor && Capacitor.Plugins;
    if (CP && CP.Filesystem && CP.Share) {
      const nm = 'gym-progress-' + new Date().toISOString().slice(0, 10) + '.json';
      const w = await CP.Filesystem.writeFile({
        path: nm,
        data: json,
        directory: 'CACHE',
        encoding: 'utf8',
      });
      await CP.Share.share({ title: nm, url: w.uri });
      bk.msg = 'Копію підготовлено: оберіть, куди її зберегти.';
      render();
      return;
    }
    const dl = window.claude && claude.use ? await claude.use('downloads') : null;
    if (!dl) {
      bk.text = json;
      bk.msg =
        'Завантаження файлів тут недоступне. Скопіюйте текст нижче і збережіть його в ' +
        'текстовий файл.';
      render();
      return;
    }
    await dl.save({
      filename: 'gym-progress-' + new Date().toISOString().slice(0, 10) + '.json',
      data: json,
    });
    bk.msg = 'Копію збережено.';
  } catch (e) {
    if (e && e.code == 'declined') bk.msg = 'Збереження скасовано.';
    else {
      bk.msg = 'Не вдалося зберегти файл. Скопіюйте текст нижче.';
      bk.text = json;
    }
  }
  render();
}
// importFile() — читає вибраний файл копії та питає підтвердження заміни.
async function importFile(inp) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  bk = { msg: '', pend: null, text: '' };
  try {
    if (f.size > 5e6) throw new Error('size');
    const c = cleanBackup(JSON.parse(await f.text()));
    bk.pend = c;
    bk.msg =
      'Знайдено копію: замірів ' +
      c.m.length +
      ', вправ у програмі ' +
      c.p.length +
      ', тренувань у журналі ' +
      c.log.length +
      '. Замінити ними поточні дані?';
  } catch (e) {
    bk.msg = 'Цей файл не схожий на копію цього застосунку.';
  }
  inp.value = '';
  render();
}
// applyImp() — замінює поточні дані даними з файлу.
function applyImp() {
  const c = bk.pend;
  if (!c) return;
  S.m = c.m;
  S.p = c.p;
  S.days = c.days;
  S.cd = c.cd;
  S.log = c.log;
  S.cx = c.cx;
  syncCx();
  S.ses = null;
  pushed.clear();
  purge = true;
  bk = { msg: 'Дані відновлено з файлу.', pend: null, text: '' };
  save();
  render();
}
// bkNote() — повідомлення про результат збереження/відновлення (на сторінці «Програма»).
const bkNote = () =>
  bk.msg || bk.text
    ? `<div class="card"><p class="mu" style="margin:0">${esc(bk.msg)}</p>${bk.text ? `<textarea
      readonly rows="6" aria-label="Текст копії" style="width:100%;margin-top:10px;font:12px/1.3
      monospace;background:var(--bg);color:var(--tx);border:1px solid
      var(--bd);border-radius:10px;padding:8px"
      onclick="this.select()">${esc(bk.text)}</textarea>` : ''}</div>`
    : '';
// dataCard() — картка «Копія даних» на головній сторінці.
const dataCard = () =>
  `<div class="card" style="margin-top:14px"><h3>Копія даних</h3><p class="mu" style="margin:4px 0
    10px">Файл із замірами, програмою та журналом тренувань. Зберігайте його як резерв або щоб
    перенести дані на інший пристрій.</p><div class="grid"><button onclick="exportData()">Зберегти
    копію</button><button class="g" onclick="$('#imp').click()">Відновити з файлу</button></div><input
    type="file" id="imp" accept=".json,application/json" hidden
    onchange="importFile(this)">${bk.msg ? `<p class="mu" style="margin:10px 0
    0">${esc(bk.msg)}</p>` : ''}${bk.pend ? `<div class="grid" style="margin-top:10px"><button
    onclick="applyImp()">Замінити</button><button class="g"
    onclick="bk={msg:'',pend:null,text:''};render()">Скасувати</button></div>` : ''}${bk.text ? `<textarea
    readonly rows="6" aria-label="Текст копії" style="width:100%;margin-top:10px;font:12px/1.3
    monospace;background:var(--bg);color:var(--tx);border:1px solid
    var(--bd);border-radius:10px;padding:8px"
    onclick="this.select()">${esc(bk.text)}</textarea>` : ''}</div>`;
