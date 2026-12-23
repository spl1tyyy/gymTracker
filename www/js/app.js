// Навігація та головний рендер. Підключається останнім.
// ==================================================================
// БЛОК 15. НАВІГАЦІЯ ТА ЗАПУСК
// Перемикання вкладок, малювання екрана і запуск застосунку.
// ==================================================================
// go() — відкриває вкладку і повертає екран догори.
function go(t) {
  tab = t;
  arm = false;
  note = '';
  err = '';
  render();
  window.scrollTo(0, 0);
}
// render() — малює відкриту вкладку та нижнє меню. Викликається після кожної зміни даних.
function render() {
  const fn = { h: viewH, m: viewM, p: viewP, e: viewE, w: viewW, l: viewL }[tab];
  $('#app').innerHTML = fn();
  const T = [
    ['h', '🏠', 'Головна'],
    ['m', '📏', 'Заміри'],
    ['p', '📋', 'Програма'],
    ['e', '🏋️', 'Вправи'],
  ];
  const nv = $('#nav');
  // Меню створюється один раз, а далі лише міняється вибрана вкладка й положення
  // лаймового індикатора (--i). Саме тому перемикання вкладок плавно анімується.
  if (!nv.children.length)
    nv.innerHTML = T.map(
      (t) => `<button onclick="go('${t[0]}')"><span>${t[1]}</span>${t[2]}</button>`
    ).join('');
  const idx = T.findIndex((t) => t[0] == tab);
  if (idx >= 0) nv.style.setProperty('--i', idx);
  nv.classList.toggle('none', idx < 0);
  [...nv.children].forEach((b, i) => b.classList.toggle('on', i == idx));
}
// goBack() — системна кнопка «Назад» на Android: закриває вікно або форму, інакше повертає на
// попередній екран. На головній згортає застосунок. Активне тренування лишається збереженим.
function goBack() {
  const d = $('#dlg');
  if (d && d.classList.contains('on')) dlgNo();
  else if (tab == 'p' && pick) {
    if (cxOpen) {
      cxOpen = false;
      cxEdit = null;
    } else pick = false;
    cxArm = null;
    render();
  } else if (tab == 'l') go('p');
  else if (tab != 'h') go('h');
  else Capacitor.Plugins.App.minimizeApp();
}
if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App)
  Capacitor.Plugins.App.addListener('backButton', goBack);
// запуск: підключити власні вправи, намалювати екран і підтягнути дані з акаунта
syncCx();
render();
cloudInit();
