/* ---------- les textes du jeu : tous dans textes/<langue>.js, jamais en dur dans le code ----------
   tt('clé', { nom: 'Lucas' }) → le texte de la langue choisie, avec ses variables.
   Dans un texte : {nom} = une variable ; {n|but|buts} = singulier ou pluriel selon n ; {{ et }} = accolades.
   Une liste (tableau) dans le fichier = plusieurs variantes : tt() en tire une au hasard, tt.l() rend la liste. */
(() => {
  const L = window.FS_TEXTES = window.FS_TEXTES || {};
  const voulue = (() => { try { return localStorage.getItem('cm-langue'); } catch (e) { return null; } })() || (navigator.language || 'fr').slice(0, 2);
  const langue = L[voulue] ? voulue : 'fr';
  const regles = new Intl.PluralRules(langue);
  const D = L[langue] || {}, FR = L.fr || {};
  const remplir = (m, v) => String(m).replace(/\{\{|\}\}|\{([A-Za-z0-9_]+)(?:\|([^|}]*)\|([^}]*))?\}/g, (tout, k, un, plus) => {
    if (tout === '{{') return '{'; if (tout === '}}') return '}';
    const x = v ? v[k] : undefined;
    if (un !== undefined) return regles.select(Math.abs(+x) || 0) === 'one' ? un : plus;
    return x == null ? '' : x;
  });
  const manque = new Set();
  // la voix : pendant un entretien, chaque réplique est écrite pour l'interlocuteur précis (mère, compagne, kiné…) :
  // « clé@mere » d'abord, puis « clé@<groupe> » (fratrie, coequipier), sinon la clé commune (texte qui va à tout le monde)
  const GROUPE = { soeur: 'fratrie', frere: 'fratrie', capitaine: 'coequipier' };
  const parVoix = k => { const v = tt.voix; if (!v) return k; if (D[k + '@' + v] != null || FR[k + '@' + v] != null) return k + '@' + v; const g = GROUPE[v]; if (g && (D[k + '@' + g] != null || FR[k + '@' + g] != null)) return k + '@' + g; return k; };
  const tt = (k, v) => {
    k = parVoix(k); if (tt.trace) tt.trace(k);
    let m = D[k]; if (m == null) m = FR[k];
    if (m == null) { if (!manque.has(k)) { manque.add(k); console.warn('Texte manquant :', k); } return k; }
    if (Array.isArray(m)) m = m[Math.floor(Math.random() * m.length)];
    return remplir(m, v);
  };
  tt.l = k => { k = parVoix(k); if (tt.trace) tt.trace(k); const m = D[k] != null ? D[k] : FR[k]; return Array.isArray(m) ? m.slice() : m == null ? [] : [m]; };
  tt.langue = langue; tt.voix = null; tt.GROUPE = GROUPE;
  window.tt = tt;
  document.documentElement.lang = langue;
})();
