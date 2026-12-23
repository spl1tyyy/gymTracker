// Головна: картки, кнопка плану та слайдер порад.
// ==================================================================
// БЛОК 9. ГОЛОВНА СТОРІНКА
// Картка поточного дня, плитки, кнопка складання плану, слайдер порад.
// ==================================================================
// TIPS — тексти порад для слайдера: [заголовок, текст].
const TIPS = [
  [
    'Розминка',
    '5–10 хвилин легкого кардіо та рухливості суглобів, потім 1–2 легкі підходи ' +
      'першої вправи. Це зменшує ризик травм.',
  ],
  [
    'Техніка важливіша за вагу',
    'Додавайте вагу лише тоді, коли всі повторення виконуються чисто, без ' +
      'розгойдування і руху по інерції.',
  ],
  [
    'Поступове навантаження',
    'Щоб рости, м’язам потрібен виклик. Коли ввести всі повторення легко, додайте ' +
      'пару повторів або невелику вагу (близько 2–5%).',
  ],
  [
    'Відпочинок між підходами',
    'Для базових вправ підійде 2–3 хвилини, для ізольованих — близько 60–90 ' +
      'секунд. Занадто коротка пауза знижує робочу вагу.',
  ],
  [
    'Сон і відновлення',
    'М’язи ростуть не під час тренування, а після нього. Спіть 7–9 годин і давайте ' +
      'такій же групі м’язів мінімум 48 годин перед наступним тренуванням.',
  ],
  [
    'Білок та вода',
    'Для росту м’язів зазвичай рекомендують приблизно 1,6–2 г білка на кілограм ' +
      'ваги в день. Пийте воду протягом тренування, не тільки коли хочеться пити.',
  ],
  [
    'Заміри — раз на тиждень',
    'Вага коливається від дня до дня. Вимірюйтеся в один день, зранку, після ' +
      'туалету і натще, щоб порівнювати показники коректно.',
  ],
];
// dots() — підсвічує крапку, що відповідає поточній пораді.
function dots(el) {
  const i = Math.round(el.scrollLeft / (el.firstElementChild.offsetWidth + 12));
  [...el.parentNode.nextElementSibling.children].forEach((d, j) =>
    d.classList.toggle('on', j == i)
  );
}
// slide() — гортає слайдер порад стрілками.
function slide(b, d) {
  const el = b.parentNode.querySelector('.tips');
  el.scrollBy({ left: d * (el.firstElementChild.offsetWidth + 12), behavior: 'smooth' });
}
// viewH() — розмітка головної сторінки.
function viewH() {
  const l = [...S.m].sort((a, b) => (a.d < b.d ? 1 : -1)).find((r) => r.w != null),
    c = S.days.find((d) => d.id === S.cd),
    its = S.p.filter((x) => x.day === S.cd),
    sets = its.reduce((a, x) => a + x.s, 0);
  return `<h1>Fitness Tracker</h1>
 <button class="hero" onclick="go('p')"><div class="t">${esc(c.n)}</div><div
   class="s">${its.length ? `Вправ: ${its.length},
   підходів: ${sets}` : 'Додайте вправи в програму'}</div><svg viewBox="0 0 120 120"
   aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor"
   stroke-width="10" opacity=".3"/><circle cx="60" cy="60" r="36" fill="none" stroke="currentColor"
   stroke-width="8" opacity=".5"/><circle cx="60" cy="60" r="10" fill="currentColor"/></svg></button>
 <div class="bento"><button class="tile y" onclick="go('m')"><div class="n">${l ? l.w : '—'}<span
   style="font-size:20px">${l ? ' кг' : ''}</span></div><div><div class="l">Заміри тіла</div><div
   class="s">${l ? 'Від ' + fmt(l.d) : 'Внесіть перші заміри'}</div></div></button><button
   class="tile k" onclick="go('e')"><div class="n">${EX.length}</div><div><div
   class="l">Вправи</div><div class="s">${GO.length} груп м’язів</div></div></button></div><button
   class="cta" onclick="go('w')"><b>Підібрати індивідуальний план</b><span>Програма під вашу ціль і
   графік тренувань</span></button>${calCard()}<h2>Поради для тренувань</h2><div class="tw"><button class="ar l"
   onclick="slide(this,-1)" aria-label="Попередня порада">‹</button><button class="ar r"
   onclick="slide(this,1)" aria-label="Наступна порада">›</button><div class="tips"
   onscroll="dots(this)">${TIPS.map((t, i) => `<div class="tip ${['', 'y',
   'k'][i % 3]}"><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('')}</div></div><div
   class="dots">${TIPS.map((t, i) => `<i
   class="${i ? '' : 'on'}"></i>`).join('')}</div>${syncMsg()}${dataCard()}`;
}
