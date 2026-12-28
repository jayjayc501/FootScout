{
// tout ce qui est commun aux deux rôles vient de js/commun.js ; le hasard, les championnats et les clubs : une copie par rôle
const HAS = FS_COM.hasard(), { rnd, gauss, pick, shuffle } = HAS;
const { R, esc, FAST, VN, VA, clamp, ATT, AN, FAM, w, chanceVu, niveau, NATS, BLASON, $, virg, eur, ini, on, POSTES, NOMPOSTE, POIDS, ATTQ, COTE, POSTE2, mv } = FS_COM; // commun aux deux rôles (js/commun.js)
const EXP = 2, BRUIT = Math.max(4, 12 - 1.5 * EXP); // scout d'expérience 2 : bruit 9
const LIGUES = FS_COM.liguesDepart(), CLUBS = FS_COM.clubsDepart(); // les vrais clubs de la saison ; remis à jour quand le monde bouge
/* ================= Foot Scout : directeur sportif (prototype) =================
   Une saison complète : prise de fonction, projet, mercato d'été semaine par semaine,
   saison mois par mois, mercato d'hiver, bilan. Le DS ne voit jamais les vrais niveaux. */
const zoneTxt = c => c.feed.map(f => LIGUES[f[0]].nom).filter((x, i, a) => a.indexOf(x) === i).join(', ');
const pct = x => `${x >= 0 ? '+' : '−'}${Math.abs(R(x * 100))} %`;
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const avaJ = (J, t = 's') => `<span class="ava ${t}">${ini(J)}${FS_IMG(J)}</span>`;
const nomc = J => `${J.prenom} ${J.nom}`;
POIDS.G = { sf: 3, pui: 2, tet: 2, vit: 2 };
NOMPOSTE.G = tt.min(tt('commun.ROLES_Gardien.gardien'));
const ONZE = ['G', 'DD', 'DC', 'DC', 'DG', 'MC', 'MC', 'MOC', 'AD', 'AG', 'BU'];
// 23 joueurs + 3 jeunes du centre = 26 (un effectif pro réel : 25 environ)
const COMPO = { G: 3, DD: 2, DC: 4, DG: 2, MC: 4, MOC: 2, AD: 2, AG: 2, BU: 2 }, COMPO442 = { G: 3, DD: 2, DC: 4, DG: 2, MC: 4, MD: 2, MG: 2, MOC: 1, BU: 3 };
// l'effectif suit le système du club : milieux de côté (4-4-2) ou ailiers ; en cours de partie, ce sont ses joueurs qui le disent
const sysEffectif = () => G.squad.length ? (FS_MATCH.formDe(G.squad.map(J => J.poste)).includes('MD') ? '4-4-2' : '4-2-3-1') : FS_MATCH.sysDe(G.club.nom);
const compo = () => sysEffectif() === '4-4-2' ? COMPO442 : COMPO;
const LIGNE = p => p === 'G' ? null : ['DD', 'DC', 'DG'].includes(p) ? 'def' : ['MC', 'MOC', 'MD', 'MG'].includes(p) ? 'mil' : 'att';

/* ---------- le jeu : l'entraîneur apporte un système, des principes et un profil voulu à chaque poste ---------- */
const ROLES = FS_COM.ROLES; // commun scout + DS
const { SYSTEMES, FORM } = FS_COM; // communs aux deux rôles
const PRINCIPES = {
  pressing: { nom: FS_COM.styleNom('pressing'), desc: tt('ds.PRINCIPES_desc.recuperer_vite_haut_attaquer'), pref: [tt('commun.ROLES_Dfenseurrapide.defenseur_rapide'), tt('commun.ROLES_Latraloffensif.lateral_offensif'), tt('commun.ROLES_Boxtobox.box_to_box'), tt('commun.ROLES_Rcuprateur.recuperateur'), tt('commun.ROLES_Ailierdecouloir.ailier_couloir'), tt('commun.ROLES_Milieudecouloir.milieu_couloir'), tt('commun.ROLES_Milieutravailleur.milieu_travailleur'), tt('commun.ROLES_Attaquantdeprofond.attaquant_profondeur'), tt('commun.ROLES_Neufetdemi.neuf_demi')] },
  possession: { nom: FS_COM.styleNom('possession'), desc: tt('ds.PRINCIPES_desc.construire_court_depuis_arriere'), pref: [tt('commun.ROLES_Relanceur.relanceur'), tt('commun.ROLES_Latraloffensif.lateral_offensif'), tt('commun.ROLES_Meneurrecul.meneur_recule'), tt('commun.ROLES_Boxtobox.box_to_box'), tt('commun.ROLES_Meneurdejeu.meneur_jeu'), tt('commun.ROLES_Ailierdribbleur.ailier_dribbleur'), tt('commun.ROLES_Meneurexcentre.meneur_excentre'), tt('commun.ROLES_Neufquidcroche.neuf_decroche')] },
  bloc: { nom: FS_COM.styleNom('bloc'), desc: tt('ds.PRINCIPES_desc.defendre_place_frapper_vite'), pref: [tt('commun.ROLES_Stoppeur.stoppeur'), tt('commun.ROLES_Dfenseurrapide.defenseur_rapide'), tt('commun.ROLES_Latraldfensif.lateral_defensif'), tt('commun.ROLES_Rcuprateur.recuperateur'), tt('commun.ROLES_Boxtobox.box_to_box'), tt('commun.ROLES_Ailierbuteur.ailier_buteur'), tt('commun.ROLES_Milieutravailleur.milieu_travailleur'), tt('commun.ROLES_Attaquantdeprofond.attaquant_profondeur'), tt('commun.ROLES_Neufetdemi.neuf_demi')] },
  direct: { nom: FS_COM.styleNom('direct'), desc: tt('ds.PRINCIPES_desc.ballons_longs_vers_avant'), pref: [tt('commun.ROLES_Stoppeur.stoppeur'), tt('commun.ROLES_Latraldfensif.lateral_defensif'), tt('commun.ROLES_Piston.piston'), tt('commun.ROLES_Rcuprateur.recuperateur'), tt('commun.ROLES_Ailierdecouloir.ailier_couloir'), tt('commun.ROLES_Milieudecouloir.milieu_couloir'), tt('commun.ROLES_Pivot.pivot'), tt('commun.ROLES_Neufdesurface.neuf_surface')] }
};
const MODELES = {
  formation: { nom: tt('ds.MODELES_nom.club_formateur'), desc: tt('ds.MODELES_desc.jeunes_centre_jouent_font') },
  revente: { nom: tt('ds.MODELES_nom.achat_revente'), desc: tt('ds.MODELES_desc.acheter_jeune_faire_progresser') },
  vedettes: { nom: tt('ds.MODELES_nom.gagner_tout_suite'), desc: tt('ds.MODELES_desc.joueurs_confirmes_pour_resultats') }
};
const fitRole = (J, poste, role) => { const a = ROLES[poste] && ROLES[poste][role]; if (!a) return 0; return avg(a.map(k => J.v[k])) - J.niv; };
const profilJ = FS_COM.profil;
const roleVoulu = poste => { const sl = G.coach && G.coach.plan.find(x => x.p === poste); return sl ? sl.role : null; };
const fitJ = J => { const r = roleVoulu(J.poste); return r ? fitRole(J, J.poste, r) : -99; };
const fitCls = f => f >= 1 ? 'p' : f >= -5 ? 'z' : 'm';
const fitTxt = f => f <= -90 ? tt('ds.fitTxt.place_dans_systeme') : f >= 1 ? tt('ds.fitTxt.profil_voulu') : f >= -5 ? tt('ds.fitTxt.peut_faire_affaire') : tt('ds.fitTxt.profil_voulu_2');
const QUAL = new Proxy({}, { get: (o, k) => tt('ds.qual.' + String(k)) }); // 21/12 : les qualités, dans textes/fr.js
function qualites(J, bruit = 0) {
  const ks = ATT.map(a => a[0]).map(k => ({ k, v: J.v[k] + gauss() * bruit }));
  const forts = [...ks].sort((a, b) => b.v - a.v).slice(0, 2);
  const faibles = ks.filter(x => w(J.poste, x.k) >= 2).sort((a, b) => a.v - b.v).slice(0, 1).filter(x => x.v < J.niv - 2);
  return { forts: forts.map(x => QUAL[x.k]), faibles: faibles.map(x => QUAL[x.k]) };
}
const CARACTERES = ['Leader', 'Professionnel', 'Travailleur', 'Ambitieux', 'Discret', 'Caractériel', 'Irrégulier', 'Joyeux'];
// le caractère reste un code dans la partie ; son mot est dans la langue
const CAR_MOT = { Leader: tt('ds.car.leader'), Professionnel: tt('ds.car.professionnel'), Travailleur: tt('ds.car.travailleur'), Ambitieux: tt('ds.car.ambitieux'), Discret: tt('ds.car.discret'), 'Caractériel': tt('ds.car.caracteriel'), 'Irrégulier': tt('scout.TRAITS_Irrgulier.irregulier'), Joyeux: tt('ds.car.joyeux') }, carTxt = c => CAR_MOT[c] || c;

/* ---------- les clubs vus du bureau du DS ---------- */
const CDS = {
  rouen: { rev: 6, env: 0.7, obj: 6, modele: 'formation', ident: tt('ds.CDS_ident.club_populaire_compte_sur'), lg: 'N', ext: ['FC Bourg-Péronnas', 'Stade Briochin'] },
  grenoble: { rev: 16, env: 2.5, obj: 6, modele: 'formation', ident: tt('commun.MODELES_TXT_formation.club_forme_fait_confiance'), lg: 'L2', ext: ['ESTAC Troyes', 'FC Lorient'] },
  famalicao: { rev: 24, env: 5, obj: 5, modele: 'revente', ident: tt('commun.MODELES_TXT_revente.club_achete_jeunes_fait'), lg: 'LP', ext: ['CD Nacional', 'CF Estrela da Amadora', 'AVS Futebol'] },
  lille: { rev: 140, env: 35, obj: 4, modele: 'revente', ident: tt('ds.CDS_ident.club_joue_europe_vend'), lg: 'L1', ext: ['Paris Saint-Germain', 'Olympique de Marseille', 'FC Nantes'] },
  liverpool: { rev: 700, env: 140, obj: 2, modele: 'vedettes', ident: tt('commun.MODELES_TXT_vedettes.geant_doit_gagner_tout'), lg: 'PL', ext: ['Manchester City', 'Arsenal', 'Chelsea', 'Manchester United', 'Tottenham Hotspur', 'Everton'] }
};
/* ---------- le président : un profil caché ---------- */
const PRES = {
  patient: { nom: tt('ds.PRES_nom.patient'), mot: tt('ds.PRES_mot.juge_projet_sur_trois'), rev: tt('ds.PRES_rev.te_laissait_temps_mauvaises') },
  impulsif: { nom: tt('ds.PRES_nom.impulsif'), mot: tt('ds.PRES_mot.ici_veut_gagner_tout'), rev: tt('ds.PRES_rev.chaque_resultat_comptait_double') },
  comptable: { nom: tt('ds.PRES_nom.comptable'), mot: tt('ds.PRES_mot.comptes_abord_chaque_euro'), rev: tt('ds.PRES_rev.gardait_moitie_chaque_vente') },
  vitrine: { nom: tt('ds.PRES_nom.amateur_grands_noms'), mot: tt('ds.PRES_mot.nous_faut_nom_quelqu'), rev: tt('ds.PRES_rev.voulait_noms_impose_vedette') }
};
/* ---------- les scouts : des notes cachées, comme un joueur ---------- */
const BIAIS = {
  jeunes: { nom: tt('ds.BIAIS_nom.surevalue_jeunes'), ind: tt('ds.BIAIS_ind.surevalue_jeunes'), test: (J, e) => J.age <= 21 && e > 3, f: (J) => J.age <= 21 ? 6 : 0 },
  physique: { nom: tt('ds.BIAIS_nom.seduit_par_physique'), ind: tt('ds.BIAIS_ind.se_laisse_seduire_par'), test: (J, e) => phyFort(J) && e > 3, f: J => phyFort(J) ? 5 : -1 },
  optimiste: { nom: tt('ds.BIAIS_nom.trop_optimiste'), ind: tt('ds.BIAIS_ind.voit_tout_beau'), test: (J, e) => e > 4, f: () => 4 },
  prudent: { nom: tt('ds.BIAIS_nom.trop_prudent'), ind: 'sous-estime', test: (J, e) => e < -4, f: () => -4 },
  compatriote: { nom: tt('ds.BIAIS_nom.prefere_compatriotes'), ind: tt('ds.BIAIS_ind.surevalue_compatriotes'), test: (J, e, s) => J.nat === s.nat && e > 3, f: (J, s) => J.nat === s.nat ? 6 : 0 }
};
const phyFort = J => avg([J.v.vit, J.v.pui, J.v.end]) > J.niv + 2;
const BRUITS = [0, 9, 7, 5, 4, 3];
const STAFF = {
  prep: { nom: tt('ds.STAFF_nom.preparateur_physique'), ef: tt('ds.STAFF_ef.moins_blessures_musculaires_equipe'), c: 0.012 },
  med: { nom: tt('ds.STAFF_nom.staff_medical'), ef: tt('ds.STAFF_ef.blessures_plus_courtes_mois'), c: 0.012 },
  data: { nom: tt('ds.STAFF_nom.analyste_video_data'), ef: tt('ds.STAFF_ef.rapports_scouts_sont_plus'), c: 0.01 },
  acad: { nom: tt('ds.STAFF_nom.directeur_academie'), ef: tt('ds.STAFF_ef.jeunes_centre_progressent_plus'), c: 0.01 }
};
// 25/12 : la saison commence en juillet, ou en janvier au Brésil et en Argentine : le mois k de la saison est le mois (k + M0) de l'année
let M0 = 6;
const moisN = k => tt.mois((k + M0) % 12);

/* ---------- le calendrier : 8 semaines d'été, 4 mois, 4 semaines d'hiver, 3 mois, bilan ---------- */
// 14/12 : le nombre de semaines de mercato suit le championnat du club (vraies dates 2026-27, monde.js) :
// 9 semaines l'été en France (jusqu'au 31 août), 10 en Belgique (8 septembre), 12 l'hiver au Brésil (jusqu'au 27 mars)…
// Une saison commencée avant le 25/12 garde ses étapes d'alors (G.calV = 1, ou absent pour les plus anciennes) : G.step y est un numéro d'étape.
const STEPS = [], WK = [];
let J_REF = 0, HIVER0 = 0;
function etapesV1(pays) {
  const C = pays && window.FS_MONDE ? FS_MONDE.CAL1[pays] : null;
  const nE = C ? clamp(Math.round((C.ete[1] - C.ete[0]) / 7), 6, 10) : 8, nH = C ? clamp(Math.round((C.hiver[1] - C.hiver[0]) / 7), 4, 12) : 4;
  for (let i = 1; i <= nE; i++) STEPS.push({ t: 'sem', lab: tt('ds.lab.mercato_ete_semaine', { i }), court: tt('ds.court.ete', { i }), mois: i <= 4 ? 0 : i <= 8 ? 1 : 2, j: i >= 6 ? 1 : 0, fin: i === 4 || i === 8 || i === nE });
  [[tt.mois(8), 2, 3], [tt.mois(9), 3, 3], [tt.mois(10), 4, 3], [tt.mois(11), 5, 2]].forEach(([m, k, j]) => STEPS.push({ t: 'mois', lab: tt('ds.lab.saison', { m }), court: m, mois: k, j, fin: true }));
  for (let i = 1; i <= nH; i++) STEPS.push({ t: 'sem', lab: tt('ds.lab.mercato_hiver_semaine', { i }), court: tt('ds.court.hiver', { i }), mois: 6 + Math.floor((i - 1) / 4.4), j: i % 2 === 0 ? 1 : 0, fin: i === 4 || i === 8 || i === nH, hiver: true });
  const mH = 6 + Math.floor((nH - 1) / 4.4);
  [[tt.mois(1), 7, 2], [tt.mois(2), 8, 2], [tt.mois(3), 9, 2]].filter(x => x[1] > mH).forEach(([m, k, j]) => STEPS.push({ t: 'mois', lab: tt('ds.lab.saison', { m }), court: m, mois: k, j, fin: true }));
}
// 25/12 : les vraies dates. Une semaine de mercato par étape entre l'ouverture et la fermeture du pays, un mois par étape le reste du temps.
// j : les « journées de référence » du championnat, qui commence début août ; f : le jour (depuis le début de la saison) où l'étape finit
function etapesV2(pays, v) {
  const [E, H] = FS_MONDE.fenetres(pays, v), MJ = FS_MONDE.moisJ(FS_MONDE.sud(pays, v)), moisDe = j => { let m = 0; while (m < 9 && MJ[m + 1] <= j) m++; return m; }, JM = [0, 3, 3, 3, 3, 2, 2, 2, 2, 2];
  const semaines = (F, hiver) => { const n = Math.max(3, Math.round((F.a - F.de) / 7)); for (let i = 1; i <= n; i++) { const d = F.de + (i - 1) * 7, f = i === n ? F.a : d + 7;
    STEPS.push({ t: 'sem', lab: tt(hiver ? 'ds.lab.mercato_hiver_semaine' : 'ds.lab.mercato_ete_semaine', { i }), court: tt(hiver ? 'ds.court.hiver' : 'ds.court.ete', { i }), mois: moisDe(Math.floor((d + f - 1) / 2)), j: hiver ? (i % 2 ? 0 : 1) : d >= 35 ? 1 : 0, f, ...(hiver ? { hiver: true } : {}) }); } };
  const mois = (de, a) => { for (let k = moisDe(de); k < 10 && MJ[k] < a; k++) { const d = Math.max(de, MJ[k]), f = Math.min(a, MJ[k + 1]), part = (f - d) / (MJ[k + 1] - MJ[k]); if (f - d < 9) continue;
    const m = moisN(k); STEPS.push({ t: 'mois', lab: f <= E.de ? tt('ds.lab.avant_mercato', { m }) : tt('ds.lab.saison', { m }), court: m, mois: k, j: JM[k] ? Math.max(1, Math.round(JM[k] * part)) : 0, f }); } };
  mois(0, E.de); semaines(E); mois(E.a, H.de); semaines(H, true); mois(H.a, MJ[10]);
  STEPS.forEach((x, i) => { x.fin = !STEPS[i + 1] || STEPS[i + 1].mois !== x.mois; });
}
function construireSteps(pays, v) {
  STEPS.length = 0; window.FS_SUD = !!(pays && v && window.FS_MONDE && FS_MONDE.sud(pays, v)); M0 = window.FS_SUD ? 0 : 6; if (pays && v >= 2 && window.FS_MONDE) etapesV2(pays, v); else etapesV1(pays);
  STEPS.push({ t: 'bilan', lab: tt('ds.lab.mai_bilan'), court: moisN(10), mois: 10, j: 0 });
  J_REF = STEPS.reduce((s, x) => s + (x.j || 0), 0); HIVER0 = STEPS.findIndex(x => x.hiver);
  WK.length = 0; STEPS.forEach((x, i) => WK.push(i ? WK[i - 1] + (STEPS[i - 1].t === 'mois' ? 4 : 1) : 0));
}
construireSteps(null);
const calDS = () => construireSteps(G && G.calV ? LIGUES[G.D.lg].pays : null, G && G.calV);
// la date de fermeture du mercato en cours (ex. « 31 août »)
const fermeDS = () => { const st = STEPS[G.step]; if (!st || st.t !== 'sem' || !G.calV || !window.FS_MONDE) return ''; const f = FS_MONDE.fenetres(LIGUES[G.D.lg].pays, G.calV)[st.hiver ? 1 : 0]; return f.fin; };
// le jour du monde (depuis le 1er juillet) à la fin d'une étape : pour les coupes
function jourDS(i) { const st = STEPS[i]; if (!st) return 999; if (st.t === 'bilan') return 330; if (st.f) return st.f; if (st.t === 'sem') { const k = STEPS.slice(0, i + 1).filter(x => x.t === 'sem' && !!x.hiver === !!st.hiver).length; return (st.hiver ? 184 : 0) + k * 7; } return [0, 31, 62, 92, 123, 153, 184, 215, 243, 274, 304][st.mois] + 30; }

/* ---------- joueurs ---------- */
let UID = 0, G = null;
function genJ(o) {
  const L = LIGUES[o.lg], nat = o.nat || pick(L.nats), N = NATS[nat], age = o.age, poste = o.poste;
  let niv = clamp(o.niv, 35, 93);
  const v = {};
  // un style à lui : un des profils du poste, poussé (tous les défenseurs centraux ne sont pas des stoppeurs)
  const style = o.style && ROLES[poste] && ROLES[poste][o.style] ? o.style : ROLES[poste] ? pick(Object.keys(ROLES[poste])) : null, sk = style ? ROLES[poste][style] : [];
  for (const [k] of ATT) { const x = w(poste, k); v[k] = niv + (x === 3 ? 6 : x === 2 ? 2 : -9) + (sk.includes(k) ? 7 : x >= 2 ? -2 : 0) + gauss() * 6; }
  const d0 = niv - niveau(v, poste);
  for (const [k] of ATT) v[k] = clamp(v[k] + d0, 20, 97);
  const nv = niveau(v, poste);
  const pot = o.pot ? clamp(o.pot, nv, 97) : age < 22 ? clamp(nv + 3 + rnd() * 12, nv, 97) : age < 25 ? nv + rnd() * 4 : nv;
  const [prenom, nomF] = FS_NOM_LIBRE(N, pick, G ? (G.nomsVus = G.nomsVus || {}) : null);
  return extrasJ({ id: ++UID, prenom, nom: nomF, nat, age, poste, v, niv: nv, pot, club: o.club || '', lg: o.lg, inj: 0, moral: 60, car: pick(CARACTERES), buts: 0, pd: 0, min: 0, forme: 0 });
}
// ce que le scout voit aussi : son pied, son ambition, un trait qui le distingue (les mêmes traits que dans le rôle de scout)
function extrasJ(J) {
  if (J.pf != null) return J;
  J.fort = rnd() < 0.78 ? 'droit' : 'gauche';
  J.pf = clamp(R(2.4 + gauss() * 1.1), 1, 5);
  J.amb = clamp(R(50 + gauss() * 18 + (J.car === 'Ambitieux' ? 22 : J.car === 'Discret' ? -10 : 0)), 5, 98);
  J.num = J.num || 2 + Math.floor(rnd() * 26);
  J.trait = signatureJ(J);
  return J;
}
function signatureJ(J) {
  const v = J.v, n = J.niv, att = ['AD', 'AG', 'BU', 'MOC'].includes(J.poste);
  if (J.poste !== 'G') {
    if (att && v.fin >= n + 7 && v.app >= n + 5) return tt('commun.genJoueur.renard_surfaces');
    if (v.dri >= n + 10) return tt('commun.genJoueur.magicien');
    if (v.tet >= n + 10 && ['DC', 'BU'].includes(J.poste)) return tt('commun.genJoueur.maitre_airs');
    if (v.pui >= n + 10) return tt('commun.genJoueur.costaud');
    if ((v.mar + v.tac) / 2 >= n + 9 && !att) return tt('commun.genJoueur.guerrier');
    if (att && v.fin >= n + 9) return tt('commun.genJoueur.pied_magique');
  }
  if (J.car === 'Leader' && rnd() < 0.6) return tt('commun.genJoueur.capitaine');
  const r = rnd();
  return r < 0.08 ? tt('commun.TRAITS_Fragile.fragile') : r < 0.13 && att ? tt('commun.TRAITS_Perso.perso') : r < 0.17 ? tt('commun.TRAITS_Violent.violent') : null;
}
const ambTxt = a => a == null ? '?' : a >= 62 ? tt('ds.ambTxt.tres_ambitieux') : a <= 38 ? tt('ds.ambTxt.peu_ambitieux') : tt('ds.ambTxt.normale');
const tierDS = v => v < G.T0 - 9 ? 0 : v < G.T0 + 3 ? 1 : v < G.T0 + 14 ? 2 : 3;
// les remontées d'un scout, comme dans le rôle de scout : + et −, avec un ? quand il n'a vu qu'une fois ou que ça varie
const QV = { vit: [tt('ds.QV_vit.lent'), tt('ds.QV_vit.vitesse_correcte'), tt('ds.QV_vit.rapide'), tt('ds.QV_vit.tres_rapide')], end: [tt('ds.QV_end.manque_coffre'), tt('ds.QV_end.endurance_correcte'), tt('ds.QV_end.gros_volume_jeu'), tt('ds.QV_end.infatigable')], pui: tt.l('ds.QV_pui.leger_dans_duels'), dri: tt.l('ds.QV_dri.dribble_limite'), pas: tt.l('ds.QV_pas.passe_imprecise'), vis: tt.l('ds.QV_vis.peu_vision'), fin: tt.l('ds.QV_fin.maladroit_devant_but'), tet: tt.l('ds.QV_tet.faible_tete'), app: tt.l('ds.QV_app.peu_mobile'), mar: tt.l('ds.QV_mar.marquage_leger'), tac: tt.l('ds.QV_tac.tacle_approximatif'), sf: [tt('ds.QV_sf.febrile_sous_pression'), tt('ds.QV_sf.peu_precipite'), tt('ds.QV_sf.calme'), tt('ds.QV_sf.sang_froid_remarquable')] };
const CAR_VU = { Leader: tt('ds.CAR_VU_Leader.parle_beaucoup_partenaires_organise'), Professionnel: tt('ds.CAR_VU_Professionnel.concentre_debut_fin_rien'), Travailleur: tt('commun.preparerMatch_txt.fait_efforts_defensifs_jusqu'), Ambitieux: tt('ds.CAR_VU_Ambitieux.reclame_tous_ballons_veut'), Discret: tt('ds.CAR_VU_Discret.joue_sans_mot_se'), [tt('ds.CAR_VU_Caractriel.caracteriel')]: tt('ds.CAR_VU_Caractriel.rale_sur_chaque_decision'), Irrégulier: tt('ds.CAR_VU_Irrgulier.alterne_tres_bon_rien'), Joyeux: tt('ds.CAR_VU_Joyeux.chambre_partenaires_echauffement_toujours') };
// ce que le scout a vu sur plusieurs matchs, puis le montage qu'il en tire pour toi (le best-of de ses séquences)
function observer(s, J, sd, b, car) {
  extrasJ(J);
  const MO = window.FS_MOTEUR, keys = shuffle([...Object.keys(POIDS[J.poste]), 'end']), bruit = 4 + sd * 0.6, notes = [];
  for (let i = 0; i < 10; i++) { const k = keys[i % keys.length], ti = tierDS(J.v[k] + b + gauss() * bruit); notes.push({ k, ti, txt: pick(MO.TX[k][ti]) }); }
  const ec = (J.trait && MO.TRAITS[J.trait].pos) || (J.age <= 21 && J.pot >= G.T0 + 4);
  if (rnd() < (ec ? 0.5 : 0.05)) { const k = Object.entries(POIDS[J.poste]).sort((x, y) => y[1] - x[1])[0][0]; notes.push({ k, ti: 3, eclair: 1, txt: pick(MO.ECLAIR) }); }
  let tr = null, faux = false;
  if (J.trait && rnd() < 0.45 + s.flair * 0.08 + s.prec * 0.03) { tr = J.trait; notes.push({ trait: tr, txt: pick(MO.TRAITS[tr].sign) }); }
  else if (s.biais === 'physique' && phyFort(J) && rnd() < 0.5) { tr = tt('commun.genJoueur.costaud'); faux = J.trait !== tt('commun.genJoueur.costaud'); notes.push({ trait: tr, txt: pick(MO.TRAITS[tr].sign) }); }
  const fb = FS_COM.pied(J.fort === 'droit' ? 'gauche' : 'droit'), piedVu = rnd() < 0.4 + s.prec * 0.08;
  if (piedVu) notes.push({ pied: 1, txt: J.pf <= 2 ? tt('ds.observer_txt.force_sur_pied_refuse', { fort: FS_COM.pied(J.fort), fb }) : J.pf >= 4 ? tt('ds.observer_txt.utilise_pied_sans_probleme', { fb }) : tt('ds.observer_txt.utilise_pied_maladroitement', { fb }) });
  if (CAR_VU[car]) notes.push({ car: 1, txt: CAR_VU[car] });
  const amb = rnd() < 0.35 + s.prec * 0.08 ? clamp(J.amb + gauss() * (14 - s.prec * 2), 0, 100) : null;
  const jeu = notes.filter(n => n.k && !n.eclair);
  const choix = jeu.map(n => [n, n.ti + rnd() * (b > 0 ? 1.2 : 2.6)]).sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => x[0]);
  const seq = shuffle(choix.concat(notes.filter(n => n.eclair || n.trait))).concat(notes.filter(n => n.pied || n.car));
  seq.forEach((n, i) => { n.lab = tt('commun.preparerMatch_lab.seq', { x: i + 1 }); });
  return { notes, seq, tr, faux, piedVu, amb };
}
function obsDe(a, J) {
  if (!a.ob) { const s = G.scouts[a.sid]; a.ob = observer(s, J, BRUITS[s.prec] * (s.zone === J.lg ? 0.6 : 1), BIAIS[s.biais].f(J, s), a.car); }
  return a.ob;
}
function remontees(a) {
  const par = {};
  for (const n of a.ob.notes) if (n.k) (par[n.k] = par[n.k] || []).push(n.ti);
  return Object.entries(par).map(([k, t]) => { const ti = R(avg(t)); return { k, ti, sur: t.length >= 2 && Math.max(...t) - Math.min(...t) <= 1, txt: QV[k][ti] }; }).sort((x, y) => (y.ti === 1 ? 0.5 : y.ti) - (x.ti === 1 ? 0.5 : x.ti));
}
const trSur = (a, s) => a.ob.tr && !a.ob.faux && s.flair >= 4;
function blocVu(a, J, seul) {
  // ce que le scout a vu, avec les mêmes signes que la supervision du scout : ▲ ▼, diamant, diamant fêlé, loupe (pas sûr)
  const ob = obsDe(a, J), s = G.scouts[a.sid], fiable = s.prec >= 4, T = window.FS_MOTEUR.TRAITS;
  const L = remontees(a).map(r => `<div class="e"><span class="x">${esc(r.txt)}</span>${!r.sur ? FS_COM.sig('loupe', tt('ds.blocVu.a_verifier')) : r.ti >= 2 ? FS_COM.sig('pos') : r.ti === 0 ? FS_COM.sig('neg') : FS_COM.sig('')}</div>`);
  if (ob.tr) { const sur = trSur(a, s), pos = T[ob.tr] && T[ob.tr].pos; L.push(`<div class="e"><span class="x"><b>${esc(ob.tr)}</b></span>${!pos ? FS_COM.sig('fele', ob.tr) : sur ? FS_COM.sig('dia', ob.tr) : FS_COM.sig('loupe', tt('ds.blocVu.a_verifier'))}</div>`); }
  if (seul) return L.length ? `<div class="lines feed dsvu">${L.join('')}</div>` : '';
  return `${L.length ? `<div class="lines feed dsvu">${L.join('')}</div>` : ''}
    <div class="chars" style="margin-top:8px"><div>${tt('ds.blocVu.profil', { x: esc(a.prof || '?') })}</div><div>${tt('ds.blocVu.caractere', { x2: esc(carTxt(a.car) || '?'), x3: '' })}${fiable ? '' : FS_COM.sig('loupe', tt('ds.blocVu.a_verifier'))}</div><div>${tt('ds.blocVu.pied_faible', { x4: ob.piedVu ? `${J.pf} / 5` : '?' })}<span>${tt('ds.blocVu.pied_fort', { x5: ob.piedVu ? FS_COM.pied(J.fort) : '?' })}</span></div><div>${tt('ds.blocVu.ambition', { ambTxt: ambTxt(ob.amb) })}</div></div>`;
}
const valeur = J => FS_COM.valeur(J.niv, J.age, J.pot), coteDe = J => FS_COM.cote(J.niv, J.age, J.pot, gauss); // ce que vaut un joueur, ce que le marché en demande : mêmes calculs que le recruteur
// 08/12 nuit : le salaire suit la valeur du joueur, comme dans la réalité : ~13 % de son prix par an pour un joueur cher,
// un peu plus pour un petit joueur de D3 (qui doit quand même vivre). Plus de calage sur 58 % des revenus du club.
const kSalDe = (raw, rev) => raw > 0 ? clamp(rev * (0.5 + rnd() * 0.06) / raw, 0.1, 6) : 1;
const salBrut = J => { const v = valeur(J); return v * (0.12 + 0.24 / (1 + v / 2)); };
const setNiv = (J, n) => { const d = n - J.niv; for (const [k] of ATT) J.v[k] = clamp(J.v[k] + d, 15, 99); J.niv = n; };
const vu = J => R(J.niv + J.biaisStaff); // ce que le staff voit d'un joueur de l'effectif

/* ---------- le centre de formation (22/12) ----------
   Les jeunes ont leur propre groupe (G.centre), hors de l'effectif : l'entraîneur ne les voit pas tant qu'ils n'ont pas signé pro.
   Le centre a un niveau de 1 à 5 (G.acadN) qui monte ou baisse chaque été selon l'argent mis dans la saison (G.acad : 0 minimum, 1 renforcée, 2 priorité).
   Tout est relatif au club (G.T0, le niveau d'un titulaire) : au niveau 1, un jeune de 17 ans est loin derrière et une pépite est très rare. */
const ACAD_MAX = 5, ACAD_PLACES = 8, ACAD_COUT = [0, 0.03, 0.06], ACAD_PAS = [-0.5, 0.5, 1];
const acadBase = () => G.modele === 'formation' ? 2 : 1; // un club formateur ne descend jamais sous le niveau 2
const acadCout = i => ACAD_COUT[i] * G.rev;
const acadSuiv = (i = G.acad) => clamp(G.acadN + ACAD_PAS[i], acadBase(), ACAD_MAX);
const acadArrivees = n => 2 + (n >= 2.5 ? 1 : 0) + (n >= 4.5 ? 1 : 0); // jeunes qui arrivent chaque été
const acadPepite = n => 0.03 + 0.07 * (n - 1);
const acadEnt = (i = G.acad, n = G.acadN) => -0.15 + 0.12 * (n - 1) + 0.12 * i; // s'ajoute au rythme de progression
function jeuneAcad(age, n = G.acadN) {
  const T0 = G.T0, pep = rnd() < acadPepite(n), L = LIGUES[G.D.lg];
  const niv = T0 * (0.72 + 0.014 * (n - 1)) + (age - 17) * 2 + gauss() * 2.5 + (pep ? 3 : 0);
  const pot = pep ? T0 + 1 + Math.abs(gauss()) * 4 : Math.min(T0 + 1, T0 * (0.87 + 0.026 * (n - 1)) + gauss() * 4);
  return entrerCentre(genJ({ lg: G.D.lg, nat: rnd() < 0.85 ? L.pays : undefined, poste: pick(['G', 'DC', 'DC', 'MC', 'MC', 'AD', 'AG', 'BU', 'BU', 'DG', 'DD', 'MOC', 'MD', 'MG']), age, niv, pot }));
}
function entrerCentre(J) {
  Object.assign(J, { club: G.club.nom, acad: true, pro: false, contrat: 3, biaisStaff: gauss() * 1.5, biaisPot: gauss() * 5, entreS: G.saison || 1, niv0: J.niv, sal: 0, val0: valeur(J) });
  G.centre.push(J); return J;
}
function ouvrirCentre() { G.centre = []; G.acadN = acadBase(); for (const age of [16, 17, 17, 18, 19]) jeuneAcad(age); }
// ce que les éducateurs pensent de son avenir : vague à l'arrivée, plus juste avec le temps et dans un bon centre
const espoirFlou = J => clamp(1 - 0.3 * ((G.saison || 1) - (J.entreS || 1) + G.step / STEPS.length) - 0.1 * (G.acadN - 1), 0.2, 1);
const espoir = J => Math.max(vu(J), J.pot + (J.biaisPot || 0) * espoirFlou(J));
const espoirIdx = J => { const d = espoir(J) - G.T0; return d >= 1.5 ? 3 : d >= -5 ? 2 : d >= -11 ? 1 : 0; };
const ESPOIR = [['acad.av.limite', 'gr'], ['acad.av.suivre', 'bl'], ['acad.av.espoir', 'ok'], ['acad.av.pepite', 'or']];
const espoirChip = J => { const e = ESPOIR[espoirIdx(J)]; return FS_COM.statut(tt(e[0]), e[1]); };
const derniereAnnee = J => J.age >= 19;
const salPro = J => G.kSal * salBrut(J);
// il signe pro et rejoint l'effectif
function monterPro(J) {
  G.centre = G.centre.filter(x => x !== J);
  if (G.squad.includes(J) || G.pretes.includes(J)) return; // deux décisions le même mois sur le même jeune : il ne signe qu'une fois
  Object.assign(J, { pro: true, proS: G.saison || 1, sal: salPro(J), contrat: 3, moral: 70, val0: valeur(J) });
  G.squad.push(J); G.supp = clamp(G.supp + 2, 0, 100);
  log(tt('acad.log.pro', { nom: nomc(J) }), 'pos');
}
function preter(J) {
  J.pret = true; J.pretClub = pick(LIGUES[G.D.lg].clubs.filter(c => c !== G.club.nom && !G.teams.some(t => t.nom === c && !t.us)).concat([tt('ds.onclick_pretClub.club_partenaire')]));
  G.squad = G.squad.filter(x => x !== J); G.pretes.push(J); mvt({ s: 'pret', J, club: J.pretClub, m: 0 }); log(tt('ds.log.est_pr_te_a', { a: nomc(J), b: J.pretClub })); composer();
}
// l'été : un an de plus, départs à 20 ans, le niveau du centre suit l'argent mis cette saison, puis la nouvelle promotion
function eteCentre(I) {
  for (const J of G.centre) J.age++;
  const part = new Set(G.centre.filter(J => J.age >= 20));
  G.acadN = acadSuiv();
  const n = acadArrivees(G.acadN), restent = G.centre.filter(J => !part.has(J)).sort((a, b) => espoir(b) - espoir(a));
  restent.slice(Math.max(0, ACAD_PLACES - n)).forEach(J => part.add(J)); // pas assez de places : les moins prometteurs s'en vont
  I.libres = G.centre.filter(J => part.has(J)); G.centre = G.centre.filter(J => !part.has(J));
  // la saison commence après cet été : l'année d'entrée est la suivante
  return Array.from({ length: n }, () => { const J = jeuneAcad(rnd() < 0.5 ? 16 : 17); J.entreS = (G.saison || 1) + 1; return J; });
}
// un joueur de la réserve, pour ne jamais laisser un poste vide
function reserviste(poste) {
  const L = LIGUES[G.D.lg], J = genJ({ lg: G.D.lg, nat: L.pays, poste, age: 20 + Math.floor(rnd() * 3), niv: G.T0 - 9 + gauss() * 2, pot: G.T0 - 5 + gauss() * 3 });
  J.club = G.club.nom; J.contrat = 2; J.biaisStaff = gauss() * 1.5; J.niv0 = J.niv; J.sal = salPro(J); J.val0 = valeur(J);
  return J;
}
// une partie commencée avant le 22/12 : ses jeunes quittent l'effectif pour le centre, au nouveau niveau (sauf ceux qui ont déjà bien progressé)
function reprendreCentre() {
  if (G.centre) return;
  G.centre = []; G.acadN = acadBase();
  const T0 = G.T0, min = p => Math.min(COMPO[p] || 1, ['G', 'DC', 'MC'].includes(p) ? 2 : 1);
  for (const J of G.pretes) if (J.acad) J.pro = true;
  for (const J of G.squad.filter(x => x.acad)) {
    if (J.pro) { J.proS = J.proS || G.saison || 1; continue; }
    if (J.age >= 20 || G.squad.filter(x => x.poste === J.poste).length <= min(J.poste)) { J.pro = true; continue; }
    G.squad = G.squad.filter(x => x !== J);
    if (J.niv - (J.niv0 == null ? J.niv : J.niv0) < 3) { setNiv(J, Math.max(35, J.niv - (T0 * 0.28 - 14))); J.pot = Math.max(J.niv, J.pot - (T0 * 0.13 - 2)); J.niv0 = J.niv; }
    J.biaisPot = gauss() * 5; J.entreS = G.saison || 1; J.enVente = false; J.sal = 0; G.centre.push(J);
  }
  if (G.force && G.centre.includes(G.force)) G.force = null;
  G.acadVu = null; G.offres = (G.offres || []).filter(o => !G.centre.includes(o.J));
  if (G.coach && G.onze && G.onze.some(o => G.centre.includes(o.J))) composer();
}

function nouvellePartie(club, monde) {
  const D = CDS[club.id], T0 = club.T0, L = LIGUES[D.lg];
  G = { club, moi: FS_COM.monNom(), D, T0, step: 0, phase: 'debut', pres: 55, vest: 60, supp: 55, rel: 60, budget: D.env, env: D.env, rev: D.rev,
    profil: pick(Object.keys(PRES)), obj: D.obj, objH: D.obj, prio: 'resultats', objPoids: 1, objs: [], modele: D.modele, coach: null, coachNew: true, renvois: 0, staff: {}, acad: 0, acadN: 1, centre: [], chantier: false, chantierFait: false,
    squad: [], vendus: [], pretes: [], recherches: [], rapports: [], offres: [], verdicts: [], refuses: [], events: [], journal: [], resultats: [], coh: 0.975, journee: 0, amort: 0, ventesPV: 0, interessement: [],
    stage: null, pourquoi: null, lastPourquoi: null, onze: [], forceStart: 0, valStart: 0, promesse: null, signes: [], achats: 0, saison: 1, cale: 0, calV: 3 };
  calDS();
  chargerReseau();
  // l'effectif
  for (const [p, n] of Object.entries(compo())) for (let i = 0; i < n; i++) {
    const tit = i === 0, age = tit ? 22 + Math.floor(rnd() * 11) : 19 + Math.floor(rnd() * 14);
    const J = genJ({ lg: D.lg, nat: rnd() < 0.6 ? L.pays : undefined, poste: p, age, niv: tit ? T0 + gauss() * 2.5 : T0 - 6 + gauss() * 3 });
    J.club = club.nom; J.contrat = 1 + Math.floor(rnd() * 4); G.squad.push(J);
  }
  // 22/12 : les jeunes du centre ne sont plus dans l'effectif (voir « le centre de formation ») ; ils y entrent en signant pro
  ouvrirCentre();
  G.squad.forEach(J => { J.biaisStaff = gauss() * 1.5; J.niv0 = J.niv; });
  const raw = G.squad.reduce((s, J) => s + salBrut(J), 0);
  // 21/12 : la masse salariale des joueurs suit les revenus du club (≈ 50-56 %, + entraîneur et staff ≈ 60 %), comme les vrais clubs ;
  // plafond à 70 % : il reste une petite marge, pas des centaines de millions. G.kSal sert aussi aux contrats signés ensuite.
  G.kSal = kSalDe(raw, G.rev);
  G.squad.forEach(J => { J.sal = G.kSal * salBrut(J); J.val0 = valeur(J); });
  const cad = [...G.squad].sort((a, b) => (b.age + b.niv / 4) - (a.age + a.niv / 4)).slice(0, 3);
  cad.forEach(J => J.cadre = true); cad[0].capitaine = true;
  const ch = pick(G.squad.filter(J => J.nat === L.pays && J.niv > T0 - 4) .concat(cad).slice(0, 4)); ch.chouchou = true;
  G.valStart = G.squad.reduce((s, J) => s + valeur(J), 0);
  // le championnat : la vraie division du club, avec tous ses clubs, tirés du monde qui vit d'une saison à l'autre
  // 19/12 : carrière, nouveau club : le même monde ; G.s0 = les saisons déjà jouées (affichage seulement : G.saison > 1 veut dire « même club »)
  if (monde && MONDE) MONDE.installer(monde, club.nom); // un club de l'autre calendrier : le monde avance jusqu'au début de sa saison
  G.monde = monde || (MONDE ? MONDE.creer(1 + Math.floor(rnd() * 2147483640), MONDE.grPays(L.pays)) : null);
  G.s0 = monde && monde.annee > 2026 ? monde.annee - 2026 : 0;
  if (G.monde && MONDE.club(G.monde, club.nom)) {
    syncLigues();
    // notre effectif vaut T0 ; le monde, lui, nous place à c.f : on cale les adversaires sur notre vraie place dans la division
    const cale = T0 - MONDE.club(G.monde, club.nom).f; G.cale = cale;
    G.teams = [{ nom: club.nom, us: true, pts: 0, j: 0, bp: 0, bc: 0 }].concat(MONDE.clubsDe(G.monde, D.lg).filter(c => c.nom !== club.nom).map(c => ({ nom: c.nom, f: Math.round((c.f + cale) * 10) / 10, pts: 0, j: 0, bp: 0, bc: 0 })));
  } else {
    const autres = [...D.ext, ...shuffle(L.clubs.filter(c => c !== club.nom))].slice(0, 11);
    G.teams = [{ nom: club.nom, us: true, pts: 0, j: 0, bp: 0, bc: 0 }].concat(autres.map((nom, i) => ({ nom, f: T0 + 7.5 - i * 1.5 + gauss() * 1.2, pts: 0, j: 0, bp: 0, bc: 0 })));
  }
  G.nbJ = (G.teams.length - 1) * 2;
  G.cal = calendrier(G.teams.length);
  // les scouts
  G.scouts = genScouts();
  // les candidats entraîneurs
  G.coachs = genCoachs();
}

// un club choisi dans le monde entier : son profil vient des vrais revenus de sa division
function clubDS(p) { if (!p) return null; BLASON[p.id] = p.bl; CDS[p.id] = { rev: p.rev, env: p.maxT, obj: p.obj, modele: p.modele, ident: p.ident, lg: p.lg, ext: [] }; return p; }
/* ---------- le monde (monde.js) : les autres championnats jouent en même temps que nous ---------- */
const MONDE = window.FS_MONDE;
function syncLigues() { if (!MONDE || !G || !G.monde) return; for (const k in LIGUES) if (MONDE.LIGUES[k]) LIGUES[k].clubs = MONDE.clubsDe(G.monde, k).filter(c => !c.B).map(c => c.nom); }
const nEq = () => G.teams.length;
// la saison du DS compte 22 « journées de référence » réparties sur le calendrier ; une division de 18 ou 20 clubs en joue 34 ou 38
function jDe(st) {
  const n = G.nbJ || J_REF; let c0 = 0; for (let i = 0; i < st; i++) c0 += STEPS[i].j || 0;
  return Math.round((c0 + (STEPS[st].j || 0)) / J_REF * n) - Math.round(c0 / J_REF * n);
}
/* ---------- calendrier aller-retour ---------- */
function calendrier(n) {
  const ids = [...Array(n).keys()], rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const m = [];
    for (let i = 0; i < n / 2; i++) { const a = ids[i], b = ids[n - 1 - i]; m.push(r % 2 ? [b, a] : [a, b]); }
    rounds.push(m); ids.splice(1, 0, ids.pop());
  }
  return rounds.concat(rounds.map(m => m.map(([a, b]) => [b, a])));
}

/* ---------- scouts ---------- */
const PRENOMS_SC = { fr: ['Didier', 'Patrice', 'Karim', 'Sylvain', 'Hervé'], pt: ['Rui', 'Paulo', 'Jorge'], en: ['Graham', 'Steve', 'Neil'], es: ['Javier', 'Manolo'], be: ['Luc', 'Wim'], nl: ['Ruud', 'Kees'], br: ['Marcelo', 'Edson'], sn: ['Ousmane', 'Lamine'], de: ['Uwe', 'Jens'], gh: ['Kwesi'], ci: ['Didier'], ma: ['Rachid'] };
function genScouts() {
  const feed = G.club.feed.map(f => f[0]);
  const types = shuffle(Object.keys(BIAIS)).slice(0, 3);
  const precs = shuffle([2, 3, 4]);
  return types.map((b, i) => {
    const zone = feed[i % feed.length], nat = rnd() < 0.7 ? LIGUES[zone].pays : pick(LIGUES[zone].nats);
    const prec = precs[i], ans = 3 + prec * 3 + Math.floor(rnd() * 5);
    const nm = pick(NATS[nat].nom), pr = pick(PRENOMS_SC[nat] || NATS[nat].pre);
    return { id: i, nom: `${pr} ${nm}`, nat, zone, prec, biais: b, flair: 1 + Math.floor(rnd() * 5), ans, sal: G.D.rev * 0.004,
      cv: tt('ds.genScouts_cv.ans_metier_connait', { ans, nom: LIGUES[zone].nom }), err: [], signes: {}, conf: null, faux: {}, rapports: 0, cibles: [] };
  });
}
const precVue = s => {
  const n = s.err.length;
  if (n >= 3) { const e = Math.sqrt(avg(s.err.map(x => x.e * x.e))); const p = e > 8 ? 1 : e > 6 ? 2 : e > 4.5 ? 3 : e > 3.2 ? 4 : 5; return { txt: starsH(p, p), sure: true }; }
  const lo = Math.max(1, s.prec - 1 - (n ? 0 : s.id % 2)), hi = Math.min(5, s.prec + (n ? 1 : 1 + (s.id + 1) % 2));
  return { txt: starsH(lo, hi), sure: false };
};

/* ---------- entraîneurs ---------- */
function genCoach(pr) {
  const q = 1 + Math.floor(rnd() * 5), rigide = rnd() < 0.5, pref = pick(['jeunes', 'confirmes', 'aucune']);
  const rep = clamp(q + (rnd() < 0.5 ? 1 : -1) * (rnd() < 0.5 ? 1 : 0), 1, 5);
  const sys = pick(Object.keys(SYSTEMES));
  const plan = SYSTEMES[sys].map(p => { if (sys === '3-5-2' && (p === 'DD' || p === 'DG')) return { p, role: tt('commun.ROLES_Piston.piston') }; const rs = Object.keys(ROLES[p]); const pf = rs.filter(r => PRINCIPES[pr].pref.includes(r)); return { p, role: pick(pf.length ? pf : rs) }; });
  const mots = {
    pressing: tt('ds.mots_pressing.veux_joueurs_courent_pour'),
    possession: tt('ds.mots_possession.ballon_notre_me_faut'),
    bloc: tt('ds.mots_bloc.defend_ensemble_place_fait'),
    direct: tt('ds.mots_direct.veux_gagner_duels_deuxiemes')
  };
  const indice = q >= 4 ? tt('ds.genCoach_indice.anciens_joueurs_parlent_seances') : q <= 2 ? tt('ds.genCoach_indice.ancien_adjoint_glisse_seances') : tt('ds.genCoach_indice.seances_ont_bonne_reputation');
  const C = { nom: FS_COM.nomCoach(rnd), age: 38 + Math.floor(rnd() * 22), pr, sys, sys0: sys, plan, q, rigide, pref, rep, mot: mots[pr], indice,
    sal: G.D.rev * (0.015 + rep * 0.004), caractere: rigide ? tt('ds.genCoach_caractere.exigeant_change_principes') : tt('ds.genCoach_caractere.souple_adapte_effectif') };
  // 19/12 (lot C) : il garde son style, mais choisit le système qui va à NOTRE effectif
  if (G && G.squad && G.squad.length) { C.sys = systemePour(C); C.plan = planDe(C, C.sys); }
  return C;
}
// le plan d'un système : à chaque poste le profil voulu par le style de l'entraîneur (le même profil d'un système à l'autre)
function planDe(C, sys) {
  return SYSTEMES[sys].map(p => {
    if (sys === '3-5-2' && (p === 'DD' || p === 'DG')) return { p, role: tt('commun.ROLES_Piston.piston') };
    const vu = (C.plan || []).find(x => x.p === p && x.role !== tt('commun.ROLES_Piston.piston'));
    if (vu) return { p, role: vu.role };
    const rs = Object.keys(ROLES[p]), pf = rs.filter(r => PRINCIPES[C.pr].pref.includes(r));
    return { p, role: (pf.length ? pf : rs)[Math.floor(FS_COM.hashF('role', C.nom, p) * (pf.length || rs.length))] };
  });
}
// 23/12 : une ancienne partie avait des ailiers dans le 4-4-2 ; ce sont maintenant des milieux de côté
function majPlan(C) { if (C && C.plan && C.sys === '4-4-2' && C.plan.some(x => x.p === 'AD' || x.p === 'AG')) { C.plan = planDe(C, C.sys); return true; } return false; }
// 21/12 : jamais deux fois le même nom de famille dans la même liste (« Julien Lambert » et « Alexis Lambert »)
function genCoachs() { const st = shuffle(Object.keys(PRINCIPES)), L = []; for (const pr of st.slice(0, 3)) { let C = genCoach(pr), n = 0; while (n++ < 20 && L.some(x => x.nom.split(' ').slice(1).join(' ') === C.nom.split(' ').slice(1).join(' '))) C = genCoach(pr); L.push(C); } return L; }
const LGN = FS_COM.ligneP;
/* le onze voulu, dessiné : 11 pastilles à leur place, chacune avec son profil (ou le nom du joueur si on passe le onze) */
function planHtml(C, onze) {
  majPlan(C);
  const pris = new Set();
  const usés = new Set();
  const slot = p => { const i = C.plan.findIndex((x, k) => x.p === p && !pris.has(k)); if (i < 0) return null; pris.add(i); const sl = C.plan[i]; const o = onze ? onze.find(y => y.p === sl.p && y.role === sl.role && !usés.has(y)) : null; if (o) usés.add(o); return { ...sl, o }; };
  const rows = FORM[C.sys].map(r => r.map(slot));
  return `<div class="fpitch">${rows.map(r => `<div class="fprow">${r.map(x => x ? (x.o ? `<button class="fpp" data-j="${x.o.J.id}">${avaJ(x.o.J, 'xs')}<span class="fpb ${LGN(x.p)}">${FS_COM.pc(x.p)}</span><span class="fpr">${esc(x.o.J.nom.split(' ').pop())}</span>${niveauH(x.o.J)}</button>` : `<div class="fpp"><span class="fpb ${LGN(x.p)}">${FS_COM.pc(x.p)}</span><span class="fpr">${x.p === 'G' ? tt('commun.ROLES_Gardien.gardien') : esc(x.role)}</span></div>`) : '').join('')}</div>`).join('')}</div>`;
}
const enPlace = C => C.plan.filter(x => x.p !== 'G').filter(x => G.squad.some(J => !J.pret && J.poste === x.p && fitRole(J, x.p, x.role) >= -2 && J.niv >= G.T0 - 6)).length;

/* ---------- l'équipe : composition, force, pourquoi ---------- */
const dispo = () => G.squad.filter(J => !J.inj);
/* 19/12 (lot C) : l'entraîneur a un STYLE (ses principes) et choisit lui-même le système qui va le mieux à ses joueurs
   (un entraîneur exigeant garde son système préféré tant qu'il ne coûte pas trop). Il fait tourner : un joueur fatigué souffle,
   un remplaçant proche du titulaire joue aussi. Il fait seul ses changements pendant le match (moteur commun js/moteur.js). */
function onzePour(C, plan) {
  const pris = new Set(), onze = []; let tot = 0;
  for (const sl of plan) {
    const p = sl.p;
    let best = null, bs = -1e9;
    for (const J of dispo()) {
      if (pris.has(J.id)) continue;
      // 20/12 : ses postes secondaires à lui (FS_COM.p2J) : il y joue presque aussi bien ; un poste voisin dépanne moins bien
      const pen = J.poste === p ? 0 : FS_COM.p2J(J).includes(p) ? -1.5 : (POSTE2[J.poste] || []).includes(p) ? -8 : -30;
      let s = J.niv + pen + 0.35 * fitRole(J, p, sl.role) - Math.max(0, (J.fat || 0) - 30) / 6;
      if (C.pref === 'jeunes' && J.age <= 22) s += 2.5;
      if (C.pref !== 'jeunes' && C.pref !== 'aucune' && J.age >= 28) s += 2.5;
      if (G.force && G.force.id === J.id) s += 50;
      if (s > bs) { bs = s; best = J; }
    }
    if (best) { pris.add(best.id); tot += bs; onze.push({ p, role: sl.role, J: best, pen: best.poste === p ? 0 : FS_COM.p2J(best).includes(p) ? 1.5 : (POSTE2[best.poste] || []).includes(p) ? 5 : 15, s: bs }); }
  }
  return { onze, tot };
}
const coachSys = C => C.rigide ? tt('ds.coach.sys_fixe', { sys: C.sys0 || C.sys }) : tt('ds.coach.sys_adapte');
function systemePour(C) {
  if (!C.sys0) C.sys0 = C.sys;
  let best = C.sys, bs = -1e9;
  for (const sys of Object.keys(SYSTEMES)) {
    const t = onzePour(C, planDe(C, sys)).tot + (sys === C.sys0 ? (C.rigide ? 12 : 2) : 0) + (sys === C.sys ? 1 : 0);
    if (t > bs) { bs = t; best = sys; }
  }
  return best;
}
function composer(rot) {
  const C = G.coach;
  majPlan(C);
  const sys = systemePour(C); if (sys !== C.sys || !C.plan || C.plan.length !== 11) { C.sys = sys; C.plan = planDe(C, sys); }
  const { onze } = onzePour(C, C.plan);
  // la rotation : à un poste, un remplaçant proche (ou un titulaire fatigué) ; jamais le joueur que le DS a demandé de faire jouer
  if (rot) {
    const x = (J, p) => ({ k: J.id, J, p, p0: J.poste, p2: FS_COM.p2J(J), niv: J.niv, fat: J.fat || 0 });
    for (const [i, y] of FS_MATCH.tourner(onze.map(o => ({ ...x(o.J, o.p), niv: o.J.niv - o.pen })), dispo().filter(J => !onze.some(o => o.J === J)).map(J => x(J, J.poste)), rnd, { garde: t => G.force && G.force.id === t.k }))
      { onze[i].J = y.J; onze[i].pen = y.J.poste === onze[i].p ? 0 : 1.5; }
  }
  G.onze = onze;
  G.banc = dispo().filter(J => !onze.some(o => o.J === J)).sort((a, b) => b.niv - a.niv).slice(0, 9).map(J => J.id);
  for (const o of onze) if (o.J.nouveau && !o.J.integre) { o.J.integre = true; G.coh = Math.max(0.88, G.coh - 0.012); }
  return onze;
}
/* ---------- 14/12 : calendrier par pays (monde.js) : coupes jouées dans le monde (tirages, tableaux, phase de ligue), quota d'étrangers ---------- */
const PAYS_C = MONDE ? MONDE.PAYS_C : {};
const horsUE = (J, pays) => MONDE ? MONDE.etranger(J.nat, pays) : false;
const quotaInfo = () => { const pays = LIGUES[G.D.lg].pays, P = PAYS_C[pays] || {}; return P.quota ? { q: P.quota, n: G.squad.filter(J => !J.pret && horsUE(J, pays)).length, pays, x: tt('cal.quota_' + P.qt) } : null; };
// nos matchs de coupe : joués avec notre équipe (même modèle que le championnat), le reste du tableau par le monde
function jouerCoupesDS(jour) {
  const W = G.monde; if (!W || !MONDE) return;
  W.nous = G.club.nom;
  const rev = ratio().rev;
  MONDE.jouerCoupes(W, jour == null ? jourDS(G.step) : jour, { joue: (m, C, T) => {
    const dom = m.a === G.club.nom, adv = dom ? m.b : m.a; recuperer(T.j); composer(true);
    const nous = equipeDS(), eux = MONDE.equipe(W, adv, { cale: G.cale || 0, jour: T.j }), neutre = C.type === 'cont' && T.n === 2;
    const R = FS_MATCH.jouer(dom ? nous : eux, dom ? eux : nous, { r: rnd, dom: neutre ? 0 : 1.2, notes: true }), e = dom ? 0 : 1;
    let bp = dom ? R.ga : R.gb, bc = dom ? R.gb : R.ga, tab = false;
    apresMatch(R.J[e], true); MONDE.apresMatch(W, adv, R.J[1 - e], T.j);
    if (bp === bc && !T.ph) { tab = true; if (rnd() < 0.5 + (nous.bonus + avg(nous.J.map(x => x.niv)) - MONDE.forceDe(W, adv) - (G.cale || 0)) / 40) bp++; else bc++; }
    const gagne = bp > bc, fin = T.n === 2;
    const gain = (gagne ? 1 : bp === bc ? 0.4 : 0) * rev * (C.type === 'cont' ? 0.03 * C.k : 0.008) * (1 + C.i * 0.3) + (C.type === 'cont' && C.i === 0 ? rev * 0.02 * C.k : 0);
    if (gain) { G.budget += gain; G.rev = (G.rev || 0) + gain; }
    if (gagne && fin) { bougerPres(C.type === 'cont' ? 15 : 8); G.supp = clamp(G.supp + 10, 0, 100); }
    else if (!gagne && !T.ph && C.type === 'nat' && LIGUES[MONDE.club(W, adv) ? MONDE.club(W, adv).lg : G.D.lg] && MONDE.ORDRE.indexOf(MONDE.club(W, adv) ? MONDE.club(W, adv).lg : G.D.lg) > MONDE.ORDRE.indexOf(G.D.lg)) { P('supp', -4); } // éliminés par plus petit
    log(tt('ds.coupe.log', { coupe: C.nom, tour: FS_COM.tourCourt(T.nom), adv, bp, bc, x: tab ? tt('ds.coupe.tab') : '', y: T.ph ? '' : gagne ? (fin ? tt('ds.coupe.gagnee') : tt('ds.coupe.qualifie')) : tt('ds.coupe.elimine') }), gagne ? 'pos' : bp === bc ? '' : T.ph ? 'neg' : 'neg');
    return dom ? [bp, bc, tab] : [bc, bp, tab];
  } });
}
const coupesHtml = () => G.monde && MONDE ? `<div class="sh"><h2 class="h2">${tt('cal.coupes')}</h2></div>${FS_COM.parcoursHtml(G.monde, G.club.nom)}<button class="tile" data-coupes="1"><span class="grow"><span class="lab">${tt('cal.toutes_coupes')}</span><span class="meta">${tt('cal.coupes_sous')}</span></span><span class="chev">›</span></button>` : '';
function ficheCoupe(id) {
  CUR = () => ficheCoupe(id);
  modal(`${id ? FS_COM.coupeHtml(G.monde, id, G.club.nom) : `<h2>${tt('cal.coupes')}</h2>${FS_COM.listeCoupesHtml(G.monde)}`}<div class="stick"><div class="row duo">${id ? `<button class="btn sec" id="cpl">${tt('cal.toutes_coupes')}</button>` : ''}<button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div></div>`);
  $('ok').onclick = fermer; if ($('cpl')) $('cpl').onclick = () => ficheCoupe(null);
  on('#ov [data-coupe]', d => ficheCoupe(d.coupe));
}
function facteurs() {
  const onze = G.onze.length ? G.onze : composer(), C = G.coach;
  const niv = avg(onze.map(o => o.J.niv + FS_COM.forme('d' + o.J.id, tForme()) * 0.3 - o.pen - (o.J.integ != null ? Math.max(0, 65 - o.J.integ) / 13 : 0) - (o.J.moral != null && o.J.moral < 35 ? 1.5 : 0)));
  const fits = onze.filter(o => o.p !== 'G').map(o => fitRole(o.J, o.p, o.role));
  const A = clamp(1 + 0.007 * avg(fits), 0.9, 1.07);
  const M = 1 + (G.vest - 55) / 900 + (G.pousse || 0);
  const blesses = G.squad.filter(J => J.inj && (G.onzeAvant || []).includes(J.id)).length;
  const K = 1 + (G.staff.prep ? 0.015 : 0) + (G.chantierFait ? 0.012 : 0) - 0.006 * blesses;
  const Q = 1 + (C.q - 3) * 0.011;
  return { niv, A, C: G.coh, M, K, Q, F: niv * A * G.coh * M * K * Q, fits, blesses };
}
/* 19/12 (lot C) : nos matchs passent par le moteur commun (js/moteur.js), comme tous les matchs du monde.
   Notre équipe = le onze du jour et le banc, chaque joueur avec son niveau du moment (forme, poste, intégration, moral) ;
   le reste (adéquation au jeu, cohésion, vestiaire, staff, entraîneur) s'ajoute à toute l'équipe. Les adversaires = leur effectif du monde. */
const nivMatch = (J, pen) => J.niv + FS_COM.forme('d' + J.id, tForme()) * 0.3 - (pen || 0) - (J.integ != null ? Math.max(0, 65 - J.integ) / 13 : 0) - (J.moral != null && J.moral < 35 ? 1.5 : 0);
function equipeDS() {
  if (!G.onze.length) composer();
  const fx = facteurs(), x = (J, p, pen) => ({ k: 'd' + J.id, p, p2: FS_COM.p2J(J), niv: nivMatch(J, pen), fin: J.v.fin, pas: J.v.pas, end: J.v.end, irr: irrJ(J), forme: FS_COM.forme('d' + J.id, tForme()), fat: J.fat || 0 });
  return { nom: G.club.nom, style: G.coach.pr, J: G.onze.map(o => x(o.J, o.p, o.pen)), B: (G.banc || []).map(id => G.squad.find(J => J.id === id)).filter(J => J && !J.inj).map(J => x(J, J.poste, 0)), ch: 5, bonus: fx.F - fx.niv };
}
// 24/12 : la fatigue d'un match à l'autre, même règle que tous les clubs (js/moteur.js) : on récupère selon les jours passés
function recuperer(jour) {
  const n = jour - (G.fatJ || 0);
  for (const J of G.squad) J.fat = n < -30 ? 0 : FS_MATCH.fatRepos(J.fat, Math.max(2.5, n)); // un écart négatif : nouvelle saison, tout le monde est reposé
  G.fatJ = jour;
}
const equipeAdv = (T, jour) => G.monde && MONDE.club(G.monde, T.nom) ? MONDE.equipe(G.monde, T.nom, { cale: G.cale || 0, jour }) : { nom: T.nom, f: T.f, style: FS_MATCH.styleDe(T.nom, 1) };
// après un match : minutes, buts, passes, fatigue de chaque joueur qui a joué ; la note de chacun (titulaires ET entrés en jeu)
function apresMatch(L, coupe) {
  return (L || []).map(x => {
    const id = +String(x.k).slice(1), J = G.squad.find(j => j.id === id); if (!J) return null;
    J.min = (J.min || 0) + 1; J.mn = (J.mn || 0) + x.min; J.fat = FS_MATCH.fatMatch(J.fat, x.min, J.poste);
    if (!coupe) { J.buts = (J.buts || 0) + x.b; J.pd = (J.pd || 0) + x.pd; }
    return [id, x.n == null ? null : x.n, x.b, x.pd, x.in, x.out == null ? 90 : x.out];
  }).filter(Boolean);
}
function jouerJournee() {
  const r = G.cal[G.journee]; if (!r) return;
  const jour = MONDE ? MONDE.jourJ(G.journee, G.nbJ || J_REF) : G.journee * 9;
  jouerCoupesDS(Math.min(jour, jourDS(G.step))); // la coupe du milieu de semaine se joue avant : ses jambes comptent
  recuperer(jour);
  composer(true);
  const nous = equipeDS();
  for (const [a, b] of r) {
    const A = G.teams[a], B = G.teams[b];
    const R = FS_MATCH.jouer(A.us ? nous : equipeAdv(A, jour), B.us ? nous : equipeAdv(B, jour), { r: rnd, notes: A.us || B.us }), ga = R.ga, gb = R.gb;
    if (G.monde && MONDE) [A, B].forEach((T, i) => { if (!T.us) MONDE.apresMatch(G.monde, T.nom, R.J[i], jour); });
    A.j++; B.j++; A.bp += ga; A.bc += gb; B.bp += gb; B.bc += ga;
    if (ga > gb) A.pts += 3; else if (ga < gb) B.pts += 3; else { A.pts++; B.pts++; }
    if (G.monde && MONDE.noterStats) MONDE.noterStats(G.monde, G.D.lg, R);
    if (A.us || B.us) { const dom = A.us, e = dom ? 0 : 1, res = { j: G.journee + 1, adv: dom ? B.nom : A.nom, dom, bp: dom ? ga : gb, bc: dom ? gb : ga, pos: dom ? R.pos : 100 - R.pos, ti: [R.tirs[e], R.tirs[1 - e]] }; G.resultats.push(res); res.notes = apresMatch(R.J[e]); }
  }
  G.journee++;
  const kJ = J_REF / (G.nbJ || J_REF); // plus de matchs dans la saison : chacun pèse un peu moins sur les jauges
  G.coh = Math.min(1.03, G.coh + 0.006 * kJ);
  const last = G.resultats[G.resultats.length - 1], pts = last.bp > last.bc ? 3 : last.bp === last.bc ? 1 : 0;
  G.vest = clamp(G.vest + (pts - 1.3) * 1.0 * kJ, 0, 100);
  G.supp = clamp(G.supp + (pts - 1.3) * 1.2 * kJ, 0, 100);
  // 20/12 (lot D) : un derby compte double pour les supporters
  if (FS_COM.estDerby(G.club.nom, last.adv)) G.supp = clamp(G.supp + (pts - 1.3) * 3, 0, 100);
}
// le dernier match : le score et les joueurs mis en avant (tes recrues de la saison, puis les mieux notés)
function dernierMatchDS() {
  const r = G.resultats[G.resultats.length - 1]; if (!r) return '';
  const L = (r.notes || []).map(([id, note, buts, pd, i, o]) => { const J = G.squad.find(x => x.id === id); return J && note != null ? { J, note, buts, pd, forme: FS_COM.forme('d' + id, tForme()), rec: J.recrueS === (G.saison || 1), entre: i > 0, min: i } : null; }).filter(Boolean).sort((a, b) => b.rec - a.rec || b.note - a.note);
  return FS_COM.carteMatch({ nousNom: G.club.nom, advNom: r.adv, nous: G.club.court || G.club.nom, adv: window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(r.adv) : r.adv, dom: r.dom, bp: r.bp, bc: r.bc, lab: tt('club.journee', { j: r.j, lieu: tt(r.dom ? 'club.dom' : 'club.ext') }), derby: FS_COM.estDerby(G.club.nom, r.adv), lignes: L.slice(0, Math.max(3, L.filter(x => x.rec).length)), eq: FS_MATCH.moyEquipe((r.notes || []).map(n => ({ n: n[1] }))), pos: r.pos, ti: r.ti });
}
function tirage(poids) { const t = poids.reduce((a, x) => a + x[1], 0); let r = rnd() * t; for (const [J, x] of poids) { if ((r -= x) <= 0) return J; } return poids[0][0]; }
const classement = () => [...G.teams].sort((a, b) => b.pts - a.pts || (b.bp - b.bc) - (a.bp - a.bc) || b.bp - a.bp);
const rang = () => classement().findIndex(t => t.us) + 1;

function pourquoi(nbm) {
  const fx = facteurs(), L = avg(G.teams.filter(t => !t.us).map(t => t.f));
  const C = G.coach, lignes = [];
  lignes.push({ k: tt('ds.pourquoi_k.niveau_onze'), v: FS_COM.etoiles(fx.niv, null, { taille: 'p' }), d: (fx.niv - L) / L, txt: tt('ds.pourquoi_txt.moyenne_championnat', { etTexte: FS_COM.etTexte(L) }) });
  const worst = G.onze.filter(o => o.p !== 'G').map(o => ({ o, f: fitRole(o.J, o.p, o.role) })).sort((a, b) => a.f - b.f).slice(0, 2).filter(x => x.f < -3);
  const manque = o => ROLES[o.p][o.role].filter(k => o.J.v[k] < o.J.niv).map(k => tt.min(AN[k]));
  lignes.push({ k: tt('ds.pourquoi_k.adequation_jeu'), v: pct(fx.A - 1), d: fx.A - 1, txt: worst.length ? worst.map(x => tt('ds.pourquoi_txt.veut_profil', { x: C.nom.split(' ')[0], toLowerCase: tt.min(x.o.role), p: FS_COM.pc(x.o.p), prenom: x.o.J.prenom, nom: x.o.J.nom, x2: manque(x.o).length ? ` (${manque(x.o).join(', ')})` : '' })).join(' ; ') + '.' : tt('ds.pourquoi_txt.titulaires_ont_profils_demande', { toLowerCase: tt.min(PRINCIPES[C.pr].nom) }) });
  const nouv = G.onze.filter(o => o.J.nouveau).length;
  lignes.push({ k: tt('ds.pourquoi_k.cohesion'), v: pct(fx.C - 1), d: fx.C - 1, txt: fx.C < 0.99 ? tt('ds.pourquoi_txt.dans_onze_groupe_se', { nouv, x: G.coachNew ? tt('ds.pourquoi_txt.nouvel_entraineur') : '' }) : tt('ds.pourquoi_txt.groupe_se_connait_automatismes') });
  lignes.push({ k: tt('ds.pourquoi_k.moral_vestiaire'), v: pct(fx.M - 1), d: fx.M - 1, txt: G.vest < 45 ? tt('ds.pourquoi_txt.vestiaire_doute_promesses_salaires') : G.vest > 65 ? tt('ds.pourquoi_txt.vestiaire_vit_bien') : tt('ds.pourquoi_txt.vestiaire_calme') });
  lignes.push({ k: tt('ds.pourquoi_k.condition'), v: pct(fx.K - 1), d: fx.K - 1, txt: [fx.blesses ? tt('ds.pourquoi_txt.texte', { blesses: fx.blesses }) : tt('ds.pourquoi_txt.titulaire_blesse'), G.staff.prep ? tt('ds.pourquoi_txt.preparateur_physique') : tt('ds.pourquoi_txt.preparateur_physique_2'), G.chantierFait ? tt('ds.pourquoi_txt.nouveau_centre_entrainement') : ''].filter(Boolean).join(' · ') + '.' });
  const rs = G.resultats.slice(-nbm), pts = rs.reduce((s, r) => s + (r.bp > r.bc ? 3 : r.bp === r.bc ? 1 : 0), 0);
  return { lignes, rs, pts, fx };
}

/* ---------- recrutement : rapports des scouts ---------- */
const PROFILS = { titulaire: tt('ds.PROFILS_titulaire.titulaire_tout_suite'), remplacant: tt('ds.PROFILS_remplacant.pour_rotation_cher'), jeune: tt('ds.PROFILS_jeune.jeune_pour_avenir_20'), normal: tt('ds.PROFILS_normal.sans_precision') };
const PRIO = { haute: tt('ds.PRIO_haute.prioritaire'), normale: tt('ds.ambTxt.normale') };
const rechType = r => r.np === 'paquet' && (r.profil === 'titulaire' || r.profil === 'normal') ? 'star' : r.profil;
const demTxt = r => `${NOMPOSTE[r.poste]}${r.style ? ` (${tt.min(r.style)})` : ''} · ${tt.min(FS_COM.roleTxt(rechType(r)))}`;
// la cartouche d'une recherche : le poste en clair et le rôle visé (même étiquette que le scout)
const rechTete = r => `<b>${esc(NOMPOSTE[r.poste].replace(/^./, c => c.toUpperCase()))}</b> ${FS_COM.roleTag(rechType(r))}`;
function titulaireA(p) { const js = G.squad.filter(J => J.poste === p && !J.pret).sort((a, b) => vu(b) - vu(a)); return { T: js[0] ? vu(js[0]) : G.T0 - 8, R: js[1] ? vu(js[1]) : G.T0 - 14 }; }
// un joueur qui existe déjà dans le monde (proposé par son agent) : nom, club, âge, poste et niveau sont les siens
function duMonde(q) {
  const J = genJ({ lg: q.lg, nat: q.nk, poste: q.poste, age: q.age, niv: q.niv, pot: Math.max(q.pot, q.niv) });
  Object.assign(J, { prenom: q.prenom, nom: q.nomF, club: q.club, postes2: q.postes2, mid: q.mid }); if (q.ph) J.ph = q.ph;
  J.cote = coteDe(J); J.demande = J.cote * (1.1 + rnd() * 0.35); J.salD = G.kSal * salBrut(J) * (1 + rnd() * 0.3);
  return J;
}
function genCandidat(rech, s, zoneForcee, nat) {
  const feed = G.club.feed;
  let lg = feed[0][0]; let r = rnd(); for (const [l, p] of feed) { if ((r -= p) <= 0) { lg = l; break; } }
  if (zoneForcee) lg = zoneForcee; else if (s && rnd() < 0.4) lg = s.zone;
  const pr = rech.profil, T0 = G.T0;
  const age = pr === 'jeune' ? 17 + Math.floor(rnd() * 4) : pr === 'titulaire' ? 20 + Math.floor(rnd() * 10) : pr === 'remplacant' ? 22 + Math.floor(rnd() * 11) : 18 + Math.floor(rnd() * 14);
  const niv = pr === 'titulaire' ? T0 + 1 + gauss() * 4.5 : pr === 'remplacant' ? T0 - 5 + gauss() * 4 : pr === 'jeune' ? T0 - 8 + gauss() * 4 : T0 - 2 + gauss() * 5;
  // la cellule data trouve le style demandé trois fois sur quatre
  // 18/12 : quota d'étrangers plein → plus aucun candidat hors quota (même règle que le recruteur)
  const qi = G.D && quotaInfo(), natsOk = qi && qi.n >= qi.q ? LIGUES[lg].nats.filter(n => !horsUE({ nat: n }, qi.pays)) : null;
  // 23/12 : une fois sur cinq, un joueur d'un autre poste qui sait aussi jouer à celui-là
  const ori = rech.poste !== 'G' && rnd() < 0.2 ? FS_MATCH.versP(rech.poste) : [], orig = ori.length ? pick(ori) : rech.poste;
  const J = genJ({ lg, nat: nat ? nat : natsOk && natsOk.length ? pick(natsOk) : undefined, poste: orig, age, niv: niv + (rech.nivB || 0), pot: pr === 'jeune' ? T0 + gauss() * 7 : undefined, style: rech.style && orig === rech.poste && rnd() < 0.75 ? rech.style : undefined });
  if (orig !== rech.poste && !FS_COM.p2J(J).includes(rech.poste)) J.postes2 = [rech.poste, ...J.postes2].slice(0, 3);
  J.club = pick(LIGUES[lg].clubs.filter(c => c !== G.club.nom));
  J.cote = coteDe(J); J.demande = J.cote * (1.1 + rnd() * 0.35); J.salD = G.kSal * salBrut(J) * (1 + rnd() * 0.3);
  return J;
}
function estimer(s, J) {
  let sd = BRUITS[s.prec] * (s.zone === J.lg ? 0.6 : 1) * (G.staff.data ? 0.75 : 1);
  const b = BIAIS[s.biais].f(J, s);
  const est = R(J.niv + b + gauss() * sd);
  const potE = J.age <= 21 ? R(J.pot + b + gauss() * sd * (1.6 - s.flair * 0.2)) : null;
  const role = roleVoulu(J.poste), f = (role ? fitRole(J, J.poste, role) : -99) + gauss() * sd * 0.5;
  const profVu = rnd() < 0.45 + s.prec * 0.1 ? profilJ(J) : pick(Object.keys(ROLES[J.poste]));
  const ql = qualites(J, sd * 0.8);
  const { T, R: Rr } = titulaireA(J.poste);
  const c = potE && J.age <= 20 ? (est + potE) / 2 : est;
  const reco = c >= T + 3 ? tt('ds.estimer_reco.signer_absolument') : c >= T - 3 ? tt('ds.estimer_reco.signer') : c >= Rr ? tt('commun.raison_non.revoir_plus_tard') : tt('ds.estimer_reco.signer_2');
  const phrases = [];
  phrases.push(!role ? tt('ds.estimer.entraineur_joue_avec_poste') : f >= 1 ? tt('ds.estimer.cherche_entraineur', { toLowerCase: tt.min(role) }) : f >= -5 ? tt('ds.estimer.peut_jouer_sans_avoir', { toLowerCase: tt.min(role) }) : tt('ds.estimer.veut_entraineur', { toLowerCase: tt.min(role) }));
  if (phyFort(J)) phrases.push(tt('ds.estimer.tres_athletique'));
  if (J.age <= 21) phrases.push(potE >= est + 6 ? tt('ds.estimer.marge_progression_enorme') : tt('ds.estimer.peut_encore_progresser'));
  const car = rnd() < 0.5 + s.prec * 0.08 ? J.car : pick(CARACTERES);
  return { sid: s.id, est, potE, reco, fit: f, phrases, T, R: Rr, prof: profVu, ql, car, ob: observer(s, J, sd, b, car), horizon: horizonDe(J, est, potE, T), ag: sonder(s, J) };
}
// l'horizon : un renfort tout de suite, ou un pari qui prendra de la valeur
function horizonDe(J, est, potE, T) {
  if (J.age <= 22 && potE != null && potE >= est + 4) return tt('ds.horizonDe.pari_pour_revente');
  if (est >= T - 3) return tt('commun.VUES_HOR.renfort_immediat');
  return J.age <= 23 ? tt('ds.horizonDe.pari_pour_revente') : tt('ds.horizonDe.complement_effectif');
}
// le scout sonde l'agent : un prix souhaité, des clubs concurrents. L'agent peut gonfler les deux.
function sonder(s, J) {
  if (J.conc === undefined) J.conc = rnd() < 0.3 ? pick(LIGUES[J.lg].clubs.concat(LIGUES[G.D.lg].clubs).filter(c => c !== G.club.nom && c !== J.club)) : null;
  const menteur = rnd() < 0.45, flair = rnd() < 0.3 + s.prec * 0.1;
  const dit = J.conc || (menteur && rnd() < 0.7 ? pick(LIGUES[pick(Object.keys(LIGUES))].clubs.filter(c => c !== G.club.nom && c !== J.club)) : null);
  return { prix: J.demande * (menteur ? 1.12 + rnd() * 0.18 : 0.96 + rnd() * 0.08), dit, avis: !dit ? null : flair ? (J.conc ? 'vrai' : 'bluff') : '?' };
}
function agDe(rp) { const a = rp.avis[0]; if (!a.ag) a.ag = sonder(G.scouts[a.sid], rp.J); return a.ag; }
function horizonA(a, J) { if (!a.horizon) a.horizon = horizonDe(J, a.est, a.potE, a.T); return a.horizon;
}
/* la cellule data : des noms tirés des stats, pour une demande. Elle se trompe parfois de profil. */
function candidatDans(r, s, zone) {
  let J = null;
  for (let k = 0; k < 10; k++) { J = genCandidat(r, s, zone); if (J.demande <= r.max * 1.25 && J.demande >= (r.min || 0) * 0.8) break; }
  return J;
}
function genListe(r, n, libres) {
  const out = [];
  for (let i = 0; i < n; i++) {
    let J = null;
    for (let k = 0; k < 10; k++) { J = genCandidat(r, null); if (J.demande <= r.max * 1.25 && J.demande >= (r.min || 0) * 0.8) break; }
    J.dataProf = FS_COM.profilData(J, G.staff.data ? 0.85 : 0.6, rnd);
    { const st = FS_COM.stats(J, LIGUES[J.lg].niv, rnd, gauss); J.dataStats = st.txt; J.dataT = st.tuiles; }
    // 09/12 : des joueurs libres (sans club : une simple prime à la signature, un salaire plus haut) et en fin de contrat (prix cassé)
    const x = libres ? rnd() * 0.28 : rnd();
    if (x < 0.14 && J.age >= 24) { J.libre = true; J.joker = true; J.club = tt('ds.libre.club'); J.demande = Math.max(0.03, J.cote * FS_COM.PRIME_LIBRE); J.salD *= 1.25; }
    else if (x < 0.28) { J.finC = true; J.demande *= FS_COM.FIN_CONTRAT; }
    if (libres && !J.libre && !J.finC) { J.finC = true; J.demande *= FS_COM.FIN_CONTRAT; }
    out.push(J);
  }
  return out;
}
// les stats de son championnat : même code que le scout (FS_COM.stats)
const statsData = J => FS_COM.stats(J, LIGUES[J.lg].niv, rnd, gauss).txt;
function rapportDe(s, J, rech, origine) {
  const e = estimer(s, J);
  const rp = { id: ++UID, J, rech: rech ? rech.id : null, avis: [e], etat: 'neuf', step: G.step, origine: origine || 'data', sid: s.id };
  // clairement pas au niveau : le scout l'écarte lui-même, en une ligne, et on n'en reparle plus
  if (e.reco === tt('ds.estimer_reco.signer_2')) { rp.etat = 'refuse'; rp.court = 1; }
  if (rech) rech.vus[J.id] = true;
  G.rapports.unshift(rp); s.rapports++;
  return rp;
}

/* ---------- transferts ---------- */
// l'argent promis dans les offres déjà envoyées (réponse la semaine suivante) n'est plus disponible pour une autre offre
// un accord trouvé mercato fermé : le joueur est d'accord, le transfert devient officiel à l'ouverture du prochain mercato
const prochainMercato = () => { const n = STEPS.findIndex((x, i) => i >= G.step && x.t === 'sem'); if (n < 0) return tt('ds.prochainMercato.cet_ete'); const f = FS_MONDE.fenetres(LIGUES[G.D.lg].pays, G.calV)[STEPS[n].hiver ? 1 : 0]; return STEPS[n].hiver && f.de < 215 ? tt('ds.prochainMercato.janvier') : tt('ds.prochainMercato.le', { d: f.debut }); };
const engageOffres = sauf => G.rapports.filter(r => (r.etat === 'offre' || r.etat === 'accord') && r !== sauf && r.offre && !r.offre.pre).reduce((s, r) => s + r.offre.montant / (r.offre.pay || 1), 0);
// 09/12 : un petit déficit est permis (5 % des revenus) ; le président le fait remarquer
const deficitMax = () => 0.05 * ratio().rev;
const dispoT = sauf => G.budget + deficitMax() - engageOffres(sauf);
// 14/12 : un déficit qui tombe d'un coup (renvoi de l'entraîneur, indemnités) : le président réagit tout de suite ;
// au-delà du déficit toléré, les achats sont gelés (dispoT < 0) jusqu'à une vente ; le reste est retiré du budget de l'été suivant
// 25/12 : la promesse de vendre est suivie : à la fermeture du prochain mercato, le président regarde si quelqu'un est parti
const promettreVente = () => ({ l: tt('ds.deficit.vendre'), s: tt('ds.deficit.vendre_s'), f: () => { P('pres', 2); G.promVente = { n: G.vendus.length, step: G.step }; return tt('ds.deficit.vendre_f'); } });
function jugerVente(ferme) {
  const V = G.promVente; if (!V || (V.step === ferme && G.vendus.length <= V.n)) return; // promis à la toute dernière semaine : on attend le mercato suivant
  G.promVente = null; const ok = G.vendus.length > V.n;
  bougerPres(ok ? 4 : -12); log(tt(ok ? 'ds.log.vente_tenue' : 'ds.log.vente_trahie'), ok ? 'pos' : 'neg');
}
function alerteDeficit(cause, o = {}) {
  if (G.budget >= 0) return;
  const trop = G.budget < -deficitMax(), v = { mv: mv(-G.budget), max: mv(deficitMax()), ...o };
  ev(trop ? tt('cal.def.titre_gel') : tt('ds.deficit.titre'), [tt('ds.CLIMAT.president'), tt(trop ? 'cal.def.dit_gel' : 'cal.def.dit_' + cause, v)], tt(trop ? 'cal.def.texte_gel' : 'ds.deficit.texte'), [
    promettreVente(),
    { l: tt('ds.deficit.assumer'), s: tt(trop ? 'cal.def.assumer_gel_s' : 'ds.deficit.assumer_s'), f: () => { P('pres', trop ? -10 : -6); return tt('ds.deficit.assumer_f'); } }]);
  G.deficitS = G.saison;
}
// un prix, en rouge d'emblée s'il dépasse ce qu'il reste en transferts, en ambre s'il le frôle
const prixCls = (x, sauf) => { const d = dispoT(sauf); return x > d ? 'neg' : x > d * 0.85 ? 'amb' : 'ok'; };
const prixBadge = (x, lab = tt('commun.prix.prix_estime'), sauf) => FS_COM.prix(x, prixCls(x, sauf), lab);
const prixMot = (x, sauf) => { const c = prixCls(x, sauf); return c === 'neg' ? tt('ds.prixMot.dessus_te_reste', { mv: mv(Math.max(0, dispoT(sauf))) }) : c === 'amb' ? tt('ds.prixMot.presque_tout_te_reste') : tt('ds.prixMot.dans_budget'); };
// le salaire proposé : facteur du salaire demandé (0,8 / 0,9 / 1 / 1,2) ; anciennes parties : true = +20 %
const salF = x => x === true ? 1.2 : !x ? 1 : +x;
function coutApres(J, montant, o) { const rt = ratio(); return (rt.sal + J.salD * salF(o.sal) + G.amort + montant / o.ans) / rt.rev; }
// 25/12 : à partir de janvier, un joueur en fin de contrat peut signer tout de suite et arriver libre l'été (off.pre) : on ne paie que la prime
const apresJanvier = () => STEPS[G.step].mois >= 6, primeLibre = J => Math.max(0.03, J.cote * FS_COM.PRIME_LIBRE);
function proba(rp, off) {
  const J = rp.J, r = off.montant / (off.pre ? primeLibre(J) : J.demande);
  let p = 0.25 + (r - 0.85) * 1.8 + (G.club.prestige - 0.5) * 0.5 + (off.promesse ? 0.12 : 0) + (off.ans >= 5 ? 0.05 : 0) + (salF(off.sal) >= 1 ? (salF(off.sal) - 1) * 0.5 : (salF(off.sal) - 1) * 1.3) + (off.bonus ? 0.07 : 0) - (J.conc ? 0.12 : 0);
  return clamp(p, 0.05, 0.95);
}
// 09/12 : une vraie négociation à deux. Le joueur (via son agent) dit ce qui compte pour lui, même sans entretien ;
// une offre trop basse reçoit une contre-offre, jusqu'à 3 allers-retours. L'entretien reste un avantage (on sait d'avance).
const envieJ = J => (J.amb || 0) >= 68 || J.age <= 23 ? 'temps' : J.age >= 29 ? 'duree' : 'salaire';
function contreOffre(rp, off) {
  const c = { ...off }, e = envieJ(rp.J), px = off.pre ? primeLibre(rp.J) : agDe(rp).prix;
  if (e === 'temps') c.promesse = true; else if (e === 'duree') c.ans = 5; else c.sal = Math.max(salF(c.sal), 1.2);
  for (const m of [0.8, 0.9, 1, 1.1, 1.2].filter(m => m >= c.montant / px - 1e-9)) { c.montant = px * m; c.m = m; if (proba(rp, c) >= 0.72) break; }
  if (proba(rp, c) < 0.72) c.bonus = true;
  return c;
}
// l'historique des transferts de la saison : arrivées, départs, prêts, avec les montants
function mvt(o) { G.mvts = G.mvts || []; G.mvts.push({ step: G.step, ...o }); }
function signer(J, montant, ans, promesse, salBonus) {
  mvt({ s: 'in', J, club: J.joker || J.libre ? 'libre' : (J.club || ''), m: montant });
  J.finC = J.libre = false; J.club = G.club.nom; J.contrat = ans; J.sal = J.salD * salF(salBonus); J.nouveau = true; J.recrueS = G.saison || 1; J.nivArr = J.niv; J.arrJ = G.resultats.length; J.saisons = []; J.integre = false; J.biaisStaff = gauss() * 1.5;
  J.prix = montant; J.val0 = valeur(J); J.arrive = G.step; J.moral = 70; J.min = 0; J.niv0 = J.niv; J.premAvis = gauss() * 3;
  J.integ = clamp(32 + (J.nat === LIGUES[G.D.lg].pays ? 14 : 0) + (J.lg === G.D.lg ? 6 : 0) + ({ Leader: 6, Joyeux: 8, Professionnel: 5, Caractériel: -8, Discret: -3 }[J.car] || 0) + gauss() * 6, 5, 80);
  if (promesse) J.promis = true;
  G.squad.push(J); G.budget -= montant; G.amort += montant / ans; J.amortA = montant / ans; G.achats++;
  G.signes.push(J);
  const maxSal = Math.max(...G.squad.filter(x => x !== J).map(x => x.sal));
  if (J.sal > maxSal * 1.5) { G.vest = clamp(G.vest - 8, 0, 100); log(tt('ds.log.gagne_bien_plus', { a: nomc(J) }), 'neg'); }
  const f = fitJ(J);
  G.rel = clamp(G.rel + (f >= 1 ? 5 : f < -5 ? -6 : 0), 0, 100);
}
// bonus versé au JOUEUR à son 10e match (28/12, Jérome : pas à son ancien club). Le paiement en trois fois n'est plus proposé (27/12) : pay === 3 ne vient plus que d'une offre
// déjà envoyée dans une partie commencée avant ; elle reste honorée, et ses échéances (G.echeances) aussi
// une affaire avec un agent (un joueur acheté ou vendu) : à la deuxième, il entre dans le Réseau
const affaireAgent = nom => { if (FS_AGENTS.affaire(G, nom)) { log(tt('agt.reseau', { nom }), 'pos'); contactAgent(nom); } };
function contratSigne(J, off) {
  if (window.FS_SON) FS_SON.jouer('signature');
  const m_ = (G.mvts || []).find(x => x.J === J && x.s === 'in'); if (m_) { m_.pay = off.pay || 1; m_.bonus = !!off.bonus; }
  if (off.pay === 3) { G.budget += off.montant * 2 / 3; G.dette = (G.dette || 0) + off.montant * 2 / 3; (G.echeances = G.echeances || []).push({ m: off.montant / 3, n: 2 }); }
  if (off.bonus) J.bonus = off.montant * 0.1;
  FS_AGENTS.parti(G, J.mid); affaireAgent(nomAgent(J));
}
function vendre(J, montant, interess, acheteur) {
  mvt({ s: 'out', J, club: acheteur || '', m: montant });
  const net = montant * (G.profil === 'comptable' ? 0.5 : 1);
  G.budget += net; G.ventesPV += Math.max(0, montant - (J.prix ? J.prix * 0.6 : 0));
  G.squad = G.squad.filter(x => x !== J); G.vendus.push({ J, montant, interess });
  if (interess) G.interessement.push(J);
  if (J.cadre) { G.vest = clamp(G.vest - 8, 0, 100); log(tt('ds.log.vente_d_un_cadre'), 'neg'); }
  if (J.club && J.club !== G.club.nom) ajouterContact({ type: 'ds', nom: nomPers(), role: tt('ds.res.r_ds', { club: J.club }), fiab: 0.5 + rnd() * 0.35, lg: J.lg });
  if (J.chouchou) { G.supp = clamp(G.supp - 15, 0, 100); log(tt('ds.log.ne_digerent_pas', { a: nomc(J) }), 'neg'); }
  if (G.onze.some(o => o.J === J)) G.rel = clamp(G.rel - 6, 0, 100);
  if (G.profil === 'comptable') { G.pres = clamp(G.pres + 4, 0, 100); }
  affaireAgent(nomAgent(J)); composer();
}
// 25/12 : qui peut vouloir ce joueur : un club de n'importe quel championnat, dont le mercato est ouvert, à son niveau, et qui a de quoi le payer
function acheteurPour(J) {
  const jour = jourDS(G.step) - 4, n = Math.max(J.niv, J.age <= 22 ? J.pot - 6 : 0), v = valeur(J);
  const ok = k => MONDE.LIGUES[k] && !k.startsWith('res-') && MONDE.ouvert(LIGUES[k].pays, clamp(jour, 0, MONDE.FIN_J), !!window.FS_SUD);
  if (G.monde) { const m = n - (G.cale || 0), L = G.monde.clubs.filter(c => c.E && !c.B && c.nom !== G.club.nom && ok(c.lg) && c.t >= m - 5 && c.t <= m + 9 && c.rev * 0.35 >= v); if (L.length) return pick(L).nom; }
  const D = Object.keys(LIGUES).filter(k => ok(k) && Math.abs(LIGUES[k].niv - n) <= 12); return D.length ? pick(LIGUES[pick(D)].clubs.filter(c => c !== G.club.nom)) : null;
}
function genOffres() {
  if (!STEPS[G.step] || STEPS[G.step].t !== 'sem') return;
  const cands = G.squad.filter(J => !J.pret && !J.nouveau);
  const n = rnd() < 0.55 ? 1 : 0, nv = G.squad.filter(J => J.enVente).length;
  for (let i = 0; i < n + (nv && rnd() < 0.6 ? 1 : 0); i++) {
    const pool = cands.filter(J => J.enVente || J.niv > G.T0 - 3 || (J.age <= 22 && J.pot > G.T0));
    if (!pool.length) return;
    const J = pick(pool.filter(x => x.enVente).length && rnd() < 0.6 ? pool.filter(x => x.enVente) : pool);
    if (G.offres.some(o => o.J === J)) continue;
    const acheteur = acheteurPour(J); if (!acheteur) continue;
    G.offres.push({ id: ++UID, J, club: acheteur, montant: valeur(J) * (J.enVente ? 0.8 + rnd() * 0.4 : 0.95 + rnd() * 0.6), relance: false });
  }
}

/* ---------- le temps qui passe ---------- */
function log(t, c) { G.journal.unshift({ t, c, step: G.step }); }
function tickMois(mois) {
  // blessures
  for (const J of G.squad) {
    if (J.pret) continue;
    if (J.inj) { J.inj--; if (!J.inj) log(tt('ds.log.est_retabli', { a: nomc(J) })); continue; }
    const p = 0.045 * (J.trait === tt('commun.TRAITS_Fragile.fragile') ? 2 : 1) * (G.staff.prep ? 0.6 : 1) * (G.chantierFait ? 0.85 : 1) * ((J.fat || 0) > 35 ? 1.4 : 1);
    if (rnd() < p) { J.inj = Math.max(1, 1 + Math.floor(rnd() * 3) - (G.staff.med ? 1 : 0)); log(tt('ds.log.blesse_pour', { a: nomc(J), b: J.inj }), 'neg'); }
  }
  // progression
  const C = G.coach;
  for (const J of G.squad.concat(G.pretes, G.centre)) {
    let d = 0;
    if (J.age <= 23 && J.pot > J.niv) {
      const jeu = J.pret ? 1 : G.onze.some(o => o.J === J) ? 1 : 0.5;
      const ent = 1 + (C.q - 3) * 0.12 + (G.chantierFait ? 0.15 : 0) + (J.acad && J.age <= 21 ? acadEnt() : 0);
      d = (J.pot - J.niv) * 0.045 * jeu * ent * (0.85 + (J.amb == null ? 50 : J.amb) / 333);
    } else if (J.age >= 29) d = -MONDE.declinAn(J.age) / 10; // dix mois de saison
    setNiv(J, J.niv + d);
  }
  // salaires des cadres qu'on oublie, promesses
  for (const J of G.squad) {
    if (J.inj) continue;
    const o = G.onze.find(x => x.J === J);
    // titulaire : il va bien, sauf s'il joue à contre-emploi ; sur le banc, un bon joueur s'use, un ambitieux encore plus
    const d = o ? (fitRole(J, o.p, o.role) < -5 ? -3 : 3) : J.niv >= G.T0 - 4 ? -4 - ((J.amb || 0) >= 65 ? 3 : 0) : (J.amb || 0) >= 70 ? -2 : 0;
    J.moral = clamp((J.moral == null ? 60 : J.moral) + d + (60 - (J.moral || 60)) * 0.05, 0, 100);
    if (J.bonus && J.min >= 10) { G.budget -= J.bonus; log(tt('ds.log.a_joue_matchs', { a: nomc(J), b: mv(J.bonus) })); J.bonus = 0; }
  }
  G.pousse = 0;
  for (const J of G.squad) if (J.promis && !G.onze.some(o => o.J === J) && !J.inj) { J.moral -= 15; G.vest = clamp(G.vest - 3, 0, 100); J.rompue = (J.rompue || 0) + 1; }
  // verdicts : le staff voit les recrues tous les jours
  for (const J of G.signes.concat(G.aJuger || [])) { if (!J.verdict && semDepuis(J) >= 4) verdictRecrue(J); }
  if (G.chantier && !G.chantierFait && mois >= 5) { G.chantierFait = true; log(tt('ds.log.centre_livre'), 'pos'); G.supp = clamp(G.supp + 4, 0, 100); }
}
// le staff voit une recrue tous les jours : au bout d'un mois, son vrai niveau juge les scouts qui l'ont recommandée
function verdictRecrue(J) {
  J.verdict = R(J.niv + gauss());
  const lignes = [];
  for (const a of J.avis || []) {
    const s = G.scouts[a.sid], e = a.est - J.verdict;
    s.err.push({ e, J: nomc(J) });
    lignes.push({ s, e });
    noterBiais(s, J, e);
  }
  G.verdicts.push({ J, lignes, step: G.step });
}
const moisDepuis = st => STEPS[G.step].mois - STEPS[st].mois;
const semDepuis = J => J.arrive == null ? 99 : WK[Math.min(G.step, WK.length - 1)] - WK[J.arrive];
/* ce que le DS sait du niveau d'un joueur : tout de suite pour l'effectif, peu à peu pour une recrue */
function niveauConnu(J) {
  const w = semDepuis(J);
  if (!J.nouveau || w >= 4) return { lo: vu(J), hi: vu(J), txt: '' };
  if (w < 1) { const e = J.avis && J.avis.length ? avg(J.avis.map(a => a.est)) : vu(J); return { lo: e - 5, hi: e + 5, txt: tt('ds.niveauConnu_txt.apres_scouts_coach_donnera') }; }
  const c = vu(J) + (J.premAvis || 0);
  return { lo: c - 5, hi: c + 5, txt: tt('ds.niveauConnu_txt.premier_avis_coach_niveau') };
}
// un joueur de TON effectif : une seule rangée d'étoiles (l'avis actuel du staff), jamais de fourchette qui déborde de sa case
const niveauH = J => { const n = niveauConnu(J); return pal((n.lo + n.hi) / 2); };
/* l'intégration : elle bouge tout le temps, et pèse sur le rendement */
const INTEG = [tt('ds.INTEG.isole'), tt('ds.INTEG.adaptation'), tt('ds.INTEG.trouve_place'), tt('ds.INTEG.impose')];
const integIdx = v => v < 25 ? 0 : v < 45 ? 1 : v < 70 ? 2 : 3;
const integTxt = J => J.integ == null ? '' : `${INTEG[integIdx(J.integ)]}${J.integPrev != null && J.integ - J.integPrev >= 4 ? ' ▲' : J.integPrev != null && J.integ - J.integPrev <= -4 ? ' ▼' : ''}`;
function bougerInteg(k) {
  const L = LIGUES[G.D.lg];
  for (const J of G.squad) {
    if (J.integ == null || J.pret) continue;
    J.integPrev = J.integ;
    const titu = G.onze.some(o => o.J === J), f = fitJ(J);
    const car = { Leader: 1, Professionnel: 1.2, Travailleur: 1, Joyeux: 1.5, Ambitieux: 0, Discret: -0.3, Caractériel: -1.5, Irrégulier: -0.6 }[J.car] || 0;
    let d = (titu ? 2.5 : J.min ? 0.5 : -1.5) + (f >= -2 ? 1.2 : f < -5 ? -1.5 : 0) + (G.vest - 55) / 18 + car + (J.nat === L.pays ? 0.8 : 0) + gauss() * 2.2;
    if (J.integ >= 75) d -= 0.8; // même installé, rien n'est acquis
    const avant = integIdx(J.integ);
    J.integ = clamp(J.integ + d * k, 0, 100);
    if (k >= 3 && rnd() < 0.12) { const autre = pick(G.squad.filter(x => x !== J && !x.pret)); if (autre) { const bon = rnd() < 0.5 + (J.integ - 50) / 150; J.integ = clamp(J.integ + (bon ? 8 : -10), 0, 100); log(bon ? tt('ds.bougerInteg.entend_tres_bien_avec', { nomc: nomc(J), nomc2: nomc(autre) }) : tt('ds.bougerInteg.accrochage_entrainement_entre', { nomc: nomc(J), nomc2: nomc(autre) }), bon ? 'pos' : 'neg'); } }
    const apres = integIdx(J.integ);
    if (apres !== avant) log(`${nomc(J)} : ${tt.min(INTEG[apres])}.`, apres > avant ? 'pos' : 'neg');
  }
}
function noterBiais(s, J, e) {
  for (const [k, B] of Object.entries(BIAIS)) {
    if (B.test(J, e, s)) {
      s.signes[k] = (s.signes[k] || 0) + 1;
      if (s.signes[k] >= 2 && !s.conf && k === s.biais) s.conf = k;
      else if (s.signes[k] >= 2 && k !== s.biais) s.faux[k] = true;
    }
  }
}
const biaisVus = s => Object.entries(s.signes).filter(([k, n]) => n >= 1).map(([k, n]) => ({ k, conf: s.conf === k, faux: k !== s.biais && n >= 2 }));

/* ---------- les jauges ---------- */
/* le budget salaires : 70 % des revenus. Les transferts achetés sont étalés sur la durée du contrat et comptent chaque année. */
/* le climat : chaque acteur du club dit où il en est, en un mot, et si ça monte ou si ça baisse */
const CLIMAT = [
  ['pres', tt('ds.CLIMAT.president'), [tt('ds.CLIMAT.pense_te_remplacer'), tt('ds.CLIMAT.doute_toi'), tt('ds.CLIMAT.attend_plus'), tt('ds.CLIMAT.satisfait'), tt('ds.CLIMAT.te_fait_confiance')]],
  ['vest', tt('ds.CLIMAT.vestiaire'), [tt('ds.CLIMAT.crise'), tt('ds.CLIMAT.divise'), tt('ds.CLIMAT.quelques_tensions'), tt('ds.CLIMAT.serein'), tt('ds.CLIMAT.soude')]],
  ['supp', tt('ds.CLIMAT.supporters'), [tt('ds.CLIMAT.colere'), tt('ds.CLIMAT.mecontents'), tt('ds.CLIMAT.partages'), tt('ds.CLIMAT.contents'), tt('ds.CLIMAT.conquis')]],
  ['rel', tt('ds.CLIMAT.entraineur'), [tt('ds.CLIMAT.rupture'), tt('ds.CLIMAT.relation_froide'), tt('commun.VUES_marge.correcte'), tt('ds.CLIMAT.bonne_entente'), tt('ds.CLIMAT.complicite')]],
  ['proj', tt('ds.CLIMAT.projet'), [tt('ds.CLIMAT.abandon'), tt('commun.certi.flou'), tt('ds.CLIMAT.inacheve'), tt('ds.CLIMAT.bonne_voie'), tt('ds.CLIMAT.jeu_prend_forme')]]
];
const climVal = k => k === 'proj' ? projet() : G[k];
const climIdx = v => v < 25 ? 0 : v < 40 ? 1 : v < 55 ? 2 : v < 70 ? 3 : 4;
const climCol = i => ['var(--coral)', 'var(--coral)', 'var(--amber)', 'var(--green)', 'var(--green)'][i];
function photoClimat() { G.climPrev = Object.fromEntries(CLIMAT.map(([k]) => [k, climVal(k)])); }
function climatHtml() {
  const pos = climIdx(G.pres), place = [tt('ds.climatHtml_place.menacee'), tt('commun.TRAITS_Fragile.fragile'), tt('ds.climatHtml_place.sous_surveillance'), tt('commun.certi.solide'), tt('ds.climatHtml_place.tres_solide')][pos];
  return `<div class="panel"><div class="row between"><b>${tt('ds.climatHtml.place')}<b class="cond" style="font-size:22px;color:${climCol(pos)}">${place}</b></div>
    <div class="lines" style="margin-top:6px">${CLIMAT.map(([k, nom, mots]) => { const v = climVal(k), i = climIdx(v), d = G.climPrev ? v - G.climPrev[k] : 0; return `<div class="e"><span class="x" style="font-size:15px">${nom}</span><span style="font-weight:800;color:${climCol(i)}">${mots[i]}</span><span class="mini" style="width:16px;text-align:right">${d >= 3 ? '<span class="pos">▲</span>' : d <= -3 ? '<span class="neg">▼</span>' : ''}</span></div>`; }).join('')}</div>
    </div>`;
}
function budSal() { const rt = ratio(); const plaf = 0.7 * rt.rev, used = rt.sal + G.amort; return { plaf, used, sal: rt.sal, amort: G.amort, reste: plaf - used, joueurs: salJoueurs(), coach: G.coach ? G.coach.sal : 0, staff: staffSal() }; }
/* l'effet d'une décision sur le budget salaires, avant de la valider */
function apresSal(delta) {
  const b = budSal(), apres = b.used + delta, r = b.plaf - apres;
  return tt('ds.apresSal.budget_salaires_par_an', { mv: mv(b.used), mv2: mv(apres), mv3: mv(b.plaf), x: r >= 0 ? tt('ds.apresSal.resterait', { mv: mv(r) }) : `<span class="neg">${tt('ds.apresSal.dessus_budget', { mv: mv(-r) })}</span>` });
}
const apresSalTxt = delta => apresSal(delta).replace(/<[^>]+>/g, '');
const barre = (v, max, mk) => `<div class="meter"><i style="left:0;width:${clamp(v / max * 100, 0, 100)}%;background:${v > max ? 'var(--coral)' : v > max * 0.92 ? 'var(--amber)' : 'var(--green)'}"></i>${mk ? `<u style="left:${clamp(mk / max * 100, 0, 100)}%"></u>` : ''}</div>`;
function budgetsHtml() {
  const b = budSal(), dep = Math.max(0, (G.env0 != null ? G.env0 : G.env) - G.budget);
  const ligne = (l, v) => `<div class="e" style="min-height:30px;padding:4px 0"><span class="x" style="font-size:14px">${l}</span><b style="font-size:14px">${v}</b></div>`;
  return `<div class="panel"><div class="row between"><b>${tt('ds.budgetsHtml.budget_transferts')}<span class="tag gray">${tt('ds.budgetsHtml.pour_saison')}</span></div>
      <div class="grid2" style="margin:8px 0"><div class="metric"><b style="font-size:20px">${mv(dep)}</b><span>${tt('ds.budgetsHtml.engage')}</span></div><div class="metric"><b style="font-size:20px;color:${G.budget < 0 ? 'var(--coral)' : 'var(--green)'}">${G.budget < 0 ? '−' + mv(-G.budget) : mv(G.budget)}</b><span>${tt('ds.budgetsHtml.restant')}</span></div></div>
      ${barre(dep, Math.max(dep, G.env0 != null ? G.env0 : G.env, 0.01))}
      ${G.budget < 0 ? `<p class="mini ${G.budget < -deficitMax() ? 'neg' : 'amb'}" style="margin:6px 0 0">${tt(G.budget < -deficitMax() ? 'cal.def.gel_info' : 'cal.def.tolere_info', { mv: mv(-G.budget), max: mv(deficitMax()) })}</p>` : ''}${G.promVente ? `<p class="mini amb" style="margin:6px 0 0">${tt('ds.deficit.promis')}</p>` : ''}
      </div>
    <div class="panel"><div class="row between"><b>${tt('ds.budgetsHtml.budget_salaires')}<span class="tag gray">${tt('ds.budgetsHtml.chaque_annee')}</span></div>
      <div class="grid2" style="margin:8px 0"><div class="metric"><b style="font-size:20px">${mv(b.used)}</b><span>${tt('ds.budgetsHtml.engage_par_an')}</span></div><div class="metric"><b style="font-size:20px;color:${b.reste < 0 ? 'var(--coral)' : 'var(--green)'}">${b.reste < 0 ? '−' + mv(-b.reste) : mv(b.reste)}</b><span>${tt('ds.budgetsHtml.restant_sur', { mv: mv(b.plaf) })}</span></div></div>
      ${barre(b.used, b.plaf)}
      <div class="lines">${ligne(tt('commun.VUES_innerHTML.joueurs'), mv(b.joueurs))}${b.coach ? ligne(tt('commun.carnet_role.entraineur'), mv(b.coach)) : ''}${b.staff > 0.004 ? ligne(tt('ds.budgetsHtml.staff'), mv(b.staff)) : ''}${b.amort > 0.005 ? ligne(tt('ds.budgetsHtml.transferts_payes_plusieurs_fois'), mv(b.amort)) : ''}</div>
      ${G.dette > 0.005 ? `<p class="mini" style="margin:4px 0">${tt('ds.budgetsHtml.paiements_etales_regler_saisons', { mv: mv(G.dette) })}</p>` : ''}
      <p class="mini" style="margin:4px 0 0">${tt('ds.budgetsHtml.plafond_70_revenus_club', { x: b.reste >= 0 ? tt('ds.budgetsHtml.peux_encore_ajouter_par', { mv: mv(b.reste) }) : `<b class="neg">${tt('ds.budgetsHtml.dessus_budget_faut_vendre')}` })}</p></div>`;
}
/* le staff est payé à l'année, comme les joueurs et l'entraîneur : il compte dans le budget salaires */
const staffSal = (st = G.staff) => Object.keys(STAFF).filter(k => st && st[k]).reduce((s, k) => s + STAFF[k].c * G.rev, 0);
const salJoueurs = () => G.squad.concat(G.pretes.map(J => ({ sal: J.sal * 0.5 }))).reduce((s, J) => s + J.sal, 0);
function ratio() {
  const sal = salJoueurs() + (G.coach ? G.coach.sal : 0) + staffSal();
  const rev = G.rev * (0.9 + 0.2 * G.supp / 100) + G.ventesPV;
  return { sal, rev, r: (sal + G.amort) / rev };
}
function projet() {
  if (!G.coach) return 0;
  let s = 10;
  const onze = G.onze.length ? G.onze : composer();
  s += 50 * onze.filter(o => o.p !== 'G' && fitRole(o.J, o.p, o.role) >= -5).length / 10;
  if (G.modele === 'formation') s += Math.min(25, 8 * onze.filter(o => o.J.acad).length + G.acadN * 2.4);
  else if (G.modele === 'revente') s += Math.min(25, 6 * G.signes.filter(J => J.age <= 23).length + (G.ventesPV > G.env * 0.3 ? 8 : 0));
  else s += Math.min(25, 4 + 5 * G.signes.filter(J => J.age >= 25).length + (rang() <= G.obj ? 6 : 0));
  s += G.renvois ? Math.max(0, 15 - 10 * G.renvois) : 15;
  return clamp(R(s), 0, 100);
}
const mulPres = d => d < 0 ? d * (G.profil === 'patient' ? 0.6 : G.profil === 'impulsif' ? 1.6 : 1) : d * (G.profil === 'impulsif' ? 1.4 : 1);
function bougerPres(d) { G.pres = clamp(G.pres + mulPres(d), 0, 100); }

/* ---------- affichage : des paliers en mots, pas de note sur 100 (les notes restent cachées) ---------- */
const pIdx = x => { const d = x - G.T0; return d < -10 ? 0 : d < -4 ? 1 : d < 2 ? 2 : d < 7 ? 3 : 4; };
// étoiles : la même échelle que le scout (FS_COM) : 15 paliers absolus, Bronze < Argent < Or.
// Pleines : borne basse ; contour : possible ; grises : hors estimation. starsH : les qualités du staff (0 à 5).
const ETV = x => FS_COM.palier(x);
const starsH = (a, b) => FS_COM.etoilesQ(a, b);
const pal = x => FS_COM.etoiles(x);
const palR = (lo, hi) => FS_COM.etoiles(lo, hi);
const palC = x => ['m', 'z', 'z', 'p', 'p'][pIdx(x)];
const marge = sid => BRUITS[G.scouts[sid].prec] * 0.7;
const estTxt = a => palR(a.est - marge(a.sid), a.est + marge(a.sid));
// la carte joueur commune (FS_COM) côté DS : l'estimation de tes scouts (ou ce que le staff sait d'un joueur de l'effectif), le prix selon ton budget
// 24/12 : toucher un joueur, où que ce soit, ouvre sa fiche (js/commun.js)
const connuDS = id => G && (G.squad.some(J => J.id === id) || G.centre.some(J => J.id === id) || G.rapports.some(r => r.J.id === id) || !!trouverJ(id));
// ses saisons au club, l'une après l'autre (J.saisons : les précédentes, rangées l'été)
function saisonJ(J) {
  const n0 = J.recrueS === (G.saison || 1) ? J.arrJ || 0 : 0, R0 = G.resultats.slice(n0), N = R0.map(r => (r.notes || []).find(z => z[0] === J.id)).filter(z => z && z[1] != null), r1 = x => Math.round(x * 10) / 10;
  const E = R0.map(r => FS_MATCH.moyEquipe((r.notes || []).map(z => ({ n: z[1] })))).filter(x => x != null);
  return { s: G.saison || 1, m: N.length, mn: N.reduce((t, z) => t + (z[5] - z[4]), 0), n: R0.length, b: N.reduce((t, z) => t + z[2], 0), pd: N.reduce((t, z) => t + z[3], 0), note: N.length ? r1(avg(N.map(z => z[1]))) : null, eq: E.length ? r1(avg(E)) : null };
}
const estRecrue = J => !!(J.recrueS || (J.prix != null && !J.acad));
const depuisJ = J => FS_COM.depuisHtml((J.saisons || []).concat(saisonJ(J)), { recrue: estRecrue(J), arr: estRecrue(J) && J.nivArr != null ? [J.nivArr, vu(J)] : null });
FS_COM.carteJoueur.ds = {
  cle: J => J && J.id != null && connuDS(J.id) ? 'd' + J.id : null, ouvrir: k => ouvrirJ(+k.slice(1)), monde: () => G && G.monde, nats: NATS, cal: () => (G && G.cale) || 0,
  est: J => { if (!G) return null; if (G.squad && (G.squad.includes(J) || G.centre.includes(J))) { const n = niveauConnu(J), m = (n.lo + n.hi) / 2; return [m, m]; } const r = (G.rapports || []).find(x => x.J === J || (x.J && x.J.id === J.id)); const a = r && r.avis && r.avis[r.avis.length - 1]; if (!a || a.est == null) return null; const m = marge(a.sid); return [Math.round(a.est - m), Math.round(a.est + m)]; },
  prix: J => { if (!G || J.val == null) return null; const m = dispoT(), v = J.val; return { v, cls: v * 1.1 <= m ? 'ok' : v * 0.8 <= m ? 'amb' : 'neg' }; },
  ligue: J => LIGUES[J.lg] ? LIGUES[J.lg].nom : '',
  // un joueur de ton effectif : ses chiffres de la saison chez toi
  tuiles: J => G && G.squad && G.squad.includes(J) ? [['m', J.min || 0], ['b', J.buts || 0], ['pd', J.pd || 0]] : null
};
// 15/12 : la forme du moment (commune avec le recruteur) : une série qui monte et descend ; l'irrégulier reste irrégulier
const tForme = () => (G.saison || 1) * 60 + (G.journee || 0);
const irrJ = J => J.trait === tt('scout.TRAITS_Irrgulier.irregulier') || (J.traits || []).includes(tt('scout.TRAITS_Irrgulier.irregulier'));
FS_COM.carteJoueur.ds.postes2 = J => FS_COM.p2J(J);
FS_COM.carteJoueur.ds.forme = J => G && G.squad && G.squad.includes(J) ? FS_COM.forme('d' + J.id, tForme()) : null;
const ecartTxt = e => Math.abs(e) <= 3 ? 'juste' : e > 0 ? (e > 6 ? tt('ds.ecartTxt.nettement_surestime') : tt('ds.ecartTxt.peu_surestime')) : (e < -6 ? tt('ds.ecartTxt.nettement_sous_estime') : tt('ds.ecartTxt.peu_sous_estime'));
const ecartC = e => Math.abs(e) <= 3 ? 'p' : Math.abs(e) <= 6 ? 'z' : 'm';
function placeTxt(x, poste, exclu) {
  const js = G.squad.filter(J => J.poste === poste && J !== exclu).sort((a, b) => vu(b) - vu(a));
  if (!js.length) return tt('ds.placeTxt.personne_poste_chez_toi');
  const dessus = js.filter(J => vu(J) > x + 1), dessous = js.filter(J => vu(J) < x - 1);
  if (!dessus.length) return tt('ds.placeTxt.dessus_meilleur', { nomc: esc(nomc(js[0])), x: NOMPOSTE[poste] });
  if (!dessous.length) return tt('ds.placeTxt.dessous_tous', { x: NOMPOSTE[poste] });
  const a = dessus[dessus.length - 1], b = dessous[0];
  return tt('ds.placeTxt.entre', { nomc: esc(nomc(a)), nomc2: esc(nomc(b)) });
}

/* ================= écrans ================= */
let TAB = 'jour', VUE = null;
function teinterHaut(bl) { const t = $('top'); t.classList.toggle('club', !!bl); if (bl) { t.style.setProperty('--k1', bl[1]); t.style.setProperty('--k2', bl[2]); } }
let CADRE_CLE = '';
function premiersOnglets(racine) { racine.querySelectorAll('.tabsw').forEach(w => { const b = w.querySelector('[data-dt]'); if (!b) return; TABS_DS[w.dataset.tw] = b.dataset.dt; w.querySelectorAll('[data-dt]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); w.querySelectorAll(':scope > [data-dp]').forEach(x => x.hidden = x.dataset.dp !== b.dataset.dt); }); }
function cadre(o) {
  document.body.dataset.ecran = '';
  const ph = $('phone');
  ph.classList.toggle('nonav', !o.nav);
  const bl = G ? BLASON[G.club.id] : null;
  teinterHaut(bl);
  $('top').innerHTML = FS_COM.haut({ back: !!o.back, saison: G ? (G.saison || 1) + (G.s0 || 0) : 0, budget: G && G.phase === 'jeu' ? (G.budget < 0 ? `<span class="neg">${mv(G.budget)}</span>` : mv(G.budget)) : null, titre: tt('ds.innerHTML_titre.budget_transferts') });
  if (o.back) $('bk').onclick = o.back;
  // même écran redessiné (un choix, une option) : on garde la position dans la page ; autre écran : en haut
  const m0 = $('main'), y = m0.scrollTop, cle = (/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(o.html) || [0, ''])[1] + '|' + TAB + '|' + (o.cle || '');
  m0.innerHTML = o.html; m0.scrollTop = cle === CADRE_CLE && y ? y : 0;
  // un écran à onglets s'ouvre toujours sur le premier (règle de Jérome) ; redessiné après un choix, il garde son onglet
  if (cle !== CADRE_CLE) premiersOnglets(m0);
  CADRE_CLE = cle;
  if (G) lierDans('#main');
  $('foot').innerHTML = o.foot || '';
  const nav = $('nav');
  if (o.nav) {
    nav.hidden = false; nav.classList.add('n5', 'n6');
    // 20/12 (lot D) : la MÊME barre que le recruteur (FS_COM.navHtml) : Aujourd'hui · Mercato · Club · Réseau · Bureau
    const merc = TAB === 'recrut' || TAB === 'rapports', neuf = G.rapports.some(r => r.etat === 'neuf');
    nav.innerHTML = FS_COM.navHtml(merc ? 'mercato' : TAB, { mercato: tt('ds.cadre_innerHTML.mercato'), dots: { mercato: neuf, club: acadNeuf() }, pulse: { reseau: signalDS() } });
    if (0) nav.innerHTML = [['club', tt('commun.ONGLETS.bureau'), 'bureau'], ['effectif', 'Club', 'effectif'], ['mercato', tt('ds.cadre_innerHTML.mercato'), 'transfert'], ['reseau', tt('scout.ONGLETS.reseau'), 'reseau'], ['saison', tt('ds.cadre_innerHTML.saison'), 'saison']].map(([k, l, i]) => { const on1 = TAB === k || (k === 'mercato' && merc); return `<button data-tab="${k}" class="${on1 ? 'on' : ''}" ${on1 ? 'aria-current="page"' : ''}>${FS_COM.picto(i, 23)}<span>${l}${k === 'mercato' && neuf ? ` <b class="dot" aria-label="${tt('ds.cadre_innerHTML.nouveaux_rapports')}">•</b>` : ''}</span>${k === 'reseau' && signalDS() ? '<i class="rdot pulse"></i>' : ''}</button>`; }).join('');
    on('[data-tab]', d => { TAB = d.tab === 'mercato' ? 'recrut' : d.tab; hub(); });
  } else nav.hidden = true;
}
/* une fiche peut en ouvrir une autre : « Retour » revient à la précédente, « Fermer » ferme tout */
let MST = [], CUR = null;
function lierDans(sel) {
  document.querySelectorAll(`${sel} [data-j]`).forEach(b => b.onclick = ev => { ev.stopPropagation(); if (sel === '#ov') { if (CUR) MST.push(CUR); } else MST = []; ouvrirJ(+b.dataset.j); });
  document.querySelectorAll(`${sel} [data-sc]`).forEach(b => b.onclick = ev => { ev.stopPropagation(); if (sel === '#ov') { if (CUR) MST.push(CUR); } else MST = []; ficheScout(+b.dataset.sc); });
  document.querySelectorAll(`${sel} [data-ctc], ${sel} [data-ct]`).forEach(b => b.onclick = ev => { ev.stopPropagation(); if (sel === '#ov') { if (CUR) MST.push(CUR); } else MST = []; ficheContact(b.dataset.ctc || b.dataset.ct); });
  document.querySelectorAll(`${sel} [data-coach]`).forEach(b => b.onclick = ev => { ev.stopPropagation(); if (sel === '#ov') { if (CUR) MST.push(CUR); } else MST = []; ficheCoach(); });
}
function modal(html) {
  // une fiche redessinée après un choix garde sa position ; une autre fiche s'ouvre en haut
  const m0 = $('ov').querySelector('.modal'), y = m0 ? m0.scrollTop : 0, t0 = m0 ? (m0.querySelector('h2, .cjn, h1') || {}).textContent : null;
  $('ov').innerHTML = `<div class="ov" id="ovb"><div class="modal">${MST.length ? `<button class="mback" id="mbk">${tt('ds.modal_innerHTML.retour')}</button>` : ''}${html}</div></div>`;
  $('ovb').onclick = e => { if (e.target.id === 'ovb') fermer(); };
  if ($('mbk')) $('mbk').onclick = () => { const f = MST.pop(); f(); };
  lierDans('#ov');
  FS_PROPRES.appliquer($('ov')); // les noms dans la langue avant de comparer les titres
  const m1 = $('ov').querySelector('.modal'), meme = m1 && t0 != null && (m1.querySelector('h2, .cjn, h1') || {}).textContent === t0;
  if (meme && y) m1.scrollTop = y; else if (m1 && !meme) premiersOnglets(m1);
}
function fermer() { $('ov').innerHTML = ''; MST = []; CUR = null; }
const lienJ = J => `<button class="lk" data-j="${J.id}">${esc(nomc(J))}</button>`;
const lienC = () => `<button class="lk" data-coach="1">${esc(G.coach.nom)}</button>`;
const lienS = sc => `<button class="lk" data-sc="${sc.id}">${esc(sc.nom)}</button>`;
/* tous les joueurs que le DS a croisés */
function connus() { return G.squad.concat(G.pretes, G.centre, G.vendus.map(v => v.J), G.rapports.map(r => r.J), G.recherches.flatMap(r => r.liste), G.propDS || [], (G.rumeurs || []).map(y => y.J), G.gardDS || [], Object.values(G.repDS || {}).flat()); }
const trouverJ = id => connus().find(J => J.id === id);
function ouvrirJ(id) {
  if (G.squad.some(J => J.id === id)) return ficheJ(id);
  if (G.centre.some(J => J.id === id)) return ficheJeune(id);
  const rp = G.rapports.find(r => r.J.id === id); if (rp) return ficheRapport(rp.id);
  if (trouverJ(id)) return ficheCible(id);
}
/* dans un texte (nouvelles, résumés), les noms de joueurs, de l'entraîneur et des scouts deviennent des liens */
function lier(t) {
  let h = esc(t);
  const vus = new Set();
  for (const J of connus()) { const n = esc(nomc(J)); if (vus.has(n) || !h.includes(n)) continue; vus.add(n); h = h.replace(n, lienJ(J)); }
  if (G.coach && h.includes(esc(G.coach.nom))) h = h.replace(esc(G.coach.nom), lienC());
  return h;
}
/* la même ligne joueur partout : poste, nom, âge, profil, statut, étoiles */
function ligneP(J, o = {}) {
  const sl = G.onze.find(x => x.J === J), p2 = (POSTE2[J.poste] || []).slice(0, 2);
  const st = J.inj ? [tt('ds.ligneP_st.blesse'), 'rg'] : J.pret ? [tt('ds.ligneP_st.prete'), 'or'] : sl ? [tt('commun.VUES_innerHTML.titulaire'), 'ok'] : J.age <= 20 && !o.court ? [tt('ds.ligneP_st.jeune'), 'bl'] : [tt('commun.VUES_innerHTML.remplacant'), 'gr'];
  // 08/12 nuit : la même carte compacte pour TOUS les joueurs de l'effectif (même hauteur, même portrait) ;
  // une recrue se reconnaît à une petite pastille dorée, son intégration se lit dans sa fiche
  const rec = J.recrueS || (J.prix != null && !J.acad); // anciennes parties : une recrue a un prix d'achat
  return FS_COM.carteJoueur(J, { cl: 'eff hist' + (rec ? ' rec' : ''), attrs: `data-j="${J.id}"`, nom: FS_COM.nomCourt(J), chev: 1, club: '', tuiles: false, profil: null, prix: null,
    apresNom: (rec ? `<span class="cjrec">${tt('ds.ligneP.recrue')}</span>` : '') + FS_COM.valTag(valeur(J)),
    droite: FS_COM.statut(st[0], st[1]) });
}
/* « À ce poste chez toi » : pour comparer avant d'acheter ou de vendre */
function blocPoste(poste, J, estime) {
  const js = G.squad.filter(x => x.poste === poste && !x.pret && x !== J).sort((a, b) => vu(b) - vu(a));
  const role = roleVoulu(poste);
  let rang = '';
  if (estime != null) { const k = js.filter(x => vu(x) > estime).length + 1; rang = tt('ds.blocPoste.apres_rapports_serait_poste', { k }); }
  else if (G.squad.includes(J)) { const k = js.filter(x => vu(x) > vu(J)).length + 1; const apres = js[0]; rang = tt('ds.blocPoste.poste', { k, x: apres ? ` ${tt('ds.blocPoste.sans_lui', { x: k === 1 ? tt('ds.blocPoste.titulaire_serait') : tt('ds.blocPoste.reste'), lienJ: lienJ(apres), pal: pal(vu(apres)) })}` : ` ${tt('ds.blocPoste.sans_lui_personne_poste')}` }); }
  return `<div class="sh" style="margin-top:12px"><h2 class="h2" style="font-size:20px">${tt('ds.blocPoste.poste_chez_toi')}</h2><span class="mini">${role ? tt('ds.blocPoste.veut', { pop: esc(G.coach.nom.split(' ').pop()), role: esc(role) }) : ''}</span></div>
    ${rang ? `<p class="mini" style="margin:-4px 0 8px">${rang}</p>` : ''}
    ${js.length ? js.slice(0, 4).map(x => ligneP(x, { court: true })).join('') : `<p class="mini">${tt('ds.blocPoste.personne')}</p>`}`;
}
const jauge = (nom, v, sous, inv) => `<div class="gauge"><div class="row between"><b>${nom}</b><span class="cond" style="font-size:22px;color:${(inv ? 100 - v : v) < 35 ? 'var(--coral)' : (inv ? 100 - v : v) > 64 ? 'var(--green)' : 'var(--amber)'}">${R(v)}</span></div><div class="meter"><i style="left:0;width:${clamp(v, 0, 100)}%;background:${(inv ? 100 - v : v) < 35 ? 'var(--coral)' : (inv ? 100 - v : v) > 64 ? 'var(--green)' : 'var(--amber)'}"></i></div>${sous ? `<div class="mini">${sous}</div>` : ''}</div>`;
const etoiles = n => starsH(n, n);
const ligneJ = (J, extra) => FS_COM.carteJoueur(J, { attrs: `data-j="${J.id}"`, nom: esc(nomc(J)), meta: tt('commun.prio_meta.ans', { age: J.age, x: extra ? ' · ' + extra : '' }), sous: `<span class="labels" style="margin-top:4px">${tagsJ(J)}</span>`, ligne: pal(vu(J)), chev: 1 });
function tagsJ(J) {
  const t = [];
  if (J.capitaine) t.push(`<span class="tag gold">${tt('commun.genJoueur.capitaine')}</span>`); else if (J.cadre) t.push(`<span class="tag gold">${tt('ds.tagsJ.cadre')}</span>`);
  if (J.chouchou) t.push(`<span class="tag gold">${tt('ds.tagsJ.chouchou_public')}</span>`);
  if (J.acad) t.push(`<span class="tag">${tt('ds.tagsJ.academie_pro')}</span>`);
  if (J.nouveau) t.push(`<span class="tag">${tt('ds.tagsJ.recrue')}</span>`);
  if (J.inj) t.push(`<span class="tag red">${tt('ds.tagsJ.blesse_mois', { inj: J.inj })}</span>`);
  if (J.promis) t.push(`<span class="tag ${J.rompue ? 'red' : 'gray'}">${tt('ds.tagsJ.titulaire_promis')}</span>`);
  if (J.enVente) t.push(`<span class="tag red">${tt('ds.tagsJ.vente')}</span>`);
  if (G.coach && J.poste !== 'G') { const f = fitJ(J); t.push(`<span class="dl ${fitCls(f)}" style="min-width:0;font-size:12px">${fitTxt(f)}</span>`); }
  return t.join('');
}

/* ---------- 1. accueil ---------- */
function accueil() {
  G = null;
  cadre({ titre: tt('ds.accueil_titre.club_mercato_directeur_sportif'), sous: tt('ds.accueil_sous.prototype_saison'), html: `
    <h1 class="hd">${tt('commun.VUES_innerHTML.choisis_club')}</h1>
    <div id="choixClub"></div>
    <button class="ghostlink" data-role-choice="1">${tt('commun.VUES_innerHTML.changer_role')}</button>` });
  if (window.FS_CLUBS) FS_CLUBS.choix($('choixClub'), { meta: p => `<span class="meta">${tt('commun.VUES_meta.titulaires', { div: esc(p.div), etoiles: FS_COM.etoiles(p.T0, null, { taille: 'p' }) })}</span><span class="meta">${tt('ds.accueil_meta.revenus_par_an_transferts', { mv: mv(p.rev), mv2: mv(p.maxT) })}</span><span class="meta">${tt('ds.accueil_meta.objectif_place', { obj: tt.ord(p.obj, 1), nom: esc(MODELES[p.modele].nom) })}</span>`, choisir: p => { nouvellePartie(clubDS(p)); president(); } });
}

/* ---------- 2. prise de fonction ---------- */
function president() {
  const P = PRES[G.profil];
  const suite_ = G.saison > 1;
  cadre({ titre: G.club.nom, sous: suite_ ? tt('ds.president_sous.juin_intersaison') : tt('ds.president_sous.juin_prise_fonction'), html: `
    ${FS_COM.decor('scene-president')}<h1 class="hd">${suite_ ? tt('ds.president_html.saison_n', { lab: esc(anneeDS()) }) : tt('ds.president_html.premiere_saison')}</h1>
    ${suite_ && G.inter ? interSaisonHtml(G.inter) : ''}
    <div class="besoin"><small>${tt('ds.president_html.president', { mot: esc(P.mot) })}</div>
    
    ${FS_COM.blocClub(G.club.nom, G.monde, suite_ ? G.ray0 : null)}
    <div class="grid2" style="margin:14px 0">
      <div class="metric"><b>${mv(G.env)}</b><span>${tt('ds.president_html.budget_transferts_pour_saison')}</span></div>
      <div class="metric"><b>${mv(0.7 * ratio().rev)}</b><span>${tt('ds.president_html.budget_salaires_par_an')}</span></div>
    </div>
    <p class="mini">${tt('ds.president_html.salaires_plafonnes_70_revenus', { mv: mv(G.rev) })}</p>`,
    foot: `<button class="btn" id="go">${tt('ds.president_foot.etat_lieux')}</button>` });
  $('go').onclick = etatDesLieux;
}
/* ---------- les objectifs de la saison ---------- */
function posteFaible() {
  const ps = [...new Set(SYSTEMES[sysEffectif()])].filter(p => p !== 'G');
  return ps.map(p => ({ p, n: Math.max(...G.squad.filter(J => J.poste === p).map(J => J.niv), 0) })).sort((a, b) => a.n - b.n)[0].p;
}
const ord = n => tt.ord(n);
const ordF = n => tt.ord(n, 1); // devant « place »
const objTxt = () => G.objH < G.obj ? tt('ds.objTxt.finir_entre', { ord: ord(G.objH), ord2: ord(G.obj) }) : tt('ds.objTxt.finir_ou_mieux', { ord: ord(G.obj) });
/* le staff estime la force des équipes : la nôtre par ce qu'il voit, les autres par la réputation */
function pronostic() {
  if (G.prono) return G.prono;
  const onzeVu = sys => { const pris = new Set(); return avg(SYSTEMES[sys].map(pp => { const c = G.squad.filter(J => J.poste === pp && !pris.has(J.id)).sort((x, y) => vu(y) - vu(x))[0]; if (!c) return G.T0 - 10; pris.add(c.id); return vu(c); })); };
  const nous = Math.max(...Object.keys(SYSTEMES).map(onzeVu)) + 1.5; // un onze bien construit vaut un peu plus que la moyenne de ses noms
  const eqs = G.teams.map(t => ({ nom: t.nom, us: !!t.us, f: t.us ? nous : t.f + gauss() * 1.5 })).sort((x, y) => y.f - x.f);
  const r = eqs.findIndex(t => t.us) + 1;
  G.prono = { eqs, r, lo: Math.max(1, r - 1), hi: Math.min(nEq(), r + 1), nous };
  return G.prono;
}
function etatDesLieux() {
  const pr = pronostic(), rt = ratio();
  const lignes = [[tt('commun.ROLES_Gardien.gardien'), ['G']], [tt('commun.FAM.defense'), ['DD', 'DC', 'DG']], [tt('ds.LIGNES_PLAN.milieu'), ['MC', 'MD', 'MG', 'MOC']], [tt('commun.FAM.attaque'), ['AD', 'AG', 'BU']]];
  const tit = ps => { const pris = new Set(), xs = []; ps.forEach(pp => { const n = pp === 'DC' || pp === 'MC' ? 2 : 1; for (let i = 0; i < n; i++) { const c = G.squad.filter(J => J.poste === pp && !pris.has(J.id)).sort((x, y) => vu(y) - vu(x))[0]; if (c) { pris.add(c.id); xs.push(c); } } }); return xs; };
  const pf = posteFaible();
  cadre({ titre: G.club.nom, sous: tt('ds.etatDesLieux_sous.juin_etat_lieux'), back: president, html: `
    <h1 class="hd">${tt('ds.president_foot.etat_lieux')}</h1>
    
    <div class="panel"><div class="edl"><span></span><small>${tt('ds.edl.titulaires')}</small><small>${tt('ds.edl.remplacants')}</small>${lignes.map(([t, ps]) => { const xs = tit(ps), ids = new Set(xs.map(J => J.id)), dbl = G.squad.filter(J => ps.includes(J.poste) && !ids.has(J.id)); const m = avg(xs.map(vu)), md = dbl.length ? avg(dbl.map(vu)) : G.T0 - 12; return `<b class="edlt">${t}</b><span class="edls">${pal(m)}</span><span class="edls">${pal(md)}</span>${ps.includes(pf) ? `<span class="edlpf">${tt('ds.edl.point_faible', { p: NOMPOSTE[pf] })}</span>` : ''}`; }).join('')}</div></div>
    <div class="k3">${[[virg(avg(G.squad.map(J => J.age)).toFixed(1)), tt('ds.edl.age')], [G.squad.filter(J => J.contrat <= 1).length, tt('ds.edl.fins')], [G.centre.filter(pretAcad).length, tt('ds.edl.jeunes')]].map(([v, l]) => `<div class="metric"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
    <div class="sh"><h2 class="h2">${tt('ds.etatDesLieux_html.face_autres')}</h2></div>
    <details class="edlx"><summary>${tt('ds.edl.staff', { ord: ord(pr.lo), ord2: ord(pr.hi) })}</summary><div class="lines">${pr.eqs.map((t, i) => `<div class="e" style="${t.us ? 'color:var(--green);font-weight:800' : ''}"><span class="d">${i + 1}</span><span class="x">${esc(t.nom)}</span><span class="mini">${pal(t.f)}</span></div>`).join('')}</div></details>
    <div class="sh"><h2 class="h2">${tt('ds.etatDesLieux_html.finances')}</h2></div>
    <div class="grid2"><div class="metric"><b>${mv(G.D.env)}</b><span>${tt('ds.edl.transferts')}</span></div><div class="metric"><b>${mv(Math.max(0, budSal().reste))}</b><span>${tt('ds.edl.marge')}</span></div></div>`,
    foot: `<button class="btn" id="go">${tt('ds.etatDesLieux_foot.discuter_objectifs')}</button>` });
  $('go').onclick = objectifs;
}
function posteFaible() {
  const ps = [...new Set(SYSTEMES[sysEffectif()])].filter(p => p !== 'G');
  return ps.map(p => ({ p, n: Math.max(...G.squad.filter(J => J.poste === p).map(J => vu(J)), 0) })).sort((a, b) => a.n - b.n)[0].p;
}
const PRIOS = {
  resultats: { nom: tt('ds.PRIOS_nom.resultats'), txt: tt('ds.PRIOS_txt.classement_passe_avant_tout'), env: 1, band: 0, ks: ['titulaire', 'nom'] },
  finances: { nom: tt('ds.PRIOS_nom.assainir_comptes'), txt: tt('ds.PRIOS_txt.vendre_alleger_masse_salariale'), env: 0.75, band: 2, ks: ['ventes', 'masse'] },
  construire: { nom: tt('ds.PRIOS_nom.construire'), txt: tt('ds.PRIOS_txt.jeunes_recrues_faire_grandir'), env: 0.9, band: 1, ks: ['age', 'jeunes'] }
};
const prioPres = () => G.prioP || (G.prioP = ratio().r > 0.64 && G.profil !== 'vitrine' ? 'finances' : FS_COM.ambition(G.club.nom).prio && G.profil !== 'impulsif' ? FS_COM.ambition(G.club.nom).prio : G.profil === 'comptable' ? 'finances' : G.profil === 'impulsif' || G.profil === 'vitrine' ? 'resultats' : G.modele === 'formation' ? 'construire' : G.modele === 'revente' ? 'finances' : 'resultats');
// 17/12 (lot B) : l'exigence monte à chaque saison au même club (la première est indulgente) ; repart à zéro dans un autre club
const exigence = () => Math.min(2, (G.saison || 1) - 2);
const soldeMercato = () => (G.mvts || []).reduce((a, m) => a + (m.s === 'in' ? -1 : m.s === 'out' ? 1 : 0) * (m.m || 0), 0);
const valEffectif = () => G.squad.filter(J => !J.part).concat(G.pretes).reduce((s, J) => s + valeur(J), 0);
function poolObjectifs() {
  const pf = posteFaible(), venteMin = Math.max(0.2, G.D.env * 0.4 * (1 + 0.25 * Math.max(0, exigence()))), rayP = Math.max(0, exigence() + 1);
  return {
    titulaire: { k: 'titulaire', pf, txt: tt('ds.poolObjectifs_txt.recruter_titulaire', { x: NOMPOSTE[pf] }), sous: tt('ds.poolObjectifs_sous.poste_plus_faible_effectif') },
    nom: { k: 'nom', txt: tt('ds.poolObjectifs_txt.recruter_joueur_4_etoiles'), sous: tt('ds.poolObjectifs_sous.nom_pour_public_sponsors') },
    ventes: { k: 'ventes', venteMin, txt: tt('ds.poolObjectifs_txt.vendre_pour_moins', { mv: mv(venteMin) }), sous: tt('ds.poolObjectifs_sous.rentrees_pour_comptes_prets') },
    masse: { k: 'masse', txt: tt('ds.poolObjectifs_txt.finir_saison_sous_salaires', { mv: mv(0.65 * ratio().rev) }), sous: tt('ds.poolObjectifs_sous.peu_sous_budget_salaires', { mv: mv(0.7 * ratio().rev), mv2: mv(budSal().used) }) },
    age: { k: 'age', txt: tt('ds.poolObjectifs_txt.recrues_24_ans_ou'), sous: tt('ds.poolObjectifs_sous.joueurs_prendront_valeur_joker') },
    jeunes: { k: 'jeunes', txt: tt('ds.poolObjectifs_txt.deux_jeunes_centre_signent'), sous: tt('ds.poolObjectifs_sous.leur_premier_contrat_pro') },
    ray: { k: 'ray', ax: 'rep', rayP, txt: rayP ? tt('obj.ray', { n: rayP }) : tt('obj.ray0'), sous: '' },
    solde: { k: 'solde', ax: 'fin', txt: tt('obj.solde'), sous: '' },
    valeur: { k: 'valeur', ax: 'fin', txt: tt('obj.valeur'), sous: '' }
  };
}
const jeunesPro = () => G.squad.concat(G.pretes, G.vendus.map(x => x.J)).filter(J => J.acad && J.proS === (G.saison || 1)).length;
const OBJ_FN = {
  titulaire: { etat: o => G.signes.some(J => J.poste === o.pf && J.min >= 6) ? 1 : 0 },
  nom: { etat: () => G.signes.some(J => J.niv >= G.T0 + 5) ? 1 : 0 },
  ventes: { etat: o => G.vendus.reduce((a, x) => a + x.montant, 0) >= o.venteMin ? 1 : 0 },
  masse: { etat: () => ratio().r <= 0.65 ? 0 : -0.5, fin: () => ratio().r <= 0.65 },
  age: { etat: () => G.signes.some(J => J.age > 24 && !J.joker) ? -1 : G.signes.length ? 1 : 0 },
  jeunes: { etat: () => jeunesPro() >= 2 ? 1 : 0 },
  ray: { etat: () => 0, fin: o => G.ray0 == null || (FS_COM.rayonDe(G.monde, G.club.nom) || 0) >= G.ray0 + o.rayP },
  solde: { etat: () => soldeMercato() >= 0 ? 1 : -0.5, fin: () => soldeMercato() >= 0 },
  valeur: { etat: () => 0, fin: () => valEffectif() >= G.valStart }
};
// les trois axes de chaque saison : le classement, la réputation (rayonnement), les finances ; la priorité du président ajoute le sien
const AXES = { resultats: ['ray', 'solde', 'titulaire'], finances: ['ray', 'masse', 'ventes'], construire: ['ray', 'valeur', 'jeunes'] };
const etatObj = o => { const F = OBJ_FN[o.k]; if (STEPS[G.step] && STEPS[G.step].t === 'bilan' || G.phase === 'fin') { return F.fin ? (F.fin(o) ? 1 : -1) : F.etat(o) > 0 ? 1 : -1; } return F.etat(o); };
const objIcone = e => e > 0 ? '<span class="pos" style="font-weight:800">✓</span>' : e < 0 ? '<span class="neg" style="font-weight:800">✗</span>' : `<span class="mini">${tt('commun.VUES_innerHTML.cours')}</span>`;
const poidsTag = w => w >= 2 ? `<span class="tag gold">${tt('ds.PRIO_haute.prioritaire')}</span>` : `<span class="tag gray">${tt('ds.poidsTag.important')}</span>`;
// 27/12 (Jérome) : la boutique ne propose que ce qui sert : le budget tout le temps (on le paye) ; le soutien du président tant qu'il n'est pas déjà au plus haut ; les packs du pays du club
function btqCtx() {
  const q = quotaInfo();
  window.FS_BTQ_CTX = { bloque: n => !!q && q.n >= q.q && horsUE({ nat: n }, q.pays), pays: LIGUES[G.D.lg].pays, packs: FS_COM.packsOuverts(G), ok: { budget: true, pres: G.pres < 90 }, voir: id => { MST = []; repererDS({ lg: 'pk:' + id }); } };
}
// « Budget +15 % » (boutique) : chaque achat ajoute 15 % de l'enveloppe de la saison (sans compter les achats déjà faits)
function bonusBudgetPris() {
  const x = (G.env - (G.btqB || 0)) * 0.15; G.btqB = (G.btqB || 0) + x; G.budget += x; G.env += x; if (G.env0 != null) G.env0 += x;
  sauver(); const y = $('main').scrollTop; hub(); $('main').scrollTop = y;
}
function objectifs() {
  const pr = pronostic(), POOL = poolObjectifs();
  const pp = prioPres(), base = FS_COM.objectifClub(pr.r, nEq(), (LIGUES[G.D.lg] || {}).desc || 3, G.club.nom, exigence()), env0 = G.D.env;
  const impos = AXES[pp];
  const st = G.objState || (G.objState = { prio: pp, amb: 0 });
  const draw = () => {
    const P = PRIOS[st.prio];
    const hi = clamp(base + P.band + st.amb, 1, nEq()), lo = Math.max(1, hi - 2);
    const fA = d => d < 0 ? 1.25 : d > 0 ? 0.8 : 1, env = env0 * P.env * fA(st.amb);
    const ecart = hi - pr.hi;
    cadre({ titre: G.club.nom, sous: tt('ds.draw_sous.juin_objectifs'), back: etatDesLieux, html: `
      <h1 class="hd">${tt('ds.obj.titre')}</h1>
      <div class="besoin"><small>${tt('ds.draw_html.president_vous_vois_finir', { x: pp === 'finances' ? tt('ds.draw_html.cette_saison_faut_abord') : pp === 'construire' ? tt('ds.draw_html.veux_construise_quelque_chose') : tt('ds.draw_html.club_doit_gagner_reste'), ord: ordF(base) })}</div>
      <div class="row between obp"><span class="mini">${tt('ds.obj.priorite')}</span><span class="tag gold">${P.nom}</span></div>
      <div class="sh"><h2 class="h2">${tt('ds.obj.classement')}</h2></div>
      <div class="seg c3">${[[-2, tt('ds.draw_html.plus_haut')], [0, tt('ds.draw_html.accepter')], [2, tt('ds.draw_html.plus_bas')]].map(([d, l]) => `<button class="${st.amb === d ? 'on' : ''}" data-am="${d}">${l}<small>${(h => h <= 1 ? ordF(1) : `${ordF(Math.max(1, h - 2))}-${ordF(h)}`)(clamp(base + P.band + d, 1, nEq()))} · ${mv(env0 * P.env * fA(d))}</small></button>`).join('')}</div>
      <div class="sh"><h2 class="h2">${tt('ds.obj.attend')}</h2></div>
      <div class="panel obl">${[[lo < hi ? tt('ds.draw_html.entre', { ord: ord(lo), ord2: ord(hi) }) : tt('ds.draw_html.ou_mieux', { ord: ord(hi) }), st.prio === 'resultats' ? 2 : 1]].concat(impos.map((k, i) => [esc(POOL[k].txt), i === 2 ? 2 : 1])).map(([t, w]) => `<div class="obi"><span class="grow">${t}</span><span class="obw ${w > 1 ? 'on' : ''}">×${w}</span></div>`).join('')}</div>`,
      foot: `<button class="btn" id="go">${tt('ds.draw_foot.signer_choisir_entraineur')}</button>` });
    on('[data-am]', d => { st.amb = +d.am; draw(); });
    $('go').onclick = () => {
      G.prio = st.prio; G.obj = hi; G.objH = lo; G.objPoids = st.prio === 'resultats' ? 2 : 1;
      G.objs = impos.map((k, i) => ({ ...POOL[k], w: i === 2 ? 2 : 1 })); G.ray0 = FS_COM.rayonDe(G.monde, G.club.nom);
      G.env = env; G.budget = env; G.btqB = 0;
      G.pres = (G.saison > 1 ? G.pres : 55) + (st.amb < 0 ? 3 : st.amb > 0 ? -5 : 0); G.pres = clamp(G.pres, 0, 100);
      if (G.saison > 1 && G.coach) (G.coachBilan && G.coachBilan.saison === G.saison && !G.coachBilan.fait ? bilanCoach() : budgetEcran()); else choixCoach();
    };
  };
  draw();
}
// un visage pour chaque entraîneur (banque staff), qui va avec son âge ; gardé avec la partie
function phCoach(C, pris) { if (!C.ph) { const L = FS_FACES_I.staff.filter(x => !x[3] && (C.age >= 50 ? x[2] >= 45 : x[2] < 55)).map(x => x[0] + '.webp'); let h = 0; for (const c of C.nom) h = (h * 31 + c.charCodeAt(0)) >>> 0; const L2 = pris ? L.filter(x => !pris.has(x)) : L; C.ph = (L2.length ? L2 : L)[h % (L2.length || L.length)]; } if (pris) pris.add(C.ph); return C.ph; }
/* 08/12 nuit : à l'intersaison, le DS fait le point sur son entraîneur : on le garde, ou on en change (indemnités) */
function bilanCoach() {
  const C = G.coach, B = G.coachBilan, ok = B.rang != null && B.rang <= B.obj;
  const cands = B.cands || (B.cands = [genCoach(C.pr), genCoach(pick(Object.keys(PRINCIPES).filter(k => k !== C.pr)))]);
  cadre({ titre: G.club.nom, sous: tt('ds.bilanCoach.sous'), back: objectifs, html: `
    <h1 class="hd">${tt('ds.bilanCoach.titre')}</h1>
    <div class="coachw"><div class="coachc" style="cursor:default"><span class="ava coachp" aria-hidden="true">${esc(C.nom.split(' ').map(x => x[0]).join(''))}<img class="ph" src="portraits/i/${phCoach(C)}" alt="" onerror="this.remove()"></span><span class="coachb"><span class="coachn">${esc(C.nom)}<small>${tt('commun.carte.age', { age: C.age })}</small></span><span class="coachs"><span class="tag gold">${PRINCIPES[C.pr].nom}</span><span>${coachSys(C)}</span></span><span class="coachr">${starsH(C.rep, C.rep)}<span>${tt('commun.par_an', { mv: mv(C.sal) })}</span></span></span></div></div>
    <div class="panel lines"><div class="e"><span class="x">${tt('ds.bilanCoach.classement')}</span><b>${B.rang != null ? ord(B.rang) : '—'}</b></div><div class="e"><span class="x">${tt('ds.bilanCoach.objectif')}</span><b>${ord(B.obj)}</b></div><div class="e"><span class="x">${tt('ds.bilanCoach.verdict')}</span><b class="${ok ? 'pos' : 'neg'}">${ok ? '✓' : '✗'}</b></div><div class="e"><span class="x">${tt('ds.coach.indemnites')}</span><b>${mv(C.sal * 0.8)}</b></div></div>`,
    foot: `<div class="row duo"><button class="btn sec" id="chg">${tt('ds.bilanCoach.changer')}</button><button class="btn" id="grd">${tt('ds.bilanCoach.garder')}</button></div>` });
  $('grd').onclick = () => { B.fait = true; if (!ok) P('pres', -2); budgetEcran(); };
  $('chg').onclick = () => choixCoach({ cands, fn: N => { const indem = C.sal * 0.8; G.budget -= indem; G.env -= indem; G.renvois++; B.fait = true; G.indemMsg = { indem: mv(indem), nom: C.nom }; log(tt('ds.log.quitte_le_club', { a: C.nom, b: mv(indem), c: N.nom }), 'neg'); G.coach = N; G.coachNew = true; G.rel = 60; P('pres', ok ? -3 : 3); budgetEcran(); } });
}
function choixCoach(apres) {
  let sel = null;
  const liste = apres ? apres.cands : G.coachs;
  { const pris = new Set(G.coach && G.coach.ph ? [G.coach.ph] : []); liste.forEach(C => phCoach(C, pris)); }
  const draw = () => {
    cadre({ titre: apres ? tt('ds.draw_titre.remplacer_entraineur') : tt('ds.CLIMAT.entraineur'), sous: apres ? tt('ds.draw_sous.pleine_saison') : tt('ds.draw_sous.trois_candidats'), back: apres ? null : objectifs, html: `
      <h1 class="hd">${tt('ds.draw_html.sur_banc')}</h1>
      ${liste.map((C, i) => `<div class="coachw ${sel === i ? 'on' : ''}"><button class="coachc" data-i="${i}" type="button"><span class="ava coachp" aria-hidden="true">${esc(C.nom.split(' ').map(x => x[0]).join(''))}<img class="ph" src="portraits/i/${phCoach(C)}" alt="" onerror="this.remove()"></span><span class="coachb">
        <span class="coachn">${esc(C.nom)}<small>${tt('commun.carte.age', { age: C.age })}</small></span>
        <span class="coachs"><span class="tag gold">${PRINCIPES[C.pr].nom}</span><span>${coachSys(C)}</span></span>
        <span class="coachm">«&nbsp;${esc(C.mot)}&nbsp;»</span>
        <span class="coachr">${starsH(C.rep, C.rep)}<span>${tt('commun.par_an', { mv: mv(C.sal) })}</span></span></span>${sel === i ? '<span class="cjck">✓</span>' : ''}</button>
        </div>`).join('')}`,
      foot: `<button class="btn" id="go" ${sel === null ? 'disabled' : ''}>${apres ? tt('ds.draw_foot.nommer_cet_entraineur') : tt('ds.draw_foot.staff_budget')}</button>` });
    on('[data-i]', d => { sel = +d.i; draw(); });
    $('go').onclick = () => {
      if (apres) { apres.fn(liste[sel]); return; }
      G.coach = liste[sel]; budgetEcran();
    };
  };
  draw();
}
function coutsProjet(o) {
  return { st: staffSal(o.staff), ac: acadCout(o.acad), ch: o.chantier ? 0.12 * G.rev : 0 };
}
function budgetEcran() {
  const o = { staff: { ...G.staff }, acad: G.acad, chantier: G.chantier };
  let refus = false;
  const draw = () => {
    const c = coutsProjet(o), reste = G.env - c.ac - c.ch;
    const rev = ratio().rev, plaf = 0.7 * rev, jou = salJoueurs(), co = G.coach ? G.coach.sal : 0, sal = jou + co + c.st + G.amort, resteS = plaf - sal;
    const ligne = (l, v) => `<div class="e" style="min-height:30px;padding:4px 0"><span class="x" style="font-size:14px">${l}</span><b style="font-size:14px">${v}</b></div>`;
    cadre({ titre: tt('ds.draw_titre.staff_budgets'), sous: tt('ds.draw_sous.deux_caisses_separees'), back: () => G.saison > 1 && G.coach ? objectifs() : choixCoach(), html: `
      <h1 class="hd">${tt('ds.draw_html.ou_mettre_argent')}</h1>
      ${FS_COM.barreBudgets(reste, resteS)}
      <div class="sh"><h2 class="h2">${tt('ds.draw_html.academie')}</h2>${acadBarre(G.acadN, acadSuiv(o.acad))}</div>
      <div class="seg c3">${[tt('ds.draw_html.minimum'), tt('ds.draw_html.renforcee'), tt('ds.draw_html.priorite_2')].map((l, i) => `<button class="${o.acad === i ? 'on' : ''}" data-ac="${i}">${l}<small>${i ? mv(acadCout(i)) : tt('ds.mercatoHtml_ligne.gratuit')}</small></button>`).join('')}</div>
      ${G.chantierFait ? '' : `<div class="sh"><h2 class="h2">${tt('ds.draw_html.chantier')}</h2><span class="mini">${tt('ds.draw_html.sur_transferts')}</span></div>
      <button class="choice ${o.chantier ? 'on' : ''}" data-ch="1"><span class="radio">${o.chantier ? '✓' : ''}</span><span class="grow"><span class="nm">${tt('ds.draw_html.nouveau_centre_entrainement')}</span><span class="dt">${tt('ds.draw_html.livre_decembre_joueurs_progressent')}</span>${refus ? `<span class="am">${tt('ds.draw_html.president_refuse_cette_annee')}</span>` : ''}</span><b>${mv(0.12 * G.rev)}</b></button>`}
      ${G.indemMsg ? `<div class="panel ${reste < 0 ? 'bad' : ''}"><b>${tt('ds.CLIMAT.president')}</b><p class="mini" style="margin:4px 0 0">${tt(reste < 0 ? 'cal.def.intersaison_neg' : 'cal.def.intersaison', G.indemMsg)}</p></div>` : ''}
      <div class="sh"><h2 class="h2">${tt('ds.draw_html.deux_budgets')}</h2></div>
      <div class="panel ${reste < 0 ? 'bad' : 'on'}"><div class="row between"><b>${tt('ds.budgetsHtml.budget_transferts')}<span class="cond" style="font-size:24px">${reste < 0 ? '−' + mv(-reste) : mv(reste)}</span></div>
        <div class="lines">${ligne(tt('ds.draw_html.donne_par_president'), mv(G.env))}${c.ac ? ligne(tt('ds.draw_html.academie_2'), '− ' + mv(c.ac)) : ''}${c.ch ? ligne(tt('ds.draw_html.chantier_2'), '− ' + mv(c.ch)) : ''}</div>
        <p class="mini" style="margin:4px 0 0">${reste < 0 ? tt('ds.draw_html.depasses_retire_academie_renforcee') : tt('ds.draw_html.reste_pour_acheter_joueurs')}</p></div>
      <div class="panel ${resteS < 0 ? 'bad' : 'on'}"><div class="row between"><b>${tt('ds.budgetsHtml.budget_salaires')}<span class="cond" style="font-size:24px">${mv(sal)}<small style="font-size:14px;color:var(--muted)"> / ${mv(plaf)} ${tt('commun.par_an_long')}</small></span></div>
        ${barre(sal, plaf)}
        <div class="lines">${ligne(tt('commun.VUES_innerHTML.joueurs'), mv(jou))}${co ? ligne(tt('ds.draw_html.entraineur', { nom: esc(G.coach.nom) }), mv(co)) : ''}${c.st ? ligne(tt('ds.budgetsHtml.staff'), mv(c.st)) : ''}</div>
        <p class="mini" style="margin:4px 0 0">${resteS >= 0 ? tt('ds.draw_html.resterait_par_an_pour', { mv: mv(resteS) }) : `<b class="neg">${tt('ds.draw_html.dessus_plafond_president_verra', { mv: mv(-resteS) })}`}</p></div>`,
      foot: `<button class="btn" id="go" ${reste < 0 ? 'disabled' : ''}>${tt('ds.draw_foot.prendre_fonctions')}</button>` });
    on('[data-ac]', d => { o.acad = +d.ac; draw(); });
    on('[data-ch]', () => { if (!o.chantier && G.profil === 'comptable') { refus = true; draw(); return; } o.chantier = !o.chantier; draw(); });
    $('go').onclick = () => {
      G.staff = o.staff; G.acad = o.acad; G.chantier = o.chantier; G.budget = reste; G.env0 = reste;
      if (o.chantier) { G.pres = clamp(G.pres + (G.profil === 'vitrine' ? 4 : 0), 0, 100); }
      G.phase = 'jeu'; composer(); G.forceStart = facteurs().F; TAB = 'jour';
      signerAccordsEte();
      suite();
    };
  };
  draw();
}

/* ---------- 3. le bureau : quatre onglets ---------- */
// si l'écran du club plante, on garde la main : un autre onglet, et l'erreur écrite noir sur blanc pour la corriger
let DERNIERE_ERREUR = '';
// le bouton du bas : une semaine au mercato, un mois en saison, avec le nombre de matchs qu'il fait jouer
function libSuite() {
  const st = STEPS[G.step], n = st.t === 'bilan' ? 0 : jDe(G.step), m = n ? ` ${tt('ds.libSuite_m.texte', { n })}` : '';
  return st.t === 'sem' ? tt('ds.libSuite.semaine_suivante', { m }) : st.t === 'mois' ? tt('ds.libSuite.mois_suivant', { m }) : tt('ds.libSuite.voir_bilan');
}
function hub() {
  // pendant un écran « À trancher », une fiche qui se referme laisse l'écran en place
  if (EN_EVENT && document.body.dataset.ecran === 'event') { fermer(); return; }
  EN_EVENT = false;
  // revenir sur le même onglet (après une vente, un prêt, une fiche) garde la position dans la page
  const y = $('main').scrollTop, meme = document.body.dataset.ecran === 'hub-' + TAB;
  try { const r = hub0(); if (G.phase !== 'fin') { document.body.dataset.ecran = 'hub-' + TAB; if (meme && y) $('main').scrollTop = y; } return r; } catch (e) {
    DERNIERE_ERREUR = `${e && e.message} · ${String(e && e.stack || '').split('\n').slice(1, 3).map(x => x.trim()).join(' · ')}`;
    console.error('hub', e);
    const onglet = TAB;
    if (TAB !== 'bureau') { TAB = 'bureau'; try { hub0(); } catch (e2) { /* on affiche l'écran de secours plus bas */ } }
    const msg = tt('ds.hub_msg.onglet_plante_fais_capture', { onglet, DERNIERE_ERREUR });
    if (!document.querySelector('#main .hd') || TAB === onglet) {
      cadre({ titre: G.club.nom, sous: tt('ds.hub_sous.erreur'), html: `<p class="kick">${tt('ds.hub_html.erreur_prototype')}</p><h1 class="hd">${tt('ds.hub_html.ecran_plante')}</h1><p class="mini" id="errtxt"></p>`, foot: `<button class="btn" id="nx">${tt('ds.hub_foot.semaine_suivante')}</button>`, nav: true });
      $('errtxt').textContent = msg; $('nx').onclick = avancer;
    } else {
      const d = document.createElement('p'); d.className = 'mini neg'; d.textContent = msg; $('main').prepend(d);
    }
  }
}
function hub0() {
  if (G.phase === 'fin') return bilan();
  sauver();
  const st = STEPS[G.step];
  const foot = `<button class="btn" id="nx">${libSuite()}</button>`;
  if (TAB === 'recrut' || TAB === 'rapports') G.merc = TAB;
  const nNeufs = G.rapports.filter(r => r.etat === 'neuf').length;
  const seg = `<div class="segtab" role="tablist">${[['recrut', tt('ds.hub0_seg.recherches')], ['rapports', tt('ds.hub0_seg.rapports', { x: nNeufs ? ` (${nNeufs})` : '' })]].map(([k, l]) => `<button role="tab" data-mtab="${k}" class="${TAB === k ? 'on' : ''}" aria-selected="${TAB === k}">${l}</button>`).join('')}</div>`;
  // 20/12 (lot D) : anciens onglets Effectif et Saison → l'onglet Club commun
  if (TAB === 'effectif' || TAB === 'saison') TAB = 'club';
  if (!['jour', 'bureau', 'club', 'recrut', 'rapports', 'reseau', 'boutique'].includes(TAB)) TAB = 'jour';
  const html = TAB === 'boutique' ? '' : TAB === 'jour' ? ongletJour() : TAB === 'bureau' ? ongletClub() : TAB === 'club' ? ongletClubDS() : TAB === 'recrut' ? seg + ongletRecrut() : TAB === 'rapports' ? seg + ongletRapports() : ongletReseau();
  // 12/12 : même habillage que le recruteur, une image basse par onglet
  const DEC = { jour: 'scene-rapports', bureau: 'scene-president', club: '', recrut: 'scene-rapports', rapports: 'scene-rapports', reseau: 'scene-reseau' };
  cadre({ titre: G.club.nom, sous: `${st.lab}${G.resultats && G.resultats.length ? ` · ${tt.ord(rang())}` : ''}`, html: (TAB === 'club' ? '' : TAB === 'bureau' ? FS_COM.decorBureau(G.D && G.D.lg) : FS_COM.decor(DEC[TAB] || 'scene-supporters', TAB === 'reseau' ? { pos: 'center 65%' } : {})) + html, foot, nav: true });
  $('nx').onclick = avancer;
  brancher();
  // 21/12 : l'onglet Boutique, le même que le recruteur (FS_CARR.ongletBoutique) ; un bonus agit tout de suite
  // l'Académie ouverte = vue : le point doré s'éteint (sans couper le changement de sous-onglet, géré par FS_COM)
  const ba = document.querySelector('.clw [data-clt="a"]'); if (ba) ba.addEventListener('click', () => { acadVu(); const d = ba.querySelector('.rdot'); if (d) d.remove(); const n = document.querySelector('#nav [data-tab="club"] .rdot'); if (n) n.remove(); });
  if (TAB === 'boutique') { window.FS_BTQ_HOOK = id => { if (id === 'pres') { G.pres = clamp(G.pres + 10, 0, 100); sauver(); } if (id === 'budget') bonusBudgetPris(); if (id.startsWith('pk-')) { FS_COM.ouvrirPack(G, id.slice(3)); sauver(); } }; const re = () => { btqCtx(); const m = $('main'), y = m.scrollTop; window.FS_CARR.ongletBoutique('ds', re); m.scrollTop = y; }; btqCtx(); window.FS_CARR.ongletBoutique('ds', re); }
}
function brancher() {
  on('[data-go]', d => { TAB = d.go; hub(); });
  on('[data-bur]', d => { MST = []; if (d.bur === 'cpt') return window.FS_CARR.compte(); if (d.bur === 'sig') return pageSignaDS(); ficheBureau(d.bur); });
  on('[data-mtab]', d => { TAB = d.mtab; hub(); });
  on('[data-rp]', d => ficheRapport(+d.rp));
  on('[data-sc]', d => ficheScout(+d.sc));
  on('[data-of]', d => ficheOffre(+d.of));
  on('[data-newr]', d => nouvelleRecherche(d.newr && d.newr !== '1' ? d.newr : null));
  on('[data-repds]', () => repererDS());
  on('[data-stoprech]', d => { const r = G.recherches.find(x => x.id === +d.stoprech); r.actif = false; G.scouts.forEach(x => { x.cibles = x.cibles.filter(c => c.rid !== r.id); }); hub(); });
  on('[data-ld]', d => ficheListe(+d.ld));
  on('[data-pst]', d => { MST = []; fichePoste(d.pst); });
  on('[data-pq]', () => voirPourquoi());
  on('[data-centre]', () => ficheCentre());
  on('[data-monde]', () => ficheMonde());
  on('[data-coupe]', d => ficheCoupe(d.coupe));
  on('[data-coupes]', () => ficheCoupe(null));
  on('[data-vd]', d => voirVerdict(+d.vd));
  if ($('fdc')) $('fdc').onclick = () => ficheContrats();
}
// fins de contrat : chaque joueur à un an de la fin le signale ; l'entraîneur donne son avis
const finsContrat = () => G.squad.filter(J => !J.pret && J.contrat <= 1 && !J.joker);
function avisCoach(J) {
  const o = G.onze.find(x => x.J === J);
  if (o && fitRole(J, o.p, o.role) >= -3) return [tt('ds.avisCoach.indispensable'), 'p'];
  if (J.niv < G.T0 - 7 || fitJ(J) < -6) return [tt('ds.avisCoach.vendre'), 'm'];
  return [tt('ds.avisCoach.remplacable'), 'z'];
}
const demandeProlo = J => J.sal * (1.1 + clamp((J.niv - G.T0) / 30, 0, 0.3) + ((J.amb || 0) > 65 ? 0.1 : 0));
function ficheContrats() {
  CUR = () => ficheContrats();
  const ouvert = STEPS[G.step].t === 'sem', L = finsContrat();
  modal(`<h2>${tt('ds.ficheContrats.fins_contrat')}</h2>
    ${L.map(J => { const a = avisCoach(J); return `<div class="panel"><div class="row between" style="gap:8px"><span class="grow"><b>${lienJ(J)}</b> ${pal(vu(J))}<span class="mini" style="display:block">${tt('ds.ficheContrats.ans_par_an_ambition', { age: J.age, poste: FS_COM.pc(J.poste), mv: mv(J.sal), toLowerCase: tt.min(ambTxt(J.amb)) })}</span></span><span class="dl ${a[1]}" style="padding:4px 8px">${a[0]}</span></div>
      ${J.prolo === 'oui' ? `<p class="mini pos" style="margin:6px 0 0">${tt('ds.ficheContrats.prolonge')}</p>` : J.prolo === 'non' ? `<p class="mini neg" style="margin:6px 0 0">${tt('ds.ficheContrats.refuse_partira_libre_juin')}</p>` : J.prolo === 'part' ? `<p class="mini" style="margin:6px 0 0">${tt('ds.ficheContrats.laisses_partir_fin_saison')}</p>` : ''}
      ${!J.prolo ? `<div class="row wrap" style="gap:6px;margin-top:8px"><button class="chip" data-pl="${J.id}">${tt('ds.ficheContrats.prolonger_an', { mv: mv(demandeProlo(J)) })}</button>${ouvert ? `<button class="chip" data-vte="${J.id}">${J.enVente ? tt('ds.tagsJ.vente') : tt('ds.ficheContrats.mettre_vente')}</button>` : ''}<button class="chip ghost" data-lp="${J.id}">${tt('ds.ficheContrats.laisser_partir')}</button></div><p class="mini" style="margin:6px 0 0">${tt('ds.ficheContrats.si_prolonges', { apresSal: apresSal(demandeProlo(J) - J.sal) })}</p>` : J.prolo !== 'oui' && ouvert && !J.enVente ? `<div class="row wrap" style="gap:6px;margin-top:8px"><button class="chip" data-vte="${J.id}">${tt('ds.ficheContrats.mettre_vente')}</button></div>` : ''}</div>`; }).join('')}
    
    <div class="stick"><button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`);
  $('ok').onclick = () => { fermer(); hub(); };
  const J_ = id => G.squad.find(x => x.id === +id);
  on('#ov [data-pl]', d => { const J = J_(d.pl), titu = G.onze.some(o => o.J === J);
    const p = clamp(0.9 - Math.max(0, J.niv - G.T0) * 0.05 - Math.max(0, (J.amb || 50) - 55) / 100 + (titu ? 0.1 : -0.1) + (J.age >= 30 ? 0.15 : 0), 0.15, 0.95);
    if (rnd() < p) { J.sal = demandeProlo(J); J.contrat += J.age >= 30 ? 1 : 3; J.prolo = 'oui'; if (J.cadre) P('vest', 2); log(tt('ds.log.prolonge', { nom: nomc(J), an: anFin(J) }), 'pos'); }
    else { J.prolo = 'non'; J.part = true; log(tt('ds.log.refuse', { nom: nomc(J) }), 'neg'); }
    ficheContrats(); });
  on('#ov [data-vte]', d => { const J = J_(d.vte); J.enVente = true; ficheContrats(); });
  on('#ov [data-lp]', d => { const J = J_(d.lp); J.prolo = 'part'; J.part = true; ficheContrats(); });
}
/* la place d'un joueur à son poste, en une ligne */
function ctxPoste(J) {
  const js = G.squad.filter(x => x.poste === J.poste && !x.pret).sort((a, b) => vu(b) - vu(a));
  const k = js.indexOf(J) + 1, apres = js.filter(x => x !== J)[0], titu = G.onze.some(o => o.J === J);
  return tt('ds.ctxPoste.sur_poste', { x: titu ? tt('commun.VUES_innerHTML.titulaire') : tt('commun.VUES_innerHTML.remplacant'), k, js: js.length, x2: apres ? ` ${tt('ds.ctxPoste.sans_lui', { nomc: esc(nomc(apres)), pal: pal(vu(apres)) })}` : ` ${tt('ds.ctxPoste.personne_derriere')}` });
}
/* l'écran « À faire » : les décisions qui t'attendent, les plus pressées d'abord (4 au plus) */
function aFaire() {
  const st = STEPS[G.step], ouvert = st.t === 'sem', it = [];
  const tile = (attrs, hot, lab, meta) => `<button class="tile ${hot ? 'hot' : ''}" ${attrs}><span class="grow"><span class="lab">${lab}</span><span class="meta">${meta}</span></span><span class="chev">›</span></button>`;
  const neufs = G.rapports.filter(r => r.etat === 'neuf' && !r.garde), gardes = G.rapports.filter(r => r.etat === 'neuf' && r.garde);
  if (ouvert && gardes.length) it.push(tile('data-go="rapports"', true, tt('ds.aFaire.revoir_maintenant', { gardes: gardes.length }), tt('ds.aFaire.mercato_ouvert', { join: gardes.slice(0, 2).map(r => esc(nomc(r.J))).join(', '), x: gardes.length > 2 ? '…' : '' })));
  if (neufs.length) it.push(tile('data-go="rapports"', true, tt('ds.aFaire.lire', { neufs: neufs.length }), tt('ds.aFaire.garder_refuser_ou_faire', { join: neufs.slice(0, 2).map(r => esc(nomc(r.J))).join(', '), x: neufs.length > 2 ? '…' : '' })));
  if (G.offres.length) { const o = G.offres[0]; it.push(tile(`data-of="${o.id}"`, true, tt('ds.aFaire.pour_joueurs', { offres: G.offres.length }), tt('ds.aFaire.veut_accepter_relancer_ou', { club: esc(o.club), nomc: esc(nomc(o.J)), mv: mv(o.montant) }))); }
  const fdc = finsContrat().filter(J => !J.prolo);
  if (fdc.length) it.push(tile('id="fdc"', true, tt('ds.aFaire.contrat_trancher', { fdc: fdc.length }), tt('ds.aFaire.prolonger_vendre_ou_laisser', { join: fdc.slice(0, 2).map(J => esc(nomc(J))).join(', '), x: fdc.length > 2 ? '…' : '' })));
  const b = budSal();
  if (b.reste < 0) it.push(tile('data-go="club"', true, tt('ds.aFaire.salaires_dessus_budget'), tt('ds.aFaire.par_an_trop_president', { mv: mv(-b.reste) })));
  if (ouvert && !G.recherches.some(r => r.actif)) it.push(tile('data-newr="1"', false, tt('ds.aFaire.aucune_demande_scouts'), tt('ds.aFaire.dis_leur_quel_poste')));
  const vente = G.squad.filter(J => J.enVente);
  if (vente.length && !ouvert) it.push(tile('data-go="club"', false, tt('ds.aFaire.vente', { vente: vente.length }), tt('ds.aFaire.offres_arriveront_prochain_mercato')));
  for (const r of FS_COM.rapDus(G.rappels, moisDS())) it.unshift(tile(`data-rapv="${r.id}"`, true, tt('hist.rap.tuile', { nom: esc(r.J.nom) }), tt('hist.rap.tuile_s', { m: tt('hist.rap.il_y_a' + r.m) })));
  const rest = it.length - 4;
  return `<div class="sh"><h2 class="h2">${tt('ds.aFaire.faire')}</h2>${it.length ? `<span class="mini">${tt('ds.aFaire.texte', { it: it.length })}</span>` : ''}</div>
    ${it.length ? it.slice(0, 4).join('') + (rest > 0 ? `<p class="mini">${tt('ds.aFaire.plus_bas', { rest })}</p>` : '') : `<div class="panel"><b>${tt('ds.aFaire.rien_urgent')}</div>`}`;
}
function ongletClub() {
  // le bureau du DS = la vue d'ensemble, sur un écran, comme le bureau du scout (08/12 soir) :
  // confiance du président, objectif, budgets, ce qui attend une décision ; le détail s'ouvre d'un toucher
  const st = STEPS[G.step], ouvert = st.t === 'sem', bl = BLASON[G.club.id] || ['CM', '#2f6b55', '#183a31', '#fff'];
  const pos = climIdx(G.pres), place = [tt('ds.climatHtml_place.menacee'), tt('commun.TRAITS_Fragile.fragile'), tt('ds.climatHtml_place.sous_surveillance'), tt('commun.certi.solide'), tt('ds.climatHtml_place.tres_solide')][pos];
  const sp = climIdx(G.supp), r = G.resultats.length ? rang() : 0, ok = r && r <= G.obj;
  const b = budSal(), lg = G.D && LIGUES[G.D.lg] || null;
  const li = (k, ic, l, sous) => `<button class="cmli" data-bur="${k}"><span class="ic">${FS_COM.picto(ic, 26)}</span><span class="grow">${l}${sous ? `<small class="cmls">${sous}</small>` : ''}</span><span class="chev">›</span></button>`;
  return `
    <div class="cmh"><span class="ic">${FS_COM.picto('president', 52)}</span><span class="bar"></span><span><h1>${tt('commun.VUES_innerHTML.mon_bureau')}</h1><i>${FS_COM.metierNom(G, tt('ds.ongletClub.directeur_sportif'))}<span class="sw"></span></span></div>
    <p class="kick" style="margin:-6px 0 10px">${esc(st.lab)}${fermeDS() ? ` · ${tt('cal.ferme_le_suite', { d: fermeDS() })}` : ''}</p>
    <div class="grid2"><div class="cmc cmmet"><span class="ic">${FS_COM.picto('president', 40)}</span><span><span>${tt('ds.bureau.president')}</span><b style="font-size:21px;color:${climCol(pos)}">${place}</b></span></div><div class="cmc cmmet"><span class="ic">${FS_COM.picto('classement', 40)}</span><span><span>${tt('ds.bureau.supporters')}</span><b style="font-size:21px;color:${climCol(sp)}">${CLIMAT[2][2][sp]}</b></span></div></div>
    <button class="cmc bobj" data-bur="obj">${FS_CLUBS.ecusson(G.club.nom, 38)}<span class="grow"><b>${objTxt()}${G.objPoids > 1 ? ' <span class="tag gold">×2</span>' : ''}</b><small>${r ? tt('ds.ongletClub.es', { ord: ord(r) }) : tt('ds.ongletClub.championnat_commence')}${lg ? ' · ' + esc(lg.nom) : ''}</small></span>${r ? `<span class="${ok ? 'pos' : 'neg'}" style="font-weight:800;font-size:20px">${ok ? '✓' : '✗'}</span>` : ''}<span class="chev">›</span></button>
    <div class="cmc" style="display:grid;grid-template-columns:1fr 1px 1fr;gap:10px;align-items:center;padding:12px 14px"><div class="cmmet" style="padding:0"><span class="ic">${FS_COM.picto('budget', 34)}</span><span><span style="font-size:16px">${tt('ds.ongletClub.transferts')}</span><b style="font-size:25px">${G.budget < 0 ? '−' + mv(-G.budget) : mv(G.budget)}</b></span></div><span style="background:rgba(255,255,255,.18);align-self:stretch"></span><div class="cmmet" style="padding:0"><span class="ic">${FS_COM.picto('contrat', 34)}</span><span><span style="font-size:16px">${tt('ds.ongletClub.salaires_marge')}</span><b style="font-size:25px">${b.reste < 0 ? '−' + mv(-b.reste) : mv(b.reste)}<small style="font-size:14px">${tt('commun.par_an', { mv: '' })}</small></b></span></div></div>
    <div class="cmc cmlist" style="padding:2px 0;margin-top:10px">${li('obj', 'trophee', tt('ds.ongletClub.objectifs'), esc(PRIOS[G.prio].nom))}${li('bud', 'budget', tt('ds.ongletClub.budgets'))}${li('clim', 'president', tt('ds.ongletClub.climat'))}${li('sig', 'contrat', tt('sig.titre'))}${li('hist', 'historique', tt('ds.bureau.historique'), (G.mvts || []).length ? tt('ds.ongletClub.mercato', { plurDS: tt('ds.ongletClub.n_arrivees', { n: G.mvts.filter(x => x.s === 'in').length }), plurDS2: tt('ds.ongletClub.n_departs', { n: G.mvts.filter(x => x.s !== 'in').length }) }) : '')}</div><div class="cmc cmlist" style="padding:2px 0;margin-top:10px">${li('cpt', 'profil', tt('compte.titre'))}</div>`;
}
// le détail du bureau, d'un toucher : objectifs, budgets, climat, historique (transferts et nouvelles)
function ficheBureau(k) {
  CUR = () => ficheBureau(k);
  const news = G.journal.slice(0, 12), bas = `<div class="stick"><button class="btn sec" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`;
  const h = k === 'obj' ? `<h2>${tt('ds.ongletClub.objectifs')}</h2><p class="mini" style="margin:-4px 0 8px">${tt('ds.ongletClub.priorite_fixee_par_president', { nom2: PRIOS[G.prio].nom })}</p>
      <div class="panel lines"><div class="e"><span class="x">${objTxt()}${G.objPoids > 1 ? ' <span class="tag gold">×2</span>' : ''}<small>${G.resultats.length ? tt('ds.ongletClub.es', { ord: ord(rang()) }) : tt('ds.ongletClub.championnat_commence')}</small></span>${!G.resultats.length ? '' : rang() <= G.obj ? '<span class="pos" style="font-weight:800">✓</span>' : '<span class="neg" style="font-weight:800">✗</span>'}</div>${G.objs.map(o => `<div class="e"><span class="x">${esc(o.txt)}<small>${esc(o.sous)}</small></span>${objIcone(etatObj(o))}</div>`).join('')}</div>
      <div class="row" style="gap:8px;justify-content:center;margin-top:8px"><span class="ic">${FS_COM.picto('bouclier', 20)}</span><span>${tt('ds.ongletClub.philosophie', { nom: esc(MODELES[G.modele].nom) })}</span></div>`
    : k === 'bud' ? `<h2>${tt('ds.ongletClub.budgets')}</h2>${budgetsHtml()}`
    : k === 'clim' ? `<h2>${tt('ds.ongletClub.climat')}</h2>${G.dernierMot ? `<div class="cmc hot" style="text-align:center"><p class="hand" style="margin:0 0 4px;font-size:20px">«&nbsp;${esc(G.dernierMot.t)}&nbsp;»</p><span class="mini">${esc(G.dernierMot.qui)}</span></div>` : ''}${climatHtml()}`
    : `<h2>${tt('ds.bureau.historique')}</h2>${(G.mvts || []).length ? `<button class="tile" data-go="club"><span class="grow"><span class="lab">${tt('ds.ongletClub.mercato', { plurDS: tt('ds.ongletClub.n_arrivees', { n: G.mvts.filter(x => x.s === 'in').length }), plurDS2: tt('ds.ongletClub.n_departs', { n: G.mvts.filter(x => x.s !== 'in').length }) })}</span><span class="meta">${tt('ds.ongletClub.historique_transferts_saison_avec')}</span></span><span class="chev">›</span></button>` : ''}
      ${(G.archives || []).slice().reverse().map(A => `<details class="acc"><summary class="tile"><span class="grow"><span class="lab">${tt('ds.archives.saison', { an: esc(A.an || String(A.saison)) })}</span><span class="meta">${A.rang != null ? tt('ds.archives.rang', { ord: ord(A.rang) }) + ' · ' : ''}${tt('ds.ongletClub.mercato', { plurDS: tt('ds.ongletClub.n_arrivees', { n: A.mvts.filter(x => x.s === 'in').length }), plurDS2: tt('ds.ongletClub.n_departs', { n: A.mvts.filter(x => x.s !== 'in').length }) })}</span></span><span class="chev">›</span></summary><div class="panel lines">${A.mvts.length ? A.mvts.map(m => `<div class="e"><span class="x"><span class="cjpo ${LGN(m.poste)}">${FS_COM.pc(m.poste)}</span> ${esc(m.nom)}<small>${m.s === 'in' ? '← ' : '→ '}${m.club === 'libre' ? tt('ds.mercatoHtml_ligne.joueur_libre') : esc(m.club)}</small></span><b class="${m.s === 'in' ? 'neg' : 'pos'}" style="white-space:nowrap">${m.m ? mv(m.m) : tt('ds.archives.libre')}</b></div>`).join('') : `<div class="e"><span class="x">${tt('ds.archives.aucun')}</span></div>`}</div></details>`).join('')}
      ${news.length ? `<div class="sh"><h2 class="h2">${tt('ds.ongletClub.dernieres_nouvelles')}</h2></div><div class="panel lines">${news.map(n => `<div class="e"><span class="x ${n.c || ''}">${lier(n.t)}</span></div>`).join('')}</div>` : `<p class="mini">${tt('ds.bureau.rien_encore')}</p>`}`;
  modal(h + bas);
  $('ok').onclick = fermer;
  on('#ov [data-go]', d => { fermer(); TAB = d.go; hub(); });
}
const ORDRE = FS_COM.ORDRE_P;
// 22/12 : l'onglet Équipe du Club : un seul terrain (le onze de l'entraîneur), un bouton pour la liste. AUCUN repère de manque
// (décision de Jérome) : c'est au directeur sportif de voir ce qui manque à son équipe. Toucher un poste ouvre fichePoste.
function rangsOnze() {
  const C = G.coach, onze = G.onze.length ? G.onze : composer(), usés = new Set();
  const trouver = p => { const o = onze.find(y => !usés.has(y) && y.p === p); if (o) usés.add(o); return o; };
  return FORM[C.sys].map(R => R.map(trouver).filter(Boolean).map(o => ({ p: o.p, J: o.J, nom: FS_COM.nomTerrain(o.J.nom), niv: vu(o.J) }))).filter(R => R.length);
}
function ongletEquipe() {
  const ou = new Map((G.onze.length ? G.onze : composer()).map(o => [o.J.id, o]));
  const L = G.squad.filter(J => !J.pret).sort((a, b) => ORDRE.indexOf(a.poste) - ORDRE.indexOf(b.poste) || ou.has(b.id) - ou.has(a.id) || vu(b) - vu(a));
  return FS_COM.equipeHtml({ titre: FS_COM.titreCoach(G.coach, 1), rangs: rangsOnze(), nb: L.length,
    liste: `${FS_COM.listeTri('equipe', L.map(J => ({ h: ligneP(J), p: J.poste, e: vu(J), v: valeur(J), a: J.age })))}
    ${G.pretes.length ? `<h2 class="cmsh">${tt('ds.ongletEffectif_equil.pretes')}</h2>${G.pretes.map(J => `<div class="panel"><b>${lienJ(J)}</b> <span class="mini">${tt('ds.ongletEffectif_equil.ans_prete', { age: J.age, poste: FS_COM.pc(J.poste), pretClub: esc(J.pretClub) })}</span></div>`).join('')}` : ''}
    <h2 class="cmsh">${tt('ds.ongletSaison.mercato_arrivees_departs')}</h2>${mercatoHtml()}` });
}
// un poste du terrain : le profil que veut l'entraîneur, tous ses joueurs à ce poste, et lancer une recherche
function fichePoste(p) {
  CUR = () => fichePoste(p);
  const onze = G.onze.length ? G.onze : composer(), L = G.squad.filter(J => !J.pret && (J.poste === p || onze.some(o => o.J === J && o.p === p))).sort((a, b) => onze.some(o => o.J === b && o.p === p) - onze.some(o => o.J === a && o.p === p) || vu(b) - vu(a));
  const roles = p === 'G' ? [] : [...new Set(G.coach.plan.filter(x => x.p === p).map(x => x.role))], plein = G.recherches.filter(r => r.actif).length >= 5;
  modal(FS_COM.posteHtml({ p, nom: p === 'G' ? tt('commun.ROLES_Gardien.gardien') : NOMPOSTE[p].replace(/^./, c => c.toUpperCase()), sous: roles.length ? tt('club.eq.veut', { coach: esc(G.coach.nom.split(' ').slice(1).join(' ')), role: esc(roles.join(' / ')) }) : '',
    cartes: L.map(J => ligneP(J)).join(''), bouton: p === 'G' ? '' : plein ? tt('club.eq.plein') : tt('club.eq.lancer'), bloque: plein }));
  $('ovb').classList.add('bas');
  $('pstx').onclick = fermer;
  if ($('pstb')) $('pstb').onclick = () => { fermer(); nouvelleRecherche(p); };
}
// onglets façon maquette (Effectif · Besoins · Équilibre, Nouveaux · À suivre · Classés) : bascule sans recharger
window.TABS_DS = window.TABS_DS || {};
const onglets = (id, L) => { const cur = TABS_DS[id] && L.some(x => x[0] === TABS_DS[id]) ? TABS_DS[id] : L[0][0]; return `<div class="tabsw" data-tw="${id}"><div class="ftabs t2 ${L.length > 2 ? 't3' : ''}" role="tablist">${L.map(([k, t]) => `<button class="${k === cur ? 'on' : ''}" data-dt="${k}" role="tab" aria-selected="${k === cur}">${t}</button>`).join('')}</div>${L.map(([k, , h]) => `<div data-dp="${k}" ${k === cur ? '' : 'hidden'}>${h}</div>`).join('')}</div>`; };
document.addEventListener('click', e => { const b = e.target.closest('[data-dt]'); if (!b) return; const w = b.closest('.tabsw'); TABS_DS[w.dataset.tw] = b.dataset.dt; w.querySelectorAll('[data-dt]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); w.querySelectorAll(':scope > [data-dp]').forEach(x => x.hidden = x.dataset.dp !== b.dataset.dt); });
const nNeufs = r => G.rapports.filter(x => x.rech === r.id && x.etat === 'neuf').length;
function carteDemande(r) {
  const rps = G.rapports.filter(x => x.rech === r.id), enCours = rps.filter(x => ['neuf', 'offre', 'avis', 'accord'].includes(x.etat)), courts = rps.filter(x => x.court && x.etat === 'refuse'), faits = rps.filter(x => !enCours.includes(x) && !courts.includes(x));
  return `<div class="panel ${nNeufs(r) ? 'on' : ''}"><div class="row between" style="align-items:flex-start;gap:10px"><span class="fpb ${LGN(r.poste)}" style="flex:none">${FS_COM.pc(r.poste)}</span><span class="grow">${rechTete(r)}<span class="mini" style="display:block">${tt('ds.carteDemande.texte', { x: esc(r.style || roleVoulu(r.poste) || NOMPOSTE[r.poste]), fourch: fourch(r), rps: rps.length })}</span></span>${!r.actif ? `<span class="tag gray">${tt('ds.carteDemande.fermee')}</span>` : r.prio === 'haute' ? `<span class="tag gold">${tt('ds.PRIO_haute.prioritaire')}</span>` : ''}</div>
    ${courteListe(r)}
    ${enCours.map(carteRapport).join('')}
    ${faits.length ? `<details class="more" style="margin-top:8px"><summary>${tt('ds.carteDemande.traites', { faits: faits.length })}</summary><div class="in">${faits.map(carteRapport).join('')}</div></details>` : ''}
    ${courts.length ? `<details class="more" style="margin-top:8px"><summary>${tt('ds.carteDemande.ecartes_par_scouts', { courts: courts.length })}</summary><div class="in"><div class="lines">${courts.map(x => `<div class="e mk" data-rp="${x.id}"><span class="fpb ${LGN(x.J.poste)} mini-p">${FS_COM.pc(x.J.poste)}</span><span class="x">${tt('ds.carteDemande.prendre', { nomc: esc(nomc(x.J)), x: esc(G.scouts[x.sid].nom.split(' ')[0]), club: esc(x.J.club) })}</span>${pal(x.avis[0].est)}</div>`).join('')}</div></div></details>` : ''}
    ${r.actif ? `<div class="row" style="gap:8px;margin-top:10px"><button class="btn sm" data-ld="${r.id}">${tt('ds.carteDemande.liste_data', { liste: r.liste.length })}</button><button class="btn sm sec" data-stoprech="${r.id}">${tt('commun.debug_innerHTML.fermer')}</button></div>` : ''}</div>`;
}
// le chef du recrutement : les deux dossiers les plus solides de la demande, selon les scouts
function courteListe(r) {
  const c = G.rapports.filter(x => x.rech === r.id && ['neuf', 'avis'].includes(x.etat)).sort((a, b) => avg(b.avis.map(v => v.est)) - avg(a.avis.map(v => v.est))).slice(0, 2);
  return c.length >= 2 ? `<p class="mini" style="margin:8px 0 0"><b>${tt('ds.courteListe.courte_liste_chef_recrutement', { join: c.map(x => lienJ(x.J)).join(tt('commun.et')) })}</p>` : '';
}
function ongletRapports() {
  // maquette 14 : trois onglets, une ligne par joueur (visage, écusson, étoiles, avis du scout)
  const TON = { [tt('ds.estimer_reco.signer_absolument')]: 'or', [tt('ds.estimer_reco.signer')]: 'ok', [tt('commun.raison_non.revoir_plus_tard')]: 'bl', [tt('ds.estimer_reco.signer_2')]: 'rg' };
  const ligne = rp => { const J = rp.J, a = rp.avis[0], moy = avg(rp.avis.map(x => x.est)), n = rp.avis.length, rc = G.recherches.find(x => x.id === rp.rech);
    const et = { accord: [tt('ds.et_accord.accord'), 'ok'], offre: [tt('ds.et_offre.offre_envoyee'), 'or'], avis: [tt('ds.et_avis.autre_avis'), 'gr'], signe: [tt('ds.et_signe.signe'), 'ok'], refuse: [tt('commun.VUES_statTag.ecarte'), 'gr'], perdu: [tt('ds.et_perdu.perdu'), 'rg'] }[rp.etat] || (rp.garde ? [tt('ds.ligne_et.mercato'), 'or'] : [a.reco, TON[a.reco] || 'gr']);
    return FS_COM.carteJoueur(J, { cl: 'rds', profil: null, attrs: `data-rp="${rp.id}"`, nom: FS_COM.nomCourt(J), meta: tt('commun.prio_meta.ans', { age: J.age, x: n > 1 ? ` ${tt('ds.ligne_meta.avis', { n })}` : '' }), chev: 1,
      droite: FS_COM.statut(esc(et[0]), et[1]) }); };
  const L = G.rapports.slice().reverse();
  const nv = L.filter(r => r.etat === 'neuf' && !r.garde), suivre = L.filter(r => (r.etat === 'neuf' && r.garde) || ['accord', 'offre', 'avis'].includes(r.etat)), cl = L.filter(r => !nv.includes(r) && !suivre.includes(r));
  const vide = t => `<p class="mini" style="margin:8px 2px">${t}</p>`;
  return `<div class="supt"><span><h1>${tt('ds.ongletRapports.rapports_recruteurs')}</h1><span class="sw"></span></span></div>
    ${onglets('rap', [['n', tt('ds.ongletRapports.nouveaux', { x: nv.length ? ` (${nv.length})` : '' }), nv.map(ligne).join('') || vide(G.recherches.some(r => r.actif) ? tt('ds.ongletRapports.rien_neuf_scouts_sont') : tt('ds.ongletRapports.aucune_demande_ouverte_lance'))],
      ['s', tt('commun.RECO.suivre'), suivre.map(ligne).join('') || vide(tt('ds.ongletRapports.rien_cours'))],
      ['c', tt('ds.ongletRapports.classes'), `${cl.map(ligne).join('') || vide(tt('ds.ongletRapports.aucun_rapport_classe'))}${G.verdicts.length ? `<div class="sh"><h2 class="h2">${tt('ds.ongletRapports.verdicts_staff')}</h2></div>${G.verdicts.map((v, i) => FS_COM.carteJoueur(v.J, { cl: 'hot', attrs: `data-vd="${i}"`, nom: esc(nomc(v.J)), meta: tt('commun.ligneCand_meta.ans', { age: v.J.age }), ligne: pal(v.J.verdict), chev: 1, sous: `<span class="dt">${v.lignes.map(l => `${esc(l.s.nom.split(' ')[0])} : ${ecartTxt(l.e)}`).join(' · ') || tt('ds.ongletRapports_sous.recrute_sans_rapport')}</span>` })).join('')}` : ''}`]])}`;
}
function ongletRecrut() {
  const ouv = G.recherches.filter(r => r.actif);
  return `
    <h1 class="hd">${tt('ds.hub0_seg.recherches')}</h1>
    <div class="sh"><h2 class="h2">${tt('ds.ongletRecrut.recherches_cours')}</h2><span class="mini">${tt('ds.recherches_ouvertes', { n: ouv.length })}</span></div>
    ${ouv.length ? ouv.map(r => { const n = G.rapports.filter(x => x.rech === r.id).length, nn = nNeufs(r); return `<div class="cmc rech"><div class="rechh">${FS_COM.posteB(r.poste)}<b>${esc(NOMPOSTE[r.poste].replace(/^./, c => c.toUpperCase()))}</b>${FS_COM.roleTag(rechType(r))}</div>
      <div class="rechm">${r.style ? esc(r.style) + ' · ' : ''}${fourch(r)}${r.prio === 'haute' ? ` · ${tt('ds.rech.prioritaire')}` : ''}</div>
      <div class="rechb"><span class="${nn ? 'pos' : 'muted'}">${n ? tt('ds.rech.rapports', { n }) + (nn ? ` · ${tt('ds.rech.nouveaux', { n: nn })}` : '') : tt('ds.rech.aucun_rapport')}</span><span class="rechbt"><button class="btn sm sec" data-stoprech="${r.id}">${tt('commun.debug_innerHTML.fermer')}</button><button class="btn sm" data-ld="${r.id}">${tt('ds.ongletRecrut.liste')}</button></span></div></div>`; }).join('') : `<p class="mini">${tt('ds.ongletRecrut.aucune_demande_ouverte_scouts')}</p>`}
    <div class="row duo" style="margin:6px 0 4px"><button class="btn sec" data-newr="1" ${ouv.length >= 5 ? 'disabled' : ''}>${tt('ds.ongletRecrut.nouvelle_demande')}</button><button class="btn sec" data-repds="1" type="button">${tt('ds.hm.reperer')}</button></div>
    ${gardesDS().length ? `<div class="sh"><h2 class="h2">${tt('scout.hm.gardes')}</h2><span class="mini">${gardesDS().length}</span></div>${gardesDS().map(J => FS_COM.carteJoueur(J, { attrs: `data-j="${J.id}"`, chev: 1 })).join('')}` : ''}
    <div class="sh"><h2 class="h2">${tt('ds.ongletRecrut.scouts')}</h2></div>
    
    ${G.scouts.map(s => { const pv = precVue(s), bv = biaisVus(s); const c = s.cibles[0]; return `<button class="tile" data-sc="${s.id}"><span class="ava s">${esc(s.nom.split(' ').map(x => x[0]).join(''))}</span><span class="grow"><span class="lab">${esc(s.nom)}</span><span class="meta">${tt('ds.ongletRecrut.zone', { nom: esc(LIGUES[s.zone].nom) })}</span><span class="meta">${tt('ds.ongletRecrut.precision', { txt: pv.txt, x: bv.length ? ' · ' + bv.map(b => `${BIAIS[b.k].nom}${b.conf ? ' ✓' : ' ?'}`).join(' · ') : ` ${tt('ds.ongletRecrut.biais_inconnu')}` })}</span><span class="meta amb">${c ? tt('ds.ongletRecrut.va_voir', { nomc: esc(nomc(c.J)), x: s.cibles.length > 1 ? ` (+${s.cibles.length - 1})` : '' }) : G.recherches.some(r => r.actif) ? tt('ds.ongletRecrut.sur_demandes_ouvertes') : tt('ds.ongletRecrut.sans_demande')}</span></span><span class="chev">›</span></button>`; }).join('')}`;
}
function carteRapport(rp) {
  const J = rp.J, a = rp.avis[0], s = G.scouts[a.sid];
  const et = { neuf: rp.garde ? `<span class="tag gold">${tt('ds.et_neuf.revoir_mercato')}</span>` : '', accord: `<span class="tag">${tt('ds.et_accord.accord_signe', { prochainMercato: rp.offre && rp.offre.pre ? tt('ds.pre.quand') : prochainMercato() })}</span>`, offre: `<span class="tag gold">${tt('ds.et_offre.offre_envoyee')}</span>`, avis: `<span class="tag gray">${tt('ds.et_avis.autre_avis_demande')}</span>`, signe: `<span class="tag">${tt('ds.et_signe.signe')}</span>`, refuse: `<span class="tag gray">${tt('commun.VUES_statTag.ecarte')}</span>`, perdu: `<span class="tag red">${tt('ds.et_perdu.perdu')}</span>` }[rp.etat];
  const moy = avg(rp.avis.map(x => x.est)), n = rp.avis.length;
  return `<details class="acc ${rp.etat === 'neuf' ? 'hot' : ''}"><summary>${FS_COM.carteJoueur(J, { el: 'span', cl: 'nu', nom: esc(nomc(J)), meta: tt('commun.cartePiste_meta.ans', { age: J.age, club: esc(J.club) }), sous: et ? `<span class="labels" style="margin-top:3px">${et}</span>` : '', ligne: `${pal(moy)}<span class="dt">${n > 1 ? tt('ds.carteRapport_ligne.moyenne_avis', { n }) : tt('ds.un_avis')}</span>` })}</summary><div class="in"><span class="meta">${rp.etat === 'signe' ? tt('ds.carteRapport.signe_pour', { mv: mv(rp.offre.montant) }) : ['neuf', 'avis', 'offre'].includes(rp.etat) ? prixBadge(agDe(rp).prix, tt('ds.prix'), rp.etat === 'offre' ? rp : undefined) : tt('ds.carteRapport.cote', { mv: mv(J.cote) })}</span><span class="meta">${(rc => rc ? `${tt('ds.carteRapport.demande', { demTxt: esc(demTxt(rc)) })} ` : '')(G.recherches.find(x => x.id === rp.rech))}${rp.origine === 'reseau' ? `<b class="pos">${tt('ds.carteRapport.hors_liste_reseau', { x: esc(G.scouts[rp.sid].nom.split(' ')[0]) })}` : rp.origine === 'demande' ? tt('ds.carteRapport.nom_as_demande') : tt('ds.carteRapport.liste_data')}</span><span class="meta">${rp.avis.map(x => `${esc(G.scouts[x.sid].nom.split(' ')[0])} : <b>${estTxt(x)}</b>`).join(' · ')} · ${esc(a.reco)}</span><span class="labels" style="margin-top:4px">${(obsDe(a, J), remontees(a)).filter(r => r.ti !== 1).slice(0, 2).concat(remontees(a).filter(r => r.ti === 0).slice(0, 1)).filter((r, i, t) => t.indexOf(r) === i).map(tagR).join(' ')}${a.ob.tr ? ' ' + tagTrait(a.ob.tr, false) : ''}</span><button class="btn sm" data-rp="${rp.id}" style="margin-top:8px;align-self:flex-start">${tt('ds.carteRapport.ouvrir_rapport')}</button></div></details>`;
}
function mercatoHtml() {
  // anciennes parties : pas d'historique enregistré, on le reconstruit avec ce qu'on sait
  const L = G.mvts || [].concat(G.signes.map(J => ({ s: 'in', J, club: '', m: J.prix || 0, step: J.arrive || 0 })), G.vendus.map(v => ({ s: 'out', J: v.J, club: '', m: v.montant, step: 0 })));
  const arr = L.filter(x => x.s === 'in'), dep = L.filter(x => x.s !== 'in');
  const quand = st => STEPS[st] ? STEPS[st].court : '';
  const ligne = x => `<div class="e" style="gap:10px">${avaJ(x.J, 'xs')}<span class="x">${lienJ(x.J)}<small>${tt('commun.ans', { age: x.J.age })} · ${NOMPOSTE[x.J.poste]} · ${x.s === 'in' ? (x.club === 'libre' ? tt('ds.mercatoHtml_ligne.joueur_libre') : x.club ? tt('ds.mercatoHtml_ligne.de', { club: esc(x.club) }) : '') : x.s === 'pret' ? `${tt('ds.mercatoHtml_ligne.prete')} ` + esc(x.club) : x.club ? tt('ds.mercatoHtml_ligne.vers', { club: esc(x.club) }) : tt('ds.mercatoHtml_ligne.vendu')} · ${esc(quand(x.step))}</small></span><b class="${x.s === 'in' ? (x.m ? 'neg' : '') : x.s === 'out' ? 'pos' : ''}" style="white-space:nowrap">${x.s === 'pret' ? tt('ds.mercatoHtml_ligne.pret') : x.m ? (x.s === 'in' ? '−' : '+') + mv(x.m) : tt('ds.mercatoHtml_ligne.gratuit')}${x.pay === 3 ? `<small style="display:block;font-weight:600;color:var(--muted)">${tt('ds.mercatoHtml_ligne.3_fois')}` : ''}</b></div>`;
  const tIn = arr.reduce((s, x) => s + x.m, 0), tOut = dep.reduce((s, x) => s + x.m, 0);
  if (!L.length) return `<p class="mini">${tt('ds.mercatoHtml.aucun_mouvement_pour_instant')}</p>`;
  return `<div class="grid2" style="margin-bottom:8px"><div class="metric"><b style="font-size:20px;color:var(--coral)">${mv(tIn)}</b><span>${tt('ds.mercatoHtml.depense', { plurDS: tt('ds.ongletClub.n_arrivees', { n: arr.length }) })}</span></div><div class="metric"><b style="font-size:20px;color:var(--green)">${mv(tOut)}</b><span>${tt('ds.mercatoHtml.encaisse', { plurDS2: tt('ds.ongletClub.n_departs', { n: dep.length }) })}</span></div></div>
    ${arr.length ? `<div class="panel"><b>${tt('ds.mercatoHtml.arrivees')}<div class="lines" style="margin-top:4px">${arr.map(ligne).join('')}</div></div>` : ''}
    ${dep.length ? `<div class="panel"><b>${tt('ds.mercatoHtml.departs')}<div class="lines" style="margin-top:4px">${dep.map(ligne).join('')}</div></div>` : ''}`;
}
// 20/12 (lot D) : « Aujourd'hui » du DS, comme celui du recruteur : la semaine, le prochain match, ce qui attend une décision
function ongletJour() {
  const st = STEPS[G.step], r = G.cal && G.cal[G.journee], i = r ? r.find(p => G.teams[p[0]].us || G.teams[p[1]].us) : null;
  const adv = i ? (G.teams[i[0]].us ? G.teams[i[1]] : G.teams[i[0]]) : null, dom = i ? G.teams[i[0]].us : false;
  return `<div class="ajl col"><span class="ajd">${esc(st.lab)}</span>${fermeDS() ? `<span class="mini">${tt('cal.ferme_le', { d: fermeDS() })}</span>` : ''}</div>
    ${adv && window.FS_CLUBS ? `<div class="cmc pmx"><small class="mini">${tt('ds.jour.prochain')} · ${tt('commun.jn', { n: G.journee + 1 })} ${FS_COM.derbyTag(G.club.nom, adv.nom)}</small><div class="pmxl"><span class="pmxc">${FS_CLUBS.ecusson(dom ? G.club.nom : adv.nom, 40)}<b>${esc(dom ? G.club.nom : adv.nom)}</b></span><span class="pmxv">${tt('ds.jour.contre')}</span><span class="pmxc">${FS_CLUBS.ecusson(dom ? adv.nom : G.club.nom, 40)}<b>${esc(dom ? adv.nom : G.club.nom)}</b></span></div></div>`
      : `<div class="cmc cmrow"><span class="grow"><small class="mini" style="display:block">${tt('ds.jour.prochain')}</small><b>${tt('ds.jour.pas_match')}</b></span></div>`}
    ${aFaire()}`;
}
// 20/12 (lot D) : l'onglet Club COMMUN (FS_COM.clubHtml), le même que le recruteur : Match · Compétitions · Équipe · Supporters
// 22/12 : l'Académie (sous-onglet du Club) : le niveau du centre et l'argent qu'on y met, puis ses jeunes (une carte compacte chacun).
// Un jeune qui monte d'un palier d'étoiles, devient prêt, ou une pépite qui arrive = point doré sur Club et sur Académie, jusqu'à ce qu'on aille voir.
const pretAcad = J => vu(J) >= G.T0 - 7; // le niveau d'un remplaçant
const etatAcad = J => FS_COM.palier(vu(J)) * 2 + (pretAcad(J) ? 1 : 0);
const jeuneNeuf = J => { const v = (G.acadVu || {})[J.id]; return v != null ? etatAcad(J) > v : pretAcad(J) || espoirIdx(J) === 3; };
const acadNeuf = () => G.centre.some(jeuneNeuf);
const acadVu = () => { G.acadVu = {}; G.centre.forEach(J => { G.acadVu[J.id] = etatAcad(J); }); };
const ACAD_INV = ['ds.draw_html.minimum', 'ds.draw_html.renforcee', 'ds.draw_html.priorite_2'];
// le niveau du centre : cinq cases ; en doré, ce que l'argent de cette saison ajoute l'été prochain (en rouge, ce qui se perd)
const acadBarre = (n, n2 = n) => `<span class="acb" role="img" aria-label="${tt('acad.niveau', { n: virg(n) })}">${[0, 1, 2, 3, 4].map(i => { const a = clamp(Math.min(n, n2) - i, 0, 1), b = clamp(Math.max(n, n2) - i, 0, 1); return `<i class="${n2 < n ? 'bas' : ''}" style="--a:${a * 100}%;--b:${b * 100}%"></i>`; }).join('')}</span>`;
function acadHtml() {
  const L = [...G.centre].sort((a, b) => pretAcad(b) - pretAcad(a) || espoir(b) - espoir(a)), formes = G.squad.concat(G.pretes).filter(J => J.acad);
  const carte = J => { const d = J.niv0 != null ? R(J.niv - J.niv0) : 0;
    const note = pretAcad(J) ? `<span class="cjrec">${tt('acad.pret')}</span>` : derniereAnnee(J) ? `<span class="acd">${tt('acad.derniere')}</span>` : d > 0 ? `<span class="acp">+${d}</span>` : '';
    return FS_COM.carteJoueur(J, { cl: 'eff hist', attrs: `data-j="${J.id}"`, nom: FS_COM.nomCourt(J), chev: 1, club: '', tuiles: false, profil: null, prix: null, apresNom: note + (jeuneNeuf(J) ? '<i class="rdot"></i>' : ''), droite: espoirChip(J) }); };
  return `<button type="button" class="cmc acadh" data-centre="1"><span class="grow"><b>${tt('acad.niveau', { n: virg(G.acadN) })}</b>${acadBarre(G.acadN, acadSuiv())}<small>${tt('acad.invest', { x: tt(ACAD_INV[G.acad]) })}</small></span><span class="chev">›</span></button>
    ${L.length ? L.map(carte).join('') : `<div class="cmc"><p class="mini" style="margin:0">${tt('acad.vide')}</p></div>`}
    ${formes.length ? `<p class="mini acf">${tt('acad.formes')} : ${formes.map(lienJ).join(', ')}</p>` : ''}`;
}
// investir dans le centre : ce que chaque choix change, en chiffres. En cours de saison, on peut seulement ajouter de l'argent.
function ficheCentre() {
  CUR = () => ficheCentre();
  let sel = G.acad;
  const libre = () => Math.max(0, G.budget - engageOffres());
  const draw = () => {
    const n2 = acadSuiv(sel), du = acadCout(sel) - acadCout(G.acad), cher = du > libre() + 1e-6, rythme = R((acadEnt(sel) - acadEnt(0, 1)) * 100);
    const m = (v, l) => `<div class="metric"><b>${v}</b><span>${l}</span></div>`;
    modal(`<button class="mx" id="mx" aria-label="${tt('commun.debug_innerHTML.fermer')}">×</button><h2>${tt('acad.niveau', { n: virg(G.acadN) })}</h2>${acadBarre(G.acadN, n2)}
      <div class="sh"><h2 class="h2" style="font-size:20px">${tt('acad.invest_saison')}</h2></div>
      <div class="seg c3">${ACAD_INV.map((k, i) => `<button class="${sel === i ? 'on' : ''}" data-inv="${i}" ${i < G.acad ? 'disabled' : ''}>${tt(k)}<small>${i === G.acad ? tt('acad.actuel') : i < G.acad ? '–' : mv(acadCout(i) - acadCout(G.acad))}</small></button>`).join('')}</div>
      <div class="grid2" style="margin-top:12px">${m(`+${rythme} %`, tt('acad.m.rythme'))}${m(virg(n2), tt('acad.m.niveau'))}${m(acadArrivees(n2), tt('acad.m.arrivees'))}${m(tt('acad.m.sur', { n: R(1 / acadPepite(n2)) }), tt('acad.m.pepite'))}</div>
      ${cher ? `<p class="mini neg" style="margin:8px 2px 0">${tt('acad.cher', { mv: mv(libre()) })}</p>` : ''}
      <div class="stick">${sel > G.acad ? `<button class="btn" id="inv" ${cher ? 'disabled' : ''}>${tt('acad.investir', { mv: mv(du) })}</button>` : `<button class="btn sec" id="ok">${tt('commun.debug_innerHTML.fermer')}</button>`}</div>`);
    $('mx').onclick = fermer; if ($('ok')) $('ok').onclick = fermer;
    on('#ov [data-inv]', d => { sel = +d.inv; draw(); });
    if ($('inv')) $('inv').onclick = () => { G.budget -= du; G.acad = sel; log(tt('acad.log.invest', { mv: mv(du) })); fermer(); hub(); };
  };
  draw();
}
// la fiche d'un jeune du centre : où il en est, jusqu'où il peut aller, qui est devant lui, et la décision
function ficheJeune(id) {
  const J = G.centre.find(x => x.id === id); if (!J) return;
  CUR = () => ficheJeune(id);
  extrasJ(J);
  const lect = EN_EVENT, ouvert = STEPS[G.step].t === 'sem', ql = qualites(J), e = espoir(J), f = 1 + 4 * espoirFlou(J), d = R(J.niv - J.niv0);
  const T = G.squad.filter(x => x.poste === J.poste && !x.pret).sort((a, b) => vu(b) - vu(a))[0];
  modal(`<button class="mx" id="mx" aria-label="${tt('commun.debug_innerHTML.fermer')}">×</button><div class="fhead">${FS_COM.carteJoueur(J, { cl: 'l', club: '', tuiles: false, droite: espoirChip(J) })}</div>
    <div class="cmc fniv"><div class="fnl"><span>${tt('scout.fiche.niveau_actuel')}</span>${FS_COM.etoiles(vu(J), vu(J))}</div><div class="fnl"><span>${tt('scout.fiche.potentiel')}</span>${FS_COM.etoiles(Math.max(vu(J), e - f), Math.max(vu(J), e + f))}</div></div>
    <div class="ftr">${ql.forts.map(q => `<span class="trt">${FS_COM.sig('pos')}${q}</span>`).join('')}${ql.faibles.map(q => `<span class="trt">${FS_COM.sig('neg')}${q}</span>`).join('')}</div>
    <div class="grid2"><div class="metric"><b>+${Math.max(0, d)}</b><span>${tt('acad.f.progres')}</span></div><div class="metric"><b class="${derniereAnnee(J) ? 'amb' : ''}">${20 - J.age}</b><span>${tt('acad.f.reste', { n: 20 - J.age })}</span></div></div>
    ${T ? `<div class="sh"><h2 class="h2" style="font-size:20px">${tt('acad.f.devant')}</h2></div>${ligneP(T, { court: true })}` : ''}
    <div class="stick">${lect ? `<button class="btn sec" id="ok">${tt('commun.debug_innerHTML.fermer')}</button>` : `<div class="acbt"><button class="btn" id="spro">${tt('acad.f.monter', { mv: mv(salPro(J)) })}</button>${ouvert && J.age >= 18 ? `<button class="btn sec" id="spret">${tt('acad.f.preter')}</button>` : ''}<button class="btn sec" id="slib">${tt('acad.f.liberer')}</button></div>`}</div>`);
  $('mx').onclick = fermer; if ($('ok')) $('ok').onclick = fermer;
  if ($('spro')) $('spro').onclick = () => { monterPro(J); composer(); fermer(); hub(); };
  if ($('spret')) $('spret').onclick = () => { monterPro(J); preter(J); fermer(); hub(); };
  if ($('slib')) $('slib').onclick = () => { G.centre = G.centre.filter(x => x !== J); log(tt('acad.log.libre', { nom: nomc(J) })); fermer(); hub(); };
}
function ongletClubDS() {
  const cl = classement(), r = G.resultats.length ? rang() : 0, lgN = G.D && LIGUES[G.D.lg] ? LIGUES[G.D.lg].nom : (G.club.div || '');
  const matchs = G.resultats.map(x => ({ j: x.j, adv: x.adv, dom: x.dom, bp: x.bp, bc: x.bc, L: x.notes || [] }));
  const nomJ = k => { const J = G.squad.find(x => x.id === +k) || (G.partis || []).find(x => x.id === +k); return J ? nomc(J) : '?'; };
  const match = `${G.resultats.length ? dernierMatchDS() : `<div class="cmc"><p class="mini" style="margin:0">${tt('club.pas_de_match')}</p></div>`}`;
  const T = (G.resultats.length ? cl : cl.slice().sort((a, b) => a.nom.localeCompare(b.nom)));
  const butO = { nous: G.club.nom, nom: (k, j) => String(k)[0] === 'd' ? nomJ(String(k).slice(1)) : j ? FS_COM.nomMonde(j[0], j[5], NATS) : null, club: k => String(k)[0] === 'd' ? G.club.nom : null };
  return FS_COM.clubHtml({ tete: FS_COM.clubTete({ nom: G.club.nom, court: G.club.court, div: lgN, rang: r, obj: G.obj, objTxt: objTxt(), lg: G.D && G.D.lg }),
    match, equipe: ongletEquipe(), acad: acadHtml(), acadDot: acadNeuf(), nous: G.club.nom, W: G.monde, lg: G.D && G.D.lg, T, divNom: lgN, butO, ray: G.ray0, vie: FS_COM.vieClub(matchs, G.club.nom + (G.saison || 1)), fin: G.phase === 'fin', matchs, humeur: Math.round(G.supp), nomJ, cleJ: k => 'd' + String(k).replace(/^d/, ''),
    lienCls: G.monde ? `<button class="ghostlink clall" data-monde="1">${tt('club.cls.toutes')} ›</button>` : '', lienCoupes: G.monde ? `<button class="ghostlink clall" data-coupes="1">${tt('club.coupes.toutes')} ›</button>` : '' });
}
function ongletSaison() {
  const cl = classement(), rs = G.resultats.slice(-6).reverse();
  const ZS = FS_COM.zonesDe(G.D.lg, cl.length);
  return `
    <p class="kick">${tt('ds.ongletSaison.objectif', { toLowerCase: tt.min(objTxt()) })}</p><h1 class="hd">${tt('ds.ongletClub.saison')}</h1>
    ${G.resultats.length ? `<h2 class="cmsh">${tt('club.dernier_match')}</h2>${dernierMatchDS()}` : ''}
    <div class="panel scroll"><table><tr><th>#</th><th>${tt('commun.th_club')}</th><th class="n">${tt('commun.th_j')}</th><th class="n">${tt('commun.ficheClassement_innerHTM.diff')}</th><th class="n">${tt('commun.ficheClassement_innerHTM.pts')}</th></tr>
    ${(G.resultats.length ? cl : cl.slice().sort((a, b) => a.nom.localeCompare(b.nom))).map((t, i) => `<tr class="${G.resultats.length && ZS[i] ? 'z-' + ZS[i] : ''}" style="${t.us ? 'color:var(--green);font-weight:800' : ''}${i + 1 === G.obj && G.resultats.length ? ';border-bottom:2px dashed var(--amber)' : ''}"><td>${G.resultats.length ? i + 1 : '–'}</td><td>${esc(t.nom)}</td><td class="n">${t.j}</td><td class="n">${t.bp - t.bc > 0 ? '+' : ''}${t.bp - t.bc}</td><td class="n">${t.pts}</td></tr>`).join('')}</table>
    ${G.resultats.length ? FS_COM.legendeZones(ZS) : ''}</div>
    ${G.monde ? `<button class="tile" data-monde="1"><span class="grow"><span class="lab">${tt('ds.ongletSaison.autres_championnats')}</span><span class="meta">${tt('ds.ongletSaison.divisions_jouent_meme_temps', { ORDRE: MONDE.ORDRE.length })}</span></span><span class="chev">›</span></button>` : ''}
    ${coupesHtml()}
    <div class="sh"><h2 class="h2">${tt('ds.ongletSaison.mercato_arrivees_departs')}</h2></div>
    ${mercatoHtml()}
    ${G.squad.some(J => J.buts || J.pd) ? `<div class="sh"><h2 class="h2">${tt('ds.ongletSaison.decisifs')}</h2></div><div class="panel lines">${G.squad.filter(J => J.buts || J.pd).sort((a, b) => (b.buts * 2 + b.pd) - (a.buts * 2 + a.pd)).slice(0, 4).map(J => `<div class="e"><span class="fpb ${LGN(J.poste)}" style="min-width:36px">${FS_COM.pc(J.poste)}</span><span class="x">${lienJ(J)}</span><span class="mini">${tt('ds.ongletSaison.texte', { buts: J.buts, pd: J.pd })}</span></div>`).join('')}</div>` : ''}
    ${rs.length ? `<div class="sh"><h2 class="h2">${tt('ds.ongletSaison.derniers_matchs')}</h2></div><div class="panel lines">${rs.map(r => `<div class="e"><span class="d">${tt('commun.jn', { n: r.j })}</span><span class="x">${r.dom ? tt('ds.resumeSemaine_html.contre') : tt('ds.resumeSemaine_html.chez')} ${esc(r.adv)}</span><span class="dl ${r.bp > r.bc ? 'p' : r.bp === r.bc ? 'z' : 'm'}">${r.bp}–${r.bc}</span></div>`).join('')}</div>` : ``}`;
}

/* ---------- fiches ---------- */
function ficheJ(id) {
  const J = G.squad.find(x => x.id === id); if (!J) return;
  CUR = () => ficheJ(id);
  const ouvert = STEPS[G.step].t === 'sem';
  const sl = G.onze.find(o => o.J === J), titu = !!sl;
  const role = sl ? sl.role : roleVoulu(J.poste), f = role ? fitRole(J, sl ? sl.p : J.poste, role) : -99;
  extrasJ(J);
  const ql = qualites(J);
  const tous = avg(ATT.map(a => J.v[a[0]])), fam = FAM.map(([k, nm]) => [nm, vu(J) + avg(ATT.filter(a => a[2] === k).map(a => J.v[a[0]])) - tous]);
  const plans = titu ? tt('ds.ficheJ_plans.titulaire', { x: role ? ` ${tt('ds.ficheJ_plans.comme', { toLowerCase: tt.min(role) })}` : '' }) : f > -90 && J.niv >= G.T0 - 7 ? tt('ds.ficheJ_plans.dans_rotation') : tt('ds.ficheJ_plans.dans_plans');
  const moisClub = J.arrive == null ? 6 : semDepuis(J) / 4;
  const potS = J.age <= 23 ? J.pot + J.biaisStaff * Math.max(0.6, 2.5 - moisClub * 0.3) : null;
  const traj = J.age <= 23 && J.niv0 != null && G.step > 2 ? (J.niv - J.niv0 >= 2 ? tt('ds.ficheJ_traj.progresse_vite') : J.niv - J.niv0 >= 0.7 ? tt('ds.ficheJ_traj.progresse') : tt('ds.ficheJ_traj.stagne')) : null;
  const forme = J.inj ? tt('ds.ligneP_st.blesse') : J.moral >= 70 ? tt('commun.MORAL_confiance.confiance') : J.moral >= 50 ? tt('ds.ficheJ_forme.bien') : J.moral >= 35 ? tt('commun.MORAL_doute.dans_doute') : tt('ds.ficheJ_forme.plus_mal');
  const lect = EN_EVENT; // depuis un écran « À trancher » : on regarde, on décide sur l'écran
  const nc = niveauConnu(J), mg = 0;
  modal(`<button class="mx" id="mx" aria-label="${tt('commun.debug_innerHTML.fermer')}">×</button><div class="fhead">${FS_COM.carteJoueur(J, { cl: 'l', club: '', tuiles: false })}</div>
    <div class="labels" style="margin:0 0 8px">${tagsJ(J)}</div>
    <div class="cmc fniv"><div class="fnl"><span>${tt('scout.fiche.niveau_actuel')}</span>${FS_COM.etoiles(nc.lo, nc.hi)}</div>${potS && !nc.txt ? `<div class="fnl"><span>${tt('scout.fiche.potentiel')}</span>${FS_COM.etoiles(Math.max(vu(J), potS - 2), Math.max(vu(J), potS + 2))}</div>` : ''}</div>
    ${nc.txt ? `<p class="mini amb" style="margin:0 2px 8px">${nc.txt}</p>` : `<div class="cmc fq"><b class="fqt">${FS_COM.picto('classement', 20)} ${tt('scout.fiche.qualites')}</b>${fam.map(([nm, v]) => `<div class="fql"><span>${nm}</span>${FS_COM.jauge15({ lo: v - mg - (nc.hi - nc.lo) / 2, hi: v + mg + (nc.hi - nc.lo) / 2 })}</div>`).join('')}</div>`}
    <div class="ftr">${ql.forts.map(q => `<span class="trt">${FS_COM.sig('pos')}${q}</span>`).join('')}${ql.faibles.map(q => `<span class="trt">${FS_COM.sig('neg')}${q}</span>`).join('')}${J.trait ? `<span class="trt">${FS_COM.sig(window.FS_MOTEUR.TRAITS[J.trait] && window.FS_MOTEUR.TRAITS[J.trait].pos ? 'dia' : 'fele', J.trait)}${esc(J.trait)}</span>` : ''}</div>
    <div class="f4 f4ds"><div class="ft4"><span class="lab">${FS_COM.picto('effectif', 18)} ${tt('ds.ficheJ.profil')}</span><b>${esc(profilJ(J))}</b></div><div class="ft4"><span class="lab">${FS_COM.picto('president', 18)} ${tt('ds.blocVu.caractere_t')}</span><b>${esc(carTxt(J.car))}</b></div><div class="ft4"><span class="lab">${FS_COM.picto('terrain', 18)} ${tt('scout.VUES_innerHTML.pied_fort')}</span><b>${esc(FS_COM.pied(J.fort))} · ${J.pf}/5</b></div><div class="ft4"><span class="lab">${FS_COM.picto('classement', 18)} ${tt('ds.blocVu.ambition_t')}</span><b>${ambTxt(J.amb)}</b></div></div>
    <div class="grid2">
      <div class="metric"><b style="font-size:20px">${plans}</b><span>${tt('ds.ficheJ.pour', { lienC: lienC(), x2: role ? ` · ${fitTxt(f)}` : '' })}</span></div>
      <div class="metric"><b style="font-size:20px">${forme}</b><span>${tt('ds.ficheJ.moral', { x3: J.integ != null ? ` ${tt('ds.ficheJ.integration', { toLowerCase: tt.min(integTxt(J)) })}` : '' })}</span></div>
    </div>
    <div class="metric" style="margin-top:10px"><b style="font-size:20px">${mv(valeur(J))}</b><span>${tt('ds.ficheJ.valeur_an', { mv: mv(J.sal), contrat: J.contrat })}</span></div>
    ${depuisJ(J)}
    ${traj ? `<p class="mini" style="margin-top:8px">${tt('ds.ficheJ.cette_saison')} <b class="${traj === tt('ds.ficheJ_traj.stagne') ? 'amb' : 'pos'}">${traj}</b>.</p>` : ''}
    ${J.avis && J.avis.length ? `<p class="mini" style="margin-top:8px">${tt('ds.ficheJ.recrute_sur_rapports', { x: J.avis.map(a => lienS(G.scouts[a.sid])).join(tt('commun.et')) })}</p>` : ''}
    ${blocPoste(J.poste, J)}
    <div class="stick"><div class="row wrap">
      ${ouvert && !lect ? `<button class="btn sm sec" id="vt">${J.enVente ? tt('ds.ficheJ.retirer_vente') : tt('ds.ficheContrats.mettre_vente')}</button>` : ''}
      ${ouvert && !lect && J.age <= 22 && !titu ? `<button class="btn sm sec" id="pr">${tt('ds.ficheJ.preter_pour_joue')}</button>` : ''}
      </div></div>`);
  $('mx').onclick = fermer;
  if ($('vt')) $('vt').onclick = () => { J.enVente = !J.enVente; if (J.enVente && J.cadre) G.vest = clamp(G.vest - 3, 0, 100); fermer(); hub(); };
  if ($('pr')) $('pr').onclick = () => { preter(J); fermer(); hub(); };
}
function ficheScout(i) {
  CUR = () => ficheScout(i);
  const s = G.scouts[i], pv = precVue(s), bv = biaisVus(s);
  const rps = G.rapports.filter(r => r.avis.some(a => a.sid === i));
  modal(`${FS_COM.enteteContact(scoutC(s))}<p class="mini">${esc(s.cv)} · ${esc(NATS[s.nat].pays.replace(/^(la |le |l'|les )/, ''))}</p>
    <div class="grid2" style="margin:10px 0"><div class="metric"><b>${pv.txt}</b><span>${tt('ds.ficheScout.precision', { x: pv.sure ? '' : ` ${tt('ds.ficheScout.estimee_sur_cv')}` })}</span></div><div class="metric"><b>${s.err.length}</b><span>${tt('ds.ficheScout.rapports_verifies')}</span></div></div>
    <p><b>${tt('ds.ficheScout.biais')}</p>
    ${bv.length ? bv.map(b => `<p class="${b.conf ? 'pos' : ''}">${BIAIS[b.k].nom} ${b.conf ? tt('ds.ficheScout.confirme') : tt('ds.ficheScout.soupconne')}</p>`).join('') : `<p class="mini">${tt('ds.ficheScout.rien_visible_pour_instant')}</p>`}
    ${s.err.length ? `<p style="margin-top:10px"><b>${tt('ds.ficheScout.ecarts')}</p><div class="lines">${s.err.map(e => `<div class="e"><span class="x">${esc(e.J)}</span><span class="dl ${ecartC(e.e)}">${ecartTxt(e.e)}</span></div>`).join('')}</div>` : ''}
    <p class="mini" style="margin-top:10px">${tt('ds.ficheScout.zone_cette_saison', { nom: esc(LIGUES[s.zone].nom), rps: rps.length, x2: rps.length ? ' :' : '.' })}</p>
    ${rps.slice(0, 6).map(r => `<div class="e" style="padding:4px 0"><span class="fpb ${LGN(r.J.poste)}" style="min-width:34px;height:22px;font-size:11px">${FS_COM.pc(r.J.poste)}</span> ${lienJ(r.J)} <span class="mini">${estTxt(r.avis.find(a => a.sid === i))}</span></div>`).join('')}
    <div class="stick"><button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`);
  $('ok').onclick = fermer;
}
// le prix d'une recherche se lit à l'échelle du club : son enveloppe de la saison, pas ce qu'il reste ce jour-là
const NIV_PRIX = {
  pascher: { nom: tt('ds.NIV_PRIX_nom.cher'), lo: 0, k: 0.15, b: -2, txt: tt('ds.NIV_PRIX_txt.bonne_affaire_joueur_autres') },
  hab: { nom: tt('ds.NIV_PRIX_nom.notre_budget'), lo: 0.15, k: 0.35, b: 0, txt: tt('ds.NIV_PRIX_txt.prix_transfert_habituel_pour') },
  paquet: { nom: tt('ds.NIV_PRIX_nom.met_paquet'), lo: 0.35, k: 0.7, b: 3, txt: tt('ds.NIV_PRIX_txt.gros_transfert_saison') }
};
// « on met le paquet » n'a pas de plafond fixe : la seule limite est ce qu'il reste du budget transferts
const prixRech = k => k === 'paquet' ? Math.max(prixMin(k) * 1.2, G.budget) : Math.max(0.05, G.env * NIV_PRIX[k].k);
const prixMin = k => G.env * NIV_PRIX[k].lo;
const fourchTxt = (lo, hi, k) => {
  const nb = t => t.replace(/ /g, ' '), a = mv(lo), b = mv(hi), ua = a.split(' ').pop(), ub = b.split(' ').pop();
  if (k === 'paquet') return tt('ds.fourchTxt.plus', { nb: nb(a) });
  if (lo <= 0.01) return tt('ds.fourchTxt.moins', { nb: nb(b) });
  return ua === ub ? `${nb(a.replace(' ' + ua, ''))}–${nb(b)}` : `${nb(a)}–${nb(b)}`;
};
const fourch = r => fourchTxt(r.min || 0, r.max, r.np);
function nouvelleRecherche(po) {
  if (G.recherches.filter(r => r.actif).length >= 5) return;
  const o = { poste: po || 'AD', profil: 'titulaire', prio: 'normale', m: 'hab', style: roleVoulu(po || 'AD') };
  const draw = () => {
    // 21/12 : tient sur un écran : postes en une ligne de pastilles, style/type/prix en petites pastilles, priorité = un interrupteur
    const chez = G.squad.filter(J => J.poste === o.poste).sort((a, b) => vu(b) - vu(a)).slice(0, 2), coachS = roleVoulu(o.poste);
    const warn = prixMin(o.m) > G.budget ? tt('ds.nouvelleRecherche_draw.plus_te_reste_faudra', { mv: mv(Math.max(0, G.budget)) }) : o.m !== 'paquet' && prixRech(o.m) > G.budget ? tt('ds.nouvelleRecherche_draw.haut_fourchette_depasse_te', { mv: mv(Math.max(0, G.budget)) }) : '';
    modal(`<h2 class="ndh">${tt('ds.ongletRecrut.nouvelle_demande')}</h2>
      <div class="ndl">${tt('ds.nd.poste')}</div><div class="ndp">${FS_COM.ORDRE_P.map(p => `<button class="${o.poste === p ? 'on' : ''}" data-po="${p}">${FS_COM.pc(p)}</button>`).join('')}</div>
      <p class="ndc ndj"><b>${NOMPOSTE[o.poste]}</b>${chez.length ? chez.map(J => `<span>${FS_COM.nomCourt(J)} ${pal(vu(J))}</span>`).join('') : `<span>${tt('ds.nd.personne')}</span>`}</p>
      ${ROLES[o.poste] && Object.keys(ROLES[o.poste]).length > 1 ? `<div class="ndl">${tt('ds.nd.style')}</div><div class="ndx">${Object.keys(ROLES[o.poste]).map(k => `<button class="${o.style === k ? 'on' : ''}" data-sty="${esc(k)}">${esc(k)}${k === coachS ? ` <i class="ndco" title="${tt('ds.nd.coach')}"></i>` : ''}</button>`).join('')}<button class="${!o.style ? 'on' : ''}" data-sty="">${tt('ds.nd.peu_importe')}</button></div>
      <p class="ndc">${o.style && ROLES[o.poste][o.style] ? ROLES[o.poste][o.style].map(x => tt.min(QUAL[x])).join(', ') : tt('ds.nd.meilleur')}${coachS ? ` · <i class="ndco"></i> ${tt('ds.nd.coach')}` : ''}</p>` : ''}
      <div class="ndl">${tt('ds.nd.type')}</div><div class="ndx">${Object.keys(PROFILS).map(k => `<button class="${o.profil === k ? 'on' : ''}" data-pf="${k}">${tt('ds.nd.type_' + k)}</button>`).join('')}</div>
      <div class="ndl">${tt('ds.nd.prix')}</div><div class="ndx n3">${Object.entries(NIV_PRIX).map(([k, x]) => `<button class="${o.m === k ? 'on' : ''}" data-mx="${k}">${x.nom}<small>${fourchTxt(prixMin(k), prixRech(k), k)}</small></button>`).join('')}</div>
      ${warn ? `<p class="ndc amb">${warn}</p>` : ''}
      <button class="ndpr ${o.prio === 'haute' ? 'on' : ''}" data-pi="${o.prio === 'haute' ? 'normale' : 'haute'}"><span class="grow"><b>${tt('ds.PRIO_haute.prioritaire')}</b><small>${tt('ds.nouvelleRecherche_draw.scouts_passent_deux_fois')}</small></span><i class="ndsw"></i></button>
      <div class="stick row"><button class="btn sec" id="an">${tt('commun.confirmerRecommencerScou.annuler')}</button><button class="btn" id="ok">${tt('ds.nd.ouvrir')}</button></div>`);
    on('[data-po]', d => { o.poste = d.po; o.style = roleVoulu(d.po); draw(); });
    on('[data-sty]', d => { o.style = d.sty || null; draw(); });
    on('[data-pf]', d => { o.profil = d.pf; draw(); });
    on('[data-mx]', d => { o.m = d.mx; draw(); });
    on('[data-pi]', d => { o.prio = d.pi; draw(); });
    $('an').onclick = fermer;
    $('ok').onclick = () => {
      const r = { id: ++UID, poste: o.poste, profil: o.profil, style: o.style, prio: o.prio, np: o.m, min: prixMin(o.m), max: prixRech(o.m), nivB: NIV_PRIX[o.m].b, actif: true, vus: {}, liste: [], plus: -1 };
      r.liste = genListe(r, 3);
      for (const J of G.propDS || []) if (J.propS === G.saison && FS_COM.joueA(J, r.poste) && !G.recherches.some(x => x.actif && x.liste.some(y => y.id === J.id))) r.liste.push(J);
      for (const J of gardesDS().filter(x => FS_COM.joueA(x, r.poste))) { r.liste.push(J); G.gardDS = gardesDS().filter(x => x !== J); }
      G.recherches.push(r); repartir(r); fermer(); TAB = 'recrut'; hub(); ficheListe(r.id);
    };
  };
  draw();
}
// le chef du recrutement envoie les scouts libres sur les noms de la liste, chacun de préférence dans sa zone
// le chef du recrutement répartit TOUS les noms de la liste : chacun dans la file d'un scout,
// le moins chargé, et de préférence celui qui connaît le championnat (s'il n'a pas plus d'un nom d'avance sur les autres)
function repartir(r) {
  const libres = r.liste.filter(J => !r.vus[J.id] && !G.scouts.some(x => x.cibles.some(c => c.J === J)));
  for (const J of libres) {
    const min = Math.min(...G.scouts.map(x => x.cibles.length));
    const s = G.scouts.find(x => x.zone === J.lg && x.cibles.length <= min + 1) || G.scouts.find(x => x.cibles.length === min);
    s.cibles.push({ rid: r.id, J, chef: 1 });
  }
}
// à quel déplacement le scout verra J (il groupe jusqu'à 3 noms du même championnat par déplacement)
function rangVisite(s, J) {
  const q = s.cibles.slice(); let k = 0;
  while (q.length) {
    const c = q.shift(), lot = [c];
    for (const x of q.slice()) if (lot.length < 3 && x.J.lg === c.J.lg) { lot.push(x); q.splice(q.indexOf(x), 1); }
    if (lot.some(x => x.J === J)) return k;
    k++;
  }
  return k;
}
// quand le rapport arrivera : un scout traite un nom de sa file à chaque étape (une semaine au mercato, un mois en saison)
function quandRapport(k) {
  const sts = STEPS.slice(G.step, G.step + k + 1);
  if (sts.length <= k) return tt('ds.quandRapport.fin_saison');
  if (sts.every(x => x.t === 'sem')) return k === 0 ? tt('ds.quandRapport.rapport_semaine_prochaine') : tt('ds.quandRapport.rapport_dans_semaines', { x: k + 1 });
  return tt('ds.quandRapport.rapport_vers', { court: STEPS[Math.min(STEPS.length - 1, G.step + k + 1)].court });
}
const hashC = t => { let h = 0; for (const x of String(t)) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };
// l'agent d'un joueur : toujours le même pour un même joueur (sans tirer au sort à l'affichage)
const nomAgent = J => J.agent || (J.agent = FS_AGENTS.pour('d' + J.id, (LIGUES[J.lg] || LIGUES[G.D.lg]).pays, J.niv - (G.cale || 0)));
/* ---------- Réseau du DS : le même carnet que le scout (contacts, Relation/Fiabilité, appels, « X le connaît ») ----------
   des agents, d'autres directeurs sportifs, des entraîneurs, des recruteurs, et tes propres scouts */
const nomPers = () => { const N = NATS[G.club.pays] || NATS.fr; return `${pick(N.pre)} ${pick(N.nom)}`; };
const clubDe = lg => pick(LIGUES[lg].clubs.filter(c => c !== G.club.nom));
function phContact(c) {
  if (!c.ph) c.ph = FS_VISAGE_I(c.type === 'agent' ? 'agents' : c.type === 'ds' || c.type === 'coach' ? 'staff' : 'copains', { f: 0, cle: c.nom })[0];
  return c;
}
function normC(c) {
  if (!c.id) c.id = 'c' + (++UID);
  if (!c.type) c.type = /agent/i.test(c.role || '') ? 'agent' : /directeur/i.test((c.role || '') + c.nom) ? 'ds' : /entra[iî]n/i.test(c.role || '') ? 'coach' : 'recruteur';
  if (c.rel == null) c.rel = 2.5 + rnd();
  if (!c.lg) c.lg = c.type === 'ds' ? G.D.lg : pick(G.club.feed)[0];
  return phContact(c);
}
// l'agent que je connais depuis mon ancien club : déjà dans le Réseau
const ancienAgent = pays => { const nom = FS_AGENTS.pour('z' + G.club.nom, pays, G.T0 - 4), e = FS_AGENTS.etat(G, nom); e.res = true; e.sig = 2; e.rel = 4.2; return nom; };
const contactAgent = nom => { if (!G.reseau.some(x => x.nom === nom)) G.reseau.push(normC(FS_AGENTS.contact(G, nom))); };
function ajouterContact(c) { G.reseau = G.reseau || []; if (G.reseau.some(x => x.nom === c.nom) || G.reseau.length >= 18) return; G.reseau.push(normC(c)); }
function chargerReseau() {
  const g = G;
  if (!G.reseau) {
    const f0 = G.club.feed[0][0], f1 = (G.club.feed[1] || G.club.feed[0])[0], cr = clubDe(f0), cc = clubDe(f1), cd = clubDe(G.D.lg);
    G.reseau = [
      (e => ({ ...FS_AGENTS.contact(G, e), lg: f0 }))(ancienAgent(LIGUES[f0].pays)),
      { type: 'recruteur', nom: nomPers(), role: tt('ds.res.r_recruteur', { club: cr }), fiab: 0.72, rel: 3.4, lg: f0 },
      { type: 'coach', nom: nomPers(), role: tt('ds.res.r_coach', { club: cc }), fiab: 0.66, rel: 3, lg: f1 },
      { type: 'ds', nom: nomPers(), role: tt('ds.res.r_ds', { club: cd }), fiab: 0.6, rel: 2.4, lg: G.D.lg }
    ].map(normC);
  }
  if (!window.FS_SAVE) return;
  FS_SAVE.lire('reseau').then(pk => {
    if (!pk || G !== g) return;
    let L = []; try { L = JSON.parse(pk.s); } catch (e) { return; }
    for (const c of L.slice(0, 12)) ajouterContact({ nom: c.nom, role: tt('ds.res.r_carriere', { role: c.role }), fiab: c.fiab });
  }).catch(() => {});
}
// mes scouts sont aussi des contacts (leur fiche reste la fiche du scout)
const scoutC = s => phContact({ id: 's' + s.id, sid: s.id, nom: s.nom, role: tt('ds.res.r_monscout', { zone: LIGUES[s.zone].nom }), type: 'scout', fiab: [0, 0.45, 0.55, 0.7, 0.85, 0.95][s.prec], rel: 3.5 + Math.min(1.5, (s.rapports || 0) * 0.15), lg: s.zone, ph: s.ph });
const contactsDS = () => (G.reseau || []).map(c => { normC(c); if (c.type === 'agent') Object.assign(c, FS_AGENTS.contact(G, c.nom), { id: c.id, dehors: false }); return c; });
// les joueurs « en jeu » : ceux des recherches ouvertes et des rapports encore à trancher
function enJeu() {
  const L = [];
  for (const r of G.recherches) if (r.actif) for (const J of r.liste) if (!L.some(x => x.id === J.id)) L.push(J);
  for (const rp of G.rapports) if (['neuf', 'accord', 'offre', 'avis'].includes(rp.etat) && !L.some(x => x.id === rp.J.id)) L.push(rp.J);
  return L;
}
// qui le connaît : son agent si je l'ai dans mon réseau, et ceux qui suivent son championnat (pas tous)
const connaitDS = (c, J) => c.type === 'agent' ? nomAgent(J) === c.nom : (J.tuyau && J.tuyau.de === c.nom) || (J.lg === c.lg && hashC(c.id + ':' + J.id) % 4 === 0);
const connusPar = J => contactsDS().filter(c => connaitDS(c, J));
const appele = (c, J) => (G.appels || {})[c.id + ':' + J.id] != null;
const signalDS = () => !!G && !!G.recherches && (Object.keys(G.tuy || {}).length > 0 || enJeu().some(J => connusPar(J).some(c => !appele(c, J))));
// le bouton « X le connaît » sur un joueur (liste, rapport, fiche) : ouvre la fiche du contact
const connBtn = J => connusPar(J).map(c => `<button class="conn" data-ctc="${c.id}" type="button">${FS_COM.picto('reseau', 18)} ${tt('res.le_connait', { nom: esc(c.nom) })}${appele(c, J) ? '' : ' <i class="rdot pulse"></i>'}</button>`).join('');
function rumeur(J, txt, c) { G.rumeurs = G.rumeurs || []; G.rumeurs.push({ J, txt, de: `${c.nom} · ${c.role}`, fiab: c.fiab, s: G.saison }); if (G.rumeurs.length > 40) G.rumeurs.shift(); }
// 14/12 : bruits de couloir (même règle que le recruteur) : parfois, un contact a un nom pour une recherche ouverte ;
// il devient DORÉ dans Réseau, je l'appelle et il me le donne. Bon joueur ou surcoté selon sa fiabilité ; le texte ne le trahit pas.
function tuyau() {
  G.tuy = G.tuy || {};
  for (const id of Object.keys(G.tuy)) { const r = G.recherches.find(x => x.id === G.tuy[id].rid); if (!r || !r.actif) delete G.tuy[id]; }
  const ouv = G.recherches.filter(r => r.actif);
  if (!ouv.length || !(G.reseau || []).length || Object.keys(G.tuy).length >= 2 || rnd() > 0.3) return;
  const C = contactsDS().filter(c => !G.tuy[c.id]); if (!C.length) return;
  const c = pick(C);
  G.tuy[c.id] = { k: 'nom', rid: pick(ouv).id, vrai: rnd() < c.fiab };
}
// j'appelle : le nom entre dans la liste de la recherche
function appelTuyauDS(c) {
  const t = (G.tuy || {})[c.id]; if (!t) return;
  if (window.FS_SON) FS_SON.jouer('bruit');
  delete G.tuy[c.id];
  const r = G.recherches.find(x => x.id === t.rid && x.actif) || G.recherches.find(x => x.actif); if (!r) return ficheContact(c.id);
  const J = genCandidat({ ...r, nivB: (r.nivB || 0) + (t.vrai ? 2 + rnd() * 3 : -6) }, null, rnd() < 0.6 ? c.lg : null);
  { const st = FS_COM.stats(J, LIGUES[J.lg].niv, rnd, gauss); J.dataStats = st.txt; J.dataT = st.tuiles; } J.dataProf = FS_COM.profilData(J, 0.6, rnd);
  const txt = FS_COM.tuyTxt('nom_txt', { prenom: J.prenom, nom: nomc(J), poste: tt.min(NOMPOSTE[J.poste]), club: J.club });
  J.tuyau = { de: c.nom, role: c.role, fiab: c.fiab, txt };
  if (c.type === 'agent') J.agent = c.nom;
  r.liste.push(J); rumeur(J, txt, c);
  const fil = FS_COM.tuyFil(c, txt);
  CUR = null;
  modal(`${FS_COM.tuyAppel(c, fil)}${FS_COM.carteJoueur(J, { meta: tt('commun.innerHTML_meta.ans', { age: J.age, club: esc(J.club), nom: esc(LIGUES[J.lg].nom) }) })}<p class="mini" style="margin:6px 2px 0">${tt('ds.res.dans_liste', { poste: esc(NOMPOSTE[J.poste]) })}</p>
    <div class="stick"><button class="btn" id="ok" type="button">${tt('ds.res.raccrocher')}</button></div>`);
  $('ok').onclick = () => { MST = []; ficheContact(c.id); };
}
function ongletReseau() {
  const L = enJeu(), C = contactsDS();
  const carte = c => { const kn = L.find(J => connaitDS(c, J) && !appele(c, J)); return FS_COM.carteContact(c, { attrs: `data-ct="${c.id}"`, tuy: (G.tuy || {})[c.id], connait: kn ? FS_COM.nomCourt(kn) : '' }); };
  const poids = c => ((G.tuy || {})[c.id] ? 2 : 0) + (L.some(J => connaitDS(c, J) && !appele(c, J)) ? 1 : 0);
  C.sort((a, b) => poids(b) - poids(a));
  const props = (G.propDS || []).filter(J => J.propS === G.saison).slice().reverse();
  const ligneJ = J => { const c = C.find(x => x.id === J.propDe), r = G.recherches.find(x => x.actif && x.liste.some(y => y.id === J.id));
    return FS_COM.carteJoueur(J, { attrs: `data-j="${J.id}"`, nom: esc(nomc(J)), meta: tt('commun.innerHTML_meta.ans', { age: J.age, club: esc(J.club), nom: esc(LIGUES[J.lg].nom) }), sous: `<span class="mini">${[c && tt('ds.res.propose_par', { nom: esc(c.nom) }), r && tt('ds.res.dans_liste', { poste: esc(NOMPOSTE[J.poste]) })].filter(Boolean).join(' · ')}</span>`, chev: 1 }); };
  return `<div class="supt"><span><h1>${tt('scout.ONGLETS.reseau')}</h1><span class="sw"></span></span></div>
    ${onglets('res', [['c', `${tt('scout.VUES_innerHTML.mes_contacts')}${signalDS() ? ' <i class="rdot pulse"></i>' : ''}`, `${C.map(carte).join('') || `<p class="mini">${tt('scout.VUES_innerHTML.personne_encore')}</p>`}<div class="sh"><h2 class="h2">${tt('ds.res.mes_scouts')}</h2></div>${G.scouts.map(s => FS_COM.carteContact(scoutC(s), { attrs: `data-sc="${s.id}"` })).join('')}`],
      ['j', tt('commun.VUES_innerHTML.joueurs'), props.map(ligneJ).join('') || `<p class="mini">${tt('ds.res.aucun_joueur')}</p>`]])}`;
}
// la fiche d'un contact : ses deux notes, les joueurs qu'il connaît (Appeler), les noms qu'il m'a donnés cette saison
// les joueurs d'un agent que je connais : mon effectif, et ceux de mes recherches (ce que mes recruteurs en disent)
const clientsDS = nom => { const vus_ = new Set(), L = []; for (const J of G.squad.concat(G.recherches.filter(r => r.actif).flatMap(r => r.liste), G.propDS || [])) { if (!J || J.part || vus_.has(J.id) || nomAgent(J) !== nom) continue; vus_.add(J.id); const f = FS_COM.carteJoueur.ds.est(J); L.push({ J, cle: 'd' + J.id, p: J.poste, e: f ? (f[0] + f[1]) / 2 : null, v: valeur(J), a: J.age }); } return L; };
function ficheContact(id) {
  CUR = () => ficheContact(id);
  const c = contactsDS().find(x => x.id === id); if (!c) return fermer();
  const kn = enJeu().filter(J => connaitDS(c, J) && !appele(c, J)), sem = G.appelStep === G.step;
  const props = (G.propDS || []).filter(J => J.propS === G.saison && J.propDe === c.id);
  const tu = (G.tuy || {})[c.id];
  modal(`<button class="mx" id="mx" aria-label="${tt('commun.debug_innerHTML.fermer')}">×</button>${FS_COM.pageContact(c, { tuyau: tu, occupe: sem, occupeAvis: sem, suivis: kn, cle: J => J.id, props, carte: J => `data-j="${J.id}"`, agent: c.type === 'agent' ? FS_AGENTS.pageHtml(G, c.nom, { nats: NATS, cal: G.cale || 0, val: FS_COM.valeur, suivis: clientsDS(c.nom) }) : '' })}`);
  $('mx').onclick = fermer;
  on('#ov [data-tel]', d => appelDS(c, trouverJ(+d.tel)));
  if (tu) $('tuyok').onclick = () => appelTuyauDS(c);
  $('ctdem').onclick = () => demJoueursDS(c.id);
}
// « Appeler » : un coup de fil sur un joueur qu'il connaît ; deux questions, il répond selon ce qu'il sait (et ce qu'il veut)
function appelDS(c, J) {
  if (!J) return;
  if (window.FS_SON) FS_SON.jouer('appel');
  G.appelStep = G.step; G.appels = G.appels || {}; G.appels[c.id + ':' + J.id] = G.step;
  const sonAgent = c.type === 'agent' && nomAgent(J) === c.nom, franc = rnd() < c.fiab, v = { prenom: J.prenom };
  const fil = [[0, pick(tt.l(sonAgent ? 'ds.res.ouv_agent' : 'ds.res.ouv')).replace(/\{prenom\}/g, J.prenom)]], faites = [];
  const repondre = q => {
    let t;
    if (q === 'niv') { const d = (sonAgent ? J.niv + 6 + rnd() * 3 : franc ? J.niv : J.niv + gauss() * 8) - G.T0, k = d >= 4 ? 'haut' : d >= -1 ? 'egal' : d >= -5 ? 'juste' : 'bas'; t = pick(tt.l('ds.res.niv.' + k)); }
    else if (q === 'car') t = pick(tt.l('ds.res.car')).replace('{car}', tt.min(carTxt(franc || sonAgent && rnd() < 0.5 ? J.car : pick(CARACTERES))));
    else t = pick(tt.l(sonAgent ? 'ds.res.prix_agent' : 'ds.res.prix_club')).replace('{p}', mv(J.demande * (sonAgent ? 1.15 + rnd() * 0.2 : franc ? 0.92 + rnd() * 0.12 : 0.6 + rnd() * 0.25)));
    fil.push([1, tt('ds.res.q.' + q)], [0, t]); faites.push(q); rumeur(J, t, c);
    J.avisRes = (J.avisRes || []).concat({ de: c.nom, role: c.role, txt: t, fiab: c.fiab });
    if (faites.length >= 2) { fil.push([0, pick(tt.l('ds.res.fin'))]); c.rel = Math.min(5, c.rel + 0.25); }
    draw();
  };
  const draw = () => {
    const fin = faites.length >= 2;
    modal(`${FS_COM.decor('scene-appel', { pos: 'center 80%' })}${FS_COM.telHaut(c)}<div class="fil">${fil.map(([moi, t]) => FS_COM.bulle(c, t, moi)).join('')}</div>
      <div class="stick ${fin ? '' : 'ngbt'}">${fin ? `<button class="btn" id="ok" type="button">${tt('ds.res.raccrocher')}</button>` : ['niv', 'car', 'prix'].filter(q => !faites.includes(q)).map(q => `<button class="btn sec" data-aq="${q}" type="button">${tt('ds.res.q.' + q)}</button>`).join('')}</div>`);
    on('#ov [data-aq]', d => repondre(d.aq));
    if (fin) $('ok').onclick = () => { MST = []; ficheContact(c.id); };
  };
  CUR = null; draw();
}
// « Lui demander des joueurs » : je choisis le ou les postes ; il donne un nom par poste (un agent pousse le sien, plus cher)
function demJoueursDS(id, ch) {
  const c = contactsDS().find(x => x.id === id); if (!c) return;
  const ouv = G.recherches.filter(r => r.actif).map(r => r.poste);
  const choisis = ch || ouv.filter((p, i, a) => a.indexOf(p) === i).slice(0, 1);
  CUR = () => demJoueursDS(id, choisis);
  modal(`<button class="mx" id="mx" aria-label="${tt('commun.debug_innerHTML.fermer')}">×</button>${FS_COM.choixPostes({ postes: POSTES, noms: NOMPOSTE, choisis, tactique: G.coach ? SYSTEMES[G.coach.sys] : POSTES })}
    <div class="stick"><button class="btn" id="ok" ${choisis.length ? '' : 'disabled'} type="button">${tt('res.lancer', { n: choisis.length })}</button></div>`);
  $('mx').onclick = () => ficheContact(id);
  on('#ov [data-pp]', d => { FS_COM.basculerPoste(choisis, d.pp); demJoueursDS(id, choisis); });
  $('ok').onclick = () => {
    G.appelStep = G.step; G.propDS = G.propDS || [];
    const L = choisis.map(p => {
      const r = G.recherches.find(x => x.actif && x.poste === p), base = r || { poste: p, profil: 'titulaire' };
      const q = c.type === 'agent' ? FS_AGENTS.propose(G, c.nom, { p, vise: G.T0 + (base.profil === 'remplacant' ? -4 : 0), cal: G.cale || 0, nats: NATS, ok: j => { const qi = quotaInfo(); return !qi || qi.n < qi.q || !horsUE({ nat: j[5] }, qi.pays); } }) : null; // un agent propose un de SES joueurs
      const J = q ? duMonde(q) : genCandidat({ ...base, nivB: (base.nivB || 0) + (c.fiab - 0.6) * 8 + gauss() * (c.type === 'agent' ? 3 : 2) }, null, c.lg);
      { const st = FS_COM.stats(J, LIGUES[J.lg].niv, rnd, gauss); J.dataStats = st.txt; J.dataT = st.tuiles; } J.dataProf = FS_COM.profilData(J, 0.6, rnd);
      if (c.type === 'agent') { J.agent = c.nom; J.demande *= FS_AGENTS.marge(G, c.nom); }
      J.tuyau = { de: c.nom, role: c.role, fiab: c.fiab, txt: tt('ds.res.propose_par', { nom: c.nom }) };
      J.propS = G.saison; J.propDe = c.id; G.propDS.push(J); if (r) r.liste.push(J);
      return [J, r];
    });
    const dit = pick(tt.l('ds.res.dit'));
    CUR = null;
    modal(`${FS_COM.decor('scene-appel', { pos: 'center 80%' })}${FS_COM.telHaut(c)}<div class="fil">${FS_COM.bulle(c, dit)}</div>
      ${L.map(([J]) => FS_COM.carteJoueur(J, { attrs: `data-j="${J.id}"`, nom: esc(nomc(J)), meta: tt('commun.innerHTML_meta.ans', { age: J.age, club: esc(J.club), nom: esc(LIGUES[J.lg].nom) }), chev: 1 })).join('')}
      <div class="stick"><button class="btn" id="ok" type="button">${tt('ds.res.raccrocher')}</button></div>`);
    $('ok').onclick = () => { MST = []; ficheContact(c.id); };
  };
}
function ficheListe(id) {
  CUR = () => ficheListe(id);
  const r = G.recherches.find(x => x.id === id);
  const qui = J => G.scouts.find(x => x.cibles.some(c => c.J === J));
  // 14/12 : un filtre « Libres et fins de contrat » (joueurs pas chers, ou sans transfert du tout)
  const nLib = () => r.liste.filter(J => J.libre || J.finC).length;
  const draw = () => {
    const filt = !!r.filtLib;
    modal(`<p class="kick" style="margin:0">${tt('ds.ficheListe_draw.cellule_data')}</p><h2 style="margin-top:2px">${esc(demTxt(r))}</h2>
      <div class="row wrap" style="gap:6px;margin:4px 0 10px"><button class="chip ${filt ? '' : 'on'}" data-flib="0">${tt('cal.lib.tous', { n: r.liste.length })}</button><button class="chip ${filt ? 'on' : ''}" data-flib="1">${tt('cal.lib.libres', { n: nLib() })}</button></div>
      ${r.liste.filter(J => !filt || J.libre || J.finC).map(J => { const vu_ = r.vus[J.id], sc = qui(J); return `<div class="lcell">${FS_COM.carteJoueur(J, { attrs: `data-j="${J.id}"`, nom: FS_COM.nomCourt(J), meta: tt('commun.innerHTML_meta.ans', { age: J.age, club: esc(J.club), nom: esc(LIGUES[J.lg].nom) }), chev: 1,
        bas: `<span class="lcb">${prixBadge(J.demande)}</span>` })}
        ${J.libre ? `<p class="mini pos" style="margin:6px 0 0">${tt('ds.libre.txt')}</p>` : J.finC ? `<p class="mini pos" style="margin:6px 0 0">${tt('ds.libre.fin_contrat')}</p>` : ''}
        ${J.demande > r.max && prixCls(J.demande) !== 'neg' ? `<p class="mini amb" style="margin:6px 0 0">${tt('ds.draw_sous.dessus_fourchette_demandee')}</p>` : ''}
        ${!vu_ && sc ? `<p class="mini" style="margin:8px 0 0"><b class="amb">${tt('ds.ficheListe_draw.ira_voir', { x: esc(sc.nom.split(' ')[0]), quandRapport: quandRapport(rangVisite(sc, J)), x2: sc.zone === J.lg ? ` ${tt('ds.ficheListe_draw.connait_championnat')}` : '' })}</p>
          <div class="row wrap" style="gap:6px;margin-top:6px">${rangVisite(sc, J) > 0 ? `<button class="chip on" data-prio="${J.id}">${tt('ds.liste.en_premier')}</button>` : ''}<span class="mini" style="align-self:center">${tt('ds.ficheListe_draw.plutot')}</span>${G.scouts.filter(x => x !== sc).map(x => `<button class="chip" data-chg="${J.id}:${x.id}">${esc(x.nom.split(' ')[0])}${x.zone === J.lg ? ' ★' : ''}</button>`).join('')}</div>` : ''}
        ${vu_ ? (() => { const rp = G.rapports.find(x => x.J === J); if (!rp) return ''; const deja = new Set(rp.avis.map(a => a.sid)), autres = G.scouts.filter(x => !deja.has(x.id)); return `<div class="row wrap" style="gap:6px;margin-top:8px">${FS_COM.statut(tt('commun.decisionDe_Rapportrendu.rapport_rendu'), 'ok')}<button class="btn sm" data-vrp="${rp.id}">${tt('ds.liste.voir_rapport')}</button>${rp.etat === 'avis' ? FS_COM.statut(tt('ds.et_avis.autre_avis_demande'), 'gr') : rp.etat === 'neuf' && autres.length ? `<span class="mini" style="align-self:center">${tt('ds.liste.renvoyer')}</span>${autres.map(x => `<button class="chip" data-av2="${rp.id}:${x.id}">${esc(x.nom.split(' ')[0])}${x.zone === J.lg ? ' ★' : ''}</button>`).join('')}` : ''}</div>`; })() : ''}
        ${J.tuyau ? `<p class="mini" style="margin:6px 0 0"><b>${tt('ds.ficheListe_draw.tuyau_fiabilite', { de: esc(J.tuyau.de), role: esc(J.tuyau.role), x: J.tuyau.fiab >= 0.75 ? 'bonne' : J.tuyau.fiab >= 0.55 ? 'moyenne' : 'incertaine', txt: esc(J.tuyau.txt) })}</p>` : ''}
        ${connBtn(J)}
        ${!vu_ && !sc ? `<div class="row wrap" style="gap:6px;margin-top:8px"><span class="mini" style="align-self:center">${tt('ds.ficheListe_draw.envoyer')}</span>${G.scouts.map(x => `<button class="chip" data-env="${J.id}:${x.id}">${esc(x.nom.split(' ')[0])}${x.zone === J.lg ? ' ★' : ''}</button>`).join('')}</div>` : ''}</div>`; }).join('')}
      <p class="mini">${tt('ds.ficheListe_draw.championnat_scout_connait_sera')}</p>
      <div class="stick row"><button class="btn sec" id="pl" ${r.plus === G.step ? 'disabled' : ''}>${r.plus === G.step ? tt('ds.ficheListe_draw.deja_demande_cette_semaine') : tt(filt ? 'cal.lib.trois' : 'ds.ficheListe_draw.trois_autres_noms')}</button><button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`);
    $('ok').onclick = () => { fermer(); hub(); };
    $('pl').onclick = () => { r.plus = G.step; r.liste.push(...genListe(r, 3, filt)); repartir(r); draw(); };
    on('#ov [data-flib]', d => { r.filtLib = d.flib === '1'; draw(); });
    // changer de scout : le nom passe en tête de la file de l'autre
    on('[data-chg]', d => { const [jid, sid] = d.chg.split(':').map(Number); const J = r.liste.find(x => x.id === jid); G.scouts.forEach(x => { x.cibles = x.cibles.filter(c => c.J !== J); }); G.scouts[sid].cibles.unshift({ rid: r.id, J }); draw(); });
    on('[data-env]', d => { const [jid, sid] = d.env.split(':').map(Number); const J = r.liste.find(x => x.id === jid); G.scouts[sid].cibles.push({ rid: r.id, J }); draw(); });
    // 08/12 nuit : faire passer un nom en tête de la file de son scout ; après le rapport : le relire, ou renvoyer un autre scout (2e avis)
    on('[data-prio]', d => { const J = r.liste.find(x => x.id === +d.prio), sc = qui(J); if (sc) { const c = sc.cibles.find(x => x.J === J); sc.cibles = [c, ...sc.cibles.filter(x => x !== c)]; } draw(); });
    on('[data-vrp]', d => { MST.push(CUR); ficheRapport(+d.vrp); });
    on('[data-av2]', d => { const [rid, sid] = d.av2.split(':').map(Number), rp = G.rapports.find(x => x.id === rid); if (rp) { rp.etat = 'avis'; rp.second = sid; } draw(); });
  };
  draw();
}
function ficheRapport(id) {
  CUR = () => ficheRapport(id);
  const rp = G.rapports.find(r => r.id === id), J = rp.J, ouvert = STEPS[G.step].t === 'sem';
  const o = rp.offreDraft || { m: 1, ans: 4, promesse: false, sal: false };
  const draw = () => {
    const peutPre = J.finC && apresJanvier(), pre = peutPre && (!ouvert || !!o.pre), quand = pre ? tt('ds.pre.quand') : prochainMercato();
    const ag = pre ? { ...agDe(rp), prix: primeLibre(J) } : agDe(rp), montant = ag.prix * o.m, off = { pre, montant, ans: o.ans, promesse: o.promesse, sal: o.sal, pay: 1, bonus: !!o.bonus }, cash = montant;
    const p = proba(rp, off), dispo = dispoT(rp), trop = !pre && cash > dispo + 1e-6, eng = engageOffres(rp);
    const qi = quotaInfo(), hq = qi && horsUE(J, qi.pays), bloqueQ = hq && qi.n >= qi.q;
    // la façon la moins chère de le payer : l'offre basse
    const minCash = ag.prix * 0.8;
    const autres = G.scouts.filter(s => !rp.avis.some(a => a.sid === s.id));
    const N = NATS[J.nat], ent = FS_COM.enteteJoueur(J, { nom: esc(nomc(J)), posteNom: NOMPOSTE[J.poste], pays: N ? (t => t.charAt(0).toUpperCase() + t.slice(1))(N.pays.replace(/^(la |le |les |l')/, '')) : '', flag: FS_COM.drapeau(J.nat) });
    if (o.vue === 'nego' && rp.etat === 'neuf') {
      // maquette 15 : la négociation en plein écran (prix, salaire, durée, bonus, promesse ; 27/12, Jérome : plus de paiement en trois fois)
      const sel = (id, lab, ic, L, v) => `<label class="ngf"><span class="ic">${FS_COM.picto(ic, 30)}</span><span class="grow"><span class="ngl">${lab}</span><select id="${id}" aria-label="${lab}">${L.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></span></label>`;
      const pos = Math.round(clamp(p, 0.03, 0.97) * 100);
      modal(`<div class="supt"><span><h1>${tt('ds.ficheRapport_draw.negociation')}</h1><span class="sw"></span></span></div>${ent}
        ${ouvert && peutPre ? `<div class="seg c2" style="margin:0 0 8px"><button class="${pre ? '' : 'on'}" data-pre="0">${tt('ds.pre.maintenant', { mv: mv(agDe(rp).prix).replace(' ', ' ') })}</button><button class="${pre ? 'on' : ''}" data-pre="1">${tt('ds.pre.ete', { mv: mv(primeLibre(J)).replace(' ', ' ') })}</button></div>` : ''}
        ${ouvert ? '' : `<p class="mini amb" style="margin:0 2px 8px">${tt('ds.ficheRapport_draw.mercato_ferme_si_joueur', { prochainMercato: quand })}</p>`}
        ${hq ? `<p class="mini ${bloqueQ ? 'neg' : ''}" style="margin:0 2px 8px">${tt(bloqueQ ? 'ds.quota.atteint' : 'ds.quota.info', qi)}</p>` : ''}
        ${(() => { const e = envieJ(J), ct = rp.contre; return `<div class="panel ngdem"><b>${tt('ds.nego.il_demande')}</b><p class="mini" style="margin:4px 0 0">${tt('ds.nego.demande_' + e)}</p>${ct ? `<div class="ngct"><b>${tt('ds.nego.contre', { n: rp.tours || 1 })}</b><p class="mini" style="margin:4px 0 6px">${tt('ds.nego.contre_det', { mv: mv(ct.montant), mv2: mv(J.salD * salF(ct.sal)), ans: ct.ans })}${ct.promesse ? ' · ' + tt('ds.nego.titulaire') : ''}${ct.bonus ? ' · ' + tt('ds.nego.bonus') : ''}</p><button class="btn sm" id="acc" ${ct.montant / (ct.pay || 1) > dispo + 1e-6 || bloqueQ ? 'disabled' : ''}>${tt('ds.nego.accepter_contre')}</button></div>` : ''}${rp.tours >= 3 ? `<p class="mini amb" style="margin:6px 0 0">${tt('ds.nego.derniere')}</p>` : ''}</div>`; })()}
        <div class="ngbox"><div class="ngfs">
          ${sel('ngm', tt('ds.ficheRapport_draw.transfert'), 'budget', [[0.8, tt('ds.ficheRapport_draw.basse', { mv: mv(ag.prix * 0.8) })], [0.9, tt('ds.ficheRapport_draw.negociee', { mv: mv(ag.prix * 0.9) })], [1, tt('ds.ficheRapport_draw.prix', { mv: mv(ag.prix) })], [1.1, tt('ds.ficheRapport_draw.dessus', { mv: mv(ag.prix * 1.1) })], [1.2, `${mv(ag.prix * 1.2)} (+20 %)`]], o.m)}
          ${sel('ngs', tt('ds.ficheRapport_draw.salaire_annuel'), 'budget', [[0.8, `${mv(J.salD * 0.8)} (−20 %)`], [0.9, `${mv(J.salD * 0.9)} (−10 %)`], [1, mv(J.salD)], [1.2, `${mv(J.salD * 1.2)} (+20 %)`]], salF(o.sal))}
          ${sel('nga', tt('ds.ficheRapport_draw.duree_contrat'), 'contrat', [[3, tt('commun.ans_n', { n: 3 })], [5, tt('commun.ans_n', { n: 5 })]], o.ans)}
        </div><div class="ngpos"><b>${tt('ds.ficheRapport_draw.position_club', { picto: FS_COM.picto('bouclier', 22) })}<span class="ngj"><i style="left:${pos}%"></i></span>
          ${FS_COM.statut(p > 0.7 ? tt('ds.ficheRapport_draw.devrait_accepter') : p > 0.4 ? tt('ds.ficheRapport_draw.negociation_possible') : tt('ds.ficheRapport_draw.risque_refuser'), p > 0.7 ? 'ok' : p > 0.4 ? 'ok' : 'rg')}</div></div>
        <div class="ngopt">
          <button class="${o.bonus ? 'on' : ''}" data-bo="${o.bonus ? 0 : 1}">${tt('ds.ficheRapport_draw.bonus_joue_10_matchs', { x2: o.bonus ? '✓ ' : '', mv2: mv(montant * 0.1) })}</button>
          <button class="${o.promesse ? 'on' : ''}" data-pm="1">${tt('ds.ficheRapport_draw.place_titulaire_promise', { x3: o.promesse ? '✓ ' : '' })}</button></div>
        ${eng > 0.005 ? `<p class="mini" style="margin:4px 2px 0">${tt('ds.ficheRapport_draw.deja_promis_dans_autres', { mv: mv(eng) })}</p>` : ''}
        ${trop ? `<p class="mini ${minCash <= dispo ? 'amb' : 'neg'}" style="margin:6px 2px 0">${minCash <= dispo ? tt('ds.ficheRapport_draw.trop_cher_comme_ca') : tt('ds.ficheRapport_draw.meme_plus_bas', { mv: mv(minCash) })}</p>` : ''}
        <div class="stick">${(() => { const rv = ratio().rev, mApres = 0.7 * rv - coutApres(J, montant, o) * rv, mNow = budSal().reste; return `<div class="ngbud2"><span><small>${tt('ds.nego.transferts_restants')}</small><b class="${trop ? 'neg' : ''}">${mv(Math.max(0, dispo))}</b><i>${tt('ds.nego.cette_offre', { mv: mv(cash) })}</i></span><span><small>${tt('ds.nego.salaires_marge')}</small><b class="${mNow < 0 ? 'neg' : ''}">${mNow < 0 ? '−' + mv(-mNow) : mv(mNow)}</b><i class="${mApres < 0 ? 'neg' : ''}">${tt('ds.nego.apres', { mv: mApres < 0 ? '−' + mv(-mApres) : mv(mApres) })}</i></span></div>`; })()}<div class="row ngbt"><button class="btn sec" id="ab">${tt('ds.ficheRapport_draw.abandonner')}</button><button class="btn" id="of" ${trop || bloqueQ ? 'disabled' : ''}>${trop ? tt('ds.ficheRapport_draw.trop_cher') : ouvert ? tt('ds.ficheRapport_draw.faire_offre') : tt('ds.ficheRapport_draw.chercher_accord')}</button></div></div>`);
      $('ab').onclick = () => { o.vue = null; draw(); };
      $('ngm').onchange = ev => { o.m = +ev.target.value; draw(); };
      $('ngs').onchange = ev => { o.sal = +ev.target.value; draw(); };
      $('nga').onchange = ev => { o.ans = +ev.target.value; draw(); };
      on('[data-pm]', () => { o.promesse = !o.promesse; draw(); });
      on('[data-pre]', d => { o.pre = d.pre === '1'; rp.contre = null; draw(); });
      on('[data-bo]', d => { o.bonus = d.bo === '1'; draw(); });
      const envoyer = x => { rp.etat = 'offre'; rp.offre = x; rp.garde = false; rp.contre = null; o.vue = null; fermer(); hub(); };
      // une offre trop basse : l'agent répond tout de suite par une contre-offre (3 fois au plus, puis la dernière offre part telle quelle)
      $('of').onclick = () => { if (p >= 0.6 || (rp.tours || 0) >= 3) return envoyer(off); rp.tours = (rp.tours || 0) + 1; rp.contre = contreOffre(rp, off); draw(); };
      if ($('acc')) $('acc').onclick = () => { const c = rp.contre; Object.assign(o, { m: c.m || o.m, sal: c.sal, ans: c.ans, promesse: c.promesse, bonus: c.bonus }); envoyer({ ...c, accepte: true }); };
      return;
    }
    modal(`<button class="mx" id="mx" aria-label="${tt('commun.debug_innerHTML.fermer')}">×</button><div class="supt"><span><h1>${tt('ds.ficheRapport_draw.rapport')}</h1><span class="sw"></span></span>${rp.avis.length > 1 ? `<span class="chip">${tt('ds.ficheRapport_draw.avis', { avis: rp.avis.length })}</span>` : ''}</div>${ent}
      <div class="row wrap" style="gap:8px;margin:2px 0 6px">${prixBadge(ag.prix, tt('ds.ficheRapport_draw.agent_demande'), rp)}<span class="mini">${prixMot(ag.prix, rp)}</span></div>
      ${rp.avis.map(a => { const s = G.scouts[a.sid], m = marge(a.sid); return `<div class="panel dsrap" style="margin-top:10px"><div class="row between"><b>${tt('ds.ficheRapport_draw.rapport_2', { lienS: lienS(s) })}${FS_COM.statut(esc(a.reco), { [tt('ds.estimer_reco.signer_absolument')]: 'or', [tt('ds.estimer_reco.signer')]: 'ok', [tt('commun.raison_non.revoir_plus_tard')]: 'bl', [tt('ds.estimer_reco.signer_2')]: 'rg' }[a.reco] || 'gr')}</div>
        <div class="cmc fniv"><div class="fnl"><span>${tt('scout.fiche.niveau_actuel')}</span>${FS_COM.etoiles(a.est - m, a.est + m)}</div>${a.potE ? `<div class="fnl"><span>${tt('scout.fiche.potentiel')}</span>${FS_COM.etoiles(a.potE - m, a.potE + m)}</div>` : ''}</div>
        <p class="mini" style="margin:6px 0 0">${tt('ds.ficheRapport_draw.horizon', { horizonA: esc(horizonA(a, J)) })}</p>
        ${blocVu(a, J)}
        <p class="hand" style="margin:8px 0 0">${a.phrases.map(esc).join(' ')}</p>
        <button class="link" data-mt="${a.sid}">${tt('ds.ficheRapport_draw.voir_sequences_envoie', { seq: obsDe(a, J).seq.length })}</button></div>`; }).join('')}
      ${(() => { const s0 = G.scouts[rp.avis[0].sid]; return `<div class="panel"><b>${tt('ds.ficheRapport_draw.agent_sonde_par', { x: esc(s0.nom.split(' ')[0]) })}<p class="mini" style="margin:4px 0 0">${tt('ds.ficheRapport_draw.voudrait_autour_salaire_par', { mv: mv(ag.prix), mv2: mv(J.salD), x2: ag.dit ? ` ${tt('ds.ficheRapport_draw.sur_coup', { dit: esc(ag.dit), x: ag.avis === 'vrai' ? `<span class="amb">${tt('ds.ficheRapport_draw.scout_croit')}</span>` : ag.avis === 'bluff' ? `<span class="pos">${tt('ds.ficheRapport_draw.scout_pense_bluffe')}</span>` : tt('ds.ficheRapport_draw.vrai_ou_bluff_scout') })}` : ` ${tt('ds.ficheRapport_draw.parle_aucun_autre_club')}` })}</p></div>`; })()}
      ${rp.avis.length > 1 ? `<p class="mini">${Math.abs(rp.avis[0].est - rp.avis[1].est) > 5 ? tt('ds.ficheRapport_draw.deux_scouts_sont_accord') : tt('ds.ficheRapport_draw.deux_scouts_disent_peu')}</p>` : ''}
      ${blocPoste(J.poste, J, avg(rp.avis.map(a => a.est)))}
      ${['neuf', 'accord', 'offre', 'avis'].includes(rp.etat) ? connBtn(J) : ''}
      ${rp.etat === 'neuf' ? `<div class="dsliens">${autres.length ? `<button class="link" id="av">${tt('ds.ficheRapport_draw.demander_autre_avis')}</button>` : ''}<button class="link" id="gd">${rp.garde ? tt('ds.ficheRapport_draw.retirer_revoir') : tt('ds.hm.garder')}</button></div>${FS_COM.rapSeg((FS_COM.rapDe(G.rappels, 'r' + J.id) || {}).m)}` : `<p class="mini" style="margin-top:10px">${{ accord: tt('ds.draw_accord.accord_trouve_signera_ouverture', { prochainMercato: rp.offre && rp.offre.pre ? tt('ds.pre.quand') : prochainMercato() }), offre: ouvert ? tt('ds.draw_offre.offre_envoyee_reponse_semaine') : tt('ds.draw_offre.proposition_accord_envoyee_reponse'), avis: tt('ds.draw_avis.autre_avis_demande_reponse'), signe: tt('ds.draw_signe.signe'), refuse: tt('ds.draw_refuse.as_ecarte_joueur_sauras'), perdu: tt('ds.draw_perdu.choisi_autre_club') }[rp.etat]}</p>`}
      <div class="stick"><div class="row ngbt">
        ${rp.etat === 'neuf' ? `<button class="btn sec" id="rf">${tt('commun.VUES.ecarter')}</button><button class="btn" id="ng">${ouvert ? tt('ds.ficheRapport_draw.negocier') : tt('ds.ficheRapport_draw.chercher_accord')}</button>` : `<button class="btn sec" id="ok">${tt('commun.debug_innerHTML.fermer')}</button>`}</div></div>`);
    $('mx').onclick = fermer;
    if ($('ok')) $('ok').onclick = fermer;
    on('[data-mt]', d => voirMontage(rp, +d.mt));
    if ($('ng')) $('ng').onclick = () => { o.vue = 'nego'; draw(); $('ov').querySelector('.sheet, .modal, [class*=sheet]') && ($('ov').querySelector('.sheet, .modal, [class*=sheet]').scrollTop = 0); };
    if ($('rf')) $('rf').onclick = () => { rp.etat = 'refuse'; G.refuses.push(rp); fermer(); hub(); };
    if ($('gd')) $('gd').onclick = () => { rp.garde = !rp.garde; draw(); };
    on('[data-rapl]', d => { G.rappels = FS_COM.rapPoser(G.rappels, 'r' + J.id, { nom: nomc(J), poste: J.poste, age: J.age, club: J.club, val: valeur(J) }, +d.rapl, moisDS()); draw(); });
    if ($('av')) $('av').onclick = () => {
      const s2 = autres.find(s => !s.cibles.length) || autres[0];
      rp.etat = 'avis'; rp.second = s2.id; fermer(); hub();
    };
  };
  rp.offreDraft = o;
  draw();
}
function ficheCible(id) {
  CUR = () => ficheCible(id);
  const J = trouverJ(id), r = G.recherches.find(x => x.liste.includes(J)), v = G.vendus.find(x => x.J === J);
  if (v) { modal(`${FS_COM.carteJoueur(J, { cl: 'l nu', nom: `<h2>${esc(nomc(J))}</h2>`, meta: tt('ds.ficheCible_meta.ans_vendu_pour', { age: J.age, mv: mv(v.montant), x: J.club ? tt('ds.a_club', { club: esc(J.club) }) : '' }) })}<div class="stick"><button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`); $('ok').onclick = fermer; return; }
  const sc = G.scouts.find(x => x.cibles.some(c => c.J === J));
  modal(`<p class="kick" style="margin:0">${r ? tt('ds.ficheCible.liste_cellule_data') : tt('ds.ficheCible.joueur_suivi')}</p>${FS_COM.carteJoueur(J, { cl: 'l nu', nom: `<h2>${esc(nomc(J))}</h2>`, meta: tt('ds.ficheCible_meta.ans', { age: J.age, x: esc(J.club || '') }) })}
    <p class="mini">${tt('ds.ficheCible.ans_cote', { age: J.age, x: NOMPOSTE[J.poste], club: esc(J.club), nom: esc(LIGUES[J.lg].nom), mv: mv(J.cote != null ? J.cote : valeur(J)) })}</p>
    ${J.demande ? `<div class="row wrap" style="gap:8px;margin:2px 0 8px">${prixBadge(J.demande)}<span class="mini">${prixMot(J.demande)}</span></div>` : ''}
    ${FS_COM.panelStats(J, `<p class="mini" style="margin:6px 0 0">${tt('ds.ficheCible.aucun_rapport_scout_pour', { x: sc ? tt('ds.ficheCible.doit_aller_voir', { lienS: lienS(sc) }) : '' })}</p>`)}
    ${r && r.actif && !sc && !r.vus[J.id] ? `<div class="row wrap" style="gap:6px;margin-top:4px"><span class="mini" style="align-self:center">${tt('ds.ficheListe_draw.envoyer')}</span>${G.scouts.map(x => `<button class="chip" data-env="${x.id}">${esc(x.nom.split(' ')[0])}${x.zone === J.lg ? ' ★' : ''}</button>`).join('')}</div>` : ''}
    ${connBtn(J)}${(J.avisRes || []).map(y => `<p class="mini" style="margin:6px 0 0">«&nbsp;${esc(y.txt)}&nbsp;» <b>${esc(y.de)}</b></p>`).join('')}
    ${blocPoste(J.poste, J)}
    <div class="stick"><button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`);
  $('ok').onclick = fermer;
  on('#ov [data-env]', d => { G.scouts[+d.env].cibles.push({ rid: r.id, J }); ficheCible(id); });
}
/* l'entraîneur : ce qu'il veut, et ce qu'on commence à voir de sa vraie qualité */
function ficheCoach() {
  CUR = ficheCoach;
  const C = G.coach, onze = G.onze.length ? G.onze : composer(), n = G.resultats.length;
  const k = Math.min(1, n / 14), c = C.rep + (C.q - C.rep) * k, w = Math.max(0.5, 1.5 - n * 0.07);
  const pr = G.prono ? G.prono.r : null, r = rang();
  const lecture = n < 3 ? tt('ds.ficheCoach_lecture.trop_tot_pour_juger') : pr ? (r <= pr - 2 ? tt('ds.ficheCoach_lecture.equipe_joue_dessus_vaut') : r >= pr + 2 ? tt('ds.ficheCoach_lecture.equipe_joue_dessous_vaut') : tt('ds.ficheCoach_lecture.equipe_joue_peu_pres')) : '';
  const jeunes = G.squad.filter(J => J.age <= 23 && J.niv0 != null), prog = jeunes.length ? avg(jeunes.map(J => J.niv - J.niv0)) : 0;
  modal(`<div class="coachw" style="margin-top:28px"><div class="coachc" style="cursor:default"><span class="ava coachp" aria-hidden="true">${esc(C.nom.split(' ').map(x => x[0]).join(''))}<img class="ph" src="portraits/i/${phCoach(C)}" alt="" onerror="this.remove()"></span><span class="coachb"><span class="mini">${tt('commun.carnet_role.entraineur')}</span><h2 class="coachn" style="margin:0">${esc(C.nom)}<small>${tt('commun.carte.age', { age: C.age })}</small></h2><span class="coachs"><span class="tag gold">${PRINCIPES[C.pr].nom}</span><span>${coachSys(C)}</span></span><span class="coachm">«&nbsp;${esc(C.mot)}&nbsp;»</span></span></div></div>
    <p class="mini">${tt('ds.ficheCoach.prefere_par_an', { caractere: C.caractere, x: C.pref === 'aucune' ? tt('ds.draw_html.meilleur_quel_soit_age') : tt(C.pref === 'jeunes' ? 'ds.pref.jeunes' : 'ds.pref.confirmes'), mv: mv(C.sal) })}</p>
    <div class="grid2" style="margin:10px 0"><div class="metric"><b>${starsH(C.rep, C.rep)}</b><span>${tt('commun.VUES_innerHTML.reputation')}</span></div><div class="metric"><b>${starsH(clamp(c - w, 0, 5), clamp(c + w, 0, 5))}</b><span>${tt('ds.ficheCoach.vraie_qualite_apres_vois')}</span></div></div>
    <p class="mini">${tt('ds.ficheCoach.relation_avec_lui', { lecture, x2: n >= 3 && jeunes.length ? ` ${tt('ds.ficheCoach.jeunes', { x: prog >= 1 ? tt('ds.ficheCoach.progressent_bien_avec_lui') : prog >= 0.3 ? tt('ds.ficheCoach.progressent_peu') : tt('ds.ficheCoach.progressent') })}` : '', toLowerCase: tt.min(CLIMAT[3][2][climIdx(G.rel)]) })}</p>
    <div class="sh"><h2 class="h2" style="font-size:20px">${PRINCIPES[C.pr].nom} · ${C.sys}</h2></div>
    <p class="mini" style="margin:-4px 0 8px">${PRINCIPES[C.pr].desc}</p><p class="mini" style="margin:0 0 8px">${(fx => tt('ds.ongletEffectif_equil.adequation_jeu_cohesion_moral', { pct: pct(fx.A - 1), pct2: pct(fx.C - 1), pct3: pct(fx.M - 1) }))(facteurs())}</p>
    ${planHtml(C, onze)}
    <p class="hand" style="margin-top:10px">«&nbsp;${esc(C.mot)}&nbsp;»</p>
    <div class="stick"><p class="mini" style="margin:0 0 6px;text-align:center">${tt('ds.coach.indemnites')} : <b>${mv(C.sal * 0.8)}</b></p><div class="row duo"><button class="btn sec" id="rcd" ${G.recadre === G.step ? 'disabled' : ''}>${G.recadre === G.step ? tt('ds.coach.recadre_fait') : tt('ds.coach.recadrer')}</button><button class="btn warn" id="rnv">${tt('ds.coach.renvoyer')}</button></div></div>`);
  // 08/12 nuit : le DS peut remettre l'entraîneur en cause (une fois par semaine) ou le renvoyer à tout moment (indemnités = 80 % d'un an de salaire)
  $('rcd').onclick = () => { G.recadre = G.step; P('rel', -12); G.pousse = (G.pousse || 0) + 0.008; log(tt('ds.coach.log_recadre', { nom: C.nom }), 'neg'); ficheCoach(); };
  $('rnv').onclick = () => { fermer(); renvoyer(); suite(); };
}
function ficheOffre(id) {
  CUR = () => ficheOffre(id);
  const of = G.offres.find(o => o.id === id), J = of.J;
  const titu = G.onze.some(o => o.J === J);
  modal(`${FS_COM.carteJoueur(J, { cl: 'l nu', nom: `<h2>${tt('ds.ficheOffre_nom.veut', { club: esc(of.club), lienJ: lienJ(J) })}</h2>`, meta: tt('commun.ligneCand_meta.ans', { age: J.age }) })}
    <p class="mini">${tt('ds.ficheOffre.ans_niveau_cote_contrat', { age: J.age, x: NOMPOSTE[J.poste], pal: pal(vu(J)), mv: mv(valeur(J)), contrat: J.contrat })}</p>
    <div class="metric" style="margin:10px 0"><b>${mv(of.montant)}</b><span>${tt('ds.ficheOffre.offre', { x2: of.relance ? tt('ds.ficheOffre.relevee') : tt('ds.ficheOffre.recue') })}</span></div>
    <div class="labels">${tagsJ(J)}</div>
    <p class="mini" style="margin-top:8px">${[titu ? tt('ds.ficheOffre.titulaire_entraineur_sera_content') : '', J.cadre ? tt('ds.ficheOffre.cadre_vestiaire_sentira') : '', J.chouchou ? tt('ds.ficheOffre.chouchou_public_supporters_vont') : '', G.profil === 'comptable' ? '' : ''].filter(Boolean).join(' ') || tt('ds.ficheOffre.titulaire_indispensable')}</p>
    ${blocPoste(J.poste, J)}
    <div class="seg c2" style="margin-top:8px"><button id="it" class="${of.it ? 'on' : ''}">${tt('ds.ficheOffre.garder_20_revente_offre')}</button></div>
    <div class="stick"><div class="row wrap"><button class="btn sm sec" id="rf">${tt('ds.ficheOffre.refuser')}</button>${of.relance ? '' : `<button class="btn sm sec" id="rl">${tt('ds.ficheOffre.demander_plus')}</button>`}<button class="btn sm warn" id="ac">${tt('ds.ficheOffre.vendre')}</button></div></div>`);
  $('it').onclick = () => { of.it = !of.it; ficheOffre(id); };
  $('rf').onclick = () => { G.offres = G.offres.filter(o => o !== of); if (J.age <= 23 && !J.enVente) J.moral -= 5; fermer(); hub(); };
  if ($('rl')) $('rl').onclick = () => { of.relance = true; if (rnd() < 0.55) { of.montant *= 1.15; log(tt('ds.log.releve_son_offre', { a: of.club, b: nomc(J) })); } else { G.offres = G.offres.filter(o => o !== of); log(tt('ds.log.se_retire_du_dossier', { a: of.club, b: nomc(J) }), 'neg'); } fermer(); hub(); };
  $('ac').onclick = () => { G.offres = G.offres.filter(o => o !== of); const m = of.montant * (of.it ? 0.9 : 1); vendre(J, m, of.it, of.club); log(tt('ds.log.vendu', { nom: nomc(J), club: of.club, mv: mv(m), x: G.profil === 'comptable' ? ' ' + tt('ds.ficheOffre_onclick.president_garde_moitie_pour') : '' }), 'pos'); fermer(); hub(); };
}
/* bilan : un joueur = sa carte, son vrai niveau (une rangée), le prix payé, puis une ligne par scout (estimation, juste ou pas). Aucune phrase. */
function blocVraiNiveau(J, avis, prix) {
  const L = (avis || []).filter(a => a && a.est != null && G.scouts[a.sid]);
  return `<div class="bvn">${FS_COM.carteJoueur(J, { cl: 'nu', est: false, tuiles: false, prix: null, attrs: trouverJ(J.id) ? `data-j="${J.id}"` : '' })}
    <div class="cmc fniv"><div class="fnl"><span>${tt('ds.voirVerdict.vrai_niveau')}</span>${pal(J.niv)}${prix != null ? `<b class="bvp">${mv(prix)}</b>` : ''}</div></div>
    ${L.length ? `<div class="bvsc">${L.map(a => { const s = G.scouts[a.sid], e = a.est - J.niv, ok = Math.abs(e) <= 3; return `<div class="bvs"><span class="ava vsa">${esc(s.nom[0])}${FS_IMG(scoutC(s))}</span><b>${esc(s.nom)}</b><span class="bvv ${ok ? 'ok' : Math.abs(e) <= 6 ? 'z' : 'ko'}">${ok ? '✓ ' + tt('ds.bilan.juste') : '✗ ' + (e > 0 ? tt('ds.bilan.trop_haut') : tt('ds.bilan.trop_bas'))}</span><span class="bve">${estTxt(a)}</span></div>`; }).join('')}</div>` : `<p class="mini">${tt('commun.VUES_innerHTML.sans_rapport')}</p>`}</div>`;
}
function voirVerdict(i) {
  CUR = () => voirVerdict(i);
  const v = G.verdicts[i], J = v.J;
  // une petite carte : le joueur, son vrai niveau, une ligne par scout (juste ou pas), sans texte autour
  modal(`<div class="fhead">${FS_COM.carteJoueur(J, { cl: 'l', est: false, tuiles: false })}</div>
    <div class="cmc fniv"><div class="fnl"><span>${tt('ds.voirVerdict.vrai_niveau')}</span>${pal(J.verdict)}</div></div>
    <div class="vsc">${v.lignes.map(l => `<div class="vsl"><span class="ava vsa">${esc(l.s.nom[0])}${FS_IMG(scoutC(l.s))}</span><b>${esc(l.s.nom)}</b><span class="vse">${pal(l.e + J.verdict)}</span><span class="dl ${ecartC(l.e)}">${ecartTxt(l.e)}</span></div>`).join('')}</div>
    <div class="stick"><button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`);
  $('ok').onclick = fermer;
}
/* ---------- le monde : les autres championnats, le palmarès, les transferts ailleurs ---------- */
// un joueur du monde n'a pas de fiche : son nom se tire de sa nationalité et de son numéro, toujours le même
const nomMonde = (id, nat) => FS_COM.nomMonde(id, nat, NATS);
const ligneTransfert = t => `<div class="e"><span class="x">${esc(nomMonde(t.id, t.nat))}<small>${tt('commun.ans', { age: t.age })} · ${FS_COM.pc(t.poste)} · ${esc(t.de)} → <b>${esc(t.vers)}</b></small></span><b style="white-space:nowrap">${mv(t.prix)}</b></div>`;
function ficheMonde(lg0) {
  if (!G.monde) return;
  CUR = () => ficheMonde(lg0);
  const lg = lg0 || G.D.lg, nous = lg === G.D.lg && !G.mondeBilan;
  const fin = G.mondeBilan && G.mondeBilan.classements[lg];
  const T = nous ? classement().map(t => ({ ...t })) : fin ? fin.map(([nom, pts, d]) => ({ nom, pts, j: (fin.length - 1) * 2, bp: d, bc: 0 })) : MONDE.classement(G.monde, lg);
  const L = MONDE.LIGUES[lg], n = T.length, hist = G.monde.hist.filter(b => b.classements[lg]).reverse();
  const Z = FS_COM.zonesDe(lg, n), zone = i => Z[i] ? 'z-' + Z[i] : '';
  modal(`<p class="kick" style="margin:0">${tt('ds.ficheMonde.monde_saison', { x: esc(fin ? G.mondeBilan.lab : MONDE.anneeLg(G.monde, lg)) })}</p><h2 style="margin-top:2px">${esc(L.nom)}</h2>
    <div class="row wrap" style="gap:6px;margin:6px 0 6px">${MONDE.PAYS.map(([p, nm]) => `<button class="chip" data-lgm="${MONDE.ORDRE.find(k => MONDE.LIGUES[k].pays === p)}" style="min-height:34px;padding:4px 10px;font-size:13px;${p === L.pays ? 'background:var(--green);color:#102a1f' : ''}">${esc(nm)}</button>`).join('')}</div>
    <div class="row wrap" style="gap:6px;margin:0 0 10px">${MONDE.ORDRE.filter(k => MONDE.LIGUES[k].pays === L.pays).map(k => `<button class="chip" data-lgm="${k}" style="min-height:34px;padding:4px 10px;font-size:13px;${k === lg ? 'background:var(--amber,#e9b44c);color:#102a1f' : ''}">${esc(MONDE.LIGUES[k].nom)}</button>`).join('')}</div>
    <div class="panel scroll"><table><tr><th>#</th><th>${tt('commun.th_club')}</th><th class="n">${tt('commun.th_j')}</th><th class="n">${tt('commun.ficheClassement_innerHTM.diff')}</th><th class="n">${tt('commun.ficheClassement_innerHTM.pts')}</th></tr>
    ${T.map((t, i) => `<tr class="${zone(i)}" style="${t.us || t.nom === G.club.nom ? 'color:var(--green);font-weight:800' : ''}"><td>${i + 1}</td><td>${esc(t.nom)}</td><td class="n">${t.j}</td><td class="n">${t.bp - t.bc > 0 ? '+' : ''}${t.bp - t.bc}</td><td class="n">${t.pts}</td></tr>`).join('')}</table>
    ${FS_COM.legendeZones(Z)}</div>
    ${fin ? '' : `<div class="sh"><h2 class="h2" style="font-size:20px">${tt('club.buteurs_titre')}</h2></div>${FS_COM.buteursHtml(G.monde, lg, { nous: G.club.nom, nom: (k, j) => { const s = String(k); if (s[0] === 'd') { const J = G.squad.find(x => x.id === +s.slice(1)); return J ? J.nom : null; } return j ? nomMonde(j[0], j[5]) : null; }, club: k => String(k)[0] === 'd' ? G.club.nom : null })}`}
    ${hist.length ? `<div class="sh"><h2 class="h2" style="font-size:20px">${tt('ds.ficheMonde.palmares')}</h2></div><div class="panel lines">${hist.slice(0, 10).map(b => `<div class="e"><span class="d">${esc(b.lab)}</span><span class="x">${esc(b.champions[lg])}<small>${b.montees.filter(x => x.vers === L.nom).map(x => '↑ ' + esc(x.nom)).concat(b.descentes.filter(x => x.de === L.nom).map(x => '↓ ' + esc(x.nom))).join(' · ')}</small></span></div>`).join('')}</div>` : ''}
    ${(G.monde.transfertsH || []).length ? `<div class="sh"><h2 class="h2" style="font-size:20px">${tt('ds.ficheMonde.gros_transferts_hiver')}</h2></div><div class="panel lines">${G.monde.transfertsH.slice(0, 8).map(ligneTransfert).join('')}</div>` : ''}
    ${G.monde.transferts.length ? `<div class="sh"><h2 class="h2" style="font-size:20px">${tt('ds.ficheMonde.gros_transferts_ete')}</h2></div><div class="panel lines">${G.monde.transferts.slice(0, 8).map(ligneTransfert).join('')}</div>` : ''}
    <div class="stick"><button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`);
  $('ok').onclick = fermer;
  on('#ov [data-lgm]', d => ficheMonde(d.lgm));
}
// la fin de la saison, pour tout le monde : montées, descentes, argent, joueurs qui vieillissent, marché
function mondeFinSaison() {
  if (!G.monde || G.mondeBilan) return G.mondeBilan;
  MONDE.imposer(G.monde, G.D.lg, classement());
  jouerCoupesDS(330);
  G.mondeBilan = MONDE.finSaison(G.monde, { nous: { nom: G.club.nom, f: forceEffectif() - (G.cale || 0) } });
  syncLigues();
  return G.mondeBilan;
}
function blocMondeBilan() {
  const b = mondeFinSaison(); if (!b) return '';
  const nom = G.club.nom, L = MONDE.LIGUES[G.D.lg];
  const m = b.montees.find(x => x.nom === nom), d = b.descentes.find(x => x.nom === nom), br = b.barrages.find(x => x.haut === nom || x.bas === nom);
  const pays = MONDE.ORDRE.filter(k => MONDE.LIGUES[k].pays === L.pays).map(k => MONDE.LIGUES[k].nom);
  const chez = x => pays.includes(x.vers) || pays.includes(x.de);
  return `<div class="sh"><h2 class="h2">${tt('ds.blocMondeBilan.monde_continue')}</h2></div>
    <div class="panel"><b>${m ? tt('ds.blocMondeBilan.monte', { x: esc(G.club.court || nom), vers: esc(m.vers) }) : d ? tt('ds.blocMondeBilan.descend', { x: esc(G.club.court || nom), vers: esc(d.vers) }) : tt('ds.blocMondeBilan.reste', { x: esc(G.club.court || nom), nom: esc(L.nom) })}</b>
      ${br ? `<p class="mini" style="margin:4px 0 0">${tt('commun.blocMondeScout.barrage_emporte', { haut: esc(br.haut), bas: esc(br.bas), score: esc(br.score), gagnant: esc(br.gagnant) })}</p>` : ''}
      <div class="lines" style="margin-top:6px">${b.montees.filter(chez).map(x => `<div class="e"><span class="x"><b class="pos">↑</b> ${esc(x.nom)}<small>${esc(x.de)} → ${esc(x.vers)}</small></span></div>`).join('')}${b.descentes.filter(chez).map(x => `<div class="e"><span class="x"><b class="neg">↓</b> ${esc(x.nom)}<small>${esc(x.de)} → ${esc(x.vers)}</small></span></div>`).join('')}</div></div>
    <div class="panel"><b>${tt('ds.blocMondeBilan.champions', { lab: esc(b.lab) })}<div class="lines" style="margin-top:4px">${MONDE.ORDRE.filter(k => b.champions[k]).map(k => `<div class="e"><span class="d" style="flex:0 1 55%;white-space:normal">${esc(MONDE.LIGUES[k].nom)}</span><span class="x" style="min-width:0;overflow-wrap:anywhere">${esc(b.champions[k])}</span></div>`).join('')}</div></div>
    ${G.monde.transferts.length ? `<div class="panel"><b>${tt('ds.blocMondeBilan.ete_commence_gros_transferts')}<div class="lines" style="margin-top:4px">${G.monde.transferts.slice(0, 5).map(ligneTransfert).join('')}</div></div>` : ''}
    <button class="tile" data-monde="1"><span class="grow"><span class="lab">${tt('ds.blocMondeBilan.tous_championnats')}</span><span class="meta">${tt('ds.blocMondeBilan.classements_palmares_transferts')}</span></span><span class="chev">›</span></button>`;
}
function voirPourquoi(pq) {
  const P = pq || G.lastPourquoi;
  modal(`<h2>${tt('ds.voirPourquoi.pourquoi_ces_resultats')}</h2><p class="mini">${tt('ds.voirPourquoi.points_sur', { pts: P.pts, x: P.rs.length * 3 })}</p>
    <div class="lines">${P.lignes.map(l => `<div class="e"><span class="x"><b>${l.k}</b><small>${esc(l.txt)}</small></span><span class="dl ${l.d > 0.004 ? 'p' : l.d < -0.004 ? 'm' : 'z'}">${l.v}</span></div>`).join('')}</div>
    <p class="mini" style="margin-top:8px">${tt('ds.voirPourquoi.reste_travail_entraineur_hasard')}</p>
    <div class="stick"><button class="btn" id="ok">${tt('commun.debug_innerHTML.fermer')}</button></div>`);
  $('ok').onclick = fermer;
}

/* ---------- le temps qui avance ---------- */
const QUEUE = [];

/* ---------- sauvegarde de la partie ---------- */
// Une partie est un graphe : un même joueur est dans l'effectif, le onze, les rapports, les listes.
// On numérote chaque objet à sa première rencontre, puis on écrit une référence.
// Bibliothèque commune aux deux rôles (window.FS_SAVE). Plusieurs carrières en parallèle : chaque partie a son emplacement
// (« scout-xxxx », « ds-xxxx » ; « scout » et « ds » = anciennes sauvegardes, toujours lues). slot(rôle) = la partie en cours.
const FS_SAVE = (() => {
  function pack(root, spec) {
    const ids = new Map(); let n = 0;
    const enc = x => {
      if (typeof x === 'function') return undefined;
      if (typeof x === 'number') return isFinite(x) ? x : { $n: String(x) };
      if (x === null || typeof x !== 'object') return x;
      if (spec && spec.has(x)) return { $k: spec.get(x) };
      if (ids.has(x)) return { $r: ids.get(x) };
      const id = ++n; ids.set(x, id);
      if (Array.isArray(x)) return { $a: id, v: x.map(v => { const e = enc(v); return e === undefined ? null : e; }) };
      const o = { $o: id };
      for (const k of Object.keys(x)) { const e = enc(x[k]); if (e !== undefined) o[k] = e; }
      return o;
    };
    return enc(root);
  }
  function unpack(data, spec) {
    const objs = [];
    const dec = x => {
      if (x === null || typeof x !== 'object') return x;
      if ('$r' in x) return objs[x.$r];
      if ('$k' in x) return spec[x.$k];
      if ('$n' in x) return Number(x.$n);
      if ('$a' in x) { const a = []; objs[x.$a] = a; for (const v of x.v) a.push(dec(v)); return a; }
      const o = {}; objs[x.$o] = o;
      for (const k of Object.keys(x)) if (k !== '$o') o[k] = dec(x[k]);
      return o;
    };
    return dec(data);
  }
  // stockage : la base de l'artifact (privée à chaque personne), sinon le navigateur
  let col0 = null;
  const col = () => col0 || (col0 = (async () => {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return null;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return null;
      const id = await user.id();
      return id ? db.collection('data/users/' + id) : null;
    } catch (e) { return null; }
  })());
  async function gz(str) {
    if (typeof CompressionStream === 'undefined') return { z: 0, s: str };
    const buf = await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    const b = new Uint8Array(buf); let bin = '';
    for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return { z: 1, s: btoa(bin) };
  }
  async function ungz(z, s) {
    if (!z) return s;
    const bin = atob(s), b = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  const PART = 180000, V = 1, file = {};
  const RX = /^(scout|ds)(-[a-z0-9]{1,12})?$/, roleDe = nom => (RX.exec(nom) || [])[1] || null;
  const slots = { scout: 'scout', ds: 'ds' };
  const slot = role => slots[role] || role;
  const cible = nom => (nom === 'scout' || nom === 'ds') ? slot(nom) : nom;
  // 10/12 : chaque partie lancée a un IDENTIFIANT UNIQUE (pid), créé au départ et gardé quoi qu'il arrive (changement de club, de métier…).
  // L'emplacement d'une partie = « métier-pid » : un changement de club réécrit au même endroit, un changement de métier efface l'autre métier du même pid.
  const idPartie = () => (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)).slice(-12);
  const pidDe = nom => { const r = RX.exec(nom || ''); return r ? (r[2] ? r[2].slice(1) : nom) : null; };
  const nouveau = (role, pid) => joue(slots[role] = role + '-' + (pid || idPartie()));
  const choisir = (role, nom) => { if (roleDe(nom) === role) joue(slots[role] = nom); };
  // serveur Cloudflare du jeu (js/serveur.js) : connexion Google, sauvegarde en ligne, statistiques. Sans réseau, tout reste sur l'appareil et part ensuite.
  const SRV = window.FS_SRV, etat = SRV.etat;
  const appareil = () => {
    try {
      let a = localStorage.getItem('footscout-appareil');
      if (!a) { a = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/[^\w-]/g, ''); localStorage.setItem('footscout-appareil', a); }
      return a;
    } catch (e) { return null; }
  };
  const envoyer = (adr, corps) => SRV.appel(adr, { methode: 'POST', corps, garder: true }).catch(() => null);
  // 28/12 : signe de présence pour le journal de l'admin (joueurs connectés seulement) : au départ, à chaque changement de partie, puis chaque minute.
  // On ne compte que le temps devant l'écran : page visible, et un geste dans les 5 dernières minutes.
  let ouverte = null, secondes = 0, tic = Date.now(), geste = tic, envoi = Promise.resolve();
  const compter = () => {
    const t = Date.now(), d = (t - tic) / 1000; tic = t;
    if (document.visibilityState !== 'hidden' && t - geste < 300000) secondes += Math.max(0, Math.min(d, 15)); // plus de 15 s sans tic : l'appareil dormait
  };
  function presence() {
    compter();
    const s = Math.round(secondes), nom = ouverte; secondes = 0;
    envoi = envoi.then(async () => {
      const e = await SRV.qui(); if (!e || !e.connecte) return;
      let club = null; try { club = JSON.parse(localStorage.getItem('footscout-' + nom + '-meta')).club; } catch (x) { /* pas encore sauvegardée */ }
      const r = !e.horsLigne && await envoyer('/api/presence', { secondes: s, nom, club, plateforme: window.Capacitor ? 'apk' : 'web' });
      if (!r && (s || nom)) SRV.noter(s, nom, club); // sans internet : gardé sur l'appareil, envoyé au retour du réseau
    }).catch(() => null);
  }
  // la partie ouverte : « scout-xxxx », « ds-xxxx », « stage », ou null (accueil)
  function joue(nom) { nom = nom || null; if (nom !== ouverte) { presence(); ouverte = nom; presence(); } return nom; }
  SRV.qui().then(e => {
    if (!e || !e.connecte) return;
    presence();
    for (const g of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(g, () => { compter(); geste = Date.now(); }, { passive: true, capture: true });
    let n = 0; setInterval(() => { compter(); if (++n % 6 === 0 && secondes >= 1) presence(); }, 10000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { const t = Date.now(); if (t - geste < 300000) secondes += Math.max(0, Math.min((t - tic) / 1000, 15)); tic = t; } else { tic = geste = Date.now(); } presence(); });
  });
  const dernStat = {};
  async function stat(nom, pk) {
    nom = roleDe(nom); if (!nom) return;
    const now = Date.now(); if (dernStat[nom] && now - dernStat[nom] < 30000) return;
    dernStat[nom] = now;
    const e = await etat(); const a = appareil(); if (!e || !a) return;
    envoyer('/api/stat', { appareil: a, role: nom, club: pk.club || null, lab: pk.lab || null, plateforme: window.Capacitor ? 'apk' : 'web' });
  }
  async function erreur(message) {
    const e = await etat(); if (!e) return;
    envoyer('/api/erreur', { appareil: appareil(), message: String(message || '').slice(0, 400), ecran: ((document.querySelector('#main .hd') || {}).textContent || '').slice(0, 200), version: window.Capacitor ? 'apk' : 'web' });
  }
  // ---- la partie en ligne. Pour chaque partie, « footscout-<nom>-srv » dit où elle en est : { u: compte, b: version connue du serveur,
  // t: versions envoyées sans réponse, c: version du serveur qui contredit la nôtre (jouée aussi sur un autre appareil : on demandera laquelle garder) }
  const suiviDe = nom => SRV.lireJ('footscout-' + nom + '-srv', {}), suivre = (nom, R) => SRV.ecrireJ('footscout-' + nom + '-srv', R);
  const metaDe = nom => SRV.lireJ('footscout-' + nom + '-meta', null);
  async function ecrireSrv(nom, pk, force) {
    const e = await etat(); if (!e || !e.connecte) return false;
    const u = e.connecte.email; let R = suiviDe(nom);
    if ((R.u && R.u !== u) || (R.c && !force)) return false; // la partie d'un autre compte, ou un choix à faire d'abord
    const { z, s } = await gz(pk.s);
    let base = nom === 'reseau' ? null : force ? R.c : R.b;
    for (let essai = 0; essai < 2; essai++) {
      const avant = R.t || [];
      suivre(nom, R = { ...R, u, t: avant.concat(pk.at).slice(-30) });
      const r = await SRV.appel('/api/partie/' + nom, { methode: 'PUT', delai: 60000, corps: { at: pk.at, club: pk.club || null, lab: pk.lab || null, z, s, ...(base ? { base } : {}) } });
      if (r.ok) { suivre(nom, { u, b: pk.at }); return true; }
      if (r.status !== 409) return false;
      const d = await r.json().catch(() => null), la = d && d.plusRecente; if (!la) return false;
      if (base && avant.includes(la)) { base = R.b = la; continue; } // c'est notre envoi précédent, dont la réponse s'était perdue
      suivre(nom, base ? { ...R, c: la } : { ...R, r: pk.at }); return false; // r : version refusée (plus ancienne), ne pas la renvoyer
    }
    return false;
  }
  async function lireSrv(nom) {
    const e = await etat(); if (!e || !e.connecte) return null;
    const r = await SRV.appel('/api/partie/' + nom);
    if (!r.ok) return null;
    const { partie: p } = await r.json();
    return p ? { at: p.at, club: p.club, lab: p.lab, s: await ungz(p.z, p.s), srv: 1 } : null;
  }
  // ---- la partie sur l'appareil : le contenu dans localStorage (écrit tout de suite, même si l'appli est fermée) ET sur le disque (IndexedDB) ;
  // localStorage ne garde que la partie en cours : il est trop petit pour en tenir plus de quatre
  const K = nom => 'footscout-' + nom + '-partie';
  function poser(nom, pk) {
    const autres = () => { for (const k of Object.keys(localStorage)) { const r = /^footscout-(.+)-partie$/.exec(k), m = r && r[1] !== nom && r[1] !== 'reseau' && metaDe(r[1]); if (m && m.d === m.at) localStorage.removeItem(k); } };
    const meta = JSON.stringify({ at: pk.at, club: pk.club, lab: pk.lab, carr: pk.carr || 0, pid: pidDe(nom) });
    try {
      autres();
      try { localStorage.setItem('footscout-' + nom + '-meta', meta); } catch (e) { localStorage.removeItem(K(nom)); localStorage.setItem('footscout-' + nom + '-meta', meta); }
      const t = JSON.stringify({ at: pk.at, s: pk.s, club: pk.club, lab: pk.lab, carr: pk.carr });
      try { localStorage.setItem(K(nom), t); } catch (e) { localStorage.removeItem(K(nom)); } // plein : la copie du disque suffit
    } catch (e) { /* pas de stockage local ici */ }
    return SRV.disque.ecrire(nom, { at: pk.at, s: pk.s, club: pk.club, lab: pk.lab, carr: pk.carr }).then(ok => { const m = ok && metaDe(nom); if (m && m.at === pk.at) SRV.ecrireJ('footscout-' + nom + '-meta', { ...m, d: pk.at }); return ok; });
  }
  // la carrière (parcours, réputation, clubs) voyage avec la partie, dans « cmc » : sinon, sur un autre appareil, la fin de saison ne la trouverait pas
  const avecCarriere = (nom, pk) => {
    if (!pk.carr) return;
    const pid = pidDe(nom), c0 = SRV.lireJ('cm-carriere', null), C = c0 && c0.pid === pid ? { ...c0 } : SRV.lireJ('cm-carr-' + pid, null); if (!C) return;
    delete C.aEffacer; pk.s = pk.s.replace(/}$/, () => ',"cmc":' + JSON.stringify(C) + '}');
  };
  // une version venue du compte : posée sur l'appareil, avec sa carrière
  async function recevoir(nom, pk, u) {
    let C = null; try { C = JSON.parse(pk.s).cmc || null; } catch (e) { C = null; }
    const pid = pidDe(nom), c0 = SRV.lireJ('cm-carriere', null);
    if (C) { SRV.ecrireJ('cm-carr-' + pid, C); if (c0 && c0.pid === pid) SRV.ecrireJ('cm-carriere', C); }
    await poser(nom, { ...pk, carr: C ? 1 : (metaDe(nom) || {}).carr || 0 }); suivre(nom, { u, b: pk.at });
  }
  async function contenu(nom) {
    const a = SRV.lireJ(K(nom), null), m = metaDe(nom);
    if (a && a.s && (!m || a.at >= m.at)) return a;
    const b = await SRV.disque.lire(nom);
    return a && a.s && (!b || a.at >= b.at) ? a : b;
  }
  // une écriture en ligne à la fois par partie, seule la plus récente en attente
  function enFile(nom, pk, force) {
    const f = file[nom] || (file[nom] = { en: null, suiv: null });
    f.suiv = { pk, force: !!(force || (f.suiv && f.suiv.force)) };
    if (f.en) return f.en;
    return f.en = (async () => {
      while (f.suiv) { const x = f.suiv; f.suiv = null; try { await ecrireDb(nom, x.pk, x.force); } catch (e) { console.warn('sauvegarde en ligne impossible', e && e.code); } }
      f.en = null;
    })();
  }
  // ---- les parties effacées sans réseau : l'ordre part au retour d'internet (sinon elles reviendraient)
  const SUPPR = 'cm-supprimees', supprimees = () => SRV.lireJ(SUPPR, []), majSuppr = L => SRV.ecrireJ(SUPPR, L.length ? L : null);
  async function supprimerSrv(nom) {
    const e = await etat(); if (!e || !e.connecte) return;
    const r = await SRV.appel('/api/partie/' + nom, { methode: 'DELETE' });
    if (r.ok) majSuppr(supprimees().filter(x => x.nom !== nom || x.u !== e.connecte.email));
  }
  // ---- au retour du réseau : tout ce qui attend sur l'appareil part en ligne ; l'appli rapporte aussi les parties du compte, pour les jouer sans internet
  const aEnvoyer = (x, u) => { const R = suiviDe(x.nom); return R.u === u && !R.c && R.b !== x.at && R.r !== x.at; };
  let sync0 = null;
  const synchro = () => sync0 || (sync0 = (async () => {
    const e = await etat(); if (!e || !e.connecte) return;
    const u = e.connecte.email;
    for (const x of supprimees()) if (x.u === u) await supprimerSrv(x.nom);
    for (const x of listeLocale()) if (aEnvoyer(x, u) && !(file[x.nom] && file[x.nom].en)) { const pk = await contenu(x.nom); if (pk) await enFile(x.nom, pk); }
    await SRV.envoyerJournal(u);
    if (!SRV.APPLI) return;
    const r = await SRV.appel('/api/parties'), L = r.ok ? (await r.json()).parties || [] : [], perdues = supprimees();
    for (const p of L.slice(0, 10)) {
      const m = metaDe(p.nom), R = suiviDe(p.nom);
      if (!roleDe(p.nom) || p.nom === ouverte || (m && (m.at === p.at || R.b !== m.at)) || perdues.some(x => x.nom === p.nom)) continue;
      const pk = await lireSrv(p.nom), m2 = metaDe(p.nom);
      if (pk && p.nom !== ouverte && (m2 && m2.at) === (m && m.at)) { await recevoir(p.nom, pk, u); if ((metaDe(p.nom) || {}).d) localStorage.removeItem(K(p.nom)); }
    }
  })().catch(e => console.warn('synchronisation', e && e.message)).finally(() => { sync0 = null; }));
  const enAttente = () => { const s = SRV.souvenir(); return !!s && (supprimees().some(x => x.u === s.email) || SRV.lireJ('cm-journal', []).length > 0 || listeLocale().some(x => aEnvoyer(x, s.email))); };
  async function reveil() {
    if (SRV.absent || !SRV.possible() || document.visibilityState === 'hidden' || !SRV.souvenir()) return;
    const e = await etat(); if (!e || !SRV.joignable) await etat(true);
    if (!e || !SRV.joignable || enAttente()) await synchro();
  }
  addEventListener('online', () => setTimeout(reveil, 1000));
  document.addEventListener('visibilitychange', reveil);
  setInterval(reveil, 60000);
  // au lancement : les parties d'avant le 28/12 (seulement dans localStorage) sont copiées sur le disque, puis on synchronise
  setTimeout(async () => { for (const x of listeLocale()) { const m = metaDe(x.nom), pk = m && m.d !== m.at && SRV.lireJ(K(x.nom), null); if (pk && await SRV.disque.ecrire(x.nom, pk)) { const m2 = metaDe(x.nom); if (m2 && m2.at === pk.at) SRV.ecrireJ('footscout-' + x.nom + '-meta', { ...m2, d: pk.at }); } } synchro(); }, 1500);
  async function ecrireDb(nom, pk, force) {
    try { await ecrireSrv(nom, pk, force); } catch (e) { console.warn('sauvegarde sur le serveur impossible', e); }
    const c = await col(); if (!c) return;
    const { z, s: data } = await gz(pk.s);
    const n = Math.max(1, Math.ceil(data.length / PART));
    for (let i = 0; i < n; i++) await c.doc(nom + '-part-' + i).set({ s: data.slice(i * PART, (i + 1) * PART) });
    await c.doc(nom + '-partie').set({ v: V, at: pk.at, n, z, club: pk.club, lab: pk.lab });
  }
  // pk = { s: texte, club, lab }
  function sauver(nom, pk) {
    nom = cible(nom);
    pk.at = Math.max(Date.now(), ((metaDe(nom) || {}).at || 0) + 1); FS_RETRAD.noter(tt.langue); // toujours plus récente que la précédente, même si l'heure du téléphone a reculé
    const s = SRV.souvenir(), R = suiviDe(nom); if (s && !R.u) suivre(nom, { ...R, u: s.email });
    if (supprimees().some(x => x.nom === nom)) majSuppr(supprimees().filter(x => x.nom !== nom));
    avecCarriere(nom, pk); poser(nom, pk);
    stat(nom, pk);
    // 20/12 : carrière qui change de métier : l'ancien emplacement part seulement maintenant, une fois le nouveau sauvé
    try { const C = JSON.parse(localStorage.getItem('cm-carriere') || 'null'); if (C && C.aEffacer && C.slot === nom && C.aEffacer !== nom) { const a = C.aEffacer; delete C.aEffacer; const t = JSON.stringify(C); localStorage.setItem('cm-carriere', t); if (C.pid) localStorage.setItem('cm-carr-' + C.pid, t); effacer(a); } } catch (e) { /* rien à effacer */ }
    enFile(nom, pk);
  }
  // demander(ici, ailleurs) → 'ici' ou 'ailleurs' : la partie a avancé sur deux appareils, le joueur choisit
  async function lire(nom, demander) {
    nom = cible(nom);
    const loc = await contenu(nom); let R = suiviDe(nom);
    let dist = null;
    try {
      const c = await Promise.race([col(), new Promise(r => setTimeout(() => r(null), loc ? 1200 : 10000))]);
      if (c) {
        const m = await c.doc(nom + '-partie').get();
        const md = m.exists ? m.data() : null;
        if (md && md.v === V && (!loc || md.at > loc.at)) {
          let data = '';
          for (let i = 0; i < md.n; i++) { const x = await c.doc(nom + '-part-' + i).get(); data += x.exists ? x.data().s : ''; }
          dist = { at: md.at, club: md.club, lab: md.lab, s: await ungz(md.z, data) };
        }
      }
    } catch (e) { dist = null; }
    let srv = null;
    try { srv = await Promise.race([lireSrv(nom), new Promise(r => setTimeout(() => r(null), loc && !R.c ? 1500 : 10000))]); } catch (e) { srv = null; }
    // la version de l'appareil et celle du serveur : une seule a avancé → c'est elle ; les deux → le joueur choisit ; sinon la plus récente
    let choix = null; R = suiviDe(nom);
    if (loc && srv && srv.at !== loc.at && R.b && nom !== 'reseau') {
      const ailleurs = srv.at !== R.b && !(R.t || []).includes(srv.at);
      choix = !ailleurs ? loc : loc.at === R.b ? srv : null;
      if (!choix && demander) { choix = (await demander(loc, srv)) === 'ici' ? loc : srv; if (choix === loc) suivre(nom, { ...R, c: srv.at }); }
    }
    const meilleure = choix || [loc, dist, srv].filter(Boolean).sort((a, b) => b.at - a.at)[0] || null, moi = (SRV.souvenir() || {}).email;
    if (meilleure && meilleure === srv) await recevoir(nom, srv, moi);
    else if (meilleure && srv && meilleure.at === srv.at) suivre(nom, { u: moi, b: srv.at });
    else if (meilleure) enFile(nom, meilleure, choix === loc && !!suiviDe(nom).c);
    return FS_RETRAD.paquet(meilleure); // 22/12 : une partie commencée dans une autre langue reprend dans la langue choisie
  }
  async function effacer(nom) {
    nom = cible(nom);
    const f = file[nom]; if (f) f.suiv = null;
    const s = SRV.souvenir(); if (s && !supprimees().some(x => x.nom === nom && x.u === s.email)) majSuppr(supprimees().concat({ nom, u: s.email }));
    try { for (const k of ['partie', 'meta', 'srv']) localStorage.removeItem('footscout-' + nom + '-' + k); } catch (e) { /* rien */ }
    await SRV.disque.effacer(nom);
    try { if (f && f.en) await f.en; localStorage.removeItem('footscout-' + nom + '-srv'); const c = await col(); if (c) await c.doc(nom + '-partie').delete(); } catch (e) { /* rien */ }
    try { await supprimerSrv(nom); } catch (e) { /* sans réseau : au retour d'internet */ }
  }
  // toutes les carrières (cet appareil + le compte), sans leur contenu : { nom, role, at, club, lab }, la plus récente d'abord
  // les carrières de cet appareil seulement, tout de suite (sans réseau) : l'écran d'accueil s'affiche sans attendre
  function listeLocale() {
    const vu = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const r = /^footscout-(.+)-meta$/.exec(localStorage.key(i) || ''), m = r && roleDe(r[1]) && metaDe(r[1]);
        if (m) vu.push({ nom: r[1], role: roleDe(r[1]), pid: pidDe(r[1]), at: m.at, club: m.club, lab: m.lab, carr: m.carr || 0 });
      }
    } catch (e) { /* pas de stockage local */ }
    return vu.sort((a, b) => b.at - a.at);
  }
  async function liste() {
    const vu = new Map();
    const ajoute = (nom, m) => { if (!m || !roleDe(nom)) return; const x = vu.get(nom); if (!x || m.at > x.at) vu.set(nom, { nom, role: roleDe(nom), pid: pidDe(nom), at: m.at, club: m.club, lab: m.lab, carr: m.carr || (x && x.carr) || 0 }); };
    for (const x of listeLocale()) ajoute(x.nom, x);
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i), r = /^footscout-(.+)-partie$/.exec(k || ''); if (!r || !roleDe(r[1])) continue;
        let m = null; try { m = JSON.parse(localStorage.getItem('footscout-' + r[1] + '-meta')); } catch (e) { m = null; }
        if (!m) try { const pk = JSON.parse(localStorage.getItem(k)); m = pk && { at: pk.at, club: pk.club, lab: pk.lab }; } catch (e) { m = null; }
        ajoute(r[1], m);
      }
    } catch (e) { /* pas de stockage local */ }
    try {
      const e = await etat();
      if (e && e.connecte) {
        const r = await Promise.race([SRV.appel('/api/parties'), new Promise(ok => setTimeout(() => ok(null), 10000))]);
        if (r && r.ok) { const perdues = supprimees(); for (const p of ((await r.json()).parties || [])) if (!perdues.some(x => x.nom === p.nom)) ajoute(p.nom, p); }
      }
    } catch (e) { /* hors ligne : celles de l'appareil suffisent */ }
    // l'ancienne base de l'artifact (prototype) ne connaît que « scout » et « ds »
    for (const n of ['scout', 'ds']) if (!vu.has(n)) { try { const c = await Promise.race([col(), new Promise(r => setTimeout(() => r(null), 3000))]); if (c) { const m = await c.doc(n + '-partie').get(); if (m.exists) ajoute(n, m.data()); } } catch (e) { /* rien */ } }
    return [...vu.values()].sort((a, b) => b.at - a.at);
  }
  async function deconnecter() {
    await Promise.race([synchro(), new Promise(ok => setTimeout(ok, 8000))]); // rien ne doit rester en attente sur l'appareil
    try { const r = await SRV.appel('/api/auth/sign-out', { methode: 'POST', corps: {} }); if (r.ok) SRV.oublier(); } catch (e) { /* rien */ }
  }
  const quand = at => new Date(at).toLocaleString(tt.loc, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  // migration (sauvegardes de cet appareil) : contenu brut d'une partie, et déplacement vers un autre emplacement
  const brut = nom => { try { return localStorage.getItem('footscout-' + nom + '-partie'); } catch (e) { return null; } };
  function deplacer(de, vers) {
    if (de === vers) return;
    let pk = null; try { pk = JSON.parse(brut(de)); } catch (e) { pk = null; }
    if (!pk) return;
    const at = pk.at; sauver(vers, pk);
    try { pk.at = at; poser(vers, pk); } catch (e) { /* rien */ }
    effacer(de);
  }
  return { joue, pack, unpack, sauver, lire, effacer, liste, listeLocale, slot, nouveau, choisir, quand, etat, qui: SRV.qui, synchro, enAttente, erreur, deconnecter, idPartie, pidDe, roleDe, brut, deplacer };
})();
window.FS_SAVE = FS_SAVE;
// si le prototype plante, on le dit à l'écran au lieu de rester bloqué sans rien voir
if (!window.__fsErr) {
  window.__fsErr = 1;
  const montre = m => {
    let d = document.getElementById('fserr');
    if (!d) {
      d = document.createElement('div'); d.id = 'fserr';
      d.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:999;background:#6b2323;color:#fff;padding:10px 12px;border-radius:10px;font:600 13px/1.4 Inter,system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.4)';
      d.onclick = () => d.remove();
      document.body.appendChild(d);
    }
    d.textContent = tt('ds.montre_textContent.prototype_rencontre_erreur_fais', { m });
  };
  window.addEventListener('error', e => { window.__fsDerniereErreur = String(e.message || 'inconnue').slice(0, 200) + (e.lineno ? ' (ligne ' + e.lineno + ')' : ''); montre(e.message || 'inconnue'); try { window.FS_SAVE.erreur(window.__fsDerniereErreur); } catch (x) { /* rien */ } });
  window.addEventListener('unhandledrejection', e => { const m = String(e.reason && e.reason.message || e.reason); montre(m); try { window.FS_SAVE.erreur(`${tt('ds.divers.promesse')} ` + m); } catch (x) { /* rien */ } });
}
// garde-fou : un bouton du bas qui ne fait rien deux fois de suite → on le dit, avec de quoi comprendre, et on propose de débloquer
if (!window.__fsBloc) {
  window.__fsBloc = 1;
  let rate = 0;
  const decrit = el => el ? `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''}` : 'rien';
  document.addEventListener('click', e => {
    if (!document.body.classList.contains('ds') || !G) return;
    const f = document.getElementById('foot'); if (!f || !f.innerHTML) return;
    const r = f.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) return;
    const b = e.target.closest && e.target.closest('button');
    const etat = () => document.getElementById('main').innerHTML + '|' + f.innerHTML + '|' + document.getElementById('ov').innerHTML;
    const avant = etat();
    const info = tt('ds.info.cible_dans_bas_action', { decrit: decrit(e.target), x: f.contains(e.target) ? 'oui' : 'non', x2: b && b.onclick ? 'oui' : 'non', x3: (document.querySelector('#main .hd') || {}).textContent || '?', step: G.step, QUEUE: QUEUE.length, TAB, x4: DERNIERE_ERREUR ? ` ${tt('ds.info.erreur')} ` + DERNIERE_ERREUR : '', x5: window.__fsDerniereErreur ? ' · ' + window.__fsDerniereErreur : '' });
    setTimeout(() => {
      if (etat() !== avant) { rate = 0; return; }
      if (++rate < 2) return;
      rate = 0;
      let d = document.getElementById('fsbloc');
      if (!d) { d = document.createElement('div'); d.id = 'fsbloc'; d.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:999;background:#5a4a12;color:#fff;padding:10px 12px;border-radius:10px;font:600 13px/1.4 Inter,system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.4)'; document.body.appendChild(d); }
      d.innerHTML = `<div id="fsbloct"></div><button id="fsblocb" style="margin-top:8px;padding:6px 12px;border-radius:8px;border:0;font:700 13px Inter,sans-serif;cursor:pointer">${tt('ds.innerHTML.debloquer')}</button>`;
      document.getElementById('fsbloct').textContent = tt('ds.textContent.bouton_repond_fais_capture', { info });
      document.getElementById('fsblocb').onclick = () => { d.remove(); QUEUE.length = 0; fermer(); hub(); };
    }, 400);
  }, true);
}
const SAVE_V = 1;
// le monde (des milliers de joueurs) part à part, en texte brut : bien plus rapide à sauver et à relire
function packG() {
  const W = G.monde; G.monde = null;
  try { return JSON.stringify({ v: SAVE_V, langue: tt.langue, uid: UID, clubId: G.club.id, g: FS_SAVE.pack(G, new Map([[G.club, 'club'], [G.D, 'D']])), m: W ? JSON.stringify(W) : null }); }
  finally { G.monde = W; }
}
function unpackG(str) {
  const d = JSON.parse(str);
  if (!d || d.v !== SAVE_V) return null;
  const club = CLUBS.find(c => c.id === d.clubId) || (String(d.clubId).startsWith('x:') && window.FS_CLUBS ? clubDS(FS_CLUBS.profil(d.clubId.slice(2))) : null); if (!club) return null;
  const g = FS_SAVE.unpack(d.g, { club, D: CDS[club.id] });
  if (d.m) g.monde = JSON.parse(d.m);
  // 17/12 : les avis disent les mêmes mots que le recruteur (anciennes parties : on traduit les anciens mots)
  const MOTS = { 'Signer absolument': tt('ds.estimer_reco.signer_absolument'), 'Signer': tt('ds.estimer_reco.signer'), 'À revoir plus tard': tt('commun.raison_non.revoir_plus_tard'), 'Ne pas signer': tt('ds.estimer_reco.signer_2') };
  for (const rp of g.rapports || []) for (const a of rp.avis || []) if (MOTS[a.reco]) a.reco = MOTS[a.reco];
  return { g, uid: d.uid };
}
// 27/12 : « Mes signatures » (FS_COM.pageSigna), la même page que le recruteur
function majSigna() {
  const an = G.monde ? G.monde.annee : 2025 + (G.saison || 1), de = an - (G.saison || 1) + 1, neuf = !G.signa || !G.signa.P.length || G.signa.P[G.signa.P.length - 1].f;
  const S = FS_COM.signaIci(G, { c: G.club.nom, ro: 'ds', de, a: an + (window.FS_SUD ? 0 : 1) }), L = G.squad.concat(G.pretes || []).filter(estRecrue);
  for (const J of L) FS_COM.signaPose(S, J, { uid: J.id, x: J.prix || 0, an: de + (J.recrueS || 1) - 1, v: valeur(J), e: vu(J) });
  // une recrue vendue : le prix de la vente peut être sa plus haute valeur
  for (const m of G.mvts || []) if (m.s === 'out' && m.J && estRecrue(m.J)) FS_COM.signaPose(S, m.J, { uid: m.J.id, x: m.J.prix || 0, an: de + (m.J.recrueS || 1) - 1, v: m.m || 0, e: vu(m.J) });
  // une partie d'avant cette page : les recrues déjà parties, retrouvées dans l'historique des transferts (sans visage : il n'était pas gardé)
  if (neuf) (G.archives || []).forEach((A, i) => A.mvts.forEach((m, n) => { if (m.s === 'in' && !L.some(J => nomc(J) === m.nom)) { const v = Math.max(m.m || 0, ...G.archives.slice(i).flatMap(B => B.mvts).filter(y => y.s === 'out' && y.nom === m.nom).map(y => y.m || 0)); FS_COM.signaPose(S, { nom: m.nom, poste: m.poste }, { uid: 'a' + i + '-' + n, x: m.m || 0, an: de + i, v, e: 0 }); } }));
}
const pageSignaDS = () => { majSigna(); FS_COM.pageSigna($('main'), { G, mv, retour: hub, role: { scout: tt('accueil.choixRole_innerHTML.recruteur'), ds: tt('accueil.choixRole_innerHTML.directeur_sportif') }, cle: e => G.squad.some(J => J.id === e.uid) ? 'd' + e.uid : null }); };
function sauver() {
  if (!G || QUEUE.length || G.phase === 'debut') return;
  try { majSigna(); } catch (e) { console.warn('signatures', e); }
  let s; try { s = packG(); } catch (e) { console.warn('sauvegarde impossible', e); return; }
  FS_SAVE.sauver('ds', { s, club: G.club.nom, carr: G.carriere ? 1 : 0, lab: tt('accueil.sauvegarde.saison', { s: anneeDS() }) });
}
const lireSauvegarde = () => FS_SAVE.lire('ds');
const effacerSauvegarde = () => FS_SAVE.effacer('ds');
function reprendre(pk) {
  const r = unpackG(pk.s); if (!r) return false;
  G = r.g; UID = Math.max(UID, r.uid); reprendreCentre(); if (!G.reseau) chargerReseau(); calDS(); syncLigues(); if (majPlan(G.coach) && G.onze.length) composer(); TAB = 'jour'; VUE = null; MST = []; CUR = null; QUEUE.length = 0;
  hub(); return true;
}
function confirmerRecommencer() {
  CUR = null;
  modal(`<h2>${tt('commun.confirmerRecommencerScou.recommencer')}</h2><p>${tt('ds.confirmerRecommencer.partie_avec_sera_effacee', { nom: esc(G.club.nom) })}</p>
    <div class="stick"><div class="row wrap"><button class="btn sm sec" id="rz">${tt('commun.confirmerRecommencerScou.oui_recommencer')}</button><button class="btn sm" id="ok">${tt('commun.confirmerRecommencerScou.annuler')}</button></div></div>`);
  $('ok').onclick = fermer;
  $('rz').onclick = async () => { fermer(); await effacerSauvegarde(); accueil(); };
}
function suite() {
  // un écran de la file qui ne s'affiche pas ne doit pas figer « Continuer » : on passe au suivant
  while (QUEUE.length) { const f = QUEUE.shift(), avant = $('main').innerHTML + $('foot').innerHTML; f(); if ($('main').innerHTML + $('foot').innerHTML !== avant || $('ov').innerHTML) return; }
  EN_EVENT = false;
  if (STEPS[G.step].t === 'bilan') { G.phase = 'fin'; bilan(); return; }
  if (ouvertureDS()) return;
  hub();
}
/* ---------- 14/12 : hors mercato, comme le recruteur (même code commun FS_COM) ----------
   repérer dans sa zone, garder un joueur pour le mercato (un scout ira le voir quand une recherche s'ouvre à son poste),
   et à l'ouverture du mercato, voir ce que sont devenus les joueurs gardés (et les rapports gardés pour le mercato) */
const gardesDS = () => (G.gardDS = G.gardDS || []);
const estGardeDS = J => gardesDS().includes(J) || G.recherches.some(r => r.actif && r.liste.includes(J));
function garderDS(J) {
  const r = G.recherches.find(x => x.actif && x.poste === J.poste) || G.recherches.find(x => x.actif && FS_COM.joueA(J, x.poste));
  if (r) { if (!r.liste.includes(J)) r.liste.push(J); repartir(r); return 'rech'; }
  if (!gardesDS().includes(J)) gardesDS().push(J);
  return 'garde';
}
function joueursRepDS(lg, po) {
  // un pack découverte (« pk:… ») : 3 joueurs par poste, les mêmes toute la saison
  G.repDS = G.repDS || {}; const pk = /^pk:(.+)/.exec(lg), k = pk ? `${G.saison}:${lg}:${po}` : `${G.saison}:${G.step < HIVER0 ? 1 : 2}:${lg}:${po}`;
  if (!G.repDS[k]) G.repDS[k] = Array.from({ length: pk ? 3 : 4 }, () => {
    const O = pk ? FS_COM.originePack(pk[1], LIGUES, LIGUES[G.D.lg].pays, G.T0, rnd) : { lg }, J = genCandidat({ poste: po, profil: 'titulaire', nivB: 2 }, null, O.lg, O.nat);
    J.dataProf = FS_COM.profilData(J, G.staff.data ? 0.85 : 0.6, rnd); { const st = FS_COM.stats(J, LIGUES[J.lg].niv, rnd, gauss); J.dataStats = st.txt; J.dataT = st.tuiles; }
    return J;
  });
  return G.repDS[k].slice().sort((a, b) => FS_COM.scoreData(b) - FS_COM.scoreData(a));
}
function repererDS(st0) {
  const st = st0 || {}, LZ = [...new Set([G.D.lg, ...G.club.feed.map(f => f[0])].filter(lg => lg && LIGUES[lg])), ...FS_COM.packsOuverts(G).map(x => 'pk:' + x)];
  const lg = LZ.includes(st.lg) ? st.lg : LZ[0], po = st.po || 'BU', L = joueursRepDS(lg, po);
  CUR = () => repererDS(st);
  modal(`<button class="mx" id="mx" aria-label="${tt('commun.debug_innerHTML.fermer')}">×</button>` + FS_COM.reperage({ ligues: LZ.map(k => [k, LIGUES[k] ? LIGUES[k].nom : FS_COM.nomPack(k.slice(3))]), lg, postes: POSTES.map(p => [p, NOMPOSTE[p].replace(/^./, c => c.toUpperCase())]), po, classement: false,
    cellules: L.map(J => FS_COM.celluleGarde(FS_COM.carteJoueur(J, { attrs: `data-j="${J.id}"`, chev: 1 }), `data-gdd="${J.id}"`, estGardeDS(J), tt('ds.hm.garder'), G.recherches.some(r => r.actif && r.liste.includes(J)) ? tt('ds.hm.dans_recherche') : tt('ds.hm.garde'))) }));
  $('mx').onclick = fermer;
  on('#ov [data-rlg]', d => repererDS({ ...st, lg: d.rlg }));
  on('#ov [data-rpo]', d => repererDS({ ...st, po: d.rpo }));
  on('#ov [data-gdd]', d => { const J = L.find(x => x.id === +d.gdd); if (J) garderDS(J); repererDS(st); });
}
// une fois par mercato : les joueurs gardés et les rapports gardés pour le mercato, ce qu'ils sont devenus
function ouvertureDS() {
  const st = STEPS[G.step]; if (!st || st.t !== 'sem') return false;
  const k = G.saison + ':' + (st.hiver ? 2 : 1); if (G.ouvDS === k) return false; G.ouvDS = k;
  const L = [];
  const evol = (J, perdu) => { const avant = J.cote, ev = FS_COM.evolGarde(J, J.cote, rnd, gauss);
    if (ev.parti) { const club = clubDe(J.lg); J.club = club; perdu(); L.push({ J, parti: club, avant }); return; }
    const f = ev.val / Math.max(1e-6, J.cote); J.cote = ev.val; J.demande *= f; L.push({ J, avant, apres: J.cote }); };
  for (const J of gardesDS().slice()) evol(J, () => { G.gardDS = gardesDS().filter(x => x !== J); });
  for (const rp of G.rapports.filter(r => r.etat === 'neuf' && r.garde)) evol(rp.J, () => { rp.etat = 'perdu'; });
  if (!L.length) return false;
  modal(FS_COM.ouvertureHtml(L.map(x => ({ ...x, apres: x.apres != null ? x.apres : x.J.cote }))) + `<div class="stick"><button class="btn" id="ok" type="button">${tt('commun.VUES.continuer')}</button></div>`);
  $('ok').onclick = () => { fermer(); hub(); };
  return true;
}
function avancer() {
  const st = STEPS[G.step];
  if (st.t === 'bilan') { G.phase = 'fin'; return bilan(); }
  const debutJ = G.resultats.length;
  photoClimat();
  // 1. nos offres d'achat reçoivent leur réponse
  for (const rp of G.rapports.filter(r => r.etat === 'offre')) {
    const p = rp.offre.accepte ? 0.93 : proba(rp, rp.offre);
    if (!rp.offre.pre && rp.offre.montant / (rp.offre.pay || 1) > G.budget + deficitMax() + 1e-6) { rp.etat = 'neuf'; log(tt('ds.log.budget_insuffisant_pour', { a: nomc(rp.J) }), 'neg'); continue; }
    const oui = rnd() < p;
    if (oui && (st.t !== 'sem' || rp.offre.pre)) { rp.etat = 'accord'; log(tt('ds.log.accord_trouve', { a: nomc(rp.J), b: mv(rp.offre.montant), c: rp.offre.pre ? tt('ds.pre.quand') : prochainMercato() }), 'pos'); continue; }
    if (oui) { rp.etat = 'signe'; rp.J.avis = rp.avis; signer(rp.J, rp.offre.montant, rp.offre.ans, rp.offre.promesse, rp.offre.sal); contratSigne(rp.J, rp.offre); log(tt('ds.log.signe', { nom: nomc(rp.J), mv: mv(rp.offre.montant), x: (rp.offre.pay === 3 ? tt('ds.avancer.payes_trois_fois') : '') + (rp.offre.bonus ? tt('ds.avancer.plus_bonus') : '') }), 'pos'); }
    else { rp.etat = 'perdu'; log(tt('ds.log.a_choisi_un_autre_club', { a: nomc(rp.J) }), 'neg'); }
  }
  if (G.budget < 0 && G.deficitS !== G.saison) { G.deficitS = G.saison; ev(tt('ds.deficit.titre'), [tt('ds.CLIMAT.president'), tt('ds.deficit.dit', { mv: mv(-G.budget) })], tt('ds.deficit.texte'), [
    promettreVente(),
    { l: tt('ds.deficit.assumer'), s: tt('ds.deficit.assumer_s'), f: () => { P('pres', -6); return tt('ds.deficit.assumer_f'); } }]); }
  // 2. les deuxièmes avis
  for (const rp of G.rapports.filter(r => r.etat === 'avis')) { rp.avis.push(estimer(G.scouts[rp.second], rp.J)); rp.etat = 'neuf'; }
  // 3. les matchs
  composer();
  for (let i = 0, n = jDe(G.step); i < n; i++) { jouerJournee(); if (G.journee % 2 === 0) composer(); }
  if (G.monde) MONDE.jouer(G.monde, G.journee / G.nbJ, G.D.lg, G.club.nom);
  bougerInteg(st.t === 'mois' ? 3 : 1);
  // 4. le mois qui se termine
  jouerCoupesDS();
  if (st.fin) { tickMois(st.mois); majJauges(); }
  // 5. les scouts rendent leurs rapports
  for (const s of G.scouts) {
    if (G.rapports.some(r => r.second === s.id && r.etat === 'avis')) continue;
    s.cibles = s.cibles.filter(c => { const r = G.recherches.find(x => x.id === c.rid); return r && r.actif && !r.vus[c.J.id]; });
    // comme en carrière de scout : un scout suit jusqu'à 3 noms ; sur un même déplacement (même championnat), il voit les autres de sa liste
    if (s.cibles.length) {
      const c = s.cibles.shift(), lot = [c];
      for (const x of s.cibles.slice()) if (lot.length < 3 && x.J.lg === c.J.lg) { lot.push(x); s.cibles.splice(s.cibles.indexOf(x), 1); }
      for (const x of lot) rapportDe(s, x.J, G.recherches.find(y => y.id === x.rid), 'demande');
      continue;
    }
    const ouvertes = G.recherches.filter(x => x.actif);
    if (!ouvertes.length) continue;
    const r = tirage(ouvertes.map(x => [x, x.prio === 'haute' ? 2 : 1]));
    if (rnd() < 0.2 + s.flair * 0.06) { const J = candidatDans(r, s, s.zone); J.dataProf = null; rapportDe(s, J, r, 'reseau'); continue; }
    let libres = r.liste.filter(J => !r.vus[J.id] && !G.scouts.some(x => x.cibles.some(c => c.J === J)));
    if (!libres.length) { r.liste.push(...genListe(r, 2)); libres = r.liste.filter(J => !r.vus[J.id]); }
    const J = libres.find(J => J.lg === s.zone) || libres[0];
    rapportDe(s, J, r, 'data');
  }
  if (st.t === 'sem' || st.t === 'mois') tuyau();
  G.force = null;
  const nouveaux = G.journal.filter(n => n.step === G.step);
  G.step++;
  // un mercato ouvre : les accords trouvés avant deviennent officiels
  if (STEPS[G.step] && STEPS[G.step].t === 'sem' && STEPS[G.step - 1].t !== 'sem') {
    for (const rp of G.rapports.filter(r => r.etat === 'accord' && !r.offre.pre)) {
      const cash = rp.offre.montant / (rp.offre.pay || 1);
      if (rnd() < 0.06) { rp.etat = 'perdu'; log(tt('ds.log.rompt_votre_accord', { a: nomc(rp.J) }), 'neg'); continue; }
      if (cash > G.budget + 1e-6) { rp.etat = 'neuf'; log(tt('ds.log.annule_il_ne_te_reste', { a: nomc(rp.J) }), 'neg'); continue; }
      rp.etat = 'signe'; rp.J.avis = rp.avis; signer(rp.J, rp.offre.montant, rp.offre.ans, rp.offre.promesse, rp.offre.sal); contratSigne(rp.J, rp.offre);
      log(tt('ds.log.mercato_ouvert', { a: nomc(rp.J), b: mv(rp.offre.montant) }), 'pos');
    }
  }
  const nst = STEPS[G.step];
  // 6. offres pour nos joueurs (mercato), événements
  G.offres = []; genOffres();
  if (st.t === 'sem' && STEPS[G.step].t !== 'sem') { // fin du mercato
    G.rapports.filter(r => r.etat === 'neuf').forEach(r => { r.etat = 'neuf'; });
    G.squad.forEach(J => J.enVente = false);
    jugerVente(G.step);
  }
  const pq = st.j ? pourquoi(G.resultats.length - debutJ) : null;
  if (pq) G.lastPourquoi = pq;
  evenements(st);
  QUEUE.push(() => { surpriseDS(); });
  if (st.t === 'mois' || (st.j && st.fin)) QUEUE.unshift(() => resumeMois(st, pq, nouveaux));
  else if (st.t === 'sem') QUEUE.unshift(() => resumeSemaine(st, nouveaux, pq));
  suite();
}
// 25/12 : un club d'un autre calendrier appelle en pleine saison (js/carriere.js, le même code que le recruteur)
const surpriseDS = force => !!(G.carriere && window.FS_CARR) && FS_CARR.offreSurprise({ role: 'ds', G, jour: G.step ? jourDS(G.step - 1) + 1 : 0, alea: rnd, force, div: G.club.div, bilan: FS_COM.bilanCarriere(G.pres), adieu: () => adieuDS(false),
  retour: () => { $('phone').classList.remove('nonav'); $('nav').hidden = false; suite(); } });
function majJauges() {
  const r = rang(), obj = G.obj;
  bougerPres(clamp((obj - r) * 0.6, -4, 3) + (projet() - 50) / 40 + (G.vest < 35 ? -2 : 0) + (G.supp < 30 ? -3 : 0));
  const rt = ratio().r;
  if (rt > 0.7) { bougerPres(-2); log(tt('ds.log.salaires_au_dessus', { a: mv(budSal().plaf) }), 'neg'); }
  if (G.profil === 'comptable' && rt > 0.65) bougerPres(-2);
  const acadMin = G.onze.filter(o => o.J.acad).length;
  G.supp = clamp(G.supp + acadMin * 0.6 + (55 - G.supp) * 0.04, 0, 100);
  G.rel = clamp(G.rel + (r <= obj ? 1 : -1) + (55 - G.rel) * 0.03, 0, 100);
  G.vest = clamp(G.vest + (G.rel - 50) / 60 + (55 - G.vest) * 0.04, 0, 100);
}
function resumeSemaine(st, news, pq) {
  const rs = pq ? pq.rs : [];
  cadre({ titre: G.club.nom, sous: st.lab, html: `
    <p class="kick">${esc(st.lab)}</p><h1 class="hd">${tt('ds.resumeSemaine_html.semaine')}</h1>
    ${rs.map(r => `<div class="panel"><div class="row between"><b>${r.dom ? tt('ds.resumeSemaine_html.contre') : tt('ds.resumeSemaine_html.chez')} ${esc(r.adv)}</b><span class="dl ${r.bp > r.bc ? 'p' : r.bp === r.bc ? 'z' : 'm'}">${r.bp}–${r.bc}</span></div></div>`).join('')}
    ${news.length ? `<div class="panel lines">${news.map(n => `<div class="e"><span class="x ${n.c || ''}">${lier(n.t)}</span></div>`).join('')}</div>` : `<p class="mini">${tt('ds.resumeSemaine_html.semaine_calme')}</p>`}
    ${G.rapports.filter(r => r.etat === 'neuf' && r.step === G.step - 1).length ? `<p class="pos"><b>${tt('ds.resumeSemaine_html.nouveau_rapport_dans_onglet', { n: G.rapports.filter(r => r.etat === 'neuf' && r.step === G.step - 1).length })}</p>` : ''}
    ${G.offres.length ? `<p class="amb"><b>${tt('ds.resumeSemaine_html.offre_pour_joueurs_dans', { offres: G.offres.length })}</p>` : ''}`,
    foot: `<button class="btn" id="cont">${tt('commun.VUES.continuer')}</button>` });
  $('cont').onclick = suite;
}
function resumeMois(st, pq, news) {
  const r = rang();
  cadre({ titre: G.club.nom, sous: st.lab, html: `
    <p class="kick">${esc(st.lab)}</p><h1 class="hd">${tt('ds.resumeMois_html.mois_bref')}</h1>
    <div class="grid2"><div class="metric"><b>${ord(r)}</b><span>${tt('ds.resumeMois_html.classement_objectif', { replace: tt.min(objTxt()).replace('finir ', '') })}</span></div><div class="metric"><b>${tt('ds.resumeMois_html.pts', { x: pq ? pq.pts : 0 })}<span>${tt('ds.resumeMois_html.sur_mois_ci', { x2: pq ? pq.rs.length * 3 : 0 })}</span></div></div>
    ${pq ? `<div class="panel lines" style="margin-top:10px">${pq.rs.map(x => `<div class="e"><span class="d">${tt('commun.jn', { n: x.j })}</span><span class="x">${x.dom ? tt('ds.resumeSemaine_html.contre') : tt('ds.resumeSemaine_html.chez')} ${esc(x.adv)}</span><span class="dl ${x.bp > x.bc ? 'p' : x.bp === x.bc ? 'z' : 'm'}">${x.bp}–${x.bc}</span></div>`).join('')}</div>
` : ''}
    ${news.length ? `<div class="sh"><h2 class="h2">${tt('ds.resumeMois_html.club')}</h2></div><div class="panel lines">${news.map(n => `<div class="e"><span class="x ${n.c || ''}">${lier(n.t)}</span></div>`).join('')}</div>` : ''}
    ${G.verdicts.filter(v => v.step === G.step - 1).map(v => `<div class="panel on"><b>${tt('ds.resumeMois_html.verdict_staff', { lienJ: lienJ(v.J) })}<p class="mini" style="margin:4px 0 0">${tt('ds.resumeMois_html.niveau_reel_va_voir', { pal: pal(v.J.verdict), join: v.lignes.map(l => `${esc(l.s.nom)} : ${ecartTxt(l.e)}`).join(' · ') })}</p></div>`).join('')}`,
    foot: `<button class="btn" id="cont">${tt('commun.VUES.continuer')}</button>` });
  $('cont').onclick = suite;
}

/* ---------- événements : les décisions qui pèsent ---------- */
/* js : les joueurs concernés. Leur fiche et leur place dans l'effectif s'affichent pour décider en connaissance de cause. */
let EV_DECOR = null;
// le décor d'un écran « À trancher » : d'après qui parle et le sujet (images Kling dans decors/)
function decorEv(titre, qui) {
  const q = (qui && qui[0]) || '', t = titre + ' ' + q;
  if (/président/i.test(q)) return 'scene-president';
  if (/supporter|tribune|banderole|ultras/i.test(t)) return 'scene-supporters';
  if (/académie|réserve|U1[5-9]|formation|jeune/i.test(t)) return 'scene-academie';
  if (/agent|revalorisation|contrat|prolong|offre|vente|départ|clause/i.test(t)) return 'scene-negociation';
  if (/entraîneur|staff|blessure|crise|séance|entraînement|tactique/i.test(t)) return 'scene-entrainement';
  return null;
}
function ev(titre, qui, texte, choix, js, cartes) { const decor = EV_DECOR || decorEv(titre, qui); EV_DECOR = null; QUEUE.push(() => ecranEvent({ titre, qui, texte, choix, js, decor, cartes })); }
let EN_EVENT = false; // une fiche ouverte depuis un écran « À trancher » se consulte sans rien y changer
/* les noms dans un texte déjà en HTML deviennent des liens vers la fiche (joueurs de l'effectif : fiche en lecture seule) */
function lierH(h) {
  const vus = new Set();
  for (const J of G.squad) { const n = esc(nomc(J)); if (vus.has(n) || !h.includes(n)) continue; vus.add(n); h = h.replace(n, lienJ(J)); }
  if (G.coach && h.includes(esc(G.coach.nom))) h = h.replace(esc(G.coach.nom), lienC());
  return h;
}
function ctxEvent(J) {
  const nb = G.resultats.length, sl = G.onze.find(o => o.J === J);
  return `<div class="sh" style="margin-top:6px"><h2 class="h2" style="font-size:20px">${tt('ds.ctxEvent.pour_decider')}</h2><button class="lk" data-j="${J.id}">${tt('ds.ctxEvent.voir_fiche')}</button></div>
    ${ligneP(J)}
    <p class="mini" style="margin:2px 0 0">${tt('ds.ctxEvent.an_contrat', { x: sl ? `<b class="pos">${tt('ds.ctxEvent.titulaire_pour', { nom: esc(G.coach.nom) })}` : `<b>${tt('ds.ctxEvent.titulaire_moment')}`, x2: nb ? tt('ds.ctxEvent.sur', { min: J.min, nb }) : tt('ds.ctxEvent.saison_commence'), mv: mv(J.sal), contrat: J.contrat })}</p>
    ${blocPoste(J.poste, J)}`;
}
function ecranEvent(E) {
  EN_EVENT = true;
  const js = (E.js || []).filter(J => J && G.squad.includes(J));
  cadre({ titre: G.club.nom, sous: E.titre, html: `
    ${E.decor ? FS_COM.decor(E.decor) : ''}<h1 class="hd">${esc(E.titre)}</h1>
    ${E.qui ? `<div class="besoin"><small>${esc(E.qui[0])}</small><b>«&nbsp;${esc(E.qui[1])}&nbsp;»</b></div>` : ''}
    <p>${lierH(E.texte)}</p>
    ${(E.cartes || []).length ? `<div class="evcartes">${E.cartes.map((c, i) => `<div class="lcell">${FS_COM.carteJoueur(c.J, { attrs: `data-pj="${i}"`, est: [c.lo, c.hi], chev: 1, cl: c.sup ? 'on' : '' })}${c.sup ? `<p class="mini evsup">${FS_COM.picto('jumelles', 15)} ${tt('ds.ev.supervise_par', { nom: esc(c.sup) })}</p>` : ''}</div>`).join('')}</div>` : ''}
    ${E.choix.map((c, i) => `<button class="choice" data-ch="${i}"><span class="grow"><span class="nm">${esc(c.l)}</span>${c.s ? `<span class="dt">${esc(c.s)}</span>` : ''}</span><span class="chev">›</span></button>`).join('')}
    ${js.map(ctxEvent).join('')}` });
  document.body.dataset.ecran = 'event';
  on('[data-pj]', d => { MST = []; ficheProspect(E, +d.pj); });
  on('[data-ch]', d => {
    fermer();
    const res = E.choix[+d.ch].f() || '';
    composer();
    cadre({ titre: G.club.nom, sous: E.titre, html: `<p class="kick">${esc(E.titre)}</p><h1 class="hd">${esc(E.choix[+d.ch].l)}</h1><p>${lierH(res)}</p>`, foot: `<button class="btn" id="cont">${tt('commun.VUES.continuer')}</button>` });
    $('cont').onclick = suite;
  });
}
// un joueur proposé par un événement (jeune repéré, nom imposé…) : la carte commune, sa fiche, et un scout à envoyer avant de décider
const carteEv = (J, m, pm) => { const n = J.niv + gauss() * m * 0.4, c = { J, lo: R(n - m), hi: R(n + m) }; if (pm != null && J.pot != null) { const p = (J.potE != null ? J.potE : J.pot + gauss() * pm * 0.4); c.plo = R(Math.max(c.lo, p - pm)); c.phi = R(Math.max(c.hi, p + pm)); } return c; };
function ficheProspect(E, i) {
  const c = E.cartes[i], J = c.J, libre = E.cartes.every(x => !x.sup);
  const s = [...G.scouts].sort((a, b) => b.prec + b.flair - a.prec - a.flair)[0];
  const ql = c.sup ? qualites(J) : null;
  modal(`<button class="mx" id="mx" aria-label="${tt('commun.debug_innerHTML.fermer')}">×</button><div class="fhead">${FS_COM.carteJoueur(J, { cl: 'l', est: [c.lo, c.hi] })}</div>
    <div class="cmc fniv"><div class="fnl"><span>${tt('scout.fiche.niveau_actuel')}</span>${FS_COM.etoiles(c.lo, c.hi)}</div>${c.plo != null ? `<div class="fnl"><span>${tt('scout.fiche.potentiel')}</span>${FS_COM.etoiles(c.plo, c.phi)}</div>` : ''}</div>
    ${ql ? `<div class="ftr">${ql.forts.map(q => `<span class="trt">${FS_COM.sig('pos')}${q}</span>`).join('')}${ql.faibles.map(q => `<span class="trt">${FS_COM.sig('neg')}${q}</span>`).join('')}</div><p class="mini">${tt('ds.ev.supervise_par', { nom: esc(c.sup) })} · ${esc(carTxt(J.car))}</p>` : `<p class="mini">${tt('ds.ev.pas_encore_vu')}</p>`}
    <div class="stick"><div class="row ngbt" style="grid-template-columns:1fr">${!c.sup && libre ? `<button class="btn" id="sup">${FS_COM.picto('jumelles', 20)} ${tt('ds.ev.envoyer_superviser', { nom: esc(s.nom.split(' ')[0]) })}</button>` : `<button class="btn sec" id="ok">${tt('commun.debug_innerHTML.fermer')}</button>`}</div>${!c.sup && libre ? `<p class="mini" style="margin:6px 2px 0;text-align:center">${tt('ds.ev.un_seul')}</p>` : ''}</div>`);
  $('mx').onclick = fermer;
  if ($('ok')) $('ok').onclick = fermer;
  if ($('sup')) $('sup').onclick = () => {
    // il le voit jouer : l'estimation se resserre (selon sa précision), le potentiel aussi
    const m = Math.max(1.5, 4 - s.prec * 0.5), e = J.niv + gauss() * m * 0.5;
    c.lo = R(e - m); c.hi = R(e + m); c.sup = s.nom;
    if (c.plo != null) { const pm = Math.max(2.5, 7 - s.flair), p = J.pot + gauss() * pm * 0.4; c.plo = R(Math.max(c.lo, p - pm)); c.phi = R(Math.max(c.hi, p + pm)); }
    fermer(); ecranEvent(E); ficheProspect(E, i);
  };
}
const P = (k, d) => { if (k === 'pres') bougerPres(d); else G[k] = clamp(G[k] + d, 0, 100); };
function evenements(st) {
  const nst = STEPS[G.step], i = G.step;
  // le président « vitrine » impose un nom en semaine 3
  if (i === 2 && G.profil === 'vitrine') {
    const poste = pick(['AD', 'AG', 'BU', 'MOC', 'MD', 'MG']);
    const J = genJ({ lg: G.D.lg, poste, age: 31, niv: G.T0 + 1 + gauss() * 2 }); J.club = pick(LIGUES[G.D.lg].clubs.filter(c => c !== G.club.nom));
    J.cote = coteDe(J) * 2.2; J.demande = J.cote; J.salD = G.kSal * salBrut(J) * 2.2;
    const prix = Math.min(J.demande, G.budget * 0.6);
    ev(tt('ds.evenements.president_veut_nom'), [tt('ds.CLIMAT.president'), tt('ds.log.tout_le_monde_le_conna_t', { a: nomc(J) })],
      tt('ds.evenements.31_ans_star_championnat', { nomc: esc(nomc(J)), x: NOMPOSTE[poste], mv: mv(prix), mv2: mv(J.salD) }), [
        { l: tt('ds.evenements_l.signer'), s: tt('ds.evenements_s.president_sera_ravi_budget'), f: () => { J.avis = []; signer(J, prix, 2, false, false); P('pres', 12); P('supp', 6); return tt('ds.evenements_f.stade_plein_pour_presentation'); } },
        { l: tt('ds.evenements_l.refuser_poliment'), s: tt('ds.evenements_s.gardes_budget_president_souviendra'), f: () => { P('pres', -10); G.refuses.push({ J, avis: [] }); return tt('ds.evenements_f.president_raccroche_sechement'); } }
      ], null, [carteEv(J, 3)]);
  }
  // hiver : l'entraîneur réclame
  if (nst && nst.hiver && STEPS[i - 1].t !== 'sem') {
    const pire = G.onze.filter(o => o.p !== 'G').sort((a, b) => fitRole(a.J, a.p, a.role) - fitRole(b.J, b.p, b.role))[0];
    G.dernierMot = { qui: tt('ds.CLIMAT.entraineur'), t: tt('ds.dernierMot_t.mercato_rouvre_me_faut', { toLowerCase: tt.min(pire.role), p: FS_COM.pc(pire.p), nomc: nomc(pire.J) }) };
    log(tt('ds.log.reclame_un', { a: tt.min(pire.role) }));
    evMiSaison();
  }
  if (G.promesseCoach && st.hiver && st.fin) { G.promesseCoach = false; if (!G.signes.some(J => STEPS[J.arrive].hiver)) { P('rel', -15); log(tt('ds.log.coach_trahi'), 'neg'); } }
  // l'entraîneur veut se séparer d'un joueur : en fin d'été et au début de l'hiver
  if ((i === 3 || (nst && nst.hiver && STEPS[i - 1].t !== 'sem')) && G.evVente !== i) evVenteCoach(i);
  if (st.t !== 'mois' && !(st.t === 'sem' && st.fin && st.mois === 1)) return;
  if ((st.mois === 3 || st.mois === 8) && !G['tournoi' + st.mois]) { G['tournoi' + st.mois] = 1; evTournoi(); }
  const pool = [];
  const last4 = G.resultats.slice(-4), pts4 = last4.reduce((s, r) => s + (r.bp > r.bc ? 3 : r.bp === r.bc ? 1 : 0), 0);
  // 08/12 nuit : une crise de résultats passe toujours en premier (plus tirée au sort parmi les autres événements) ;
  // en dessous de l'objectif et avec un président fâché, c'est lui qui exige le départ de l'entraîneur
  const crise = last4.length === 4 && (pts4 <= 3 || (pts4 <= 5 && G.prono && rang() >= G.prono.r + 3));
  if (crise && G.criseStep !== G.step) { G.criseStep = G.step; evCrise(); }
  const promis = G.squad.find(J => J.promis && J.rompue >= 1 && !J.evPromis);
  if (promis) pool.push(() => evPromis(promis));
  const bl = G.squad.find(J => J.inj >= 2 && J.titu === undefined && G.onze.some(o => o.J === J));
  const blT = G.squad.find(J => J.inj >= 2 && !J.evBl && G.onzeAvant && G.onzeAvant.includes(J.id));
  if (blT) pool.push(() => evBlessure(blT));
  if (st.mois === 3 || st.mois === 7) { const J = jeuneQuiPerce(); if (J && rnd() < 0.6) pool.push(() => evJeune(J)); }
  if (st.mois === 7 || st.mois === 8) { const c = G.squad.find(J => J.cadre && J.contrat <= 1 && !J.evPro); if (c) pool.push(() => evProlong(c)); }
  if (G.rel < 38 && !G.evPresse) pool.push(evPresse);
  if (G.supp < 32 && !G.evSupp) pool.push(evSupporters);
  if (st.mois === 4 && !G.evReval) pool.push(evReval);
  // 21/12 : plus de choix du staff (Jérome) : plus d'événement « recruter un préparateur physique »
  if (G.coach.rigide && st.mois === 5 && !G.evStar) pool.push(evStar);
  shuffle(pool).slice(0, 2).forEach(f => f());
  // un joueur qui décroche vraiment (pas un petit coup de moins bien)
  const dec = G.squad.filter(J => !J.inj && !J.pret && J.moral < 35 && !J.evDec).sort((a, b) => a.moral - b.moral)[0];
  if (dec) evDecroche(dec);
  // le discours au vestiaire : en crise, avant le sprint final, ou pour féliciter une belle série
  G.discours = G.discours || 0;
  if (G.discours < 3) {
    if (last4.length === 4 && pts4 <= 3 && G.discoursCrise !== st.mois) { G.discoursCrise = st.mois; evDiscours('crise'); }
    else if (st.mois === 8 && !G.discoursSprint) { G.discoursSprint = 1; evDiscours('sprint'); }
    else if (last4.length === 4 && pts4 >= 10 && !G.discoursBravo) { G.discoursBravo = 1; evDiscours('bravo'); }
  }
  G.onzeAvant = G.onze.map(o => o.J.id);
}
function evVenteCoach(i) {
  const J = G.squad.filter(J => !J.pret && !J.enVente && !J.nouveau && !G.onze.some(o => o.J === J) && (fitJ(J) < -5 || J.niv < G.T0 - 6)).sort((a, b) => fitJ(a) - fitJ(b))[0];
  if (!J) return;
  G.evVente = i;
  const role = roleVoulu(J.poste);
  ev(tt('ds.evVenteCoach.entraineur_veut_separer'), [G.coach.nom, tt('ds.evVenteCoach.rentre_dans_mon_jeu', { nomc: nomc(J), x: role ? tt('ds.evVenteCoach.veux', { toLowerCase: tt.min(role) }) : tt('ds.evVenteCoach.compte_sur_lui') })],
    tt('ds.evVenteCoach.ans_staff_voit_cote', { nomc: esc(nomc(J)), age: J.age, x: NOMPOSTE[J.poste], pal: pal(vu(J)), mv: mv(valeur(J)), mv2: mv(J.sal) }), [
      { l: tt('ds.evVenteCoach_l.ecouter_mettre_vente'), s: tt('ds.evVenteCoach_s.entraineur_apprecie_joueur_prend'), f: () => { J.enVente = true; J.moral -= 10; P('rel', 6); return tt('ds.evVenteCoach_f.sur_liste_transferts_te', { nomc: esc(nomc(J)), nom: esc(G.coach.nom) }); } },
      { l: tt('ds.evVenteCoach_l.proteger'), s: tt('ds.evVenteCoach_s.crois_lui_entraineur_beaucoup'), f: () => { J.moral += 8; P('rel', -8); return tt('ds.evVenteCoach_f.reste_lache_toi_vois', { nomc: esc(nomc(J)), nom: esc(G.coach.nom) }); } },
      ...(J.age <= 22 ? [{ l: tt('ds.evVenteCoach_l.preter_pour_joue'), s: tt('ds.evVenteCoach_s.reviendra_plus_fort_ou'), f: () => { J.pret = true; J.pretClub = pick(LIGUES[G.D.lg].clubs.filter(c => c !== G.club.nom)); G.squad = G.squad.filter(x => x !== J); G.pretes.push(J); mvt({ s: 'pret', J, club: J.pretClub, m: 0 }); P('rel', 3); composer(); return tt('ds.evVenteCoach_f.part_pret', { nomc: esc(nomc(J)), pretClub: esc(J.pretClub) }); } }] : [])
    ], [J]);
}
// un joueur qui décroche : on le convoque, on comprend pourquoi, puis on décide
function evDecroche(J) {
  J.evDec = true;
  const titu = G.onze.find(o => o.J === J);
  const cause = (J.amb || 0) >= 68 && J.niv >= G.T0 - 1 ? 'partir' : titu && fitRole(J, titu.p, titu.role) < -5 ? 'poste' : 'temps';
  const dit = { partir: tt.l('ds.dit_partir.veux_jouer_plus_haut'),
    poste: [tt('ds.dit_poste.me_fait_jouer_mon', { x: titu ? tt.min((titu.role || '')) : tt('ds.dit_poste.importe_ou') }), tt('ds.dit_poste.joue_contre_emploi_vit')],
    temps: tt.l('ds.dit_temps.joue_bosse_vois_rien') }[cause];
  ev(tt('ds.evDecroche.joueur_decroche'), [tt('ds.evDecroche.adjoint'), tt('ds.evDecroche.traine_entrainement_depuis_semaines', { prenom: J.prenom })],
    tt('ds.evDecroche.ans_petit_coup_moins', { nomc: esc(nomc(J)), age: J.age, x: NOMPOSTE[J.poste] }), [
      { l: tt('ds.evDecroche_l.convoquer_dans_bureau'), s: tt('ds.evDecroche_s.comprendre_va'), f: () => {
        QUEUE.unshift(() => ecranEvent({ titre: tt('ds.evDecroche_titre.sur_ur'), qui: [nomc(J), dit[0].replace(/^« | »$/g, '')], texte: tt('ds.evDecroche_texte.toi_decider', { x: dit[1] }), choix: [
          { l: tt('ds.evDecroche_l.relancer_toi_meme'), s: cause === 'partir' ? tt('ds.evDecroche_s.lui_parler_projet_ca') : tt('ds.evDecroche_s.objectif_clair_confiance'), f: () => { J.moral += cause === 'partir' ? 6 : 15; return cause === 'partir' ? tt('ds.evDecroche_f.ecoute_poliment_pense_toujours') : tt('ds.evDecroche_f.ressort_bureau_peu_plus'); } },
          { l: tt('ds.evDecroche_l.parler_entraineur'), s: cause === 'temps' ? tt('ds.evDecroche_s.lui_demander_donner_chance') : cause === 'poste' ? tt('ds.evDecroche_s.lui_demander_replacer_vrai') : tt('ds.evDecroche_s.coach_lui_parle_aussi'), f: () => { P('rel', -5); if (cause === 'temps') { G.force = J; J.moral += 10; return tt('ds.evDecroche_f.grogne_mais_jouera_prochain', { nom: esc(G.coach.nom), prenom: esc(J.prenom) }); } J.moral += cause === 'poste' ? 15 : 4; return cause === 'poste' ? tt('ds.evDecroche_f.accepte_revoir_placement_respire', { nom: esc(G.coach.nom), prenom: esc(J.prenom) }) : tt('ds.evDecroche_f.coach_lui_parle_rien'); } },
          { l: tt('ds.evDecroche_l.mettre_vente'), s: tt('ds.evDecroche_s.tourner_page'), f: () => { J.enVente = true; P('vest', -2); return tt('ds.evDecroche_f.sera_vendu_prochain_mercato', { nomc: esc(nomc(J)) }); } }
        ], js: [J] }));
        return tt('ds.evDecroche_f.entre_assoit_regarde_par', { prenom: esc(J.prenom) }); } },
      { l: tt('ds.evDecroche_l.laisser_faire'), s: tt('ds.evDecroche_s.ca_passera_peut_etre'), f: () => { J.moral -= 5; P('vest', -2); return tt('ds.evDecroche_f.rien_passe_vestiaire_voit'); } }
    ], [J]);
}
function evDiscours(cas) {
  G.discours = (G.discours || 0) + 1;
  const tous = d => G.squad.forEach(J => { J.moral = clamp((J.moral || 60) + d, 0, 100); });
  const T = { crise: tt.l('ds.T_crise.parler_vestiaire'),
    sprint: [tt('ds.T_sprint.avant_sprint_final'), tt('ds.CLIMAT.entraineur'), tt('ds.T_sprint.reste_deux_mois_mot'), tt('ds.T_sprint.es_objectif_deux_derniers', { ord: ord(rang()), toLowerCase: tt.min(objTxt()) })],
    bravo: tt.l('ds.T_bravo.belle_serie') }[cas];
  const fort = G.vest >= 40 ? 1 : 0.5;
  EV_DECOR = 'scene-vestiaire';
  ev(T[0], [T[1], T[2]], T[3], cas === 'bravo' ? [
    { l: tt('ds.evDiscours_l.feliciter_groupe'), s: tt('ds.evDiscours_s.moral_monte_gare_relachement'), f: () => { tous(6); P('vest', 4); G.pousse = -0.005; return tt('ds.evDiscours_f.joueurs_applaudissent_entraineur_te'); } },
    { l: tt('ds.evDiscours_l.rester_exigeant'), s: tt('ds.evDiscours_s.rien_gagne'), f: () => { P('vest', -1); G.pousse = 0.01; return tt('ds.evDiscours_f.message_passe_personne_endort'); } }
  ] : [
    { l: tt('ds.evDiscours_l.remobiliser_parler_unite'), s: fort < 1 ? tt('ds.evDiscours_s.vestiaire_divise_message_passera') : tt('ds.evDiscours_s.groupe_se_resserre'), f: () => { tous(R(7 * fort)); P('vest', R(6 * fort)); G.pousse = 0.01 * fort; return fort < 1 ? tt('ds.evDiscours_f.quelques_tetes_se_relevent') : tt('ds.evDiscours_f.silence_puis_applaudissements_groupe'); } },
    { l: tt('ds.evDiscours_l.mettre_pression'), s: tt('ds.evDiscours_s.electrochoc_risque_braquer'), f: () => { tous(-3); P('vest', -4); G.pousse = 0.02; return tt('ds.evDiscours_f.personne_bouge_pendant_parles'); } },
    { l: tt('ds.evDiscours_l.laisser_entraineur_parler'), s: tt('ds.evDiscours_s.vestiaire'), f: () => { P('rel', 4); G.pousse = 0.005; return tt('ds.evDiscours_f.apprecie_lui_laisses_main', { nom: esc(G.coach.nom) }); } }
  ]);
}
// détection : un tournoi de jeunes, quelques noms, peu d'infos et beaucoup de « ? »
function evTournoi() {
  const L = LIGUES[G.D.lg], s = [...G.scouts].sort((a, b) => b.flair - a.flair)[0], T0 = G.T0;
  const ville = pick(NATS[L.pays] ? NATS[L.pays].villes || [G.club.ville] : [G.club.ville]);
  const kids = [0, 1, 2].map(() => { const J = genJ({ lg: G.D.lg, nat: rnd() < 0.7 ? L.pays : undefined, poste: pick(['DC', 'MC', 'MOC', 'MD', 'MG', 'AD', 'AG', 'BU', 'DD']), age: 15 + Math.floor(rnd() * 2), niv: T0 * 0.67 + gauss() * 3, pot: T0 * 0.89 + gauss() * 7 }); J.potE = R(J.pot + gauss() * (10 - s.flair)); return J; });
  ev(tt('ds.evTournoi.tournoi_u17', { ville }), tt.l('ds.evTournoi.directeur_academie'),
    tt('ds.evTournoi.scout_plus_flair_peut', { nom: esc(s.nom) }), [
      { l: tt('ds.evTournoi_l.envoyer', { x: s.nom.split(' ')[0] }), s: tt('ds.evTournoi_s.ramenera_deux_ou_trois'), f: () => {
        QUEUE.unshift(() => ecranEvent({ titre: tt('ds.evTournoi_titre.repere'), qui: [s.nom, tt('ds.evTournoi_qui.trois_gamins_sortent_lot')], texte: `<span class="mini">${tt('ds.evTournoi_texte.faire_venir_centre_formation')}</span>`, cartes: kids.map(J => carteEv(J, 6, 9)),
          choix: kids.map(J => ({ l: tt('ds.evTournoi_l.faire_venir', { nomc: nomc(J) }), s: tt('ds.evTournoi_s.ans', { x: NOMPOSTE[J.poste], age: J.age }), f: () => { entrerCentre(J); G.detectes = (G.detectes || 0) + 1; return tt('ds.evTournoi_f.rejoint_centre_formation_rendez', { nomc: esc(nomc(J)) }); } })).concat([{ l: tt('ds.evTournoi_l.aucun_pour_cette_fois'), s: '', f: () => tt('ds.evTournoi_f.notes_leurs_noms_sans') }]) }));
        return tt('ds.evTournoi_f.revient_tournoi_avec_carnet', { nom: esc(s.nom) }); } },
      { l: tt('ds.evTournoi_l.cette_fois'), s: tt('ds.evTournoi_s.scouts_restent_sur_demandes'), f: () => tt('ds.evTournoi_f.tournoi_se_joue_sans') }
    ]);
}
function evMiSaison() {
  const r = rang(), ok = r <= G.obj, etats = G.objs.map(o => `${o.txt} : ${etatObj(o) > 0 ? tt('ds.evMiSaison_etats.fait') : etatObj(o) < 0 ? tt('ds.evMiSaison_etats.rate') : tt('commun.VUES_innerHTML.cours')}`).join(' · ');
  ev(tt('ds.evMiSaison.point_mi_saison'), [tt('ds.CLIMAT.president'), ok ? tt('ds.evMiSaison.dans_clous_me_decevez') : tt('ds.evMiSaison.sous_objectif', { r: ord(r), o: ord(G.obj) })],
    tt('ds.evMiSaison.classement_objectif', { ord: ord(r), toLowerCase: tt.min(objTxt()), etats: esc(etats) }), [
      { l: tt('ds.evMiSaison_l.tenir_cap'), s: tt('ds.evMiSaison_s.garder_objectifs_tels_quels'), f: () => { P('pres', ok ? 3 : -2); return ok ? tt('ds.evMiSaison_f.president_hoche_tete') : tt('ds.evMiSaison_f.dit_rien_pire'); } },
      { l: tt('ds.evMiSaison_l.demander_effort_pour_mercato'), s: tt('ds.evMiSaison_s.budget_souviendra_si_ca', { mv: mv(G.env * 0.2) }), f: () => { G.budget += G.env * 0.2; G.effortHiver = true; P('pres', -3); return tt('ds.evMiSaison_f.accepte_bout_levres_veux'); } },
      { l: tt('ds.evMiSaison_l.revoir_objectif_classement'), s: tt('ds.evMiSaison_s.viser_pire_plus_realiste', { ord: ord(G.obj + 2) }), f: () => { G.obj += 2; G.objH += 2; P('pres', -8); return tt('ds.evMiSaison_f.nouvel_objectif_president_note', { toLowerCase: tt.min(objTxt()) }); } }
    ]);
}
function evCrise() {
  const C = G.coach, r = rang();
  const exige = G.pres < 40;
  ev(tt('ds.evCrise.crise_resultats'), [tt('ds.CLIMAT.president'), exige ? tt('ds.evCrise.exige_depart', { nom: C.nom }) : G.profil === 'impulsif' ? tt('ds.evCrise.vais_attendre_relegation_vous') : tt('ds.evCrise.ca_va_veux_savoir')],
    tt('ds.evCrise.point_ou_moins_par', { r: tt.ord(r), nom: esc(C.nom) }), [
      { l: tt('ds.evCrise_l.soutenir_entraineur_publiquement'), s: exige ? tt('ds.evCrise_s.contre_president') : tt('ds.evCrise_s.te_rendra_president_moins'), f: () => { P('rel', 12); P('pres', exige ? -12 : -5); P('vest', 3); return tt('ds.evCrise_f.te_remercie_va_sortir', { nom: esc(C.nom) }); } },
      { l: tt('ds.evCrise_l.recadrer_prive'), s: tt('ds.evCrise_s.exiger_changements_sans_lacher'), f: () => { P('rel', -8); P('pres', 2); G.coh = Math.max(0.9, G.coh - 0.005); return tt('ds.evCrise_f.discussion_tendue_promet_ajuster'); } },
      { l: tt('ds.evCrise_l.renvoyer'), s: tt('ds.evCrise_s.indemnites_nouvel_entraineur_cohesion'), f: () => { renvoyer(); return ''; } }
    ]);
}
function renvoyer() {
  const cands = [genCoach(G.coach.pr), genCoach(pick(Object.keys(PRINCIPES).filter(k => k !== G.coach.pr)))];
  QUEUE.unshift(() => choixCoach({ cands, fn: C => {
    const indem = G.coach.sal * 0.8; G.budget -= indem; G.renvois++;
    log(tt('ds.log.est_renvoye', { a: G.coach.nom, b: mv(indem), c: C.nom }), 'neg');
    G.coach = C; G.coachNew = true; G.coh = Math.max(0.9, G.coh - 0.03); G.rel = 60;
    P('pres', G.profil === 'impulsif' ? 8 : 2); P('supp', G.renvois > 1 ? -6 : 2); P('vest', -3);
    alerteDeficit('coach', { indem: mv(indem) });
    composer(); suite();
  } }));
}
function evPromis(J) {
  J.evPromis = true;
  ev(tt('ds.evPromis.promesse_non_tenue'), [nomc(J), tt('ds.evPromis.vous_aviez_promis_place')],
    tt('ds.evPromis.lui_as_promis_place', { nom: esc(G.coach.nom) }), [
      { l: tt('ds.evPromis_l.exiger_entraineur_fasse_jouer'), s: tt('ds.evPromis_s.tiens_parole_mais_marches'), f: () => { G.force = J; J.rompue = 0; P('rel', -14); P('vest', 3); return tt('ds.evPromis_f.execute_mauvaise_grace_moi', { nom: esc(G.coach.nom) }); } },
      { l: tt('ds.evPromis_l.lui_parler_lui_demander'), s: tt('ds.evPromis_s.coach_decide_essaies_calmer'), f: () => { J.moral += 10; P('vest', -2); return tt('ds.evPromis_f.hoche_tete_te_croit'); } },
      { l: tt('ds.evPromis_l.mettre_vente_prochain_mercato'), s: tt('ds.evPromis_s.reconnais_erreur'), f: () => { J.enVente = true; J.promis = false; P('vest', -3); return tt('ds.evPromis_f.sera_sur_liste_transferts'); } }
    ], [J]);
}
function evBlessure(J) {
  J.evBl = true;
  const remp = G.squad.filter(x => x.poste === J.poste && x !== J && !x.inj).sort((a, b) => b.niv - a.niv)[0];
  const jeune = G.squad.filter(x => x.acad && x.age <= 21 && !x.inj && !x.pret).concat(G.centre.filter(x => x.age >= 17 && vu(x) >= G.T0 - 16)).sort((a, b) => vu(b) - vu(a))[0];
  ev(tt('ds.evBlessure.blessure_longue_titulaire'), [tt('ds.evBlessure.medecin'), tt('ds.evBlessure.pour_mois', { prenom: J.prenom, inj: J.inj, x: G.staff.med ? ` ${tt('ds.evBlessure.gagne_temps_sur_reeducation')}` : '' })],
    tt('ds.evBlessure.titulaire_absent_jusqu', { nomc: esc(nomc(J)), x: moisN(Math.min(10, STEPS[G.step].mois + J.inj)), x2: remp ? tt('ds.evBlessure.remplacant', { nomc: esc(nomc(remp)) }) : '' }), [
      // 14/12 : mercato fermé, le joker médical n'est permis que pour une blessure de 3 mois ou plus, une fois par saison
      ...(STEPS[G.step].t === 'sem' || (J.inj >= 3 && G.jokerS !== G.saison) ? [{ l: STEPS[G.step].t === 'sem' ? tt('ds.evBlessure_l.signer_joueur_libre') : tt('cal.joker_l'), s: STEPS[G.step].t === 'sem' ? tt('ds.evBlessure_s.joueur_sans_club_correct') : tt('cal.joker_s'), f: () => { if (STEPS[G.step].t !== 'sem') G.jokerS = G.saison; const N = genJ({ lg: G.D.lg, poste: J.poste, age: 29, niv: G.T0 - 3 + gauss() * 3 }); N.salD = G.kSal * salBrut(N); N.cote = 0; N.demande = 0; N.avis = []; N.joker = true; signer(N, 0, 1, false, false); return tt('ds.evBlessure_f.arrive_pour_fin_saison', { nomc: esc(nomc(N)) }); } }] : []),
      { l: tt('ds.evBlessure_l.faire_confiance_remplacant'), s: tt('ds.evBlessure_s.depense_banc_aminci'), f: () => { if (remp) remp.moral += 10; P('vest', 2); return tt('ds.evBlessure_f.remplacant_recoit_nouvelle_comme'); } },
      ...(jeune ? [{ l: tt('ds.evBlessure_l.lancer_academie', { nomc: nomc(jeune) }), s: tt('ds.evBlessure_s.supporters_adorent_niveau_moins'), f: () => { if (G.centre.includes(jeune)) monterPro(jeune); G.force = jeune; P('supp', 6); return tt('ds.evBlessure_f.va_decouvrir_equipe_premiere', { nomc: esc(nomc(jeune)) }); } }] : [])
    ], [J]);
}
// un vrai jeune du centre attire les regards : le plus prometteur, s'il en vaut la peine, une seule fois
const jeuneQuiPerce = () => G.centre.filter(J => J.age >= 17 && !J.evVu && (espoirIdx(J) >= 2 || pretAcad(J))).sort((a, b) => espoir(b) - espoir(a))[0];
function evJeune(J) {
  if (!G.centre.includes(J)) return;
  J.evVu = true;
  const star = espoirIdx(J) === 3;
  ev(tt('ds.evJeune.jeune_brille_reserve'), [tt('ds.evJeune.directeur_academie'), tt('ds.evJeune.17_ans', { prenom: J.prenom, nom: J.nom, age: J.age, x: star ? tt('ds.evJeune.ai_jamais_vu_ca') : tt('ds.evJeune.quelque_chose') })],
    tt('ds.evJeune.enchaine_bons_matchs_avec', { nomc: esc(nomc(J)), x: NOMPOSTE[J.poste] }), [
      { l: tt('ds.evJeune_l.lui_faire_signer_premier'), s: tt('ds.evJeune_s.supporters_adorent_jouera_peu'), f: () => { monterPro(J); P('supp', 3); return tt('ds.evJeune_f.rejoint_groupe_pro', { nomc: esc(nomc(J)) }); } },
      { l: tt('ds.evJeune_l.signer_preter_pour_joue'), s: tt('ds.evJeune_s.progressera_plus_vite_ailleurs'), f: () => { monterPro(J); preter(J); return tt('ds.evJeune_f.part_pret_jusqu_fin'); } },
      { l: tt('ds.evJeune_l.attendre_fin_saison'), s: tt('ds.evJeune_s.contrat_pour_instant_autre'), f: () => { if (rnd() < (star ? 0.5 : 0.25)) { G.centre = G.centre.filter(x => x !== J); P('supp', -4); return tt('ds.evJeune_f.mauvaise_nouvelle_signe_supporters', { nomc: esc(nomc(J)), pick: esc(pick(LIGUES[G.D.lg].clubs.filter(c => c !== G.club.nom))) }); } return tt('ds.evJeune_f.reste_reserve_pour_instant'); } }
    ], null, [carteEv(J, 4, 7)]);
}
// 27/12 : l'avis de l'entraîneur, le même calcul que dans « Fins de contrat » (avisCoach)
function avisProlo(J) {
  const [mot, cl] = avisCoach(J);
  return `<span class="evavis"><small>${tt('ds.evProlong.avis_de', { nom: esc(G.coach.nom) })}</small><span class="dl ${cl}">${mot}</span><i>${tt('ds.evProlong.avis_' + { p: 'garder', z: 'neutre', m: 'partir' }[cl])}</i></span>`;
}
function evProlong(J) {
  J.evPro = true;
  ev(tt('ds.evProlong.prolonger_cadre'), [nomc(J), tt('ds.evProlong.mon_contrat_se_termine')],
    tt('ds.evProlong.ans_cadre_vestiaire_demande', { nomc: esc(nomc(J)), age: J.age, mv: mv(J.sal) }) + avisProlo(J), [
      { l: tt('ds.evProlong_l.prolonger_deux_ans'), s: tt('ds.evProlong_s.vestiaire_apprecie_par_an', { mv: mv(J.sal * 1.05), apresSalTxt: apresSalTxt(J.sal * 0.05) }), f: () => { J.contrat += 2; J.sal *= 1.05; P('vest', 6); return tt('ds.evProlong_f.signe_dans_foulee'); } },
      { l: tt('ds.evProlong_l.proposer_an_salaire_baisse'), s: tt('ds.evProlong_s.peut_accepter_ou_mal', { mv: mv(J.sal * 0.85) }), f: () => { if (rnd() < 0.5) { J.contrat += 1; J.sal *= 0.85; return tt('ds.evProlong_f.accepte_sans_sourire'); } P('vest', -5); J.moral -= 15; return tt('ds.evProlong_f.refuse_fait_savoir_dans'); } },
      { l: tt('ds.evProlong_l.laisser_partir_fin_saison'), s: tt('ds.evProlong_s.liberes_salaire_vestiaire_perd'), f: () => { J.part = true; P('vest', -6); return tt('ds.evProlong_f.finira_saison_puis_ira'); } }
    ], [J]);
}
function evPresse() {
  G.evPresse = true;
  ev(tt('ds.evPresse.entraineur_se_plaint_dans'), tt.l('ds.evPresse.entraineur_conference_presse'),
    tt('ds.evPresse.phrase_fait_president_appelle'), [
      { l: tt('ds.evPresse_l.recadrer_publiquement'), s: tt('ds.evPresse_s.montres_decide_relation_prend'), f: () => { P('rel', -10); P('pres', 4); return tt('ds.evPresse_f.message_passe_ambiance_avec'); } },
      { l: tt('ds.evPresse_l.lui_promettre_renfort_janvier'), s: tt('ds.evPresse_s.faudra_tenir_parole'), f: () => { P('rel', 10); G.promesseCoach = true; return tt('ds.evPresse_f.se_calme_reparle_janvier'); } },
      { l: tt('ds.evPresse_l.laisser_passer'), s: tt('ds.evPresse_s.vague_vestiaire_tout_lu'), f: () => { P('vest', -4); P('supp', -3); return tt('ds.evPresse_f.histoire_eteint_meme_dans'); } }
    ]);
}
function evSupporters() {
  G.evSupp = true;
  ev(tt('ds.evSupporters.supporters_grondent'), tt.l('ds.evSupporters.banderole_tribune'),
    tt('ds.evSupporters.stade_siffle_groupes_supporters'), [
      { l: tt('ds.evSupporters_l.rencontrer'), s: tt('ds.evSupporters_s.expliquer_projet_ecouter'), f: () => { P('supp', 9); return tt('ds.evSupporters_f.heure_tendue_puis_poignee'); } },
      { l: tt('ds.evSupporters_l.communique_club'), s: tt('ds.evSupporters_s.prudent_mais_froid'), f: () => { P('supp', 2); return tt('ds.evSupporters_f.communique_passe_inapercu'); } }
    ]);
}
function evReval() {
  G.evReval = true;
  const J = [...G.onze].map(o => o.J).filter(J => !J.nouveau).sort((a, b) => b.niv - a.niv)[0];
  ev(tt('ds.evReval.demande_revalorisation'), [`${tt('ds.evReval.agent')} ` + nomc(J), tt('ds.evReval.mon_joueur_meilleur_votre')],
    tt('ds.evReval.gagne_par_an_agent', { nomc: esc(nomc(J)), mv: mv(J.sal) }), [
      { l: tt('ds.draw_html.accepter'), s: tt('ds.evReval_s.reste_heureux', { apresSalTxt: apresSalTxt(J.sal * 0.3) }), f: () => { J.sal *= 1.3; J.moral += 15; return tt('ds.evReval_f.signe_avenant'); } },
      { l: tt('ds.ficheOffre.refuser'), s: tt('ds.evReval_s.pourrait_demander_partir'), f: () => { J.moral -= 20; J.enVente = rnd() < 0.5; P('vest', -3); return J.enVente ? tt('ds.evReval_f.agent_annonce_veut_partir') : tt('ds.evReval_f.encaisse_mais_souviendra'); } }
    ], [J]);
}
function evPrep() {
  G.evPrep = true;
  ev(tt('ds.evPrep.serie_blessures_musculaires'), tt.l('ds.evPrep.medecin'),
    tt('ds.evPrep.as_preparateur_physique_peux'), [
      { l: tt('ds.evPrep_l.recruter_preparateur_physique'), s: tt('ds.evPrep_s.par_an_salaire', { mv: mv(STAFF.prep.c * G.rev), apresSalTxt: apresSalTxt(STAFF.prep.c * G.rev) }), f: () => { G.staff.prep = true; P('rel', 3); return tt('ds.evPrep_f.arrive_lundi_salaire_compte'); } },
      { l: tt('ds.evPrep_l.tenir_jusqu_fin_saison'), s: tt('ds.evPrep_s.gardes_argent'), f: () => tt('ds.evPrep_f.staff_croise_doigts') }
    ]);
}
function evStar() {
  G.evStar = true;
  const J = [...G.onze].map(o => o.J).sort((a, b) => b.niv - a.niv)[0];
  ev(tt('ds.evStar.conflit_entre_entraineur_star'), [nomc(J), tt('ds.evStar.me_parle_comme_gamin')],
    tt('ds.evStar.exigeant_bouge_principes_meilleur', { nom: esc(G.coach.nom), nomc: esc(nomc(J)) }), [
      { l: tt('ds.evStar_l.soutenir_entraineur'), s: tt('ds.evStar_s.autorite_coach_sort_renforcee'), f: () => { P('rel', 10); J.moral -= 25; J.enVente = true; P('vest', -3); return tt('ds.evStar_f.demande_partir_prochain_mercato', { nomc: esc(nomc(J)) }); } },
      { l: tt('ds.evStar_l.soutenir_star'), s: tt('ds.evStar_s.joueur_reste_heureux_coach'), f: () => { P('rel', -15); J.moral += 10; P('vest', 2); return tt('ds.evStar_f.coach_encaisse_vestiaire_compris'); } },
      { l: tt('ds.evStar_l.organiser_mediation'), s: tt('ds.evStar_s.tout_monde_fait'), f: () => { P('rel', -3); J.moral -= 5; return tt('ds.evStar_f.reunion_trois_mots_durs'); } }
    ], [J]);
}

/* ---------- les extraits vidéo envoyés par les scouts ---------- */
const GESTES = { vit: tt('ds.GESTES_vit.appel_profondeur'), dri: tt('commun.ATT.dribble'), pas: tt('commun.ATT.passe'), fin: tt('ds.GESTES_fin.frappe'), tet: tt('commun.ATT.jeu_tete'), tac: tt('commun.ATT.tacle'), mar: tt('ds.GESTES_mar.duel_defensif'), vis: tt('ds.GESTES_vis.derniere_passe'), end: tt('ds.GESTES_end.repli_defensif'), pui: tt('ds.GESTES_pui.duel_physique'), sf: tt('ds.GESTES_sf.relance_sous_pression'), app: tt('ds.GESTES_app.appel_dans_surface') };
// les séquences d'un scout : le même terrain, les mêmes tracés et les mêmes mots que dans le rôle de scout
function voirMontage(rp, sid) {
  const a = rp.avis.find(x => x.sid === sid) || rp.avis[0], J = rp.J, s = G.scouts[a.sid], MO = window.FS_MOTEUR, pn = esc(s.nom.split(' ')[0]);
  const ob = obsDe(a, J), seq = ob.seq, jeton = {}; voirMontage.j = jeton;
  const retour = () => { voirMontage.j = null; hub(); ficheRapport(rp.id); };
  fermer();
  cadre({ titre: nomc(J), sous: tt('ds.voirMontage_sous.sequences', { nom: s.nom }), back: retour, html: `
    <p class="kick" id="kk">${tt('ds.voirMontage_html.montage', { pn })}</p>
    <div class="row between"><span class="mini">${tt('commun.ans', { age: J.age })} · ${FS_COM.pc(J.poste)} · ${esc(J.club)}</span><span class="tag" id="mn">${tt('ds.voirMontage_html.seq_1', { seq: seq.length })}</span></div>
    <div class="pitch"><svg id="pitch" viewBox="0 0 400 262" role="img" aria-label="${tt('commun.VUES_innerHTML.terrain_seul_joueur_observe')}"></svg></div>
    <div id="inc"></div>
    <div class="lines feed" id="nt"></div>
    <p class="mini" style="margin-top:8px">${tt('ds.voirMontage_html.best_of_lui_choisit', { pn2: pn })}</p>
    <svg id="goal" viewBox="0 0 400 118"></svg>`,
    foot: '' });
  const jouer = MO.scene(J.poste, J.num || '');
  const shown = []; let k = 0, tout = false, vit = 2.2;
  // comme dans le rôle de scout : 2,6 s divisées par la vitesse, Accélérer / Ralentir, Tout ; le retour à la fin
  const boutons = fini => {
    $('foot').innerHTML = fini ? `<button class="btn" id="fin">${tt('ds.boutons_innerHTML.retour_rapport')}</button>` : `<div class="row duo"><button class="btn sec" id="vt">${vit > 2.2 ? tt('commun.VUES_boutons.ralentir') : tt('commun.VUES_innerHTML.accelerer')}</button><button class="btn" id="tout" ${tout ? 'disabled' : ''}>${tt('commun.VUES_boutons.tout')}</button></div>`;
    if (fini) $('fin').onclick = retour;
    else { $('vt').onclick = () => { vit = vit > 2.2 ? 2.2 : 3; boutons(); }; $('tout').onclick = () => { tout = true; boutons(); }; }
  };
  boutons();
  const encre = n => n.k ? ` · <span class="ink ${n.ti >= 2 ? 'b' : n.ti === 0 ? 'r' : ''}">${esc(MO.annot(n))}</span>` : n.trait ? ` · <span class="ink">${esc(n.trait)}</span>` : n.pied ? ` · <span class="ink">${tt('ds.voirMontage_encre.pied_faible')}</span>` : n.car ? ` · <span class="ink">${tt('ds.voirMontage_encre.caractere')}</span>` : '';
  const finir = () => {
    $('kk').textContent = tt('ds.finir_textContent.montage_termine'); $('mn').textContent = tt('sup.fin_min');
    $('inc').innerHTML = `<div class="panel"><b>${tt('ds.finir_innerHTML.retient', { pn })}${blocVu(a, J, 1)}</div>`;
    $('nt').innerHTML = shown.map(MO.ligneNote).join('');
    boutons(true);
  };
  const tick = () => {
    if (voirMontage.j !== jeton || !$('pitch')) return;
    if (k >= seq.length) return finir();
    const n = seq[k++]; shown.unshift(n);
    try { jouer(n); } catch (e) { /* un tracé raté ne bloque pas le montage */ }
    $('mn').textContent = tt('ds.tick_textContent.seq', { k, seq: seq.length });
    $('nt').innerHTML = shown.map(MO.ligneNote).join('');
    setTimeout(tick, tout ? 30 : 2600 / vit);
  };
  setTimeout(tick, 300);
}

/* ---------- le bilan de fin de saison ---------- */
function bilan() {
  G.phase = 'fin';
  mondeFinSaison();
  // 18/12 : le barrage d'abord (aller, retour, verdict), le bilan ensuite
  if (G.barVu !== (G.saison || 1)) { G.barVu = G.saison || 1; const br = FS_COM.barrageDe(G.mondeBilan, G.club.nom); if (br) { cadre({ html: FS_COM.barrageHtml(br, G.club.nom, n => window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(n) : n), foot: `<button class="btn" id="brok">${tt('commun.VUES.continuer')}</button>` }); $('brok').onclick = bilan; return; } }
  // 19/12 : la fête (titre, coupe, montée) ou le coup dur (descente), avant le bilan : même page que le recruteur
  if (G.feteVu !== (G.saison || 1)) { G.feteVu = G.saison || 1; const L = FS_COM.fete(G.mondeBilan, G.club.nom); if (L.length) { if (window.FS_SON) FS_SON.jouer('bilan'); cadre({ html: FS_COM.feteHtml(L, window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(G.club.nom) : G.club.nom), foot: `<button class="btn" id="ftok">${tt('commun.VUES.continuer')}</button>` }); $('ftok').onclick = bilan; return; } }
  if (window.FS_SON) FS_SON.jouer('bilan');
  const cM = G.monde && MONDE.club(G.monde, G.club.nom), horsMonde = !!(cM && cM.lg.startsWith('res-'));
  const r = rang(), obj = G.obj, rt = ratio().r;
  setTimeout(sauver, 0);
  if (!G.objJuge) { G.objJuge = true; const w = G.objPoids || 1; bougerPres(r <= obj ? (4 + (r < G.objH ? 4 : 0)) * w : -(2 + (r - obj) * 3) * w); G.objs.forEach(o => bougerPres((etatObj(o) > 0 ? 5 : -5) * (o.w || 1))); if (G.effortHiver && r > obj) bougerPres(-5); }
  const effectif = G.squad.filter(J => !J.part).concat(G.pretes);
  const valFin = effectif.reduce((s, J) => s + valeur(J), 0);
  const ageM = avg(effectif.map(J => J.age));
  const jeunes = effectif.filter(J => J.acad).length;
  const pres = G.pres, P0 = PRES[G.profil];
  const verdict = horsMonde ? [tt('ds.bilan_verdict.president_te_renvoie'), tt('ds.bilan_verdict.relegation_hors'), 'bad'] : pres >= 55 ? [tt('ds.bilan_verdict.president_te_prolonge'), tt('ds.bilan_verdict.budget_releve_pour_saison'), ''] : pres >= 25 ? [tt('ds.bilan_verdict.encore_saison_sous_surveillance'), tt('ds.bilan_verdict.president_te_laisse_chance'), 'bad'] : [tt('ds.bilan_verdict.president_te_renvoie'), tt('ds.bilan_verdict.veut_quelqu_autre_pour'), 'bad'];
  const herit = [
    [tt('ds.bilan_herit.valeur_effectif'), `${mv(G.valStart)} → ${mv(valFin)}`, valFin >= G.valStart],
    [tt('ds.bilan_herit.age_moyen'), tt('ds.bilan_herit.ans', { virg: virg(ageM.toFixed(1)) }), ageM < 28],
    [tt('ds.bilan_herit.jeunes_academie_dans_groupe'), `${jeunes}`, jeunes >= 3],
    [tt('ds.bilan_herit.installations'), G.chantierFait ? tt('ds.pourquoi_txt.nouveau_centre_entrainement') : tt('ds.bilan_herit.inchangees'), G.chantierFait],
    [tt('ds.bilan_herit.salaires'), tt('ds.bilan_herit.pour_budget', { mv: mv(budSal().used), mv2: mv(budSal().plaf) }), rt <= 0.7],
    ...(G.budget < 0 ? [[tt('cal.def.report'), tt('cal.def.report_v', { mv: mv(-G.budget) }), false]] : []),
    [tt('ds.bilan_herit.pourcentages_revente'), `${G.interessement.length}`, G.interessement.length > 0]
  ];
  const ecartes = G.refuses.filter(x => x.J).slice(0, 6);
  cadre({ titre: G.club.nom, sous: tt('ds.bilan_sous.mai_bilan_saison'), html: `
    ${FS_COM.bilanHaut((G.saison || 1) + (G.s0 || 0), [['classement', ord(r), tt('ds.bilan_html.classement')], ['effectif', G.signes.length, tt('ds.bilan_html.recrues')], ['president', `<span style="color:${climCol(climIdx(pres))}">${CLIMAT[0][2][climIdx(pres)]}</span>`, tt('ds.bilan_html.president')]])}
    <div class="endcard ${verdict[2]}"><div class="ic">${verdict[2] ? '!' : '✓'}</div><h2>${verdict[0]}</h2><p>${verdict[1]}</p><p class="mini" style="margin:4px 0 0">${tt('ds.bilan_html.objectif', { x: G.objH < obj ? tt('commun.a', { a: ord(G.objH), b: ord(obj) }) : ord(obj) })}</p></div>
    ${(() => { // faits marquants : des faits, pas de note
      const F = [], meil = G.squad.filter(J => J.buts).sort((a, b) => b.buts - a.buts)[0], rec = G.signes.slice().sort((a, b) => (b.min || 0) - (a.min || 0))[0];
      F.push(['classement', tt('ds.bilan_html.sur', { ord: ord(r), nEq: nEq(), x: r <= obj ? tt('ds.bilan_html.objectif_atteint') : tt('ds.bilan_html.objectif_manque') })]);
      if (G.signes.length) F.push(['contrat', `${tt('ds.bilan.recrues', { n: G.signes.length })}${rec && rec.min ? ` ${tt('ds.bilan_html.plus_utilisee_minutes', { nomc: nomc(rec), min: rec.min })}` : ''}`]);
      if (meil) F.push(['etoile', tt('ds.bilan_html.meilleur_buteur', { nomc: nomc(meil), buts: meil.buts })]);
      if ((G.mvts || []).some(x => x.s !== 'in')) F.push(['transfert', tt('ds.bilan_html.cet_ete_cet_hiver', { plurDS: tt('ds.ongletClub.n_departs', { n: G.mvts.filter(x => x.s !== 'in').length }) })]);
      return FS_COM.faits(F.map(([ic, t], i) => [i === 0 ? r <= obj : ic === 'etoile' ? 'et' : true, esc(t)])); })()}
    ${FS_COM.blocClub(G.club.nom, G.monde, G.ray0)}
    <div class="sh"><h2 class="h2">${tt('ds.ongletClub.objectifs')}</h2></div>
    <p class="mini" style="margin:-4px 0 8px">${tt('ds.bilan_html.priorite_club', { nom: PRIOS[G.prio].nom })}</p>
    <div class="panel lines"><div class="e"><span class="x">${objTxt()}${G.objPoids > 1 ? ' <span class="tag gold">×2</span>' : ''}${r < G.objH ? `<small class="pos">${tt('ds.bilan_html.dessus_fourchette_bonus')}` : ''}</span>${r <= obj ? '<span class="pos" style="font-weight:800">✓</span>' : '<span class="neg" style="font-weight:800">✗</span>'}</div>${G.objs.map(o => `<div class="e"><span class="x">${esc(o.txt)}</span>${objIcone(etatObj(o))}</div>`).join('')}</div>
    <div class="panel" style="margin-top:10px"><b>${tt('ds.bilan_html.president_etait', { nom2: P0.nom })}<p class="mini" style="margin:4px 0 0">${P0.rev}</p></div>
    <div class="panel"><b>${tt('ds.bilan_html.qualite_reelle', { nom3: esc(G.coach.nom), starsH: starsH(G.coach.q, G.coach.q) })} <span class="mini">${tt('ds.bilan_html.reputation', { starsH2: starsH(G.coach.rep, G.coach.rep) })}</span>${G.renvois ? `<p class="mini" style="margin:4px 0 0">${tt('ds.bilan_html.cette_saison', { renvois: G.renvois })}</p>` : ''}</div>
    <div class="sh"><h2 class="h2">${tt('ds.bilan_html.heritage')}</h2></div>
    <p class="mini">${tt('ds.bilan_html.laisses_club_vraie_note')}</p>
    <div class="panel lines">${herit.map(([k, v, ok]) => `<div class="e"><span class="x">${k}</span><span class="${ok ? 'pos' : 'neg'}" style="font-weight:800;text-align:right">${esc(v)}</span></div>`).join('')}</div>
    <div class="sh"><h2 class="h2">${tt('ds.bilan_html.scouts_enfin_reveles')}</h2></div>
    ${G.scouts.map(s => { const pv = precVue(s); return `<div class="panel"><div class="row between"><b>${esc(s.nom)}</b><span class="tag gold">${BIAIS[s.biais].nom}</span></div>
      <p class="mini" style="margin:6px 0 0">${tt('ds.bilan_html.precision_reelle_voyais_flair', { starsH: starsH(s.prec, s.prec), txt: pv.txt, starsH2: starsH(s.flair, s.flair), nom: esc(LIGUES[s.zone].nom) })}</p>
      <p class="mini" style="margin:4px 0 0">${s.conf === s.biais ? tt('ds.bilan_html.avais_confirme_biais') : s.signes[s.biais] ? tt('ds.bilan_html.soupconnais') : tt('ds.bilan_html.avais_vu')}${Object.keys(s.faux).length ? ` ${tt('ds.bilan_html.fausse_piste', { join: Object.keys(s.faux).map(k => tt.min(BIAIS[k].nom)).join(', ') })}` : ''}</p></div>`; }).join('')}
    ${G.signes.length ? `<div class="sh"><h2 class="h2">${tt('commun.VUES_innerHTML.recrues')}</h2></div>${G.signes.map(J => blocVraiNiveau(J, J.avis, J.prix || 0)).join('')}` : ''}
    ${ecartes.length ? `<div class="sh"><h2 class="h2">${tt('ds.bilan_html.ceux_as_ecartes')}</h2></div>${ecartes.map(x => blocVraiNiveau(x.J, x.avis, null)).join('')}` : ''}
    ${(() => { try { const matchs = G.resultats.map(x => ({ j: x.j, adv: x.adv, dom: x.dom, bp: x.bp, bc: x.bc, L: x.notes || [] })), nomJ = k => { const J = G.squad.find(x => x.id === +k); return J ? nomc(J) : '?'; };
      return FS_COM.tropheesBilan({ vie: FS_COM.vieClub(matchs, G.club.nom + (G.saison || 1)), W: G.monde, lg: G.D && G.D.lg, T: classement(), nomJ, cleJ: k => 'd' + String(k).replace(/^d/, ''), divNom: G.D && LIGUES[G.D.lg] ? LIGUES[G.D.lg].nom : '', butO: { nous: G.club.nom, nom: (k, j) => String(k)[0] === 'd' ? nomJ(String(k).slice(1)) : j ? FS_COM.nomMonde(j[0], j[5], NATS) : null, club: k => String(k)[0] === 'd' ? G.club.nom : null } }); } catch (e) { return ''; } })()}
    ${blocMondeBilan()}
    <button class="ghostlink" data-role-choice="1">${tt('commun.VUES_innerHTML.changer_role')}</button>`,
    foot: pres < 25 || horsMonde ? `<button class="btn" id="re">${tt('ds.bilan_foot.rejouer')}</button>` : `<button class="btn" id="ns" data-saison="${G.saison || 1}">${tt('ds.bilan_foot.saison_suivante', { lab: esc(anneeDS()) })}</button>` });
  if ($('re')) $('re').onclick = accueil;
  if ($('ns')) $('ns').onclick = saisonSuivante;
  // mode carrière : les offres de fin de saison (rester = la saison suivante ici)
  if (G.carriere && window.FS_CARR) {
    const r = G.resultats.length ? rang() : G.obj, delta = (G.obj - r) * 4 + (G.pres - 50) / 4;
    $('foot').innerHTML = `<button class="btn" id="cof">${tt('carr.mes_offres')}</button>`;
    $('cof').onclick = () => FS_CARR.finSaison({ role: 'ds', monde: G.monde, club: G.club.nom, div: G.club.div, lg: G.club.lg, gain: delta, bilanMonde: G.mondeBilan, bilan: FS_COM.bilanCarriere(G.pres), adieu: () => adieuDS(pres < 25), continuer: pres < 25 || horsMonde ? null : () => { document.body.classList.add('ds'); saisonSuivante(); } });
  }
  on('[data-centre]', () => ficheCentre());
  on('[data-monde]', () => ficheMonde());
}

/* ---------- la saison suivante : le même club, un an plus tard ---------- */
const anneeDS = () => G.monde ? MONDE.annee(G.monde) : `${2025 + (G.saison || 1)}-${String((26 + (G.saison || 1)) % 100).padStart(2, '0')}`;
const anFin = J => (G.monde ? G.monde.annee : 2025 + (G.saison || 1)) + J.contrat - (window.FS_SUD ? 1 : 0);
// la force de notre effectif sur l'échelle du monde : la moyenne de nos onze meilleurs
const forceEffectif = () => { const n = G.squad.filter(J => !J.pret).map(J => J.niv).sort((a, b) => b - a).slice(0, 11); return n.length ? avg(n) : G.T0; };
function saisonSuivante() {
  const saisonsFin = {}; for (const J of G.squad) { const v = saisonJ(J); if (v.m) saisonsFin[J.id] = v; } // gardées pour sa fiche
  G.indemMsg = null;
  const b = mondeFinSaison(), nom = G.club.nom, I = { departs: [], retraites: [], prolos: [], retours: [], jeunes: [], club: null, du: 0 };
  const c = G.monde && MONDE.club(G.monde, nom);
  const lg = c && LIGUES[c.lg] ? c.lg : G.D.lg;
  if (b) { const m = b.montees.find(x => x.nom === nom), d = b.descentes.find(x => x.nom === nom); I.club = m ? ['monte', m.vers] : d ? ['descend', d.vers] : null; }
  // 08/12 nuit : on garde l'historique des transferts de chaque saison (G.mvts repart à zéro) et le bilan de l'entraîneur
  G.archives = (G.archives || []).concat([{ saison: G.saison || 1, an: b && b.lab || anneeDS(), rang: G.resultats.length ? rang() : null, obj: G.obj,
    mvts: (G.mvts || []).map(m => ({ s: m.s, nom: nomc(m.J), poste: m.J.poste, age: m.J.age, club: m.club || '', m: m.m || 0 })) }]);
  G.coachBilan = G.coach ? { nom: G.coach.nom, rang: G.resultats.length ? rang() : null, obj: G.obj, saison: (G.saison || 1) + 1 } : null;
  // les recrues pas encore jugées le seront au premier mois
  G.aJuger = G.signes.concat(G.aJuger || []).filter(J => !J.verdict && G.squad.includes(J));
  // le club, sa division, son argent
  const rev0 = G.rev, rev = c ? Math.max(0.2, c.rev) : G.rev;
  G.T0 = c ? R(c.t) : G.T0;
  G.kSal = kSalDe(G.squad.reduce((t, J) => t + salBrut(J), 0), rev); void rev0; // 21/12 : les nouveaux contrats suivent les revenus du club
  const ech = G.echeances || [];
  I.du = ech.filter(e => e.n > 0).reduce((s, e) => s + e.m, 0); ech.forEach(e => e.n--); G.echeances = ech.filter(e => e.n > 0);
  if (!ech.length && G.dette) I.du = G.dette / 2;
  G.dette = Math.max(0, (G.dette || 0) - I.du);
  const cs = G.monde ? MONDE.clubsDe(G.monde, lg).filter(x => !x.B).sort((a, x) => x.rev - a.rev) : [];
  const rangRev = Math.max(1, cs.findIndex(x => x.nom === nom) + 1), n = cs.length || G.teams.length;
  const env = Math.max(0.1, Math.max(0.2, Math.round(rev * 2) / 10) * (G.pres >= 55 ? 1.15 : 1) + Math.max(0, G.budget) * 0.5 + Math.min(0, G.budget) - I.du);
  G.D = { ...G.D, lg, rev, env: Math.round(env * 100) / 100, obj: Math.min(n - 3, rangRev) };
  const feed = G.club.feed.map(f => f.slice()); if (lg !== feed[0][0]) feed[0] = [lg, 0.45];
  G.club = { ...G.club, lg, div: LIGUES[lg].nom, T0: G.T0, maxT: G.D.env, feed };
  G.rev = rev; G.env = G.D.env; G.budget = G.D.env;
  // les prêtés reviennent ; un an de plus pour tout le monde ; fins de contrat et retraites
  for (const J of G.pretes) { J.pret = false; J.pretClub = null; J.club = nom; G.squad.push(J); I.retours.push(J); }
  G.pretes = [];
  const garde = [];
  for (const J of G.squad) {
    J.age++; J.contrat--;
    if (J.age >= 36 || (J.age >= 34 && rnd() < 0.25 + (J.age - 34) * 0.25)) { I.retraites.push(J); continue; }
    // en fin de contrat : un joueur utile et pas trop âgé re-signe une fois sur deux, les autres s'en vont libres
    if (J.contrat <= 0 && !J.joker && J.age <= 30 && J.niv >= G.T0 - 6 && rnd() < 0.5) { J.contrat = 2; J.sal *= 1.08; I.prolos.push(J); }
    if (J.contrat <= 0) { I.departs.push(J); continue; }
    garde.push(J);
  }
  G.squad = garde;
  // le centre : un an de plus, les jeunes non signés à 20 ans s'en vont, une nouvelle promotion arrive ; le niveau suit l'argent mis
  I.jeunes = eteCentre(I);
  // jamais un poste vide : des joueurs de la réserve complètent (ce ne sont pas des jeunes du centre)
  for (const [p, k] of Object.entries(compo())) { const manque = Math.max(0, Math.min(k, ['G', 'DC', 'MC'].includes(p) ? 2 : 1) - G.squad.filter(J => J.poste === p).length); for (let i = 0; i < manque; i++) G.squad.push(reserviste(p)); }
  // et assez de monde pour remplacer les blessés : au moins 18 joueurs, aux postes les plus dégarnis
  while (G.squad.length < 18) { const CP = compo(), vide = p => CP[p] - G.squad.filter(J => J.poste === p).length; G.squad.push(reserviste(Object.keys(CP).sort((a, x) => vide(x) - vide(a))[0])); }
  G.amort = G.squad.reduce((s, J) => s + (J.amortA || 0), 0) || G.amort * 0.6;
  for (const J of G.squad) {
    if (saisonsFin[J.id]) J.saisons = (J.saisons || []).concat(saisonsFin[J.id]).slice(-6);
    J.buts = 0; J.mn = 0; J.pd = 0; J.min = 0; J.nouveau = false; J.integre = true; J.arrive = null; J.promis = false; J.rompue = 0; J.enVente = false; J.prolo = null;
    delete J.titu; delete J.evBl; delete J.evDec; delete J.evPro; delete J.evPromis;
    J.moral = R(60 + ((J.moral == null ? 60 : J.moral) - 60) * 0.5);
  }
  // les cadres : on garde ceux qui restent, on complète avec les plus anciens
  const cad = G.squad.filter(J => J.cadre);
  for (const J of G.squad.filter(J => !J.cadre).sort((a, x) => (x.age + x.niv / 4) - (a.age + a.niv / 4))) { if (cad.length >= 3) break; J.cadre = true; cad.push(J); }
  if (cad.length && !G.squad.some(J => J.capitaine)) cad[0].capitaine = true;
  // le championnat de la saison
  const cale = G.cale || 0;
  G.teams = [{ nom, us: true, pts: 0, j: 0, bp: 0, bc: 0 }].concat((G.monde ? MONDE.clubsDe(G.monde, lg) : []).filter(x => x.nom !== nom && !x.B).map(x => ({ nom: x.nom, f: Math.round((x.f + cale) * 10) / 10, pts: 0, j: 0, bp: 0, bc: 0 })));
  if (G.teams.length < 4) G.teams = [{ nom, us: true, pts: 0, j: 0, bp: 0, bc: 0 }].concat(G.teams.slice(1).length ? G.teams.slice(1) : LIGUES[lg].clubs.filter(x => x !== nom).slice(0, 11).map((x, i) => ({ nom: x, f: G.T0 + 6 - i * 1.2, pts: 0, j: 0, bp: 0, bc: 0 })));
  G.nbJ = (G.teams.length - 1) * 2; G.cal = calendrier(G.teams.length);
  // tout ce qui ne vaut que pour une saison repart de zéro ; la confiance, le réseau, les scouts et leur passé restent
  Object.assign(G, { saison: (G.saison || 1) + 1, step: 0, phase: 'debut', journee: 0, resultats: [], onze: [], force: null, signes: [], vendus: [], refuses: [], verdicts: [], offres: [], accordsEte: G.rapports.filter(r => r.etat === 'accord'), rapports: [],
    recherches: [], mvts: [], journal: [], events: [], objs: [], objJuge: false, objState: null, prioP: null, prono: null, pourquoi: null, lastPourquoi: null, onzeAvant: null, dernierMot: null,
    discours: 0, discoursCrise: null, discoursSprint: 0, discoursBravo: 0, evVente: null, evSupp: false, evStar: false, evReval: false, evPresse: false, evPrep: false, tournoi3: 0, tournoi8: 0,
    promVente: G.promVente ? { n: 0, step: -1 } : null, effortHiver: false, promesse: null, promesseCoach: false, renvois: 0, coachNew: false, achats: 0, ventesPV: 0, pousse: 0, fatigue: 0, appelStep: null, chantier: false, mondeBilan: null, inter: I,
    coh: (G.coh + 0.975) / 2 - 0.004 * (I.departs.length + I.retraites.length) });
  G.calV = 3; calDS();
  G.scouts.forEach(s => { s.cibles = []; });
  G.valStart = G.squad.reduce((s, J) => s + valeur(J), 0);
  president();
}
// les accords trouvés au printemps : les joueurs signent à l'ouverture du mercato d'été
function signerAccordsEte() {
  const L = G.accordsEte || []; G.accordsEte = [];
  for (const rp of L) { rp.J.age++; if (rp.offre.pre) { rp.J.libre = true; rp.J.finC = false; delete rp.offre.pre; } } // un an de plus ; en fin de contrat, il est libre depuis juillet
  if (STEPS[G.step].t !== 'sem') { G.rapports.push(...L); return; } // au Brésil, le mercato n'ouvre que le 20 juillet : ils attendent l'ouverture
  for (const rp of L) {
    const cash = rp.offre.montant / (rp.offre.pay || 1);
    if (cash > G.budget + 1e-6) { log(tt('ds.log.annule_il_ne_te_reste', { a: nomc(rp.J) }), 'neg'); continue; }
    rp.etat = 'signe'; rp.J.avis = rp.avis; signer(rp.J, rp.offre.montant, rp.offre.ans, rp.offre.promesse, rp.offre.sal); contratSigne(rp.J, rp.offre);
    log(tt('ds.log.mercato_ouvert', { a: nomc(rp.J), b: mv(rp.offre.montant) }), 'pos');
  }
}
// ce qui a changé pendant l'été : des faits, pas d'explication
function interSaisonHtml(I) {
  const noms = L => L.map(J => esc(nomc(J))).join(', ');
  const F = [];
  if (I.club) F.push([I.club[0] === 'monte' ? 'et' : false, tt(I.club[0] === 'monte' ? 'ds.inter.monte' : 'ds.inter.descend', { div: esc(I.club[1]) })]);
  if (I.departs.length) F.push([false, tt('ds.inter.fin_contrat', { noms: noms(I.departs) })]);
  if (I.retraites.length) F.push([false, tt('ds.inter.retraite', { noms: noms(I.retraites) })]);
  if (I.prolos && I.prolos.length) F.push([true, tt('ds.inter.prolonges', { noms: noms(I.prolos) })]);
  if (I.retours.length) F.push([true, tt('ds.inter.retour_pret', { noms: noms(I.retours) })]);
  if (I.libres && I.libres.length) F.push([false, tt('acad.libres', { noms: noms(I.libres) })]);
  if (I.jeunes.length) F.push(['et', tt('ds.inter.jeunes', { noms: noms(I.jeunes) })]);
  if (I.du > 0.005) F.push([false, tt('ds.inter.echeances', { mv: mv(I.du) })]);
  return FS_COM.faits(F, tt('ds.inter.titre'));
}

// 17/12 (lot B) : le temps du rappel « À suivre », en mois depuis l'arrivée au club ; la fiche du rappel venu
const moisDS = () => ((G.saison || 1) - 1) * 12 + Math.floor(jourDS(G.step) / 30.4);
function voirRappel(id) {
  const r = FS_COM.rapDe(G.rappels, id); if (!r) return;
  FS_COM.rapEvol(r, rnd, gauss, G.monde ? MONDE.clubsDe(G.monde, G.D.lg).map(c => c.nom) : []);
  modal(`${FS_COM.rapHtml(r, mv)}<div class="row duo" style="margin-top:12px"><button class="btn sec" id="rpe">${tt('hist.rap.encore')}</button><button class="btn" id="rpo">${tt('hist.rap.ok')}</button></div>`);
  $('rpo').onclick = () => { r.fait = true; fermer(); hub(); };
  $('rpe').onclick = () => { Object.assign(r.J, { club: r.ev.club, val: r.ev.val, age: r.ev.age }); r.du = moisDS(); r.m = 6; r.ev = null; fermer(); hub(); };
}
document.addEventListener('click', e => { const v = e.target.closest('[data-rapv]'); if (v && G && document.body.classList.contains('ds')) voirRappel(v.dataset.rapv); });
document.addEventListener('click', e => { const b = e.target.closest('[data-dtab]'); if (b && G && document.body.classList.contains('ds')) { TAB = b.dataset.dtab; hub(); } });
window.FS_DS_REPRENDRE = pk => { document.body.classList.add('ds'); return reprendre(pk); };
window.FS_DS = () => { document.body.classList.add('ds'); accueil(); };
// mode carrière : prendre un poste de DS dans un club donné (nom du club), marqué « carrière »
window.FS_DS_CLUB = (nom, o = {}) => { document.body.classList.add('ds');
  if (o.partie) { G = o.partie; calDS(); syncLigues(); chargerReseau(); } else nouvellePartie(clubDS((o.monde && FS_CLUBS.profilMonde(nom, o.monde)) || FS_CLUBS.profil(nom)), o.monde);
  G.carriere = !!o.carriere; if (o.signa) G.signa = o.signa; president(); sauver(); }; // 20/12 : sauvé tout de suite (l'ancien emplacement vient d'être effacé)
// 24/12 : le club vu avant de signer. La partie est créée tout de suite mais mise de côté : si on signe, c'est exactement celle-là (o.partie).
// la page d'au revoir : ce que j'ai fait dans ce club (FS_COM.adieuHtml)
const adieuDS = vire => ({ nom: G.club.nom, lg: G.D.lg, vire, conf: G.pres, n: [].concat(...(G.archives || []).map(x => x.mvts), G.mvts || []).filter(m => m.s === 'in').length,
  L: G.squad.concat(G.pretes).filter(J => !J.part && estRecrue(J)).map(J => ({ J, p: J.poste, e: vu(J), a: J.age, v: valeur(J), prix: J.prix || 0 })) });
const effOffre = () => G.squad.filter(J => !J.part).slice().sort((a, b) => vu(b) - vu(a)).map(J => ({ J, p: J.poste, e: vu(J), v: valeur(J), a: J.age }));
window.FS_DS_CLUB.apercu = (nom, monde) => {
  const G0 = G, sud0 = window.FS_SUD;
  try {
    nouvellePartie(clubDS((monde && FS_CLUBS.profilMonde(nom, monde)) || FS_CLUBS.profil(nom)), monde);
    const pr = pronostic(), pp = prioPres(), P = PRIOS[pp], POOL = poolObjectifs(), hi = clamp(FS_COM.objectifClub(pr.r, nEq(), (LIGUES[G.D.lg] || {}).desc || 3, G.club.nom, exigence()) + P.band, 1, nEq()), lo = Math.max(1, hi - 2);
    return { partie: G, mot: PRES[G.profil].mot, L: effOffre(), attend: [lo < hi ? tt('ds.draw_html.entre', { ord: ord(lo), ord2: ord(hi) }) : tt('ds.draw_html.ou_mieux', { ord: ord(hi) }), ...AXES[pp].map(k => POOL[k].txt)],
      chiffres: [[tt('ds.obj.priorite'), P.nom], [tt('ds.edl.transferts'), mv(G.D.env * P.env)], [tt('ds.edl.marge'), mv(Math.max(0, budSal().reste))], [tt('ds.CLIMAT.entraineur'), tt('carr.of.a_choisir')]] };
  } finally { G = G0; if (G) { calDS(); syncLigues(); } window.FS_SUD = sud0; }
};
window.FS_DS_CLUB.signa = () => { if (!G) return null; majSigna(); return FS_COM.signaFin(G.signa); };
window.FS_DS_CLUB.ici = () => ({ L: effOffre(), chiffres: G.coach ? [[tt('ds.CLIMAT.entraineur'), esc(G.coach.nom)]] : [] });
// outils de capture (seulement avec #capture dans l'adresse) : planches et tests visuels
if (/capture/.test(location.hash)) window.FS_DS_DBG = { surprise: () => surpriseDS(true), adieu: v => adieuDS(v), get G() { return G; }, genCoachs, phCoach, jouerJournee: () => { if (!G.onze.length) G.onze = composer(); jouerJournee(); }, steps: () => STEPS, alerteDeficit: (c, o) => alerteDeficit(c, o), deficitMax: () => deficitMax(), ficheContact, appelDS, demJoueursDS, enJeu, connusPar, hub, avancer, ficheRapport, ficheJ, ficheListe, ficheCoach, ficheScout, nouvelleRecherche, bilan, bilanCoach, cadre, modal, fermer, setTab: t => { TAB = t; hub(); }, ouvertureDS: () => ouvertureDS(), repererDS: st => repererDS(st), get HIVER0() { return HIVER0; }, evenements, ecranEvent, choixCoach, budgetEcran, ficheJeune, ficheCentre, jeuneAcad, monterPro, espoirIdx, tickMois, eteCentre, packG, reprendre, saisonSuivante: () => saisonSuivante() };
}
