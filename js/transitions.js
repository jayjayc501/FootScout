/* transitions douces entre écrans (scout et DS) : seulement quand le titre de l'écran change */
(() => {
  const m = document.getElementById('main'); if (!m || !window.MutationObserver || /rapide/.test(location.hash)) return;
  let cle = '';
  new MutationObserver(() => {
    const h = m.querySelector('h1, .hd, .cmh h1, .kick'), k = (h ? h.textContent : '') + '|' + document.body.className;
    if (k === cle) return; cle = k;
    m.classList.remove('cm-in'); void m.offsetWidth; m.classList.add('cm-in');
  }).observe(m, { childList: true });
})();
