// Показ фото вправ.
// ==================================================================
// БЛОК 4. ФОТО ВПРАВ
// Для кожної вправи показуємо фото з папки img. У власних вправ фото немає.
// ==================================================================
// photos() — два фото вправи поруч (старт і фініш) з підписами. Файли лежать у папці img.
// Якщо фото не завантажилось, воно просто ховається.
const photos = (x) => {
  // колаж із підписами всередині картинки — без накладених підписів
  if (x.sheet)
    return `<div class="pair one sheet"><div class="pic"><img src="img/${x.ph[0]}.jpg"
      alt="${x.n}: техніка по кроках" loading="lazy" decoding="async"
      onerror="this.parentNode.hidden=true"></div></div>`;
  const cap = x.ph.length < 2 ? ['Положення'] : x.t ? ['Фаза 1', 'Фаза 2'] : ['Старт', 'Фініш'];
  return `<div class="pair${x.ph.length < 2 ? ' one' : ''}">${x.ph
    .map(
      (f, i) => `<div class="pic"><img src="img/${f}.jpg" alt="${x.n}: ${cap[i].toLowerCase()}"
        loading="lazy" decoding="async" onerror="this.parentNode.hidden=true">
        <div class="cap"><b>${i + 1}</b>${cap[i]}</div></div>`
    )
    .join('')}</div>`;
};
// fig() — фото вправи (порожньо для власних вправ).
const fig = (x) => (x.ph ? photos(x) : '');
// thumb() — маленьке фото для списку вправ: перший кадр (у колажі — його перша клітинка).
const thumb = (x) =>
  x.ph
    ? `<img${x.sheet ? ' class="sh"' : ''} src="img/${x.ph[0]}.jpg" alt="" loading="lazy" decoding="async">`
    : '<span class="no">🏋️</span>';
