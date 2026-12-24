/* ================= Club Mercato : le moteur de match =================
   Le MÊME moteur pour TOUS les matchs : le monde (toutes les divisions), le club du recruteur, l'équipe du DS, les coupes, les barrages.
   Un match = 6 tranches de 15 minutes. Chaque équipe a 4 lignes (gardien, défense, milieu, attaque) et un style de jeu.
   Les styles se contrent un peu : pressing > possession > bloc > direct > pressing (petit effet, jamais magique).
   Jusqu'à 5 changements (l'entraîneur les fait seul, à partir de l'heure de jeu) ; les joueurs fatiguent en fin de match.
   Pas de DOM : le même fichier tourne dans la page (window.FS_MATCH) et dans Node (robots). Pas de texte affiché ici. */
(function (racine) {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const FORM = ['G', 'DD', 'DC', 'DC', 'DG', 'MC', 'MC', 'MOC', 'AD', 'AG', 'BU'];
  const LGN = p => p === 'G' ? 'G' : p === 'DD' || p === 'DC' || p === 'DG' ? 'D' : p === 'MC' || p === 'MOC' || p === 'MD' || p === 'MG' ? 'M' : 'A';
  // le 4-4-2 et ses milieux de côté : environ un club sur trois ; tiré du nom du club (stable). Un effectif déjà formé (ancienne partie)
  // garde le système de ses joueurs : on compte ses ailiers et ses milieux de côté
  const FORM442 = ['G', 'DD', 'DC', 'DC', 'DG', 'MC', 'MC', 'MD', 'MG', 'BU', 'BU'];
  const sysDe = nom => hashF('sys', nom) < 0.35 ? '4-4-2' : '4-2-3-1';
  const formDe = P => P.reduce((n, p) => n + (p === 'MD' || p === 'MG' ? 1 : p === 'AD' || p === 'AG' ? -1 : 0), 0) > 0 ? FORM442 : FORM;
  // un poste voisin : un joueur peut dépanner là (moins bien)
  const VOISIN = { G: [], DD: ['DG', 'DC', 'MD'], DG: ['DD', 'DC', 'MG'], DC: ['DD', 'DG', 'MC'], MC: ['MOC', 'DC'], MOC: ['MC', 'AD', 'AG'], MD: ['MG', 'AD', 'DD', 'MC'], MG: ['MD', 'AG', 'DG', 'MC'], AD: ['AG', 'MD', 'MOC', 'BU'], AG: ['AD', 'MG', 'MOC', 'BU'], BU: ['AD', 'AG', 'MOC'] };
  // 20/12 : les postes SECONDAIRES d'un joueur, comme en vrai (latéral des deux côtés, ailier droit ou gauche, meneur qui joue
  // attaquant…) : de 0 à 3, tirés de son identifiant (stables, rien à sauver). Là, il joue presque aussi bien (−1,5).
  const P2 = { G: [], DD: [['DG', 0.35], ['AD', 0.4], ['DC', 0.2]], DG: [['DD', 0.35], ['AG', 0.4], ['DC', 0.2]], DC: [['DD', 0.25], ['DG', 0.2], ['MC', 0.3]],
    MC: [['MOC', 0.5], ['DC', 0.3]], MOC: [['MC', 0.5], ['BU', 0.3], ['AD', 0.25], ['AG', 0.25]], AD: [['AG', 0.6], ['MOC', 0.3], ['BU', 0.3], ['MD', 0.4]],
    AG: [['AD', 0.6], ['MOC', 0.3], ['BU', 0.3], ['MG', 0.4]], MD: [['AD', 0.5], ['MG', 0.35], ['DD', 0.25], ['MC', 0.25]], MG: [['AG', 0.5], ['MD', 0.35], ['DG', 0.25], ['MC', 0.25]], BU: [['MOC', 0.3], ['AD', 0.3], ['AG', 0.3]] };
  function postes2(cle, p) { const L = []; for (const [q, w] of P2[p] || []) if (L.length < 3 && hashF('p2', cle, q) < w) L.push(q); return L; }
  // les postes d'où vient un joueur qui sait aussi jouer à ce poste-là
  const versP = p => Object.keys(P2).filter(q => P2[q].some(x => x[0] === p));
  const PEN2 = 1.5, aP2 = (x, p) => !!(x.p2 && x.p2.includes(p));
  const STYLES = ['pressing', 'possession', 'bloc', 'direct'];
  const BAT = { pressing: 'possession', possession: 'bloc', bloc: 'direct', direct: 'pressing' };
  const styleFx = (a, b) => !a || !b ? 0 : BAT[a] === b ? 1 : BAT[b] === a ? -1 : 0;
  const POS = { possession: 0.06, pressing: 0.02, bloc: -0.05, direct: -0.04 };
  const SLICE = [0.15, 0.16, 0.16, 0.17, 0.17, 0.19];
  // qui marque, qui fait la passe : selon le poste (et la finition / la passe quand on les connaît)
  const WB = { BU: 5, AD: 2.5, AG: 2.5, MOC: 2.5, MD: 1.6, MG: 1.6, MC: 1, DC: 0.5, DD: 0.4, DG: 0.4, G: 0 }, WP = { MOC: 4, AD: 3, AG: 3, MD: 2.6, MG: 2.6, MC: 2, BU: 1.5, DD: 1.2, DG: 1.2, DC: 0.3, G: 0.05 };
  // buts attendus : l'écart de niveau compte, mais même un géant contre un petit marque environ 3 buts en moyenne (pas de 11-0)
  const lam = d => 3.2 * Math.tanh(1.3 * Math.exp(d / 13) / 3.2);
  const poisson = (r, l) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; };
  const gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const hashF = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // la note d'un joueur sur un match (sur 10) : son niveau face à l'équipe, le score, sa forme, un peu de hasard (beaucoup s'il est irrégulier), ses buts et passes
  const note = o => { const irr = o.irr ? 3.2 : 1.2, n = 5.9 + (o.niv - o.ref) / 7 + clamp(o.diff * 0.3, -1, 1) + (o.forme || 0) * 0.22 + (o.h - 0.5) * irr + (o.buts || 0) * 0.8 + (o.pd || 0) * 0.4 + (o.def || 0); return clamp(Math.round(n * 2) / 2, 3, 9.5); };

  // le style d'un club du monde : tiré de son nom (stable), plus souvent la possession pour un gros, le bloc ou le jeu direct pour un petit
  function styleDe(nom, rel) {
    const w = { possession: rel > 1.6 ? 4 : rel > 1 ? 2 : 1, pressing: rel > 0.8 ? 2 : 1.5, bloc: rel < 0.8 ? 3 : rel < 1.2 ? 2 : 1, direct: rel < 0.8 ? 2.5 : 1 };
    let x = hashF('style', nom) * (w.possession + w.pressing + w.bloc + w.direct);
    for (const s of STYLES) { if ((x -= w[s]) <= 0) return s; }
    return 'bloc';
  }
  // l'entraîneur fait tourner : un remplaçant proche du titulaire commence parfois (plus souvent si le titulaire est fatigué)
  const repos = (ecart, fat) => clamp((ecart <= 1 ? 0.3 : ecart <= 3 ? 0.17 : ecart <= 6 ? 0.06 : 0.015) + Math.max(0, (fat || 0) - 24) / 45, 0, 0.75);
  /* 24/12 (Jérome) : la fatigue d'un match à l'autre, la MÊME règle pour tous les clubs (monde, recruteur, DS), de 0 à 100.
     90 minutes en ajoutent 18 (très peu pour un gardien) ; en une semaine, il en reste 60 %. Un titulaire qui joue une fois par semaine
     démarre vers 20 : rien à signaler. Avec une coupe en milieu de semaine il dépasse 30, puis 40 : il perd un peu de niveau et souffle plus souvent. */
  const fatMatch = (fat, min, p) => Math.min(100, (fat || 0) + min * (p === 'G' ? 0.04 : 0.2));
  const fatRepos = (fat, jours) => (fat || 0) * Math.pow(0.6, Math.max(0, jours) / 7);
  const penFat = x => Math.max(0, (x.fat || 0) - 30) / 6;
  /* la rotation, elle aussi commune : à chaque poste, le meilleur remplaçant disponible (à son poste, ou à un de ses postes secondaires :
     un latéral droit relaie le latéral gauche) commence parfois à la place du titulaire. t.abs : absent, remplacé à coup sûr.
     J : le onze [{ k, p, niv, fat, p2 }], libres : les remplaçants ; rend [place, remplaçant] ; o.garde(t) : intouchable */
  function tourner(J, libres, r, o = {}) {
    const L = libres.slice(), out = [];
    for (let i = 0; i < J.length; i++) {
      const t = J[i]; if (!t.abs && ((t.p === 'G' && !o.rotG) || (o.garde && o.garde(t)))) continue;
      let b = -1, bs = -1e9;
      for (let j = 0; j < L.length; j++) { const y = L[j], s = y.p === t.p ? y.niv - penFat(y) : aP2(y, t.p) ? y.niv - PEN2 - penFat(y) : -1e9; if (s > bs) { bs = s; b = j; } }
      if (b < 0 || !(t.abs || r() < repos(t.niv - bs, t.fat))) continue;
      out.push([i, L[b]]); L.splice(b, 1);
      if (!t.abs) L.push({ ...t, p: t.p0 || t.p });
    }
    return out;
  }

  // un joueur mis à un poste : le sien, ou un poste secondaire (un peu moins fort)
  const placer = (x, p) => x.p === p ? x : { ...x, p, p0: x.p, niv: x.niv - PEN2 };
  // composer un onze dans une liste de joueurs { k, p, niv } : le meilleur à chaque poste (un voisin dépanne), puis le banc
  function composer(L, form, o = {}) {
    const pris = new Set(), J = [], parP = {}, V = new Map(), val = x => V.get(x);
    for (const x of L) { V.set(x, x.niv - penFat(x)); (parP[x.p] = parP[x.p] || []).push(x); }
    for (const p in parP) parP[p].sort((a, b) => val(b) - val(a));
    const premier = p => { const t = parP[p]; if (t) for (const x of t) if (!pris.has(x.k)) return x; return null; };
    for (const p of form || FORM) {
      let best = premier(p), bs = best ? val(best) : -1e9;
      for (const x of L) if (!pris.has(x.k) && x.p !== p && aP2(x, p) && val(x) - PEN2 > bs) { bs = val(x) - PEN2; best = x; }
      for (const v of VOISIN[p] || []) { const x = premier(v); if (x && val(x) - 6 > bs) { bs = val(x) - 6; best = x; } }
      if (!best) for (const x of L) { if (pris.has(x.k)) continue; const s = val(x) - (p === 'G' || x.p === 'G' ? 60 : 25); if (s > bs) { bs = s; best = x; } }
      if (!best) continue;
      pris.add(best.k);
      J.push(best.p === p || aP2(best, p) ? placer(best, p) : { ...best, p, p0: best.p, horsPoste: 1, niv: best.niv - ((VOISIN[p] || []).includes(best.p) ? 4 : 12) });
    }
    // la rotation : à chaque poste, le remplaçant le plus proche commence parfois à la place du titulaire
    if (o.r) {
      for (const [i, y] of tourner(J, L.filter(x => !pris.has(x.k)), o.r, o)) J[i] = placer(y, J[i].p);
      pris.clear(); for (const x of J) pris.add(x.k);
    }
    const B = L.filter(x => !pris.has(x.k)).sort((a, b) => val(b) - val(a)).slice(0, o.banc || 9);
    return { J, B };
  }

  // une équipe du monde, depuis l'effectif du club (c.E : [id, âge, niveau, potentiel, poste, nationalité]) ; o.fat : la fatigue de chacun, dans l'ordre
  function equipeMonde(c, o = {}) {
    if (!c || !c.E) return { nom: c && c.nom, style: o.style, L: null, f: c ? c.f : 60 };
    const L = c.E.map((j, i) => ({ k: j[0], p: j[4], p2: j[6] || postes2(j[0], j[4]), niv: j[2] + (o.cale || 0), age: j[1], nat: j[5], fat: o.fat ? o.fat[i] : 0 }));
    const { J, B } = composer(L, formDe(L.map(x => x.p)), { r: o.r });
    return { nom: c.nom, style: o.style, J, B, ch: 5 };
  }
  // une équipe sans joueurs nommés (une invitée de coupe) : ses 4 lignes valent sa force
  const equipeForce = (nom, f, style) => ({ nom, style, f });

  // la fatigue en fin de match : à partir de l'heure de jeu, un peu moins de jambes (plus vite si peu d'endurance)
  const usure = (x, m) => { const t = m - (x.in || 0); return t > 55 ? (t - 55) / 35 * (1.3 + (60 - (x.end || 60)) / 30) : 0; };
  const nivJ = (x, m) => x.niv - usure(x, m) - Math.max(0, (x.fat || 0) - 28) / 12;
  function lignes(T, on, m) {
    if (!on) return { G: T.f, D: T.f, M: T.f, A: T.f };
    const s = { G: [0, 0], D: [0, 0], M: [0, 0], A: [0, 0] };
    for (const x of on) { const l = s[LGN(x.p)]; l[0] += nivJ(x, m); l[1]++; }
    const moy = (on.reduce((t, x) => t + nivJ(x, m), 0) / Math.max(1, on.length));
    const v = k => s[k][1] ? s[k][0] / s[k][1] : moy - 4;
    // un joueur en moins dans une ligne (expulsé, manquant) : la ligne perd un peu
    const manque = Math.max(0, 11 - on.length) * 2.5;
    return { G: v('G') - manque, D: v('D') - manque, M: v('M') - manque, A: v('A') - manque };
  }
  const attaque = L => 0.5 * L.A + 0.3 * L.M + 0.2 * L.D;
  const defense = L => 0.5 * L.D + 0.3 * L.M + 0.2 * L.G;
  // tirer un joueur sur le terrain, au poids (w : son poids), sauf « sauf »
  function tirer(r, on, w, sauf) { let t = 0; for (const x of on) if (x !== sauf) t += w(x); if (!(t > 0)) return null; let v = r() * t, d = null; for (const x of on) { if (x === sauf) continue; d = x; if ((v -= w(x)) <= 0) return x; } return d; }
  const poidsB = x => WB[x.p] * ((x.fin || x.niv) / 60), poidsP = x => WP[x.p] * ((x.pas || x.niv) / 60);

  // l'entraîneur fait ses changements : à 60' (1 à 3), puis vers 75' (jusqu'à 5 en tout) ; il fait entrer des jambes fraîches,
  // et s'il est mené, il ose un attaquant de plus
  function changer(S, m, diff, r) {
    const T = S.T, max = T.ch == null ? 5 : T.ch;
    if (!S.banc || !S.banc.length || S.n >= max) return;
    const veut = m < 70 ? 1 + Math.floor(r() * 3) : Math.min(max - S.n, 1 + Math.floor(r() * 2.4));
    // toutes les paires possibles (sortant, entrant), une seule fois, puis les meilleures sans reprendre deux fois le même
    const P = [];
    for (const x of S.on) {
      if (x.p === 'G') continue;
      const nx = nivJ(x, m), lx = LGN(x.p), vx = VOISIN[x.p];
      for (const y of S.banc) {
        const sec = y.p !== x.p && aP2(y, x.p), meme = y.p === x.p || sec, voisin = !meme && vx.includes(y.p), offensif = !meme && !voisin && diff < 0 && m >= 70 && lx !== 'A' && LGN(y.p) === 'A';
        if (!meme && !voisin && !offensif) continue;
        const g = (y.niv - (sec ? PEN2 : meme ? 0 : voisin ? 4 : 3)) - nx + (offensif ? 2 : 0);
        if (g > -3) P.push([g, x, y, x.p]);
      }
    }
    P.sort((a, b) => b[0] - a[0]);
    const sortis = new Set(), entres = new Set();
    for (const [, x, y, p] of P) {
      if (S.n >= max || sortis.size >= veut) break;
      if (sortis.has(x) || entres.has(y)) continue;
      sortis.add(x); entres.add(y);
      x.out = m;
      const n = Object.assign({}, y, { p, in: m, niv: y.p === p ? y.niv : aP2(y, p) ? y.niv - PEN2 : y.niv - 4 });
      S.on[S.on.indexOf(x)] = n; S.tous.push(n); S.n++;
      S.ch.push({ m, o: x.k, i: y.k });
    }
    if (entres.size) S.banc = S.banc.filter(z => !entres.has(z));
  }

  /* ---------- jouer un match ----------
     A, B : { nom, style, J: onze [{ k, p, niv, fin?, pas?, end?, irr?, forme?, fat? }], B: banc, ch: changements permis, bonus } ou { nom, style, f }
     o : { r: le hasard (0-1), dom: avantage du terrain pour A (1.2 par défaut, 0 sur terrain neutre), notes: noter les joueurs, bruit: 1.5 } */
  function jouer(A, B, o = {}) {
    const r = o.r || Math.random, dom = o.dom == null ? 1.2 : o.dom, bruit = o.bruit == null ? 1.5 : o.bruit;
    const S = [A, B].map(T => { const on = T.J ? T.J.map(x => Object.assign({}, x, { in: 0 })) : null; return { T, on, tous: on ? on.slice() : null, banc: T.B ? T.B.slice() : null, n: 0, ch: [], g: 0, tirs: 0, pos: 0, b: [] }; });
    const bA = gauss(r) * bruit + (A.bonus || 0), bB = gauss(r) * bruit + (B.bonus || 0), sty = styleFx(A.style, B.style) * 1.2;
    for (let s = 0; s < 6; s++) {
      const m = s * 15;
      if (s >= 4) { for (let e = 0; e < 2; e++) if (S[e].on) changer(S[e], m + Math.floor(r() * 8), S[e].g - S[1 - e].g, r); }
      const LA = lignes(A, S[0].on, m + 7), LB = lignes(B, S[1].on, m + 7);
      const dA = attaque(LA) - defense(LB) + bA - bB + dom + sty, dB = attaque(LB) - defense(LA) + bB - bA - dom - sty;
      const pA = clamp(0.5 + (LA.M - LB.M) / 60 + (POS[A.style] || 0) - (POS[B.style] || 0) + (dom ? 0.02 : 0), 0.28, 0.72);
      S[0].pos += pA / 6; S[1].pos += (1 - pA) / 6;
      [[0, dA], [1, dB]].forEach(([e, d]) => {
        const l = lam(d) * SLICE[s], g = Math.min(4, poisson(r, l)), X = S[e];
        X.tirs += g + poisson(r, l * 4.5 * (0.55 + 0.9 * (e ? 1 - pA : pA)));
        for (let i = 0; i < g; i++) {
          if (X.g >= 8) break;
          X.g++;
          const min = m + 1 + Math.floor(r() * 15);
          if (!X.on) { X.b.push({ m: min }); continue; }
          const bu = tirer(r, X.on, poidsB);
          const pd = r() < 0.7 ? tirer(r, X.on, poidsP, bu) : null;
          if (bu) bu.buts = (bu.buts || 0) + 1; if (pd) pd.pd = (pd.pd || 0) + 1;
          X.b.push({ m: min, k: bu ? bu.k : null, pd: pd ? pd.k : null });
        }
      });
    }
    const R = { ga: S[0].g, gb: S[1].g, pos: Math.round(S[0].pos * 100), tirs: [S[0].tirs, S[1].tirs], buts: [S[0].b.sort((a, b) => a.m - b.m), S[1].b.sort((a, b) => a.m - b.m)], ch: [S[0].ch, S[1].ch], J: [null, null] };
    S.forEach((X, e) => {
      if (!X.on) return;
      const L = X.tous;
      const ref = L.reduce((t, x) => t + x.niv, 0) / Math.max(1, L.length), gf = e ? R.gb : R.ga, gc = e ? R.ga : R.gb;
      R.J[e] = L.map(x => {
        const mn = (x.out == null ? 90 : x.out) - (x.in || 0), l = LGN(x.p);
        const z = { k: x.k, p: x.p, min: mn, in: x.in || 0, out: x.out == null ? null : x.out, b: x.buts || 0, pd: x.pd || 0 };
        if (o.notes && mn >= 10) {
          const def = l === 'G' || l === 'D' ? (gc === 0 ? 0.35 : gc >= 3 ? -0.15 * (gc - 2) : 0) : 0;
          let n = note({ niv: x.niv, ref, diff: gf - gc, forme: x.forme, irr: x.irr, h: r(), buts: z.b, pd: z.pd, def });
          if (mn < 30) n = clamp(Math.round((6 + (n - 6) * mn / 30) * 2) / 2, 3, 9.5);
          z.n = n;
        }
        return z;
      });
    });
    return R;
  }
  // la note moyenne de toute l'équipe sur un match : la vraie moyenne des joueurs notés (titulaires ET entrés en jeu)
  const moyEquipe = L => { const n = (L || []).filter(x => x.n != null); return n.length ? Math.round(n.reduce((t, x) => t + x.n, 0) / n.length * 10) / 10 : null; };
  // le joueur du mois d'une équipe : la meilleure moyenne du mois (au moins 2 matchs joués), par tranches de 4 journées
  function joueursDuMois(matchs) {
    const mois = {}, out = {};
    for (const M of matchs) { if (!M || !M.L) continue; const k = Math.floor((M.j - 1) / 4); (mois[k] = mois[k] || []).push(M.L); }
    for (const k in mois) {
      if (mois[k].length < 2) continue;
      const t = {};
      for (const L of mois[k]) for (const x of L) if (x.n != null && x.min >= 30) { const a = t[x.k] = t[x.k] || [0, 0]; a[0] += x.n; a[1]++; }
      const best = Object.entries(t).filter(([, a]) => a[1] >= 2).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1])[0];
      if (best) out[best[0]] = (out[best[0]] || 0) + 1;
    }
    return out;
  }

  const M = { sysDe, formDe, postes2, versP, P2, FORM, LGN, VOISIN, STYLES, BAT, styleFx, styleDe, repos, fatMatch, fatRepos, tourner, placer, composer, equipeMonde, equipeForce, jouer, note, lam, moyEquipe, joueursDuMois, hashF };
  racine.FS_MATCH = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
