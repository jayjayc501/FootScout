// Robot des ENTRETIENS : joue des milliers d'entretiens complets dans la vraie page, sans IA, et vérifie qu'ils se tiennent.
// Tous les interlocuteurs (joueur, agent, entraîneur, proches…), en face et au téléphone, plus les appels du directeur sportif.
// Il lit ce que le joueur voit (bulles, visage, jauge) et retrouve la clé de chaque phrase : les règles sont les mêmes dans toutes les langues.
// (robots/dialogues.mjs relit les textes un par un ; robots/voix.mjs vérifie que chaque proche a ses mots ; celui-ci JOUE les entretiens.)
//
// Lancer : node robots/entretiens.mjs [--nombre 2000] [--langues fr,en,ja] [--graine 1]
//   --langues  : par défaut, toutes celles de textes/ (une nouvelle langue est donc testée toute seule)
//   --couples  : écrit robots/couples-<langue>.md, chaque question avec ses réponses possibles (pour une relecture du sens)
//   --maj-connus : réécrit robots/entretiens-connus.txt ; seuls les problèmes ABSENTS de cette liste font échouer le robot
// Rapport : robots/rapport-entretiens.md
import { createRequire } from 'node:module';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
const { chromium } = createRequire(import.meta.url)('playwright');
const ICI = dirname(fileURLToPath(import.meta.url)), RAC = join(ICI, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; }, opt = n => process.argv.includes('--' + n);
const N = +arg('nombre', 2000), GRAINE = +arg('graine', 1);
const LANGUES = arg('langues', readdirSync(join(RAC, 'textes')).filter(f => /^[a-z]{2}(-[A-Z]{2})?\.js$/.test(f)).map(f => f.slice(0, -3)).sort((a, b) => (b === 'fr') - (a === 'fr')).join(',')).split(',');
const PAGE = pathToFileURL(join(RAC, 'index.html')).href + '#rapide-capture', CONNUS = join(ICI, 'entretiens-connus.txt');

/* ---------- les textes et les tables du jeu ---------- */
const textes = l => { const c = { window: {} }; vm.runInNewContext(readFileSync(join(RAC, 'textes', l + '.js'), 'utf8'), c); return c.window.FS_TEXTES[l]; };
const T = Object.fromEntries([...new Set(['fr', ...LANGUES])].map(l => [l, textes(l)])), FR = T.fr;
const src = readFileSync(join(RAC, 'js', 'recruteur.js'), 'utf8');
const lit = (nom, ctx = {}) => { const m = src.match(new RegExp(`^const ${nom} = (\\{[\\s\\S]*?\\});$`, 'm')); if (!m) throw new Error(`table ${nom} introuvable dans js/recruteur.js`); return vm.runInNewContext('(' + m[1] + ')', ctx); };
const QROLE = lit('QROLE'), REP2 = lit('REP2'), PERS = lit('PERS', { tt: k => k }), PROFILS = lit('PROFILS', { tt: k => k });
const nue = k => k.replace(/@.*$/, ''); // la clé sans la voix (« …@mere »)

// clé d'une question → [type, sujet] ; clé (et rang) d'une réponse → [sujet, niveau 0 / 1 / 2] : du pire au meilleur
const QUESTION = {}, NIVEAU = {};
for (const P of Object.values(PERS)) for (const [ty, k, su] of P.q) QUESTION[k] = [ty, su];
for (const P of Object.values(PROFILS)) for (const L of Object.values(P.q)) for (const [ty, k, su] of L) QUESTION[k] = [ty, su];
for (const [r, L] of Object.entries(QROLE)) L.forEach(([ty, su], i) => { QUESTION[`ent.q.${r}#${i}`] = [ty, su]; [0, 1, 2].forEach(n => { NIVEAU[`ent.r.${r}.${i}#${n}`] = [su, n]; }); });
for (const [su, L] of Object.entries(REP2)) L.forEach((v, n) => Object.values(v).forEach(k => { NIVEAU[k] = [su, n]; }));
for (const su of Object.keys(REP2)) for (const w of ['k', 'a']) [0, 1, 2].forEach(n => { NIVEAU[`ent.plus.${w}.${su}#${n}`] = [su, n]; });
for (const [su, n, L] of [['moral', 0, ['t_deprime.honnetement_dors_plus_ma', 't_deprime.tres_mal_grand_mere', 't_doute.mois_ci_dur_doute', 't_doute.doute_moment_joue_comme']], ['moral', 2, ['t_ok.me_sens_bien_vraiment', 't_ok.va_bien_heureux_ici', 't_confiance.ai_jamais_ete_aussi', 't_confiance.sur_nuage_moment']],
  ['fragile', 0, ['reponse_a.ischios_trois_fois_cette', 'reponse_a.fait_mal_cuisse_plusieurs', 'reponse_a.trois_fois_cette_saison', 'reponse_a.dechirure_club_annoncee_repete']], ['fragile', 2, ['reponse_a.jamais_blesse_touche_bois', 'reponse_a.non_solide', 'reponse_a.jamais_solide_comme_roc']]]) for (const k of L) NIVEAU['scout.' + k] = [su, n];
NIVEAU['ent.enjeu.medical.cle_oui'] = ['fragile', 0]; NIVEAU['ent.enjeu.medical.cle_non'] = ['fragile', 2];

// ce que la personne dit quand elle ne répond pas
const REFUS = /^(scout\.r_a\.|scout\.ESQUIVE_|ent\.enjeu\.loyal\.piege|ent\.enjeu\.medical\.piege|scout\.reponse_a\.(rien_special$|mon_agent_gere_ca|meilleur_pour_mon_joueur|ca_va_ca_va|va_bien_merci)|ent\.rep\.sais_pas)/;
// ce qui explique, dans ses mots, qu'elle prenne mal la question
const FROID = /^(ent\.enjeu\.\w+\.piege|ent\.mal\.|ent\.fin\.|ent\.acc_ans_froid\.)/;
// les réponses du recruteur qui ENGAGENT : il doit en rester une trace dans la partie (ou à l'écran, des joueurs à voir).
// [question, réponse, ce qu'elle doit entraîner, un mot du texte français (si le texte change, le robot demande de revoir la ligne)]
const ENGAGEMENTS = [
  ['agent.2', 0, 'joueurs', /regarde/], ['agent.2', 1, 'joueurs', /signer/],
  ['joueur.0', 1, 'trace', /place/], ['famille.1', 1, 'trace', /tous les matchs/], ['famille.3', 1, 'trace', /tribune/], ['foot.0', 1, 'trace', /Titulaire/], ['agent.0', 1, 'trace', /problème/]];

// questions dont une réponse possible parle d'autre chose, à noter ici après avoir relu tous les couples (--couples) :
// [clé de la question, réponses hors sujet, pourquoi]. Les cinq trouvées le 23/12 ont une nouvelle question (ent.pq.*).
const HORS_SUJET = [];
const TYPES = { D: 'directe', I: 'indirecte', A: 'attentionnée', R: '« dis-m\'en plus »' };

const REGLES = {
  humeur: 'Humeur qui contredit la réponse (la même phrase est dite, que la personne soit contente ou agacée)',
  muette: 'La jauge chute alors que la personne répond normalement : rien ne dit pourquoi',
  refus: 'La personne refuse de répondre, et pourtant la confiance monte',
  visage: 'Le visage et la jauge se contredisent (content mais la jauge baisse, ou l\'inverse)',
  promesse: 'Promesse sans suite (il ne se passe rien, rien n\'est gardé en mémoire)',
  sujet: 'Réplique hors sujet (elle répond à une autre question)',
  contraire: 'La même personne se contredit dans le même entretien',
  fiche: 'Réponse qui contredit la fiche secrète du joueur (envie, moral, caractère, corps, vraie offre)',
  annonce: 'Elle annonce qu\'elle va tout dire, puis ne dit rien',
  carnet: 'Le bilan ne correspond pas à ce qui a été dit',
  repete: 'Phrase répétée dans le même entretien',
  redemande: 'Question déjà posée à la même personne (dans l\'entretien ou à celui d\'avant)',
  vide: 'Pas de réponse, réponse vide ou entretien bloqué',
  bulle: 'Description (« un regard vers la porte ») mise dans la bulle de la personne, comme si elle la disait',
  adresse: 'Mauvais « tu » / « vous »',
  sens: 'Traduction qui dit autre chose que le français (« oui » devenu « non », faux ami)',
  accord: 'Réplique au masculin (« je suis venu ») dite aussi par une sœur, une mère ou une agente',
  langue: 'Texte manquant, resté en français ou mal rempli'
};

/* ---------- retrouver la clé d'un texte affiché ---------- */
const PREFIXES = /^(ent|scout|ds\.res|commun)\./;
const VAR = /\{\{?[A-Za-z0-9_]+(?:\|[^|}]*\|[^}]*)?\}\}?/;
const ech = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), plat = s => String(s).replace(/\s+/g, ' ').trim();
function index(l) {
  const exact = new Map(), motifs = [];
  for (const [k, v] of Object.entries(T[l])) { if (!PREFIXES.test(k)) continue;
    [].concat(v).forEach((x, i) => { const t = plat(x), id = Array.isArray(v) ? `${k}#${i}` : k; if (!t) return;
      if (VAR.test(t)) { if (t.replace(new RegExp(VAR, 'g'), '').replace(/[\s\p{P}]/gu, '').length > 1) motifs.push([new RegExp('^' + t.split(new RegExp(VAR, 'g')).map(ech).join('(.*?)') + '$', 'su'), id]); }
      else { if (!exact.has(t)) exact.set(t, []); exact.get(t).push(id); } }); }
  const memo = new Map();
  const lire = (t, sous) => { t = plat(t); if (memo.has(t)) return memo.get(t);
    let r = exact.has(t) ? { ids: exact.get(t), trous: [] } : null;
    if (!r) { const L = motifs.map(([re, id]) => [re.exec(t), id]).filter(([m]) => m); if (L.length) { const min = Math.min(...L.map(([m]) => m.slice(1).join('').length)), B = L.filter(([m]) => m.slice(1).join('').length === min); r = { ids: B.map(x => x[1]), trous: B[0][0].slice(1) }; } }
    // deux phrases mises bout à bout par le jeu (« {x}, le meilleur du championnat. » + « Et il a progressé… »)
    if (!r && !sous) for (let i = t.indexOf(' '); i > 0 && !r; i = t.indexOf(' ', i + 1)) { const a = lire(t.slice(0, i), 1), b = a.ids.length && lire(t.slice(i + 1), 1); if (b && b.ids.length) r = { ids: a.ids, trous: [...a.trous, ...b.trous] }; }
    r = r || { ids: [], trous: [] }; if (memo.size > 50000) memo.clear(); if (!sous) memo.set(t, r); return r; };
  return t => lire(t);
}
const IDX = Object.fromEntries(Object.keys(T).map(l => [l, index(l)]));
// parmi les clés qui ont ce texte, celles que le jeu vient de lire ; [clé avec rang, clé sans rang ni voix]
// (une même phrase peut servir d'accroche et de question : `que` limite aux clés possibles à ce moment-là)
function cle(l, t, lues, que) { let { ids } = IDX[l](t); if (que && ids.some(i => que.test(i))) ids = ids.filter(i => que.test(i)); const id = ids.find(i => lues.has(i.replace(/#\d+$/, ''))) || ids[0] || ''; const m = /^(.*?)(@\w+)?(#\d+)?$/.exec(id); return { id, k: m[1], kr: m[1] + (m[3] || '') }; }

/* ---------- les problèmes trouvés ---------- */
const trouves = new Map();
// detail : ce qui l'identifie (stable d'une fois sur l'autre) ; sorte : la précision, comptée à part dans le rapport
function noter(regle, detail, lg, exemple, sorte) {
  const id = `${regle} | ${detail}`; let v = trouves.get(id);
  if (!v) trouves.set(id, v = { regle, detail, n: 0, langues: new Set(), exemple, sortes: new Map() });
  v.n++; if (sorte) v.sortes.set(sorte, (v.sortes.get(sorte) || 0) + 1); v.langues.add(lg); if (v.exemple.lg !== 'fr' && exemple.lg === 'fr') v.exemple = exemple;
}
const stats = { entretiens: {}, roles: {}, appels: {}, tours: new Map(), phrases: {} }, couples = {};

/* ---------- dans la page : jouer ---------- */
const init = ([l, g]) => {
  try { localStorage.setItem('cm-langue', l); } catch (e) { /* rien */ }
  window.FS_ADMIN = true; window.FS_SANS_FORMATION = true;
  let s = g * 7919 + 13; Math.random = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
};
async function jouer([club, n]) {
  const sl = ms => new Promise(r => setTimeout(r, ms)), R = Math.random, au = L => L[Math.floor(R() * L.length)], $$ = q => [...document.querySelectorAll(q)];
  window.FS_SCOUT_CLUB(club); await sl(20);
  const X = window.FS_SCOUT_DBG;
  for (let i = 0; i < 60 && !X.G.dossiers.length; i++) { const f = document.querySelector('#foot button:not([disabled])'), s = document.querySelector('[data-sel]'); if (s && !document.querySelector('[data-sel].on')) s.click(); else if (f) f.click(); await sl(5); }
  if (!X.G.dossiers.length) return { erreur: 'aucune demande après 60 pas' };
  Storage.prototype.setItem = () => {}; // rien à sauvegarder ici
  const lues = new Set(); tt.trace = k => lues.add(k);
  // l'état de la partie, sans ce qui n'est que la mécanique d'un entretien : ce qui change après une promesse doit s'y voir
  const PASSE = new Set(['monde', 'eff', 'vuPh', 'vuTour', 'vuQ', 'vuSec', 'entrI', 'trust', 'entretiens', 'carnet', 'vusI', 'iCur', 'cred', 'inter', 'interU', 'sens', 'arch', 'cands']);
  const etat = () => { const vu = new WeakSet(); return JSON.stringify([X.G, X.S], (k, v) => { if (PASSE.has(k)) return; if (v && typeof v === 'object') { if (vu.has(v)) return; vu.add(v); } return v; }) + Object.keys(X.ALLP).length; };
  const voir = () => {
    const E = document.querySelector('.entp'), g = document.querySelector('.entg');
    return { fil: $$('#main .fil > *').map(e => [e.classList.contains('dida') ? 'd' : e.classList.contains('me') ? 'moi' : 'lui', (e.classList.contains('dida') ? e : e.querySelector(':scope > p') || e).textContent]),
      h: E ? (/\bh([gmb])\b/.exec(E.className) || [])[1] : null, j: g ? +g.getAttribute('aria-valuenow') : null,
      choix: $$('#foot [data-ac], #foot [data-to], #foot [data-q]').map(b => [Object.keys(b.dataset)[0], Object.values(b.dataset)[0], b.textContent]),
      bilan: $$('#main .appr .apl').map(e => e.textContent), fin: !!document.querySelector('#main .appr'), cartes: $$('#main .cjn, #ov .cjn, #main [data-u]').length };
  };
  const sortie = [], morales = ['deprime', 'doute', 'ok', 'confiance'], TX = window.FS_MOTEUR.TX, traits = Object.keys(window.FS_MOTEUR.TRAITS);
  while (sortie.length < n) {
    const D = au(X.G.dossiers.filter(d => d.statut === 'ouvert').concat(X.G.dossiers[0])), us = Object.keys(X.ALLP).filter(u => X.ALLP[u].poste && X.ALLP[u].h), u = +au(us), J = X.ALLP[u];
    // un joueur au caractère tiré au sort, comme si on commençait à le suivre
    for (const k of ['ser', 'dis', 'hum', 'amb', 'ada', 'ent']) J.h[k] = 22 + Math.floor(R() * 74);
    J.moral = au(morales); J.traits = traits.slice().sort(() => R() - 0.5).slice(0, 1 + Math.floor(R() * 2));
    X.ficheSecrete(J); // l'envie va avec le caractère et le moral, comme dans une vraie partie
    if (R() < 0.3) D.course = { u, d: X.G.d + 9, club: D.rival, su: 0, fini: 0 }; else if (D.course) D.course.fini = 1;
    D.k = null; D.arch = D.arch || {}; delete D.arch[u]; if (!D.actifs.includes(u)) D.actifs.push(u);
    X.VUES.contacts({ D, u });
    const S = X.S, gens = $$('[data-p]').map(b => b.dataset.p);
    // parfois, on l'a déjà vu jouer : une note ou un trait à lui faire expliquer
    if (R() < 0.35) { const k = au(Object.keys(TX)), ti = au([0, 3]), v = R() < 0.3; S.journal.push({ e: { video: v, dom: J.club, ext: S.rival }, sc: '1 – 0', notes: [{ min: '23\'', txt: au(TX[k][ti]), k, ti }] }); }
    if (R() < 0.35) S.tr[R() < 0.6 ? J.traits[0] : au(traits)] = { m: [1], src: [] };
    for (const iid of gens) {
      if (sortie.length >= n) break;
      // une personne sur quatre est revue une deuxième fois ; un entretien sur dix se passe au téléphone
      for (let fois = 0, nf = R() < 0.25 ? 2 : 1; fois < nf; fois++) {
        const tel = R() < 0.1; lues.clear(); X.VUES.entretien({ iid, tel });
        const I = S.inter.find(x => x.id === iid), E = { iid, base: I.base, perso: I.perso, enjeu: I.enjeu || null, profil: J.profil, tel, fois, sens: S.sens[I.base].slice(), pas: [], fiche: { h: { ...J.h }, moral: J.moral, exig: J.exig, fragile: J.traits.includes(window.FS_TEXTES[tt.langue]['commun.TRAITS_Fragile.fragile']), ctx: !!J.ctx, local: X.parleLangue(J), masque: J.pep ? J.pep.masque : null, vend: X.clubVend(), offre: !!(D.course && !D.course.fini && D.course.u === u), age: J.age } };
        let a = voir(); E.debut = a.fil; E.lues0 = [...lues];
        for (let k = 0; k < 14 && a.choix.length; k++) {
          const c = au(a.choix), e0 = c[0] === 'to' ? etat() : null; lues.clear();
          document.querySelector(`#foot [data-${c[0]}="${c[1]}"]`).click();
          const b = voir();
          E.pas.push({ t: c[0], ix: c[1], x: c[2], choix: a.choix.map(y => y[2]), j0: a.j, j1: b.j, h: b.h, neuf: b.fil.slice(a.fil.length), lues: [...lues], trace: e0 != null ? etat() !== e0 : null, cartes: b.cartes > a.cartes });
          a = b;
        }
        E.fin = a.fin; E.bilan = a.bilan; E.garder = [...document.querySelectorAll('#foot button')].some(b => b.textContent === tt('ent.garder')); sortie.push(E);
      }
    }
  }
  tt.trace = null;
  return { sortie };
}
// le directeur sportif : ses contacts, au téléphone, sur des joueurs qu'ils connaissent
async function jouerDS([club, n]) {
  const sl = ms => new Promise(r => setTimeout(r, ms)), au = L => L[Math.floor(Math.random() * L.length)], $$ = q => [...document.querySelectorAll(q)];
  window.FS_DS_CLUB(club); await sl(20);
  const X = window.FS_DS_DBG;
  for (let i = 0; i < 80 && !(X.G.phase === 'jeu' && (X.G.reseau || []).length); i++) { const L = $$('#ov button:not([disabled]), #main button:not([disabled]), #foot button:not([disabled])'), f = document.querySelector('#foot button:not([disabled])'); const b = Math.random() < 0.5 && f || au(L); if (b) b.click(); await sl(3); }
  if (X.G.phase !== 'jeu' || !(X.G.reseau || []).length) return { erreur: 'le directeur sportif n\'a pas de contact' };
  Storage.prototype.setItem = () => {};
  const lues = new Set(), sortie = []; tt.trace = k => lues.add(k);
  const fil = () => $$('#ov .fil > *').map(e => [e.classList.contains('me') ? 'moi' : 'lui', (e.querySelector(':scope > p') || e).textContent]);
  for (let t = 0; t < n * 3 && sortie.length < n; t++) {
    const c = au(X.G.reseau); X.G.appelStep = null; lues.clear();
    X.demJoueursDS(c.id, [au(['BU', 'AG', 'MC', 'DC', 'DD'])]); const ok = document.querySelector('#ov #ok'); if (!ok) continue; ok.click();
    const J = (X.G.propDS || [])[(X.G.propDS || []).length - 1]; if (!J) continue;
    const E = { type: c.type, demande: fil(), cartes: $$('#ov .cjn').length, rel: c.rel };
    X.appelDS(c, J);
    for (let k = 0; k < 4; k++) { const b = au($$('#ov [data-aq]')); if (!b) break; b.click(); }
    E.fil = fil(); E.lues = [...lues]; E.fin = !!document.querySelector('#ov #ok'); sortie.push(E);
    X.G.propDS.length = 0;
  }
  tt.trace = null;
  return { sortie };
}

/* ---------- relire un entretien ---------- */
const NOMS_ROLE = { joueur: 'le joueur', agent: 'l\'agent', coach: 'l\'entraîneur', pere: 'le père', mere: 'la mère', soeur: 'la sœur', frere: 'le frère', epouse: 'la compagne', ami: 'l\'ami', coequipier: 'l\'ancien coéquipier', formateur: 'le formateur', capitaine: 'le capitaine', kine: 'le kiné' };
const ecrit = (E, a, b) => E.pas.slice(a, b + 1).flatMap(p => [...p.neuf.map(([q, x]) => q === 'moi' ? `Moi : ${x}` : q === 'lui' ? `${NOMS_ROLE[E.iid]} : ${x}` : `(${x})`), `[confiance ${p.j0} → ${p.j1}, visage ${{ g: 'content', m: 'neutre', b: 'fâché' }[p.h]}]`]);
const NARRE = /^(Un regard|Les clés|Le sac|Le sifflet|La serviette)|^\{?\{?\w*\}?\}? ?[^«]*\S\s*:\s*«|\. Son père répond/; // reconnu sur le texte français de la même clé
const brut = (id, l) => { const m = /^(.*?)(?:#(\d+))?$/.exec(id), v = T[l][m[1]]; return v == null ? null : m[2] != null ? [].concat(v)[+m[2]] : v; };

function langueDe(lg, t, ou, ex) {
  if (/undefined|NaN|\[object|\bnull\b|\{\w+\}|\{\{|\}\}/.test(t)) noter('langue', `${lg} : variable mal remplie dans ${ou}`, lg, ex);
  const r = IDX[lg](t);
  if (!r.ids.length) { const f = lg !== 'fr' && IDX.fr(t); noter('langue', f && f.ids.length ? `${lg} : resté en français, ${f.ids[0]}` : `${lg} : texte absent de textes/${lg}.js (${ou})`, lg, ex); return; }
  if (lg !== 'fr') for (const x of r.trous) { const y = plat(x); if (y.split(' ').length >= 3 && !IDX[lg](y).ids.length) { const f = IDX.fr(y); if (f.ids.length && !f.trous.length) noter('langue', `${lg} : morceau resté en français, ${f.ids[0]}`, lg, ex); } }
}

// la fiche secrète : chacun parle à sa façon, mais ce qu'il dit doit venir d'elle. Rend la raison si la phrase la contredit.
const ENVIES = ['temps_jeu', 'club_proche_siens', 'vrai_projet_jeu', 'bon_salaire'], palier = v => v < 45 ? 0 : v < 70 ? 1 : 2;
const DE_ENVIE = { j_banc: 0, p_banc: 0, c_banc: 0, a_banc: 0, j_siens: 1, p_loin: 1, c_siens: 1, a_siens: 1, partant_ajoute_voix_basse: 1, j_projet: 2, p_projet: 2, c_projet: 2, vais_etre_franc_votre: 2, entre_nous_appele_mais: 2, j_argent: 3, p_argent: 3, c_argent: 3, a_argent: 3 };
const DE_OFFRE = /\.(j_rival_salaire|entre_nous_appele_mais|sur_porte_mere_avoue|p_rival_peur|a_rival_flou|oui_fait_offre_ferme|autre_oui|cle_oui)$/, DE_VENTE = /\.(entre_nous_doit_vendre|c_president|te_raccompagnant_glisse_entre|a_dette)$/;
function contreFiche(lg, m, F) {
  const k = nue(m.k), n = NIVEAU[m.kr] || NIVEAU[m.k], bas = F.moral === 'deprime' || F.moral === 'doute', fin = k.replace(/^.*\./, '');
  if (n && F.h[n[0]] != null && Math.abs(n[1] - palier(F.h[n[0]])) > 1) return `caractère « ${n[0]} » : dit ${n[1]}, la fiche dit ${palier(F.h[n[0]])}`;
  if (n && n[0] === 'moral' && (n[1] === 2) === bas) return `moral : dit ${n[1]}, la fiche dit « ${F.moral} »`;
  if (n && n[0] === 'fragile' && n[1] === 0 && !F.fragile) return 'dit fragile un joueur solide';
  const mo = /^scout\.t_(\w+)\./.exec(k); if (mo && mo[1] !== F.moral) return `moral : dit « ${mo[1]} », la fiche dit « ${F.moral} »`;
  if (/^scout\.T_moral\./.test(k) && !bas || /(non_comme_avant|rien_special_vous_voyez)$/.test(k) && bas) return 'moral : rien à signaler ou éteint, à l\'envers de la fiche';
  if (/^scout\.T_contexte\./.test(k) && !F.ctx) return 'son équipe perd tout : pas dans la fiche';
  const ex = [m.k, m.kr, ...(IDX[lg](m.x).trous || []).flatMap(t => IDX[lg](t).ids)].map(x => /^scout\.EXIGS\.(\w+)/.exec(x || '') || /^ent\.agexig#(\d)/.exec(x || '')).filter(Boolean).map(x => /\d/.test(x[1]) ? +x[1] : ENVIES.indexOf(x[1]));
  if (ex.length && !ex.includes(F.exig)) return `envie : dit « ${ENVIES[ex[0]]} », la fiche dit « ${ENVIES[F.exig]} »`;
  if (/^scout\.SECRETS_txt\./.test(k)) { if (DE_ENVIE[fin] != null && DE_ENVIE[fin] !== F.exig) return `confidence ${fin} : l'envie est « ${ENVIES[F.exig]} »`; if (fin === 'j_rival_salaire' && F.exig === 3) return 'dit que l\'argent ne compte pas'; if (/^(entre_nous_ete_opere|j_corps)$/.test(fin) && !F.fragile) return 'confidence sur le corps d\'un joueur solide'; if (fin === 'c_tete' && F.moral !== 'doute') return 'la tête ailleurs, pas dans la fiche'; }
  if (F.local && (/\{langue\}/.test(brut(m.id, 'fr') || '') || /REP2_.\.(adapte_tout_suite_traduit|pays_me_manque|reste_dans_coin).*#0$/.test(m.kr || ''))) return 'il parle déjà la langue du pays';
  if (DE_VENTE.test(k) && !F.vend) return 'le club n\'a pas besoin de vendre';
  if (DE_OFFRE.test(k) && !/medical/.test(k) && !F.offre) return 'parle d\'une offre qui n\'existe pas';
  if (k === 'ent.tour.joueur.4' && F.exig !== 1 || k === 'ent.tour.joueur.5' && F.exig !== 3) return 'demande ce qui ne compte pas pour lui';
  return null;
}

function relire(lg, E, graine, avant) {
  const role = NOMS_ROLE[E.iid], ex = (a, b) => ({ lg, graine, qui: `${role} (${E.perso}${E.enjeu ? ', enjeu : ' + E.enjeu : ''}${E.tel ? ', au téléphone' : ''})`, txt: ecrit(E, a, b) });
  stats.entretiens[lg] = (stats.entretiens[lg] || 0) + 1; stats.roles[E.iid] = (stats.roles[E.iid] || 0) + 1;
  const toutes = new Set([...E.lues0, ...E.pas.flatMap(p => p.lues)]), dits = new Map(), niveaux = {}, posees = [], miens = new Set();
  if (E.debut.length) noter('bulle', 'phrase dorée avant la première question', lg, { lg, graine, qui: role, txt: E.debut.map(x => x[1]) });
  E.debut.forEach(([, x]) => langueDe(lg, x, 'la scène d\'arrivée', { lg, graine, qui: role, txt: [x] }));
  let tour = null, sujetAvant = null, evasif = false;
  E.pas.forEach((p, i) => {
    const lui = p.neuf.filter(m => m[0] === 'lui').map(m => ({ x: m[1], ...cle(lg, m[1], toutes) })), dj = p.j1 - p.j0, ici = ex(i, i);
    const moi = cle(lg, p.x, toutes, { ac: /^ent\.acc\./, to: /^ent\.tour_rep\./, q: /^(ent\.p?q\.|scout\.)/ }[p.t]);
    if (p.neuf.some(m => m[0] === 'd')) noter('bulle', 'phrase dorée (description) dans le fil', lg, ici);
    for (const [q, x] of p.neuf) langueDe(lg, x, q === 'moi' ? 'mes questions' : q === 'lui' ? 'ses réponses' : 'les descriptions', ici);
    for (const m of lui) { const x = contreFiche(lg, m, E.fiche); stats.fiche = (stats.fiche || 0) + (NIVEAU[m.kr] || NIVEAU[m.k] || /EXIGS|SECRETS_txt|\.t_/.test(m.k) ? 1 : 0); if (x) noter('fiche', x.replace(/ : dit \d.*/, ' : à deux crans de la fiche'), lg, ici, `${E.iid} ${m.k}`); }
    // la question que la personne pose (elle vient après sa réponse) ne compte pas comme une réponse
    const demande = lui.find(m => /^ent\.tour\.\w+\.\d$/.test(m.k)), reps = lui.filter(m => m !== demande && !/^(ent\.fin\.|scout\.SECRETS_txt\.)/.test(m.k));
    if (!reps.length || reps.some(m => !m.x.replace(/[\s….]/g, ''))) noter('vide', `${p.t === 'q' ? 'question' : p.t === 'ac' ? 'accroche' : 'réponse à sa question'} sans vraie réponse (${E.base}, ${moi.kr || '?'})`, lg, ici);
    for (const m of lui) {
      const f = m.id && brut(m.id, 'fr'); if (f && NARRE.test(f)) noter('bulle', nue(m.k), lg, ici);
      if (dits.has(m.x)) noter('repete', moi.k.startsWith('scout.VUES_poser') ? '« dis-m\'en plus » → exactement la même réponse' : /^ent\.enjeu\./.test(m.k) ? 'la phrase qui montre son enjeu revient' : REFUS.test(m.k) ? 'la même phrase pour ne pas répondre' : 'une autre réplique revient', lg, ex(dits.get(m.x), i), moi.k.startsWith('scout.VUES_poser') ? sujetAvant : m.k); else dits.set(m.x, i);
    }
    if (lg === 'fr' && E.iid !== 'joueur' && /(^|[^\p{L}])(tu|toi|ton|ta|tes|t')(?=[^\p{L}]|$)/iu.test(p.x.replace(/«[^»]*»/g, ''))) noter('adresse', `je tutoie ${role} (${moi.kr})`, lg, ici);
    // le visage et la jauge
    if ((p.h === 'g' && dj < 0 && p.j0 < 5) || (p.h === 'b' && dj > 0)) noter('visage', `${p.t === 'ac' ? 'accroche' : p.t === 'to' ? 'sa question' : 'question'} : visage ${p.h === 'g' ? 'content, jauge en baisse' : 'fâché, jauge en hausse'}${p.t === 'ac' && E.iid === 'joueur' ? ` (joueur « ${E.profil} »)` : ''}`, lg, ici);

    if (p.t === 'ac') {
      const a = /^ent\.acc\.(\w+\.\w+)#(\d+)$/.exec(moi.kr), r = reps[0] && /^ent\.acc_ans(?:_froid)?\.(\w+\.\w+)#(\d+)$/.exec(reps[0].kr);
      if (a && (!r || r[1] !== a[1] || r[2] !== a[2])) noter('sujet', `accroche ${moi.kr} → ${reps[0] ? reps[0].kr : 'rien'}`, lg, ici);
    } else if (p.t === 'to') {
      const c = /^ent\.tour_rep\.(\w+\.\d)#(\d)$/.exec(moi.kr), r = reps[0] && (/^ent\.tour_ans\.(\w+\.\d)#(\d)$/.exec(reps[0].kr) || (x => x && [0, x[1], '1'])(/^ent\.tour_oui\.(\w+\.\d)$/.exec(reps[0].kr)));
      if (!c || !tour || c[1] !== tour) noter('sujet', `choix hors de sa question (${tour} → ${moi.kr})`, lg, ici);
      else {
        if (!r || r[1] !== c[1] || r[2] !== c[2]) noter('sujet', `${moi.kr} → ${reps[0] ? reps[0].kr : 'rien'}`, lg, ici);
        const k = `${c[1]}#${c[2]}${/tour_oui/.test(reps[0] && reps[0].kr) ? '#oui' : ''}`, v = stats.tours.get(k) || {}; const w = v[p.h] || (v[p.h] = { n: 0, persos: new Set(), ex: ici, lg: new Set() }); w.n++; w.persos.add(E.perso); w.lg.add(lg); if (lg === 'fr' && w.ex.lg !== 'fr') w.ex = ici; stats.tours.set(k, v);
        const g = ENGAGEMENTS.find(e => e[0] === c[1] && e[1] === +c[2]);
        if (g && (g[2] === 'joueurs' ? !p.cartes : !p.trace)) noter('promesse', `${g[2] === 'joueurs' ? 'je dis oui, aucun joueur proposé' : 'engagement oublié'} : ${c[1]}, « ${FR['ent.tour_rep.' + c[1]][c[2]]} »`, lg, ici);
      }
      tour = null;
    } else {
      const rel = moi.k.startsWith('scout.VUES_poser.'), note = /^scout\.questionsDossier/.test(moi.k), Q = QUESTION[moi.kr] || QUESTION[moi.k], sujet = rel ? sujetAvant : note ? 'note' : Q ? Q[1] : null, type = rel ? 'R' : Q ? Q[0] : 'I';
      if (!sujet && moi.k) noter('sujet', `question inconnue du robot : ${moi.kr}`, lg, ici);
      if (!rel) { posees.push(note ? `${moi.kr}|${p.x}` : moi.kr); // la même remarque du carnet, pas seulement la même tournure
        if (miens.has(p.x)) noter('redemande', 'dans le même entretien (en accroche, puis en question)', lg, ex(0, i), brut(moi.id, 'fr')); }
      const refus = reps.some(m => REFUS.test(m.k)), froid = lui.some(m => FROID.test(m.k)), cl = reps.find(m => /^ent\.enjeu\.\w+\.cle/.test(m.k));
      evasif = evasif || refus;
      for (const [q, re, dit] of HORS_SUJET) if (moi.k === q && reps.some(m => re.test(m.k))) noter('sujet', dit, lg, ici);
      for (const m of reps) { const v = NIVEAU[m.kr] || NIVEAU[m.k]; if (!v) continue;
        if (sujet && v[0] !== sujet && !(sujet === 'boite' || sujet === 'infirmerie' || sujet === 'agent' || (sujet === 'cache' && v[0] === 'moral' /* « il a changé ? » → « il va mal » */))) noter('sujet', `question sur « ${sujet} » → réponse sur « ${v[0]} »`, lg, ici);
        const d = niveaux[v[0]]; if (d && Math.abs(d.n - v[1]) === 2) noter('contraire', rel ? '« dis-m\'en plus » → le contraire de ce qu\'elle vient de dire' : 'deux questions sur le même sujet, deux réponses opposées', lg, ex(d.i, i), v[0]); niveaux[v[0]] = { n: v[1], i }; }
      if (dj <= -0.5 && !refus && !froid) noter('muette', E.sens.includes(sujet) ? 'sujet sensible (tiré au hasard, rien ne le dit)' : `question ${TYPES[type]}`, lg, ici, E.perso);
      if (dj >= 0.25 && refus) noter('refus', 'elle esquive ou se tait, la jauge monte quand même', lg, ici, `question ${TYPES[type]}`);
      if (cl && reps.some(m => m !== cl && (REFUS.test(m.k) || /rien_special|ai_remarque/.test(m.k)))) noter('annonce', '« je vais vous parler franchement », puis elle esquive', lg, ici, cl.k);
      if (!refus && REP2[sujet] && reps.some(m => NIVEAU[m.kr] || NIVEAU[m.k]) && !p.lues.some(k => /indice_note$|enjeu\.info_vrai$/.test(k))) noter('carnet', 'elle a répondu, mais le carnet ne note rien', lg, ici);
      if (refus && p.lues.some(k => /indice_note$|enjeu\.info_vrai$/.test(k))) noter('carnet', 'elle n\'a pas répondu, mais le carnet note quelque chose', lg, ici);
      if (rel && refus) noter('sujet', '« dis-m\'en plus » → elle esquive', lg, ici);
      const c = couples[lg] || (couples[lg] = new Map()), cq = rel ? null : `${E.iid} | ${brut(moi.id, lg) || p.x}`;
      if (cq) { if (!c.has(cq)) c.set(cq, new Set()); c.get(cq).add(reps.map(m => brut(m.id, lg) || m.x).join(' / ')); }
      sujetAvant = sujet;
    }
    miens.add(p.x);
    if (demande) tour = /^ent\.tour\.(\w+\.\d)$/.exec(demande.k)[1];
  });
  // en français, la personne me dit « tu » puis « vous » (« chez vous », « votre club » = le club : permis)
  if (lg === 'fr') { const L = E.pas.flatMap((p, i) => p.neuf.filter(m => m[0] === 'lui').map(m => [i, m[1].replace(/chez vous|votre club/gi, '')])), a = L.find(m => /(^|[^\p{L}])(tu |te |toi[ ,.?]|t')/iu.test(m[1])), b = L.find(m => /(^|[^\p{L}])(vous|votre|vos)(?=[^\p{L}]|$)/iu.test(m[1]));
    if (a && b) noter('adresse', 'la personne me dit « tu », puis « vous » (ou l\'inverse)', lg, ex(Math.min(a[0], b[0]), Math.max(a[0], b[0])), role); }
  if (E.iid === 'coach' || E.iid === 'formateur') { stats.gardeN = (stats.gardeN || 0) + 1; if (E.garder) stats.garde = (stats.garde || 0) + 1; }
  if (!E.fin) noter('vide', `entretien jamais terminé (${E.base})`, lg, ex(Math.max(0, E.pas.length - 2), E.pas.length - 1));
  // la même personne, revue : lui repose-t-on les mêmes questions ?
  if (avant) for (const k of posees) if (avant.posees.includes(k)) noter('redemande', PERS[E.base].q.some(q => k.startsWith(q[1])) ? 'question générale' : /questionsDossier/.test(k) ? 'question tirée du carnet' : /PROFILS|ent\.pq\.(attend|envie|agent_clubs|coup)$/.test(k) ? 'question sur sa situation' : 'question propre à ce rôle', lg, { lg, graine, qui: role, txt: [`Posée deux fois de suite : ${brut(k, lg) || k}`] }, NOMS_ROLE[E.iid]);
  return { posees };
}
function relireDS(lg, E, graine) {
  stats.appels[lg] = (stats.appels[lg] || 0) + 1;
  const ex = { lg, graine, qui: `appel du directeur sportif (${E.type})`, txt: [...E.demande, ...E.fil].map(([q, x]) => `${q === 'moi' ? 'Moi' : 'Contact'} : ${x}`) }, lues = new Set(E.lues), vus = new Set();
  if (!E.cartes) noter('promesse', 'DS : « j\'ai un nom pour toi », aucun joueur montré', lg, ex);
  if (!E.fin) noter('vide', 'DS : appel jamais terminé', lg, ex);
  let q = null;
  for (const [qui, x] of [...E.demande, ...E.fil]) {
    langueDe(lg, x, 'les appels du directeur sportif', ex); const { k } = cle(lg, x, lues);
    if (qui === 'moi') { q = k.replace('ds.res.q.', ''); continue; }
    if (!x.replace(/[\s….]/g, '')) noter('vide', 'DS : réponse vide', lg, ex);
    if (vus.has(x)) noter('repete', `DS : ${k}`, lg, ex); vus.add(x);
    if (q && !k.startsWith('ds.res.' + q)) noter('sujet', `DS : question « ${q} » → ${k}`, lg, ex); q = null;
  }
}

/* ---------- les textes d'une langue, sans jouer ---------- */
// tu / vous : la traduction doit garder le ton du français. En portugais du Brésil on dit toujours « você » ; en anglais il n'y a rien à vérifier ;
// en japonais, le joueur et le recruteur qui interroge un adulte restent polis (です / ます) d'une phrase à l'autre.
const mots = (r, f = 'iu') => new RegExp(`(?<!\\p{L})(?:${r})(?!\\p{L})`, f);
const TU = { fr: /(?<!\p{L})(?:(?:tu|toi|te|ton|ta|tes)(?!\p{L})|t['’])/iu, es: mots('tú|te|ti|tu|tus|contigo|tuyo|tuya'), it: mots('tu|ti|te|tuo|tua|tuoi|tue'), de: mots('du|dich|dir|dein|deine|deinen|deinem|deiner|deines'), pt: mots('tu|teu|tua|teus|tuas|contigo') };
const VOUS = { fr: mots('vous|votre|vos'), es: mots('usted|ustedes'), it: mots('Lei|voi|vostro|vostra|vostri|vostre', 'u'), de: /(?<=[\p{L},–;:] )(?:Sie|Ihnen|Ihr|Ihre|Ihren|Ihrem|Ihrer)(?!\p{L})/u };
const cite = s => String(s).replace(/«[^»]*»|“[^”]*”|„[^“]*“|「[^」]*」|"[^"]*"/g, ' '); // ce qu'on cite garde le ton de celui qui l'a dit
const POLI = /です|ます|ませ|でし|ました|ましょう|ください|ございます/, FAMILIER = /(?:[だよねさいたるうくすむぶぐつぬ])[。！]|(?<!は|が|を|に|とは)？/;
const JA_POLI = /^(?:ent\.(?:r\.joueur|acc_ans(?:_froid)?\.joueur|tour_(?:ans|oui)\.joueur|plus\.k|q\.(?!joueur)|acc\.(?!joueur|_)|tour_rep\.(?!joueur))|scout\.(?:REP2_k|SECRETS_txt\.j_|t_deprime\.honnetement|t_ok\.me_sens|t_doute\.mois|t_confiance\.ai_jamais))/;
const OUI = { fr: ['oui', 'non'], en: ['yes|yeah', 'no'], es: ['sí', 'no'], pt: ['sim', 'não'], it: ['sì', 'no'], de: ['ja', 'nein'], ja: ['はい|ええ|うん', 'いいえ|いや'] };
const reponse = (lg, x) => (OUI[lg] || []).findIndex(m => (lg === 'ja' ? new RegExp(`^(?:${m})[、。！]`) : new RegExp(`^(?:${m})(?!\\p{L})\\s?[.,!…]`, 'iu')).test(x));
// faux amis : [langue, mot français, traduction qui dit autre chose, ce qu'elle veut dire]. Trouvés en relisant tous les entretiens le 28/12 ; en ajouter un dès qu'on en voit un.
const FAUX_AMIS = [
  ['it', mots('anciens'), mots('anziani'), 'personnes âgées'], ['it', mots('regrettes?'), mots('rimpiang\\p{L}*'), 'avoir la nostalgie'], ['it', mots('terrible'), mots('terribile'), 'affreux'], ['it', mots('gestes'), mots('gesti'), 'signes de la main'],
  ['es', mots('réguli(?:er|ère)'), mots('regular'), 'moyen, sans plus'], ['es', mots('gestes'), mots('gestos'), 'signes, grimaces'], ['es', mots('nerfs'), mots('sus nervios'), 'le trac'],
  ['pt', mots('réguli(?:er|ère)'), mots('regular'), 'moyen, sans plus'], ['pt', mots('moral'), mots('a moral'), 'la morale (le moral : « o moral »)'], ['pt', mots('terrible'), mots('terrível'), 'affreux'],
  ['de', mots('terrible'), mots('(?:furchtbar|schrecklich)\\p{L}*'), 'affreux'], ['de', mots('fantômes?'), mots('Geist(?:er)?'), 'un esprit'],
  ['en', mots('anciens'), mots('ancients?|elders?'), 'vieillards'], ['en', mots('sympathique'), mots('sympathetic'), 'compatissant'],
];
// une réplique dite par un homme ou par une femme (frère ou sœur, père ou mère, agent ou agente) n'accorde rien au masculin avec « je »
const MIXTE = /@fratrie$|^ent\.(?:acc_ans(?:_froid)?|tour|tour_ans|tour_oui)\.(?:famille|agent)\.[^@]+$|^scout\.SECRETS_txt\.(?:a_|vais_etre)/;
const MASCULIN = { fr: /(?<!\p{L})je (?:me )?(?:suis|vais être|serai) (?:très |bien )?(?:franc|venu|allé|content|sûr|prêt|rassuré|inquiet|heureux|fatigué|habitué)(?!\p{L})/iu, es: /(?<!\p{L})(?:estoy|soy|seré|quedo|voy a ser) (?!\p{L}*(?:ndo|solo|como)(?!\p{L}))\p{L}{3,}o(?!\p{L})/iu, pt: /(?<!\p{L})(?:(?:estou|sou|serei|fico|vou ser) (?!\p{L}*(?:ndo|como)(?!\p{L}))\p{L}{3,}o|obrigado)(?!\p{L})/iu, it: /(?<!\p{L})(?:sono (?:venuto|andato|stato|sicuro|contento|pronto|tranquillo|stanco)|(?:sto|sarò|mi sento) (?!\p{L}*ndo(?!\p{L}))\p{L}{3,}o)(?!\p{L})/iu };
function relireTon(lg, k, a, b) {
  [].concat(a).forEach((fr, i) => { const x = [].concat(b)[i]; if (x == null) return;
    const ex = { lg, qui: 'textes', txt: [`${k} : ${fr}`, String(x)] }, f = cite(fr), t = cite(x), r = reponse('fr', fr), s = reponse(lg, x);
    if (r >= 0 && s >= 0 && r !== s) noter('sens', `${lg} : ${k}, réponse ${i + 1}`, lg, ex);
    for (const [l, mf, mt, dit] of FAUX_AMIS) if (l === lg && mf.test(fr) && mt.test(String(x))) noter('sens', `${lg} : ${k}, faux ami (ici : « ${dit} »)`, lg, ex);
    if (lg === 'pt' && TU.pt.test(t)) noter('adresse', `pt : ${k}, « tu » au lieu de « você »`, lg, ex);
    if (VOUS[lg] && TU.fr.test(f) && !VOUS.fr.test(f) && VOUS[lg].test(t) && !TU[lg].test(t)) noter('adresse', `${lg} : ${k}, « vous » alors que le français tutoie`, lg, ex);
    if (VOUS[lg] && VOUS.fr.test(f) && !TU.fr.test(f) && TU[lg].test(t)) noter('adresse', `${lg} : ${k}, « tu » alors que le français vouvoie`, lg, ex);
    if (lg === 'ja' && JA_POLI.test(k) && !POLI.test(t) && FAMILIER.test(t.replace(/^(?:はい|いいえ)。/, ''))) noter('adresse', `ja : ${k}, phrase familière alors que la personne parle poliment ailleurs`, lg, ex);
    if (lg === 'ja' && /[«»]|[A-Za-zÀ-ÿ]{4,}/.test(String(x).replace(new RegExp(VAR, 'g'), ''))) noter('langue', `ja : ${k}, mot ou guillemets non japonais`, lg, ex); });
}
function relireTextes(lg) {
  for (const k of Object.keys(FR)) { if (!/^(ent|ds\.res)\.|^scout\.(REP2_|ESQUIVE_|reponse|r_a|r_info|t_|T_|SECRETS|PERS_q|PROFILS|questionsDossier|EXIGS|TRAITQ|VUES_poser)/.test(k)) continue;
    const a = FR[k], b = T[lg][k], ex = { lg, qui: 'textes', txt: [`${k} : ${JSON.stringify(b)}`] };
    if (b == null) { noter('langue', `${lg} : manque ${k}`, lg, ex); continue; }
    if (lg !== 'fr') relireTon(lg, k, a, b);
    if (MASCULIN[lg] && MIXTE.test(k)) [].concat(b).forEach((x, i) => { if (MASCULIN[lg].test(cite(x))) noter('accord', `${lg} : ${k}, réplique ${i + 1} au masculin, dite aussi par une femme`, lg, ex); });
    if (Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length)) noter('langue', `${lg} : ${k} n'a pas le même nombre de phrases qu'en français (les réponses se décalent)`, lg, ex);
    if (lg !== 'fr') [].concat(b).forEach((x, i) => { if (x === [].concat(a)[i] && String(x).replace(new RegExp(VAR, 'g'), '').split(/\s+/).filter(m => /\p{L}{2}/u.test(m)).length >= 3) noter('langue', `${lg} : ${k} identique au français`, lg, ex); });
    if (/^ent\.(r|tour_ans|tour_rep)\./.test(k) && new Set(b).size !== b.length) noter('langue', `${lg} : ${k}, deux réponses identiques`, lg, ex); }
}

/* ---------- lancer ---------- */
for (const [k, i, , re] of ENGAGEMENTS) { const x = (FR['ent.tour_rep.' + k] || [])[i]; if (!x || !re.test(x)) noter('promesse', `table ENGAGEMENTS à revoir : ent.tour_rep.${k}, réponse ${i + 1} a changé`, 'fr', { lg: 'fr', qui: 'robot', txt: [String(x)] }); }
const t0 = Date.now(), browser = await chromium.launch(), PAR = 80;
const CLUBS = ['Amiens SC', 'US Concarneau', 'Real Valladolid', 'Palerme FC', 'FC St. Pauli', 'Wrexham', 'Boca Juniors', 'Paris Saint-Germain'];
async function partie(lg, graine, ds, n) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/^https?:/, r => r.abort());
  const page = await ctx.newPage(), club = CLUBS[graine % CLUBS.length];
  page.on('pageerror', e => noter('vide', `erreur JavaScript : ${String(e.message).slice(0, 120)}`, lg, { lg, graine, qui: ds ? 'DS' : 'recruteur', txt: [String(e.stack || '').slice(0, 400)] }));
  page.on('console', m => { if (/Texte manquant/.test(m.text())) noter('langue', `${lg} : ${m.text().slice(0, 140)}`, lg, { lg, graine, qui: 'jeu', txt: [m.text()] }); });
  try {
    await page.addInitScript(init, [lg, graine]); await page.goto(PAGE); await page.waitForFunction(() => window.FS_SCOUT_DBG && window.FS_DS_DBG && window.FS_MOTEUR);
    const r = await page.evaluate(ds ? jouerDS : jouer, [club, n]);
    if (r.erreur) noter('vide', `partie impossible à lancer : ${r.erreur}`, lg, { lg, graine, qui: club, txt: [r.erreur] });
    let avant = null;
    for (const E of r.sortie || []) { if (ds) relireDS(lg, E, graine); else { const x = relire(lg, E, graine, E.fois ? avant : null); avant = x; } }
  } finally { await ctx.close(); }
}
const taches = [];
for (const lg of LANGUES) { relireTextes(lg); for (let i = 0; i * PAR < N; i++) taches.push([lg, GRAINE * 1000 + i, false, Math.min(PAR, N - i * PAR)]); taches.push([lg, GRAINE * 1000, true, Math.ceil(N / 20)]); }
// une partie dure quelques secondes : au-delà de 5 minutes elle est figée, on le dit (langue, graine) au lieu d'attendre des heures
const FIGEE = 5 * 60e3, garde = t => { let h; return Promise.race([partie(...t), new Promise((_, non) => { h = setTimeout(() => non(new Error(`partie figée : langue ${t[0]}, graine ${t[1]}${t[2] ? ', appels du directeur sportif' : ''}`)), FIGEE); })]).finally(() => clearTimeout(h)); };
try { await Promise.all([1, 2, 3, 4].map(async () => { for (let t; (t = taches.shift());) await garde(t); })); }
catch (e) { console.error(String(e.stack || e)); process.exit(1); }
await browser.close();
// la règle « humeur » se juge sur l'ensemble : la même réplique, dite contente et dite fâchée
for (const [k, v] of stats.tours) if (v.b && v.g) { const [q, i, oui] = k.split('#'); for (const lg of v.b.lg) noter('humeur', `« ${FR['ent.tour_rep.' + q][i]} » → « ${oui ? FR['ent.tour_oui.' + q] : FR['ent.tour_ans.' + q][i]} »`, lg, v.b.ex); const t = [...trouves.values()].pop(); t.n = v.b.n; t.sortes = new Map([...[...v.g.persos].map(p => ['contente si ' + p, '']), ...[...v.b.persos].map(p => ['fâchée si ' + p, ''])]); }
{ // un interlocuteur jamais joué = le robot ne sert plus à rien pour lui
  const absents = Object.keys(NOMS_ROLE).filter(r => !stats.roles[r]); if (absents.length) noter('vide', `interlocuteurs jamais joués : ${absents.join(', ')}`, 'fr', { lg: 'fr', qui: 'robot', txt: [] }); }

/* ---------- le rapport ---------- */
const idDe = v => `${v.regle} | ${v.detail}`;
const total = Object.values(stats.entretiens).reduce((a, b) => a + b, 0), connus = new Set(existsSync(CONNUS) ? readFileSync(CONNUS, 'utf8').split('\n').filter(l => l && l[0] !== '#') : []);
const L = [...trouves.values()].sort((a, b) => b.n - a.n), neufs = L.filter(v => !connus.has(idDe(v))), partis = [...connus].filter(c => !L.some(v => idDe(v) === c));
const lignes = [`# Robot des entretiens`, '', `${total} entretiens joués (${Object.entries(stats.entretiens).map(([l, n]) => `${l} ${n}`).join(', ')}) et ${Object.values(stats.appels).reduce((a, b) => a + b, 0)} appels du directeur sportif, en ${Math.round((Date.now() - t0) / 1000)} s.`, `Interlocuteurs : ${Object.entries(stats.roles).map(([r, n]) => `${NOMS_ROLE[r]} ${n}`).join(', ')}.`, '', `**${L.length} problèmes différents, dont ${neufs.length} nouveaux** (absents de robots/entretiens-connus.txt).`, ''];
for (const [r, titre] of Object.entries(REGLES)) { const M = L.filter(v => v.regle === r); if (!M.length) { lignes.push(`## ✓ ${titre}`, '', 'Rien trouvé.', ''); continue; }
  lignes.push(`## ✗ ${titre}`, '', `${M.length} problème(s), ${M.reduce((a, v) => a + v.n, 0)} fois.`, '');
  M.slice(0, 40).forEach((v, i) => { lignes.push(`- ${connus.has(idDe(v)) ? '' : '**NOUVEAU** '}${v.detail} : ${v.n} fois (${[...v.langues].join(', ')})${v.sortes.size ? `. Détail : ${[...v.sortes].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => n === '' ? k : `${k} ${n}`).join(', ')}` : ''}`); if (i < 4) lignes.push('', '  ```', `  ${v.exemple.qui}${v.exemple.graine ? ` · graine ${v.exemple.graine}, ${v.exemple.lg}` : ''}`, ...v.exemple.txt.map(x => '  ' + x), '  ```', ''); });
  if (M.length > 40) lignes.push(`- … et ${M.length - 40} autres`); lignes.push(''); }
if (partis.length) lignes.push('## Problèmes connus qui n\'apparaissent plus', '', 'Corrigés ? Les enlever de la liste avec `--maj-connus`.', '', ...partis.map(p => '- ' + p), '');
writeFileSync(join(ICI, 'rapport-entretiens.md'), lignes.join('\n'));
if (opt('couples')) for (const [lg, c] of Object.entries(couples)) writeFileSync(join(ICI, `couples-${lg}.md`), [...c].sort().map(([q, r]) => `${q}\n${[...r].sort().map(x => '  → ' + x).join('\n')}`).join('\n'));
if (opt('maj-connus')) writeFileSync(CONNUS, `# Problèmes d'entretien déjà connus : ils ne font pas échouer le robot (robots/entretiens.mjs). Quand un lot les corrige : --maj-connus\n${L.map(idDe).sort().join('\n')}\n`);

console.log(lignes.slice(2, 4).join('\n'));
console.log(`${stats.fiche} réponses comparées à la fiche secrète ; « Ajouter au Réseau » proposé dans ${Math.round(100 * (stats.garde || 0) / Math.max(1, stats.gardeN))} % des entretiens avec un entraîneur ou un formateur`);
if (stats.garde / stats.gardeN > 0.3) { console.log('✗ « Ajouter au Réseau » trop fréquent (plus de 30 %)'); process.exitCode = 1; }
for (const [r, titre] of Object.entries(REGLES)) { const M = L.filter(v => v.regle === r); console.log(`${M.length ? '✗' : '✓'} ${titre}${M.length ? ` : ${M.length} (${M.reduce((a, v) => a + v.n, 0)} fois)` : ''}`); }
if (neufs.length && !opt('maj-connus')) { console.log(`\n${neufs.length} problème(s) NOUVEAU(X) :`); neufs.slice(0, 40).forEach(v => console.log(`  ${idDe(v)} (${v.n} fois ; ${[...v.langues].join(', ')})`)); process.exitCode = 1; }
else console.log(`\nAucun problème nouveau (${L.length} connus). Détail : robots/rapport-entretiens.md`);
