/* ---------- reprendre une partie dans une autre langue ----------
   Une partie enregistre des textes déjà écrits (journal, carnets, objectifs, rôles des contacts…). À la reprise, FS_RETRAD les retrouve dans
   textes/<langue de la partie>.js, en sort les variables, et les réécrit dans la langue choisie. Les codes, les noms et les identifiants ne bougent pas.
   texte(s, de) : un texte ; objet(x, de) : tout un objet JSON ; de = langue de la partie (null = inconnue : toutes les langues chargées sont essayées). */
(() => {
  const T = window.FS_TEXTES, cur = tt.langue, cible = T[cur] || {};
  const tables = {}, cache = {};
  const echap = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const VAR = /\{\{([a-zA-Z_]+)\}\}|\{\{|\}\}|\{([A-Za-z0-9_]+)(?:\|([^|}]*)\|([^}]*))?\}/g;
  // un même texte peut servir à plusieurs clés : celles-ci d'abord (ce que les parties enregistrent)
  const AVANT = [/^commun\.(ROLES|NATS|TRAITS)/, /^(ds\.res|res)\./, /^scout\.carnet/, /^dec\./, /^hist\.s\./];
  const rang = k => { const i = AVANT.findIndex(r => r.test(k)); return i < 0 ? 9 : i; };
  const intl = (l, o, d) => new Intl.DateTimeFormat(tt.LOC[l] || l, o).format(d);
  // la table d'une langue : textes exacts, et modèles à variables rangés par un morceau de 4 lettres de leur plus long passage fixe
  function table(l) {
    if (tables[l]) return tables[l];
    const exact = new Map(), modeles = new Map(), src = T[l] || {};
    const cles = Object.keys(src).map((k, i) => [rang(k), i, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
    const ajoute = (s, k, i) => {
      if (typeof s !== 'string' || !s) return;
      const c = cible[k] != null ? cible[k] : T.fr[k], but = Array.isArray(c) ? c[i % c.length] : c; if (but == null) return;
      if (!/\{/.test(s)) { if (!exact.has(s)) exact.set(s, but); return; }
      // « {n} {n|but|buts} » : un modèle au singulier, un au pluriel
      const plur = [...new Set([...s.matchAll(/\{([A-Za-z0-9_]+)\|/g)].map(m => m[1]))].slice(0, 3);
      for (let bits = 0; bits < 1 << plur.length; bits++) {
        const un = v => !(bits >> plur.indexOf(v) & 1); let re = '', fin = 0, m, lit = 0, long = '', acc = ''; const vars = [];
        const passe = () => { if (acc.length > long.length) long = acc; acc = ''; };
        const fixe = t => { re += echap(t); lit += t.replace(/[\s·.,:()]/g, '').length; acc += t; };
        VAR.lastIndex = 0;
        while ((m = VAR.exec(s))) {
          fixe(s.slice(fin, m.index)); fin = VAR.lastIndex;
          if (m[0] === '{{') { fixe('{'); continue; } if (m[0] === '}}') { fixe('}'); continue; }
          const v = m[1] || m[2];
          if (m[3] !== undefined) { if (plur.includes(v)) fixe(un(v) ? m[3] : m[4]); continue; }
          passe(); if (vars.includes(v)) re += '[^]*?'; else { re += '([^]*?)'; vars.push(v); }
        }
        fixe(s.slice(fin)); passe(); if (lit < (l === 'ja' || /^\p{Lu}\p{Ll} \{/u.test(s) ? 2 : 3) || long.length < 2) continue;
        const g = long.slice(0, 4); if (!modeles.has(g)) modeles.set(g, []);
        modeles.get(g).push({ re: '^' + re + '$', vars, but, lit, long, nb: Object.fromEntries(plur.map(v => [v, un(v) ? 1 : 2])) });
      }
    };
    for (const k of cles) { const s = src[k]; if (Array.isArray(s)) s.forEach((x, i) => ajoute(x, k, i)); else ajoute(s, k, 0); }
    // les mois et les jours, écrits par le téléphone dans la langue
    for (let i = 0; i < 12; i++) { const d = new Date(2026, i, 15); exact.set(intl(l, { month: 'long' }, d), intl(cur, { month: 'long' }, d)); }
    for (let i = 0; i < 7; i++) { const a = tt.jourDe(l, i), b = tt.jourL(i); exact.set(a, b); exact.set(a.charAt(0).toUpperCase() + a.slice(1), b.charAt(0).toUpperCase() + b.slice(1)); }
    return (tables[l] = { exact, modeles, tailles: [...new Set([...modeles.keys()].map(k => k.length))] });
  }
  // les nombres d'une langue à l'autre : « 2,6 M€ » / « €2.6M » / « 260万€ » / « € 2,6 mi » / « 2,6 mln € » / « 2,6 Mio. € », « 3,4 », « 12e »
  // (le montant, l'unité écrite pour les millions) ; le nombre est lu avec un point, puis réécrit par tt.argent
  const MONTANT = { fr: [/(\d+(?:[,.]\d+)?)[ \u00a0]([Mk])€/g, 'M'], en: [/€(\d+(?:\.\d+)?)([Mk])/g, 'M'], es: [/(\d+(?:,\d+)?)[ \u00a0](M|mil[ \u00a0])€/g, 'M'], pt: [/€[ \u00a0](\d+(?:,\d+)?)[ \u00a0](mil?)(?!\p{L})/gu, 'mi'],
    it: [/(\d+(?:,\d+)?)[ \u00a0](mln|mila)[ \u00a0]€/g, 'mln'], de: [/(\d+(?:,\d+)?)[ \u00a0](Mio|Tsd)\.[ \u00a0]€/g, 'Mio'] };
  const METAUX = de => ['com.METAUX.bronze', 'commun.METAUX.argent', 'com.METAUX.or'].reduce((s, k) => T[de] && T[de][k] ? (x => s(x).split(T[de][k] + ' ').join(cible[k] + ' ')) : s, x => x);
  const argent = (s, de) => /★/.test(s) ? METAUX(de)(s) : MONTANT[de] ? s.replace(MONTANT[de][0], (m, n, u) => tt.argent(tt.virg(n.replace(',', '.')), u === MONTANT[de][1] ? 'M' : 'k'))
    : de === 'ja' ? s.replace(/(?:(\d+)億)?(?:(\d+)万)?€/g, (m, o, r) => { if (!o && !r) return m; const v = (+o || 0) * 10000 + (+r || 0); return v >= 100 ? tt.argent(tt.virg(v / 100), 'M') : tt.argent(v * 10, 'k'); }) : s;
  const nombre = (s, de) => { let m;
    if (/^-?\d+[,.]\d+$/.test(s)) return tt.virg(s.replace(',', '.'));
    if ((m = /^(\d+)(er|re|e|st|nd|rd|th|\.?[ºª]|\.)$/.exec(s)) && (m[2] !== '.' || de === 'de')) return tt.ord(+m[1], /re|ª/.test(m[2]));
    return argent(s, de); };
  const LETTRE = /[\p{L}]/u, CODE = /^([a-z0-9_:#/.-]+|[A-Z0-9]{1,4}\d?)$/;
  const rendre = (M, vals, de) => M.but.replace(VAR, (tout, k2, k1, un, plus) => {
    if (tout === '{{') return '{'; if (tout === '}}') return '}';
    const x = vals[k1 || k2];
    if (un !== undefined) return new Intl.PluralRules(cur).select(Math.abs(parseFloat(x)) || 0) === 'one' ? un : plus;
    return x == null ? '' : x;
  });
  // cherche un texte entier dans la langue l ; null s'il n'y est pas
  function trouve(s, l, prof) {
    const { exact, modeles, tailles } = table(l);
    if (exact.has(s)) return exact.get(s);
    const c0 = s.charAt(0), alt = c0 === c0.toLowerCase() ? c0.toUpperCase() : c0.toLowerCase();
    if (alt !== c0 && exact.has(alt + s.slice(1))) { const r = exact.get(alt + s.slice(1)); return (alt === alt.toUpperCase() ? r.charAt(0).toLowerCase() : r.charAt(0).toUpperCase()) + r.slice(1); }
    if (/[^.!?。]\s?[.!。]$/.test(s) && exact.has(alt + s.slice(1, -1))) return trouve(s.slice(0, -1), l, prof) + s.slice(-1);
    if (/[.。]$/.test(s) && exact.has(s.slice(0, -1))) return exact.get(s.slice(0, -1)) + s.slice(-1);
    let mieux = null, mv = null; const vus = new Set();
    for (let i = 0; i < s.length; i++) for (const n of tailles) { const L = modeles.get(s.substr(i, n)); if (!L) continue;
      for (const M of L) { if (vus.has(M) || (mieux && M.lit <= mieux.lit) || !s.includes(M.long)) continue; vus.add(M);
        if (!M.rx) M.rx = new RegExp(M.re); const m = M.rx.exec(s); if (m) { mieux = M; mv = m; } } }
    if (!mieux) return null;
    const vals = Object.assign({}, mieux.nb);
    mieux.vars.forEach((v, i) => { const x = mv[i + 1]; vals[v] = prof < 5 && (LETTRE.test(x) || /[€]|^-?\d+[,.]\d+$|^\d+\.$/.test(x)) ? une(x, l, prof + 1) : x; });
    return rendre(mieux, vals, l);
  }
  // un texte qui n'est pas entier dans le fichier : ses morceaux (balises, lignes, « a · b », phrases, parenthèses)
  // (« 3. Liga » n'est pas une fin de phrase)
  const COUPES = [/(<[^>]+>)/, /(\n)/, /( · )/, /((?<=[.!?…。！？»])(?<!(?:^|[^\d.,])\d{1,2}\.)\s*(?=\S))/, /( : |: )/, /([()«»「」“”]\s?)/, /(, )/];
  function une(s, l, prof = 0) {
    const m = /^(\s*)([^]*?)(\s*)$/.exec(s), c = m[2]; if (!c || (!LETTRE.test(c) && !/[€,.]/.test(c))) return s;
    if (/^\d+(er|re|e|st|nd|rd|th|\.?[ºª])$/.test(c) || !LETTRE.test(c)) return m[1] + nombre(c, l) + m[3];
    const cit = /^(«[^»]*»|“[^”]*”|„[^“]*“|「[^」]*」)(\s*)(\S[^]*)$/.exec(c); // une citation, puis une phrase : chacune la sienne
    if (cit && !table(l).exact.has(c)) return m[1] + une(cit[1], l, prof + 1) + cit[2] + une(cit[3], l, prof + 1) + m[3];
    const t = CODE.test(c) && prof === 0 ? null : trouve(c, l, prof); if (t != null) return m[1] + t + m[3];
    for (const R of COUPES) { const P = c.split(R); if (P.length < 2 || P.filter(x => x && x.trim()).length < 2 && P.length < 3) continue;
      const Q = P.map(x => x && /^<[^>]+>$/.test(x) ? x.replace(/(aria-label|title|alt)="([^"]+)"/g, (a, k, v) => `${k}="${une(v, l, prof + 1)}"`) : x && x !== c && x.trim() ? une(x, l, prof + 1) : x);
      if (Q.some((x, i) => x !== P[i])) return m[1] + Q.join('') + m[3]; }
    return m[1] + argent(c, l) + m[3];
  }
  const langues = de => (de ? [de] : ['fr', 'en', 'ja']).concat(['fr']).filter((l, i, A) => l !== cur && T[l] && A.indexOf(l) === i);
  function texte(s, de) {
    if (!s || de === cur || CODE.test(s) || !(LETTRE.test(s) || /[€]/.test(s))) return s;
    const c = cache[de || '?'] || (cache[de || '?'] = new Map()); if (c.has(s)) return c.get(s);
    let r = s; if (!de && trouve(s, cur, 9) != null) { c.set(s, s); return s; }
    for (const l of langues(de)) { const x = une(s, l); if (x !== s) { r = x; break; } }
    c.set(s, r); return r;
  }
  const exactSeul = (s, de) => { if (CODE.test(s)) return s; for (const l of langues(de)) { const e = table(l).exact; if (e.has(s)) return e.get(s); } return s; };
  // jamais traduits : les noms de personnes, images, identifiants ; à l'identique seulement (« un club partenaire ») : les champs qui portent un nom de club
  const NON = new Set(['nom', 'moi', 'prenom', 'ph', 'id', 'uid', 'pid', 'clubId', 'slot', 'm', 'mondeS', 'monde', 'bl', '$k', 'cle', 'nat', 'nk', 'lg']);
  const NOMS = new Set(['club', 'adv', 'court', 'ville', 'nous', 'rival', 'rivaux', 'notreVille', 'dom', 'ext', 'pretClub', 'de', 'vers', 'champion']);
  // des mots tout en minuscules qui sont pourtant des textes
  const MOTS = new Set(['langue']), mot = (s, de) => { for (const l of langues(de)) { const e = table(l).exact; if (e.has(s)) return e.get(s); } return s; };
  function objet(x, de, champ) {
    if (typeof x === 'string') return MOTS.has(champ) ? mot(x, de) : NON.has(champ) || x.length > 20000 || /^[{[]"/.test(x) ? x : NOMS.has(champ) ? exactSeul(x, de) : texte(x, de);
    if (!x || typeof x !== 'object') return x;
    if (Array.isArray(x)) return x.map(v => objet(v, de, champ));
    const o = {}; for (const k of Object.keys(x)) { const n = NON.has(champ) || !/[ \u3040-\u30ff\u4e00-\u9fff]|^\p{Lu}\p{Ll}/u.test(k) ? k : exactSeul(k, de); o[n] = objet(x[k], de, k === 'v' && x.$a ? champ : k); }
    if (o.sel && o.desel && cur !== 'fr') o.desel = tt('commun.desel', { sel: o.sel }); // « des Bleus » n'existe qu'en français
    return o;
  }
  // un paquet de sauvegarde { s: JSON (avec sa langue), lab } ; charge au besoin le fichier de sa langue (partie venue du compte en ligne)
  const charger = l => T[l] ? Promise.resolve() : new Promise(ok => { const e = document.createElement('script'); e.src = 'textes/' + l + '.js'; e.onload = e.onerror = ok; document.head.appendChild(e); });
  const noter = l => { try { const u = (localStorage.getItem('cm-langues') || '').split(',').filter(Boolean); if (!u.includes(l)) localStorage.setItem('cm-langues', u.concat(l).join(',')); } catch (e) { /* pas de stockage */ } };
  async function paquet(pk) {
    if (!pk || typeof pk.s !== 'string') return pk;
    // une ancienne tournure, changée le 22/12
    if (/Directeur sportif du |Sporting director of /.test(pk.s)) pk = Object.assign({}, pk, { s: pk.s.replace(/Directeur sportif du /g, 'Directeur sportif · ').replace(/Sporting director of /g, 'Sporting director · ') });
    try {
      const d = JSON.parse(pk.s), de = d.langue || null; if (de === cur) return pk;
      for (const l of de ? [de] : ['fr', 'en', 'ja']) await charger(l); // sans langue notée : une partie d'avant le 22/12
      const r = objet(d, de); r.langue = cur;
      return Object.assign({}, pk, { s: JSON.stringify(r), lab: pk.lab ? texte(pk.lab, de) : pk.lab });
    } catch (e) { console.warn('partie non retraduite', e); return pk; }
  }
  window.FS_RETRAD = { texte, objet, paquet, noter };
})();
