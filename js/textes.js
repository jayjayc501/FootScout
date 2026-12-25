/* ---------- les textes du jeu : tous dans textes/<langue>.js, jamais en dur dans le code ----------
   tt('clé', { nom: 'Lucas' }) → le texte de la langue choisie, avec ses variables.
   Dans un texte : {nom} = une variable ; {n|but|buts} = singulier ou pluriel selon n ; {{ et }} = accolades.
   « clé.sud » = le même texte quand la saison va de janvier à novembre (Brésil, Argentine : window.FS_SUD).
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
    k = parVoix(k); if (window.FS_SUD && FR[k + '.sud'] != null) k += '.sud'; if (tt.trace) tt.trace(k);
    let m = D[k]; if (m == null) m = FR[k];
    if (m == null) { if (!manque.has(k)) { manque.add(k); console.warn('Texte manquant :', k); } return k; }
    if (Array.isArray(m)) m = m[Math.floor(Math.random() * m.length)];
    return remplir(m, v);
  };
  tt.l = k => { k = parVoix(k); if (tt.trace) tt.trace(k); const m = D[k] != null ? D[k] : FR[k]; return Array.isArray(m) ? m.slice() : m == null ? [] : [m]; };
  tt.langue = langue; tt.voix = null; tt.GROUPE = GROUPE;
  tt.LANGUES = { fr: 'Français', en: 'English', es: 'Español', pt: 'Português', it: 'Italiano', de: 'Deutsch', ja: '日本語' }; // celles qu'on peut choisir dans Mon compte (chaque fichier n'est chargé que s'il est choisi)
  // nombres selon la langue : virgule décimale, montants (45 M€ / €45M), rangs (1er, 2e / 1st, 2nd)
  const fr = langue === 'fr', es = langue === 'es', pt = langue === 'pt', it = langue === 'it', de = langue === 'de';
  tt.virg = x => fr || es || pt || it || de ? String(x).replace('.', ',') : String(x);
  // japonais : en 万 (10 000) et 億 (100 000 000), « 450万€ », « 1億2000万€ »
  const ja = langue === 'ja';
  const manJa = v => { v = Math.round(v); const o = Math.floor(v / 10000), r = v % 10000; return o ? `${o}億${r ? r + '万' : ''}€` : `${v}万€`; };
  tt.argent = (n, u) => { if (fr) return `${n} ${u}€`; if (ja) { const x = parseFloat(String(n).replace(',', '.')); if (!isNaN(x)) return manJa(u === 'M' ? x * 100 : x / 10); return `${n}${u}€`; }
    // espace insécable : un montant ne se coupe jamais en fin de ligne
    if (es) return `${n}\u00a0${u === 'M' ? 'M€' : 'mil\u00a0€'}`; if (pt) return `€\u00a0${n}\u00a0${u === 'M' ? 'mi' : 'mil'}`;
    if (it) return `${n}\u00a0${u === 'M' ? 'mln' : 'mila'}\u00a0€`; if (de) return `${n}\u00a0${u === 'M' ? 'Mio.' : 'Tsd.'}\u00a0€`; return `€${n}${u}`; };
  // mois et jours dans la langue (0 = janvier ; 0 = lundi) : « mardi » / « Tuesday »
  const LOC = tt.LOC = { fr: 'fr-FR', en: 'en-GB', ja: 'ja-JP', es: 'es-ES', pt: 'pt-BR', it: 'it-IT', de: 'de-DE' };
  const loc = LOC[langue] || langue, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  tt.mois = i => new Intl.DateTimeFormat(loc, { month: 'long' }).format(new Date(2026, i, 15));
  // le jour i dans la langue l, écrit comme le jeu l'écrit (« terça » et non « terça-feira », trop long)
  tt.jourDe = (l, i) => { const s = new Intl.DateTimeFormat(LOC[l] || l, { weekday: 'long' }).format(new Date(2026, 5, 1 + i)).replace('-feira', ''); return /^(fr|es|pt|it)$/.test(l) ? s : cap(s); };
  tt.jourL = i => tt.jourDe(langue, i);
  tt.jourC = i => cap(new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(new Date(2026, 5, 1 + i)).replace('.', ''));
  tt.loc = loc;
  // un jour et son mois : « 13 juillet » / « 13 de julio » / « 13. Juli » ; puis une date en toutes lettres :
  // « mardi 13 juillet » / « Tuesday 13 July » / « Dienstag, 13. Juli » / « 7月13日 火曜日 » ; sans mois : « mardi 13 » / « 13日 火曜日 »
  tt.jourMois = (d, mois) => ja ? `${mois}${d}日` : es ? `${d} de ${mois}` : pt ? `${d === 1 ? '1º' : d} de ${mois}` : it && d === 1 ? `1º ${mois}` : de ? `${d}. ${mois}` : `${d} ${mois}`;
  tt.dateL = (jour, d, mois) => ja ? (mois ? `${mois}${d}日 ${jour}` : `${d}日 ${jour}`) : `${jour}${pt || de ? ',' : ''} ${mois ? tt.jourMois(d, mois) : d + (de ? '.' : '')}`;
  tt.ord = (n, fem) => { if (ja) return String(n); if (fr) return n === 1 ? (fem ? '1re' : '1er') : n + 'e'; if (es) return n + (fem ? '.ª' : '.º'); if (pt || it) return n + (fem ? 'ª' : 'º'); if (de) return n + '.'; const d = n % 100; return n + (d > 10 && d < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };
  // un mot du jeu repris au milieu d'une phrase : en minuscules, sauf en allemand (les noms gardent leur majuscule)
  tt.min = s => de ? String(s) : String(s).toLowerCase();
  window.tt = tt;
  document.documentElement.lang = langue;
})();
