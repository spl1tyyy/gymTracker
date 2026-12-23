// Вкладка «Вправи».
// ==================================================================
// БЛОК 8. ВКЛАДКА «ВПРАВИ»
// Лише перегляд: каталог із фільтром за групою, малюнком, описом і прогресом. Редагування — у
// вкладці «Програма».
// ==================================================================
// viewE() — розмітка вкладки «Вправи».
function viewE() {
  const cur = S.days.find((d) => d.id === S.cd);
  let last = '';
  return (
    `<h1>Вправи</h1><p class="mu">Оберіть групу м’язів, щоб побачити вправи та техніку їх
      виконання.</p><div class="chips">${['Усі', ...GO].map((g) => `<button
      class="chip ${g == grp ? 'on' : ''}"
      onclick="grp='${g}';render()">${g}</button>`).join('')}</div>` +
    EX.filter((x) => grp == 'Усі' || x.g == grp)
      .map((x) => {
        const a = S.p.some((p) => p.id === x.id && p.day === S.cd);
        let hd = '';
        if (grp == 'Усі' && x.g != last) {
          last = x.g;
          hd = `<h2>${x.g}</h2>`;
        }
        return (
          hd +
          `<div class="card"><h3>${x.n}</h3><span class="tag">${x.g}</span> <span
            class="tag">${x.mu}</span>${fig(x)}<p style="margin:0">${x.d}</p><details><summary>Мій
            прогрес</summary>${prog(x.id)}</details></div>`
        );
      })
      .join('')
  );
}
