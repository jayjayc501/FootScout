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
  const GROUPE = { soeur: 'fratrie', frere: 'fratrie', ami: 'fratrie', capitaine: 'coequipier' };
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
  tt.LANGUES = { fr: 'Français', en: 'English', ja: '日本語' }; // celles qu'on peut choisir dans Mon compte (chaque fichier n'est chargé que s'il est choisi)
  // nombres selon la langue : virgule décimale, montants (45 M€ / €45M), rangs (1er, 2e / 1st, 2nd)
  const fr = langue === 'fr';
  tt.virg = x => fr ? String(x).replace('.', ',') : String(x);
  // japonais : en 万 (10 000) et 億 (100 000 000), « 450万€ », « 1億2000万€ »
  const ja = langue === 'ja';
  const manJa = v => { v = Math.round(v); const o = Math.floor(v / 10000), r = v % 10000; return o ? `${o}億${r ? r + '万' : ''}€` : `${v}万€`; };
  tt.argent = (n, u) => { if (fr) return `${n} ${u}€`; if (ja) { const x = parseFloat(String(n).replace(',', '.')); if (!isNaN(x)) return manJa(u === 'M' ? x * 100 : x / 10); return `${n}${u}€`; } return `€${n}${u}`; };
  // mois et jours dans la langue (0 = janvier ; 0 = lundi) : « mardi » / « Tuesday »
  const loc = fr ? 'fr-FR' : langue === 'en' ? 'en-GB' : ja ? 'ja-JP' : langue, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  tt.mois = i => new Intl.DateTimeFormat(loc, { month: 'long' }).format(new Date(2026, i, 15));
  tt.jourL = i => { const s = new Intl.DateTimeFormat(loc, { weekday: 'long' }).format(new Date(2026, 5, 1 + i)); return fr ? s : cap(s); };
  tt.jourC = i => cap(new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(new Date(2026, 5, 1 + i)).replace('.', ''));
  tt.loc = loc;
  // une date en toutes lettres : « mardi 13 juillet » / « Tuesday 13 July » / « 7月13日 火曜日 » ; sans mois : « mardi 13 » / « 13日 火曜日 »
  tt.dateL = (jour, d, mois) => ja ? (mois ? `${mois}${d}日 ${jour}` : `${d}日 ${jour}`) : mois ? `${jour} ${d} ${mois}` : `${jour} ${d}`;
  tt.ord = (n, fem) => { if (ja) return String(n); if (fr) return n === 1 ? (fem ? '1re' : '1er') : n + 'e'; const d = n % 100; return n + (d > 10 && d < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };
  window.tt = tt;
  document.documentElement.lang = langue;
})();
