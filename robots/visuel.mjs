// Robot testeur VISUEL de Club Mercato (sans IA).
// Il parcourt le jeu (scout et directeur sportif) en largeur de téléphone, 360 et 412 px, en cliquant partout
// (onglets, fiches, fenêtres comme « Nouvelle demande », entretiens, supervision…), et sur chaque écran il mesure :
//   - les éléments qui se CHEVAUCHENT (un bouton posé sur une pastille, deux textes l'un sur l'autre) ;
//   - les textes COUPÉS (points de suspension « … », texte rogné par son cadre, lignes coupées) ;
//   - les textes qui DÉBORDENT de leur bouton ou de leur pastille ;
//   - les éléments HORS ÉCRAN (à droite ou à gauche) et la page qui défile de côté.
// Chaque problème est photographié (entouré en rouge) et listé dans robots/visuel/rapport-visuel.md.
//
// Les problèmes déjà connus sont dans robots/visuel-connus.txt : seuls les NOUVEAUX font échouer le test.
// Après une correction, la ligne disparaît d'elle-même du rapport ; pour remettre la liste à jour : --maj-connus.
//
// Lancer : node robots/visuel.mjs [--largeurs 360,412] [--parties 2] [--actions 350] [--maj-connus]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const LARGEURS = String(arg('largeurs', '360,412')).split(',').map(Number);
const HAUTEUR = { 360: 780, 412: 915 };
const PARTIES = +arg('parties', 2), ACTIONS = +arg('actions', 350), GRAINE = +arg('graine', 7);
const MAJ = process.argv.includes('--maj-connus');
const LANGUE = arg('langue', 'fr'); // --langue en : le jeu en anglais (cm-langue) ; français par défaut (le navigateur du robot est en anglais)
const PARA = +arg('paralleles', 4);
const MINUTES = +arg('minutes', 8); // au-delà, chaque parcours s'arrête et le rapport est écrit
const T0 = Date.now(), tropTard = () => (Date.now() - T0) / 60000 > MINUTES;
const SORTIE = join(ICI, 'visuel');
const CONNUS = join(ICI, 'visuel-connus.txt');
const PAGE = pathToFileURL(arg('page', join(ICI, '..', 'index.html'))).href + '#rapide';
const MAX_CAPTURES = +arg('captures', 80);
const TOUT = process.argv.includes('--tout-capturer'); // une capture de chaque écran, même sans problème (pour regarder)

const prng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;

// avant le jeu : hasard fixé par la graine ; on note les textes manquants du fichier textes/fr.js
const initScript = g => { window.FS_SANS_FORMATION = true; window.FS_ADMIN = true; // le stage de recruteur : capturé à part
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  let s = g * 7919 + 13;
  Math.random = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
  window.__manque = [];
  const w = console.warn; console.warn = (...a) => { if (/Texte manquant/.test(a[0])) window.__manque.push(String(a[1])); return w.apply(console, a); };
};

// ---------------------------------------------------------------- dans la page : ce que le robot peut cliquer
function lireCibles() {
  const vis = el => { if (!el.isConnected) return false; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const st = getComputedStyle(el); return st.visibility !== 'hidden' && st.display !== 'none'; };
  const interdit = el => {
    const t = (el.textContent || '').trim();
    return el.closest('#top') && /↺|Recommencer|Start again/.test(t) || el.matches('[data-role-choice],[data-reset],#rz,#rzok,#fsblocb,[data-rep],[data-lg],#cptb,#cpts,[data-bur="cpt"]') || !!el.closest('#cpte')
      || /Recommencer|Changer de rôle|Rejouer|Nouvelle carrière|Outils de test|Supprimer|Start again|Change role|Play again|New career|Test tools|Delete/i.test(t) || el.closest('.outils,#outils,[data-outils]');
  };
  const ov = document.getElementById('ov'), foot = document.getElementById('foot');
  const racine = ov && ov.innerHTML.trim() ? ov : document;
  const els = [...racine.querySelectorAll('button, [data-role], select, .tile, .lp, [onclick], [data-tab], [data-j], [data-id]')]
    .concat([...racine.querySelectorAll('div, span, li, a')].filter(e => e.onclick))
    .filter((e, i, a) => a.indexOf(e) === i && vis(e) && !e.disabled && !interdit(e));
  window.__robot = els;
  const navOn = (document.querySelector('#nav button.on') || {}).textContent || '';
  const titre = ((document.querySelector('#ov h2') || document.querySelector('#main .hd') || document.querySelector('#main h1') || document.querySelector('#main h2') || {}).textContent || '').trim();
  // le sous-onglet choisi (Mercato › Recherches, Bureau › Mes joueurs…), pas les choix d'un formulaire
  const sous = [...document.querySelectorAll('#main [role="tab"][aria-selected="true"], #main .ftabs .on, #main [data-mtab].on, #main [data-ftab].on, #main [data-tab].on')]
    .map(e => e.textContent.trim().replace(/\s*\d+.*$/, '').replace(/\s*\(.*$/, '')).filter((x, i, a) => x && a.indexOf(x) === i).join('/').slice(0, 40);
  // une fenêtre ouverte : on la nomme par son genre (classes) plutôt que par son titre, souvent un nom de joueur
  const ovEl = ov && ov.querySelector(':scope > * > *');
  const genre = ovEl ? [...ovEl.classList].filter(k => !/^(on|ok|in|open|show)$/.test(k)).slice(0, 2).join('.') : '';
  return {
    cibles: els.map((e, i) => ({ i, bas: !!(foot && foot.contains(e)), ov: racine === ov, nav: !!e.closest('#nav'),
      txt: (e.textContent || e.value || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 50) })),
    sig: ((document.getElementById('main') || {}).innerHTML || '').length + '|' + ((ov || {}).innerHTML || '').length + '|' + navOn + '|' + titre,
    ecran: [navOn.trim(), sous, ov && ov.innerHTML.trim() ? 'fenêtre' + (genre ? ' .' + genre : '') + ' « ' + titre.slice(0, 40) + ' »' : titre.slice(0, 40)].filter(Boolean).join(' › '),
    ovOuvert: !!(ov && ov.innerHTML.trim()),
    erreur: (document.getElementById('fserr') || {}).textContent || ''
  };
}

function agir([i, x]) {
  const e = window.__robot[i]; if (!e) return;
  if (e.tagName === 'SELECT') { const o = e.options; if (o.length) e.selectedIndex = Math.floor(x * o.length); e.dispatchEvent(new Event('change', { bubbles: true })); return; }
  e.click();
}

// ---------------------------------------------------------------- dans la page : les mesures
// Rend la liste des défauts visibles dans la zone affichée (y compris après défilement : le robot fait défiler et rappelle).
function mesurer() {
  const W = innerWidth, H = innerHeight, out = [];
  const cacheSt = new Map(); const st = el => { let x = cacheSt.get(el); if (!x) { x = getComputedStyle(el); cacheSt.set(el, x); } return x; };
  const visible = el => { const s = st(el); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return false; for (let a = el; a && a !== document.body; a = a.parentElement) if (+st(a).opacity === 0) return false; return true; };
  const chemin = el => { const p = []; for (let a = el; a && a !== document.body && p.length < 3; a = a.parentElement) { if (a.id) { p.unshift('#' + a.id); break; } const c = [...a.classList].filter(k => !/^(on|ok|sel|pulse|ch|f)$/.test(k)).slice(0, 2).join('.'); p.unshift(a.tagName.toLowerCase() + (c ? '.' + c : '')); } return p.join(' > '); };
  const texte = el => (el.getAttribute('role') === 'img' && el.getAttribute('aria-label') || el.innerText || el.textContent || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const rectTexte = el => { // les boîtes du texte propre à l'élément (pas celles de ses enfants)
    const rs = []; for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const r = document.createRange(); r.selectNodeContents(n); rs.push(...r.getClientRects()); }
    return rs.filter(r => r.width > 0.5 && r.height > 0.5);
  };
  const union = rs => { const u = rs.reduce((u, r) => u ? { left: Math.min(u.left, r.left), top: Math.min(u.top, r.top), right: Math.max(u.right, r.right), bottom: Math.max(u.bottom, r.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, null); if (u) { u.width = u.right - u.left; u.height = u.bottom - u.top; } return u; };
  const calque = el => { for (let a = el; a; a = a.parentElement) { const p = st(a).position; if (p === 'fixed' || p === 'sticky') return a; if (a.id === 'ov' || a.id === 'nav' || a.id === 'foot' || a.id === 'top') return a; } return document.body; };
  const scrollX = el => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const s = st(a); if (/(auto|scroll)/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1) return a; } return null; };
  // une fenêtre ouverte cache la page : on ne regarde alors que la fenêtre
  const ovO = document.getElementById('ov');
  const racines = ovO && ovO.innerHTML.trim() ? [ovO] : [document.getElementById('phone')].filter(Boolean);
  // la partie réellement visible d'un élément : coupée par les zones qui défilent (et l'écran)
  const partVisible = (el, r) => { let x1 = Math.max(r.left, 0), y1 = Math.max(r.top, 0), x2 = Math.min(r.right, W), y2 = Math.min(r.bottom, H);
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const sa = st(a); if (/(auto|scroll|hidden|clip)/.test(sa.overflowY + sa.overflowX)) { const ra = a.getBoundingClientRect(); { x1 = Math.max(x1, ra.left); y1 = Math.max(y1, ra.top); x2 = Math.min(x2, ra.right); y2 = Math.min(y2, ra.bottom); } } }
    return x2 - x1 > 1 && y2 - y1 > 1 ? { left: x1, top: y1, right: x2, bottom: y2 } : null; };
  const tous = racines.flatMap(r => [...r.querySelectorAll('*')]).filter(e => !/^(SCRIPT|STYLE|svg|path|g|circle|rect|line|polyline|polygon|defs|use|stop|linearGradient|radialGradient|BR)$/i.test(e.tagName));
  const aCadre = x => { const sx = st(x); return (sx.backgroundColor !== 'rgba(0, 0, 0, 0)' && sx.backgroundColor !== 'transparent') || sx.backgroundImage !== 'none' || parseFloat(sx.borderLeftWidth) > 0 || parseFloat(sx.borderTopWidth) > 0 || x.matches('button,[data-tab]'); };
  const ra0 = a => a.getBoundingClientRect();
  const dansVue = r => r.bottom > 1 && r.top < H - 1 && r.right > 1 && r.left < W - 1;
  const entoure = rs => rs.map(r => ({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.right - r.left), h: Math.round(r.bottom - r.top) }));
  const ajoute = (type, els, rects, detail) => out.push({ type, quoi: els.map(chemin), textes: els.map(texte), rects: entoure(rects), detail });

  // 1) les éléments porteurs de texte, et les commandes
  const feuilles = [], vus = new Set();
  for (const el of tous) {
    const r = el.getBoundingClientRect();
    // un texte écrasé à zéro de large (ex. le nom du joueur qui disparaît d'une carte)
    if ((r.width < 3 || r.height < 3) && r.height + r.width > 0 && visible(el) && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1) && dansVue({ ...r.toJSON(), right: r.right + 1, bottom: r.bottom + 1 })
      && st(el).display !== 'inline') ajoute('texte écrasé', [el], [{ left: r.left - 4, top: r.top - 4, right: r.right + 4, bottom: r.bottom + 4 }], `le texte n'a plus que ${Math.round(r.width)} × ${Math.round(r.height)} px : il a disparu`);
    if (!r.width || !r.height || !visible(el)) continue;
    const rt = rectTexte(el), commande = el.matches('button,input,select,textarea,a[href],[data-tab]');
    if (!rt.length && !commande) continue;
    const pv = partVisible(el, r.width && r.height ? r : (rt.length ? union(rt) : r)); if (!pv) continue;
    feuilles.push({ el, r, rt, u: rt.length ? union(rt) : null, commande, cadre: aCadre(el), pv });
  }
  // les images utiles (étoiles, icônes) : on vérifie qu'aucun texte ni bouton ne se pose dessus
  const graphiques = tous.filter(e => e.matches('[role="img"], .stmm, .st') && !e.parentElement.closest('[role="img"], .stmm, .st')).map(el => { const svgs = [...el.querySelectorAll('svg')].map(x => x.getBoundingClientRect()).filter(x => x.width > 1); return { el, r: svgs.length ? union(svgs) : el.getBoundingClientRect(), rt: svgs, u: null, commande: false, graphique: true }; }).filter(f => f.r.width > 2 && f.r.height > 2 && visible(f.el) && (f.pv = partVisible(f.el, f.r)));

  // 2) textes coupés / débordants / hors écran
  for (const f of feuilles) {
    const { el, r, u } = f, s = st(el);
    if (!dansVue(r)) continue;
    if (s.textOverflow === 'ellipsis' && el.clientWidth < 12 && el.scrollWidth > 20) ajoute('texte écrasé', [el], [{ left: r.left - 4, top: r.top - 2, right: r.right + 4, bottom: r.bottom + 2 }], `le texte n'a plus que ${el.clientWidth} px de place : il a disparu`);
    else if (s.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) ajoute('texte coupé (…)', [el], [r], `le texte fait ${el.scrollWidth} px pour ${el.clientWidth} px de place`);
    else if (s.webkitLineClamp && s.webkitLineClamp !== 'none' && el.scrollHeight > el.clientHeight + 2) ajoute('texte coupé (lignes)', [el], [r], `${s.webkitLineClamp} ligne(s) affichée(s), le texte en demande plus`);
    if (u) {
      // rogné par un cadre qui cache ce qui dépasse
      for (let a = el; a && a !== document.body; a = a.parentElement) {
        const sa = st(a); const cx = /(hidden|clip)/.test(sa.overflowX), cy = /(hidden|clip)/.test(sa.overflowY);
        if (!cx && !cy) continue;
        if (a === el && s.textOverflow === 'ellipsis') continue;
        if (a !== el && sa.textOverflow === 'ellipsis') { const rq = a.getBoundingClientRect(); if (a.clientWidth < 12 && a.scrollWidth > 20) ajoute('texte écrasé', [a], [{ left: rq.left - 4, top: rq.top - 2, right: rq.right + 4, bottom: rq.bottom + 2 }], `le texte n'a plus que ${a.clientWidth} px de place : il a disparu`); else if (a.scrollWidth > a.clientWidth + 1) ajoute('texte coupé (…)', [a], [ra0(a)], `le texte fait ${a.scrollWidth} px pour ${a.clientWidth} px de place`); break; }
        const ra = a.getBoundingClientRect();
        const dx = cx && (u.right > ra.right + 2 || u.left < ra.left - 2), dy = cy && (u.bottom > ra.bottom + 2 || u.top < ra.top - 2);
        if ((dx || dy) && a.id !== 'phone' && !a.matches('.main,#main')) { ajoute('texte rogné', [el, a], [r, ra], `le texte dépasse ${dx ? 'sur le côté' : 'en hauteur'} d'un cadre qui le cache`); break; }
      }
      // déborde visiblement de son bouton, de sa pastille ou de sa tuile (cadre = l'élément ou un parent proche qui a un fond ou une bordure)
      let cadre = null; for (let a = el, k = 0; a && k < 4 && !/^(phone|main|ov)$/.test(a.id); a = a.parentElement, k++) { const sa = st(a); if (/(auto|scroll)/.test(sa.overflowY + sa.overflowX)) break; if (aCadre(a)) { cadre = a; break; } if (/(hidden|clip)/.test(sa.overflowX)) break; }
      // un cadre qui défile (fiche, fenêtre) : ce qui dépasse se voit en faisant défiler, ce n'est pas un débordement
      if (cadre) {
        const b0 = cadre.getBoundingClientRect();
        if ((u.right > b0.right + 3 || u.left < b0.left - 3 || u.bottom > b0.bottom + 4) && !/(hidden|clip)/.test(st(cadre).overflowX)) ajoute('texte qui déborde', cadre === el ? [el] : [el, cadre], cadre === el ? [r] : [u, b0], 'le texte sort de son bouton, de sa pastille ou de sa tuile');
      }
    }
    const coupe = /(hidden|clip)/.test(s.overflowX) || s.textOverflow === 'ellipsis';
    const b = u && !coupe ? { left: Math.min(r.left, u.left), right: Math.max(r.right, u.right) } : r;
    if ((b.right > W + 1 || b.left < -1) && !scrollX(el)) {
      let cache = false; for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (/(hidden|clip)/.test(st(a).overflowX) && a.id !== 'phone') { cache = true; break; }
      if (!cache) ajoute('hors écran', [el], [r], `l'élément va de ${Math.round(b.left)} à ${Math.round(b.right)} px, l'écran fait ${W} px`);
    }
  }
  // 3) 17/12 : bouton trop grand pour son mot (ex. « Fin » sous le terrain) ou texte décentré (vide d'un côté) : on mesure le texte réel
  for (const el of tous) {
    if (!el.matches('button') || el.querySelector('img,.ava,.ph,input')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height || !dansVue(r) || !visible(el)) continue;
    // le contenu réel : les textes, et les icônes qui sont bien DANS le bouton (une icône déplacée hors du bouton laisse un vide)
    const rs = []; const tw0 = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let n; (n = tw0.nextNode());) if (n.textContent.trim()) { const q = document.createRange(); q.selectNodeContents(n); rs.push(...q.getClientRects()); }
    if (!rs.length) continue;
    for (const g of el.querySelectorAll('svg')) { const q = g.getBoundingClientRect(); if (q.width > 1 && q.left >= r.left - 1 && q.right <= r.right + 1 && q.top >= r.top - 1 && q.bottom <= r.bottom + 1) rs.push(q); }
    const u = union(rs), tw = u.right - u.left; if (tw < 4) continue;
    const gl = u.left - r.left, gr = r.right - u.right, pleine = r.width > W * 0.42;
    // un groupe de boutons de même largeur (Bronze / Argent / Or) : la largeur vient du groupe, pas du mot
    const freres = [...el.parentElement.children].filter(x => x !== el && x.matches('button') && Math.abs(x.getBoundingClientRect().width - r.width) < 3);
    if (!pleine && !freres.length && tw < 70 && r.width > tw * 3 + 48) ajoute('bouton surdimensionné', [el], [r], `le bouton fait ${Math.round(r.width)} px pour un mot de ${Math.round(tw)} px`);
    else if (Math.abs(gl - gr) > Math.max(12, tw * 0.3) && Math.min(gl, gr) >= 0 && st(el).textAlign !== 'left' && st(el).textAlign !== 'start' && st(el).justifyContent !== 'flex-start' && st(el).justifyContent !== 'space-between') ajoute('texte décentré', [el], [r], `${Math.round(gl)} px de vide à gauche, ${Math.round(gr)} px à droite`);
  }
  // 4) texte illisible : trop peu de contraste entre la couleur du texte et le fond uni juste derrière (ex. badge pâle sur bleu)
  const rgba = c => { const m = c.match(/[\d.]+/g); return m ? { r: +m[0], g: +m[1], b: +m[2], a: m[3] == null ? 1 : +m[3] } : null; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const mix = (h, b, a) => ({ r: h.r * a + b.r * (1 - a), g: h.g * a + b.g * (1 - a), b: h.b * a + b.b * (1 - a), a: 1 });
  for (const f of feuilles) {
    if (!f.u || !dansVue(f.r) || f.el.closest('svg')) continue;
    // le fond : on empile les fonds unis des parents jusqu'au premier opaque (une image ou un dégradé = on ne sait pas, on passe)
    const couches = []; let inconnu = false, opa = 1;
    for (let a = f.el; a; a = a.parentElement) {
      const sa = st(a); opa *= +sa.opacity;
      if (sa.backgroundImage !== 'none') { inconnu = true; break; }
      const c = rgba(sa.backgroundColor); if (c && c.a > 0) { couches.push(c); if (c.a >= 0.99) break; }
    }
    if (inconnu || !couches.length) continue;
    let fond = { r: 10, g: 26, b: 28, a: 1 }; for (const c of couches.reverse()) fond = mix(c, fond, c.a);
    const t = rgba(st(f.el).color); if (!t) continue;
    const coul = mix(t, fond, t.a * opa);
    const L1 = lum(coul), L2 = lum(fond), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < 2.2) ajoute('texte peu lisible', [f.el], [f.r], `contraste ${ratio.toFixed(1)} : 1 entre le texte et son fond (lisible à partir de 3 : 1 environ)`);
  }
  // 5) COHÉRENCE (08/12 nuit) : ce que l'œil voit tout de suite, même quand rien n'est « cassé »
  //   a) dans une même liste, les cartes joueurs doivent avoir la même hauteur (même carte partout) ;
  //   b) un portrait ne doit jamais être déformé (proportions de l'image ≠ proportions affichées sans recadrage),
  //      ni trop recadré (cadre beaucoup plus haut ou plus large que l'image), et dans une liste tous les portraits ont la même taille ;
  //   c) des étoiles ne sortent jamais de leur case (ex. une fourchette min–max sur le terrain qui déborde sur le voisin).
  {
    const etat = /^(on|hot|sel|off|rec|nu|pulse)$/;
    const cartes = racines.flatMap(r => [...r.querySelectorAll('.cj')]).filter(c => { const r = c.getBoundingClientRect(); return r.height > 10 && visible(c) && dansVue(r); });
    // la liste d'une carte : le premier parent qui contient au moins deux cartes de la même sorte
    const sorte = c => [...c.classList].filter(k => !etat.test(k)).sort().join('.');
    const groupes = new Map();
    for (const c of cartes) {
      let a = c.parentElement; while (a && a !== document.body && a.querySelectorAll(':scope .cj').length < 2) a = a.parentElement;
      if (!a || a === document.body) continue;
      const k = a; if (!groupes.has(k)) groupes.set(k, new Map()); const g = groupes.get(k), so = sorte(c); if (!g.has(so)) g.set(so, []); g.get(so).push(c);
    }
    for (const g of groupes.values()) for (const [so, L] of g) {
      if (L.length < 2 || !/\bstd\b/.test(so)) continue;
      const hs = L.map(c => c.getBoundingClientRect().height), mi = Math.min(...hs), ma = Math.max(...hs);
      if (ma - mi > 4) { const a = L[hs.indexOf(ma)], b = L[hs.indexOf(mi)]; ajoute('cartes de hauteurs différentes', [a, b], [a.getBoundingClientRect(), b.getBoundingClientRect()], `dans la même liste, une carte fait ${Math.round(ma)} px de haut et une autre ${Math.round(mi)} px : la carte joueur doit être la même partout`); }
      const ps = L.map(c => c.querySelector('img.ph')).filter(Boolean).map(i => i.getBoundingClientRect()).filter(r => r.width > 2);
      if (ps.length >= 2) { const ws = ps.map(r => Math.round(r.width)), hh = ps.map(r => Math.round(r.height)); if (Math.max(...ws) - Math.min(...ws) > 2 || Math.max(...hh) - Math.min(...hh) > 2) { const k1 = hh.indexOf(Math.max(...hh)), k2 = hh.indexOf(Math.min(...hh)); ajoute('portraits de tailles différentes', [L[k1], L[k2]], [ps[k1], ps[k2]], `dans la même liste, un portrait fait ${ws[k1]} × ${hh[k1]} px et un autre ${ws[k2]} × ${hh[k2]} px`); } }
    }
    for (const r0 of racines) for (const im of r0.querySelectorAll('img.ph')) {
      if (!im.complete || !im.naturalWidth || !visible(im)) continue;
      const r = im.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || !dansVue(r)) continue;
      const nat = im.naturalHeight / im.naturalWidth, aff = r.height / r.width, fit = st(im).objectFit;
      if (!/cover|contain/.test(fit) && Math.abs(aff / nat - 1) > 0.06) ajoute('portrait déformé', [im], [r], `l'image est étirée : proportions ${aff.toFixed(2)} affichées pour ${nat.toFixed(2)} à l'origine`);
      // 22/12 : la photo remplit toute la hauteur de la carte joueur ou entraîneur (décision de Jérome), donc plus recadrée sur une carte haute
      else if (fit === 'cover' && (aff / nat > (im.closest('.cj.std .cjp, .coachp') ? 2.8 : 1.45) || aff / nat < 0.69)) ajoute('portrait déformé', [im], [r], `le visage est trop recadré (cadre ${Math.round(r.width)} × ${Math.round(r.height)} px pour une image carrée) : il paraît étiré ou zoomé`);
    }
    const grs = racines.flatMap(r => [...r.querySelectorAll('.stmm, .st')]).filter(e => !e.parentElement.closest('.stmm, .st') && visible(e));
    for (const e of grs) {
      const svgs = [...e.querySelectorAll('svg')].map(x => x.getBoundingClientRect()).filter(x => x.width > 1); if (!svgs.length) continue;
      const u = union(svgs); if (!dansVue(u)) continue;
      let c = e.parentElement; while (c && c !== document.body && /^inline/.test(st(c).display)) c = c.parentElement;
      if (!c || c === document.body) continue;
      const rc = c.getBoundingClientRect();
      if (u.left < rc.left - 3 || u.right > rc.right + 3) ajoute('étoiles hors de leur case', [e, c], [u, rc], `les étoiles vont de ${Math.round(u.left)} à ${Math.round(u.right)} px, leur case de ${Math.round(rc.left)} à ${Math.round(rc.right)} px`);
    }
  }
  const se = document.scrollingElement; if (se.scrollWidth > W + 1) out.push({ type: 'page trop large', quoi: ['page'], textes: [''], rects: [], detail: `la page fait ${se.scrollWidth} px de large pour ${W} px d'écran : elle défile de côté` });
  const ph = document.getElementById('phone'); if (ph && ph.scrollWidth > ph.clientWidth + 1) out.push({ type: 'page trop large', quoi: ['#phone'], textes: [''], rects: [], detail: `le contenu fait ${ph.scrollWidth} px pour ${ph.clientWidth} px` });

  // 3) chevauchements : deux textes, ou une commande et un texte, l'un sur l'autre, et vraiment visibles tous les deux à cet endroit
  // une pastille ou un bouton (fond ou bordure) compte en entier ; un texte nu, seulement ses lettres
  const boites = f => f.graphique ? f.rt : f.rt.length && !f.commande && !f.cadre ? f.rt : [f.r];
  const dedans = (a, b) => a.contains(b) || b.contains(a);
  const pres = feuilles.concat(graphiques).filter(f => dansVue(f.r));
  // balayage de haut en bas : on ne compare que les éléments qui se recouvrent en hauteur (rapide même sur une longue liste)
  const haut = f => Math.max(f.r.top, f.pv.top), bas = f => Math.min(f.r.bottom, f.pv.bottom);
  pres.sort((a, b) => haut(a) - haut(b));
  for (let i = 0; i < pres.length; i++) for (let j = i + 1; j < pres.length && haut(pres[j]) < bas(pres[i]); j++) {
    const A = pres[i], B = pres[j];
    if ((A.graphique && B.graphique) || dedans(A.el, B.el) || calque(A.el) !== calque(B.el)) continue;
    // pastilles des postes secondaires posées exprès sur le bas du portrait
    if ((A.el.closest('.cjp2') && B.el.closest('.cjp')) || (B.el.closest('.cjp2') && A.el.closest('.cjp'))) continue;
    // badge de poste posé exprès sur le bas du portrait du même joueur (terrain de l'écran Club)
    const jA = A.el.closest('.eqp'), jB = B.el.closest('.eqp');
    if (jA && jA === jB && ((A.el.closest('.cjpo') && B.el.closest('.eqv')) || (B.el.closest('.cjpo') && A.el.closest('.eqv')))) continue;
    // un bouton qui contient l'autre élément visuellement (ex. étiquette posée dans une carte cliquable) : seulement si l'un est une commande et l'autre un texte hors de lui
    let hit = null;
    for (const ra of boites(A)) { for (const rb of boites(B)) {
      const x1 = Math.max(ra.left, rb.left, A.pv.left, B.pv.left), x2 = Math.min(ra.right, rb.right, A.pv.right, B.pv.right), y1 = Math.max(ra.top, rb.top, A.pv.top, B.pv.top), y2 = Math.min(ra.bottom, rb.bottom, A.pv.bottom, B.pv.bottom);
      if (x2 - x1 > 3 && y2 - y1 > 3) { hit = { x: (x1 + x2) / 2, y: (y1 + y2) / 2, ra, rb }; break; }
    } if (hit) break; }
    if (!hit || hit.x < 0 || hit.y < 0 || hit.x > W || hit.y > H) continue;
    // les deux doivent être réellement peints à cet endroit (pas cachés par un cadre qui rogne) : on les cherche dans la pile du point
    const pile = document.elementsFromPoint(hit.x, hit.y);
    const ici = f => pile.some(p => p === f.el || f.el.contains(p)) || (st(f.el).pointerEvents === 'none' && pile.some(p => p.contains(f.el)));
    if (!ici(A) || !ici(B)) continue;
    ajoute('chevauchement', [A.el, B.el], [hit.ra, hit.rb], 'deux éléments affichés l\'un sur l\'autre');
  }
  // 7) 20/12 : des étoiles qui s'EMPILENT au lieu de tenir sur une ligne (un groupe min–max, ou les 5 étoiles d'un groupe, une par ligne)
  // (les colonnes de l'écran Comparer (.cpr) sont trop étroites : le min au-dessus du max y est voulu)
  for (const g of tous.filter(e => e.matches('.stmm, .st') && !e.parentElement.closest('.stmm, .st') && !e.closest('.cpr'))) {
    const r = g.getBoundingClientRect(); if (!r.width || !dansVue(r) || !visible(g)) continue;
    const ss = [...g.querySelectorAll('svg')].map(x => x.getBoundingClientRect()).filter(q => q.width > 1);
    if (ss.length < 2) continue;
    const h = Math.min(...ss.map(q => q.height)), tops = ss.map(q => q.top), ecart = Math.max(...tops) - Math.min(...tops);
    if (ecart > h * 0.6) ajoute('étoiles empilées', [g], [r], `les étoiles tiennent sur ${Math.round(ecart / h) + 1} lignes au lieu d'une`);
  }
  return out;
}

// liste des zones qui défilent (le contenu de la page, la fenêtre ouverte)
function zonesDefilement() {
  const z = [...document.querySelectorAll('#main, #ov *')].filter(e => { const s = getComputedStyle(e); return /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 20 && e.clientHeight > 100; });
  z.forEach((e, i) => e.dataset.visz = i);
  return z.map(e => ({ i: +e.dataset.visz, h: e.clientHeight, sh: e.scrollHeight, y: e.scrollTop }));
}
const defiler = ([i, y]) => { const e = document.querySelector(`[data-visz="${i}"]`); if (e) e.scrollTop = y; };

function entourer(rects) {
  const d = document.createElement('div'); d.id = '__vis';
  d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
  rects.forEach((r, k) => { const b = document.createElement('div'); b.style.cssText = `position:absolute;left:${r.x - 2}px;top:${r.y - 2}px;width:${r.w + 4}px;height:${r.h + 4}px;border:2px solid ${k ? '#ff2bd6' : '#ff2020'};border-radius:3px;box-shadow:0 0 0 2px #0008`; d.appendChild(b); });
  document.body.appendChild(d);
}

// ---------------------------------------------------------------- le parcours
const cle = p => [p.type, p.ecranCourt, ...p.quoi].join(' | ').replace(/\d+/g, '#');

async function parcourir(browser, role, largeur, graine, trouve, journal) {
  const ctx = await browser.newContext({ viewport: { width: largeur, height: HAUTEUR[largeur] || 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/^https?:/, rt => rt.abort());
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(String(e.message || e).slice(0, 200)));
  await page.addInitScript(initScript, graine);
  if (LANGUE) await page.addInitScript(l => localStorage.setItem('cm-langue', l), LANGUE);
  const t0 = new Date(2026, 6, 1).getTime() + graine * 1000;
  await page.clock.install({ time: t0 });
  await page.clock.pauseAt(t0 + 60000);
  await page.goto(PAGE);
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
  await page.clock.runFor(500);
  journal.ecrans0 = journal.ecrans0 || new Set();
  // l'écran de choix du métier lui-même
  await verifier(page, role, largeur, 'Accueil › Quel métier ?', trouve, journal);
  await page.evaluate(rl => document.querySelector(`[data-role="${rl}"]`).click(), role);
  await page.evaluate(() => document.getElementById('nomgo').click());
  await page.clock.runFor(800);
  const r = prng(graine * 31 + largeur), dejaClique = new Map(), mesures = new Map();
  let derniere = '';
  for (let n = 0; n < ACTIONS && !tropTard(); n++) {
    const v = await page.evaluate(lireCibles);
    if (v.erreur) await page.evaluate(() => document.getElementById('fserr').remove());
    const ecran = (role === 'ds' ? 'DS' : 'Scout') + ' › ' + v.ecran;
    // mesurer chaque nouvel état d'écran (jusqu'à 3 variantes du même écran, pour voir des joueurs différents)
    if (v.sig !== derniere) {
      derniere = v.sig;
      const k = ecran.replace(/\d+/g, '#'), m = mesures.get(k) || 0;
      if (m < 3) { mesures.set(k, m + 1); await verifier(page, role, largeur, ecran, trouve, journal); }
    }
    if (!v.cibles.length) break;
    const pool = v.ovOuvert ? v.cibles.filter(c => c.ov) : v.cibles;
    const bas = v.cibles.filter(c => c.bas);
    let c;
    if (!v.ovOuvert && bas.length && r() < 0.3) c = bas[0];
    else {
      // de préférence ce qui n'a pas encore été essayé sur cet écran
      const kc = x => ecran.replace(/\d+/g, '#') + '¦' + x.txt.replace(/\d+/g, '#');
      const min = Math.min(...pool.map(x => dejaClique.get(kc(x)) || 0));
      const neufs = pool.filter(x => (dejaClique.get(kc(x)) || 0) === min);
      c = neufs[Math.floor(r() * neufs.length)];
      dejaClique.set(kc(c), (dejaClique.get(kc(c)) || 0) + 1);
    }
    await page.evaluate(agir, [c.i, r()]).catch(() => {});
    await page.clock.runFor(c.bas ? 1500 : 400);
  }
  if (erreurs.length) erreurs.forEach(e => journal.erreurs.add(e));
  const manque = await page.evaluate(() => window.__manque || []);
  manque.forEach(m => journal.manque.add(m));
  await ctx.close();
}

async function verifier(page, role, largeur, ecran, trouve, journal) {
  const ke = ecran.replace(/\d+/g, '#');
  if (TOUT && !journal.ecrans.has(ke)) { mkdirSync(join(SORTIE, 'ecrans'), { recursive: true }); await page.screenshot({ path: join(SORTIE, 'ecrans', `${largeur}-${String(journal.ecrans.size).padStart(3, '0')}-${ke.normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '-').slice(0, 60)}.png`) }).catch(() => {}); }
  journal.ecrans.add(ke);
  const zones = await page.evaluate(zonesDefilement);
  const positions = [[null, 0]];
  for (const z of zones) for (let y = z.h * 0.8; y < z.sh - z.h * 0.2 + z.h * 0.8 && positions.length < 12; y += z.h * 0.8) positions.push([z.i, Math.min(y, z.sh - z.h)]);
  for (const [zi, y] of positions) {
    if (zi != null) { await page.evaluate(defiler, [zi, y]); }
    const pbs = await page.evaluate(mesurer).catch(e => { journal.erreurs.add('mesure : ' + e.message.slice(0, 120)); return []; });
    for (const p of pbs) {
      p.ecran = ecran; p.ecranCourt = ecran.replace(/« [^»]*»/, '« … »').replace(/\d+/g, '#'); p.largeur = largeur; p.role = role;
      const k = cle(p);
      const g = trouve.get(k);
      if (g) { g.largeurs.add(largeur); g.n++; continue; }
      const ng = { ...p, cle: k, largeurs: new Set([largeur]), n: 1, capture: null };
      trouve.set(k, ng);
      if (journal.captures < MAX_CAPTURES && p.rects.length) {
        journal.captures++;
        ng.capture = `${String(journal.captures).padStart(3, '0')}-${largeur}-${p.type.normalize('NFD').replace(/[^a-zA-Z]+/g, '-')}.png`;
        await page.evaluate(entourer, p.rects);
        await page.screenshot({ path: join(SORTIE, 'captures', ng.capture) }).catch(() => { ng.capture = null; });
        await page.evaluate(() => document.getElementById('__vis')?.remove());
      }
    }
  }
  if (positions.length > 1) for (const z of zones) await page.evaluate(defiler, [z.i, z.y]);
}

// ---------------------------------------------------------------- rapport
function rapport(trouve, journal, connus, sec) {
  const L = [], tous = [...trouve.values()];
  const nouveaux = tous.filter(p => !connus.has(p.cle));
  L.push(`# Rapport du robot visuel`, '', `${journal.ecrans.size} écrans différents vus en ${LARGEURS.join(' et ')} px, en ${Math.round(sec)} s.`, '');
  L.push(nouveaux.length ? `**${nouveaux.length} nouveau(x) problème(s) d'affichage : le test échoue.**` : `Aucun nouveau problème d'affichage (${tous.length} déjà connu(s), listés dans robots/visuel-connus.txt).`, '');
  const types = ['étoiles empilées', 'cartes de hauteurs différentes', 'portraits de tailles différentes', 'portrait déformé', 'étoiles hors de leur case', 'chevauchement', 'texte écrasé', 'texte peu lisible', 'texte coupé (…)', 'texte coupé (lignes)', 'texte rogné', 'texte qui déborde', 'hors écran', 'page trop large', 'bouton surdimensionné', 'texte décentré'];
  L.push('| Problème | Nombre |', '|---|---|', ...types.map(t => `| ${t} | ${tous.filter(p => p.type === t).length} |`), '');
  const parEcran = new Map(); for (const p of tous) { const k = p.ecranCourt; if (!parEcran.has(k)) parEcran.set(k, []); parEcran.get(k).push(p); }
  for (const [ec, ps] of [...parEcran].sort((a, b) => a[0].localeCompare(b[0]))) {
    L.push(`## ${ec}`, '');
    for (const p of ps.sort((a, b) => types.indexOf(a.type) - types.indexOf(b.type))) {
      const t = p.textes.filter(Boolean).map(x => `« ${x.slice(0, 50)} »`).join(' et ');
      L.push(`- ${connus.has(p.cle) ? '' : '**NOUVEAU** · '}**${p.type}** (${[...p.largeurs].sort().join(' et ')} px) : ${t || p.quoi.join(' / ')}. ${p.detail}.${p.capture ? ` Capture : \`captures/${p.capture}\`` : ''}`);
    }
    L.push('');
  }
  if (journal.manque.size) L.push('## Textes manquants dans textes/fr.js', '', ...[...journal.manque].slice(0, 50).map(m => `- \`${m}\``), '');
  if (journal.erreurs.size) L.push('## Erreurs vues pendant le parcours', '', ...[...journal.erreurs].slice(0, 20).map(e => `- ${e}`), '');
  L.push('## Écrans parcourus', '', ...[...journal.ecrans].sort().map(e => `- ${e}`), '');
  return { texte: L.join('\n') + '\n', nouveaux };
}

async function main() {
  const t0 = Date.now();
  rmSync(SORTIE, { recursive: true, force: true }); mkdirSync(join(SORTIE, 'captures'), { recursive: true });
  const browser = await chromium.launch();
  const trouve = new Map(), journal = { ecrans: new Set(), erreurs: new Set(), manque: new Set(), captures: 0 };
  const taches = [];
  for (const l of LARGEURS) for (const role of ['scout', 'ds']) for (let p = 0; p < PARTIES; p++) taches.push([role, l, GRAINE + p]);
  let k = 0, fini = false;
  // filet de sécurité : si un parcours reste bloqué, on écrit quand même le rapport
  const garde = setTimeout(() => { if (!fini) { journal.erreurs.add(`parcours arrêtés au bout de ${MINUTES + 2} minutes`); finir(trouve, journal, t0); } }, (MINUTES + 2) * 60000);
  await Promise.all(Array.from({ length: PARA }, async () => {
    for (let t; (t = taches[k++]);) { await parcourir(browser, ...t, trouve, journal).catch(e => journal.erreurs.add(`robot (${t.join(' ')}) : ${String(e.message || e).slice(0, 160)}`)); console.log(`${t[0].padEnd(5)} ${t[1]} px graine ${t[2]} : fini (${trouve.size} problème(s) au total)`); }
  }));
  fini = true; clearTimeout(garde);
  await browser.close();
  finir(trouve, journal, t0);
}

function finir(trouve, journal, t0) {
  const connus = new Set(existsSync(CONNUS) ? readFileSync(CONNUS, 'utf8').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#')) : []);
  if (MAJ) {
    writeFileSync(CONNUS, '# Problèmes d\'affichage déjà connus (le robot visuel ne fait échouer le test que pour les NOUVEAUX).\n# Une ligne = type | écran | élément(s). Pour remettre à jour : node robots/visuel.mjs --maj-connus\n' + [...trouve.keys()].sort().join('\n') + '\n');
    connus.clear(); for (const x of trouve.keys()) connus.add(x);
  }
  const { texte, nouveaux } = rapport(trouve, journal, connus, (Date.now() - t0) / 1000);
  writeFileSync(join(SORTIE, 'rapport-visuel.md'), texte);
  writeFileSync(join(SORTIE, 'problemes.json'), JSON.stringify([...trouve.values()].map(p => ({ ...p, largeurs: [...p.largeurs] })), null, 1));
  console.log('\n' + texte.split('\n## ')[0]);
  if (!existsSync(CONNUS)) { console.log('(pas encore de robots/visuel-connus.txt : rapport seulement, le test ne bloque pas)'); process.exit(0); }
  process.exit(nouveaux.length ? 1 : 0);
}

export { mesurer };
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main().catch(e => { console.error(e); process.exit(2); });
