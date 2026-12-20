{
/* ---------- le choix du rôle ---------- */
const $ = id => document.getElementById(id);
const h = s => String(s == null ? '' : s).replace(/[<>&"]/g, '');
// le logo Club Mercato, en vrai HTML/SVG (le nom ne se traduit pas ; le slogan, si)
// le logo du dossier Club Mercato (icone/logo-complet.webp : avec « Le jeu du recrutement » ; icone/logo.webp : sans)
const LOGO = (slogan = tt('accueil.LOGO.jeu_recrutement')) => `<div class="cmlogo${slogan ? '' : ' court'}" role="img" aria-label="${tt('commun.haut.club_mercato')}"><img src="icone/${slogan ? 'logo-complet' : 'logo'}.webp" alt="${tt('commun.haut.club_mercato')}" decoding="async"></div>`;
const GOOGLE = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l7.9-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6C6.6 42.6 14.6 48 24 48z"/></svg>';
// une nouvelle partie : le choix du métier
function choixRole(retour) {
  if (window.FS_SON) FS_SON.ambiance('');
  document.body.classList.remove('ds'); $('phone').classList.remove('login');
  $('ov').innerHTML = '';
  $('phone').classList.add('nonav');
  $('nav').hidden = true; $('nav').innerHTML = '';
  $('top').classList.remove('club');
  $('top').innerHTML = retour ? `<button class="back" id="bk">${tt('commun.haut.retour')}</button><div class="tmain"><b>${tt('accueil.choixRole_innerHTML.nouvelle_partie')}<span>${tt('commun.haut.club_mercato')}</span></div>` : `<span class="cmmini">${LOGO('')}</span>${window.FS_SON ? FS_SON.bouton() : ''}`;
  if (retour) $('bk').onclick = choix;
  $('foot').innerHTML = '';
  $('main').innerHTML = `
    <h1 class="hd">${tt('accueil.choixRole_innerHTML.quel_metier')}</h1>
    <button class="tile hot role" data-role="scout"><span class="rimg" style="background-image:url(decors/metier-recruteur.webp)"></span><span class="rbody"><span class="ib gold">${FS_COM.picto('jumelles', 24)}</span><span class="grow"><span class="lab" style="font-size:22px">${tt('accueil.choixRole_innerHTML.recruteur')}</span></span><span class="chev">›</span></span></button>
    <button class="tile hot role" data-role="ds"><span class="rimg" style="background-image:url(decors/metier-ds.webp)"></span><span class="rbody"><span class="ib gold">${FS_COM.picto('president', 24)}</span><span class="grow"><span class="lab" style="font-size:22px">${tt('accueil.choixRole_innerHTML.directeur_sportif')}</span></span><span class="chev">›</span></span></button>`;
  document.querySelectorAll('[data-role]').forEach(b => b.onclick = () => { if (window.FS_SAVE && window.FS_SAVE.nouveau) window.FS_SAVE.nouveau(b.dataset.role); (b.dataset.role === 'ds' ? window.FS_DS : window.FS_SCOUT)(); });
  // 08/12 nuit : le mode carrière (en premier) et la boutique (test gratuit)
  $('main').insertAdjacentHTML('afterbegin', `<button class="tile hot role" data-carr="1"><span class="rimg" style="background-image:url(decors/connexion-2-globe.webp)"></span><span class="rbody"><span class="ib gold">${FS_COM.picto('trophee', 24)}</span><span class="grow"><span class="lab" style="font-size:22px">${tt('carr.carte')}</span></span><span class="chev">›</span></span></button>`);
  $('main').querySelector('h1.hd') && $('main').prepend($('main').querySelector('h1.hd'));
  $('main').insertAdjacentHTML('beforeend', `<button class="ghostlink" id="btq">${FS_COM.picto('budget', 18)} ${tt('btq.titre')}</button>`);
  $('main').querySelector('[data-carr]').onclick = () => carrPerso(() => choixRole(retour));
  $('btq').onclick = () => boutique(() => choixRole(retour));
}

/* ================= MODE CARRIÈRE (08/12 nuit) =================
   Un personnage (nom, nationalité, portrait), un pays de départ, un premier poste en bas (D3) ;
   à la fin de chaque saison, des offres (recruteur ou directeur sportif) selon la réputation : rester, monter avec son club, ou partir plus haut.
   Tout est gardé sur l'appareil (cm-carriere). La boutique (test gratuit, aucun paiement) donne de petits coups de pouce. */
const CARR_K = 'cm-carriere', BTQ_K = 'cm-boutique';
const lireJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const ecrireJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* rien */ } };
// 09/12 : la boutique est une rubrique à part, ouverte aussi en partie (Bureau), avec ce qui sert au métier en cours
const BTQ = [
  { id: 'oeil', ic: 'jumelles', prix: '1,99 €', role: 'scout' }, { id: 'conf', ic: 'poignee', prix: '0,99 €', role: 'scout', once: 1 },
  { id: 'budget', ic: 'budget', prix: '1,99 €', role: 'ds' }, { id: 'pres', ic: 'president', prix: '0,99 €', role: 'ds', once: 1 },
  { id: 'd2', ic: 'fusee', prix: '1,99 €', role: 'carr' }, { id: 'd1', ic: 'trophee', prix: '3,99 €', role: 'carr' },
  { id: 'rep', ic: 'pouceHaut', prix: '0,99 €', role: 'carr' }
];
const btq = () => lireJ(BTQ_K, {});
const PORTRAITS_PERSO = ['staff-1', 'staff-3', 'staff-6', 'staff-7', 'staff-2', 'femmes-1', 'femmes-2', 'femmes-4'];
const MO = () => window.FS_MONDE;
const nivLg = lg => (MO().LIGUES[lg] || {}).niv || 55;
// 20/12 : UNE échelle pour tous les pays : le niveau réel d'un club = la force de son championnat (LIGUES[lg].niv)
// plus ou moins 4 selon sa place dans ce championnat (1er ≈ niv + 4, dernier ≈ niv − 4).
// Une D1 argentine (71) vaut ainsi à peu près le haut d'une Ligue 2 (64) ou le bas d'une Ligue 1 (75).
const repNiv = rep => 54 + Math.max(0, Math.min(100, rep)) * 0.28;
function clubsNiv(lg) {
  const W = MONDE_O && MO().clubsDe ? MO().clubsDe(MONDE_O, lg) : null;
  const cs = W && W.length ? W.filter(c => !c.B).map(c => [c.nom, c.f]) : MO().LIGUES[lg].clubs.filter(c => c[2] !== 'B').map(c => [c[0], c[1]]);
  cs.sort((a, b) => b[1] - a[1]);
  return cs.map((c, i) => ({ nom: c[0], lg, e: nivLg(lg) + 4 - 8 * (cs.length > 1 ? i / (cs.length - 1) : 0.5) }));
}
const nivClub = nom => { for (const lg of MO().ORDRE) { const c = clubsNiv(lg).find(x => x.nom === nom); if (c) return c.e; } return null; };
// les clubs d'une liste de pays dont le niveau réel est proche de la cible (la marge s'élargit s'il n'y a personne)
function clubsVers(paysL, cible, pris) {
  const tous = MO().ORDRE.filter(k => !k.startsWith('res-') && paysL.includes(MO().LIGUES[k].pays)).flatMap(clubsNiv).filter(c => !pris.has(c.nom));
  for (const tol of [2, 4, 7, 12, 99]) { const L = tous.filter(c => Math.abs(c.e - cible) <= tol); if (L.length) return L; }
  return [];
}
function genOffres(C, garde, ici, alea) {
  // 20/12 : les offres partent du pays du club ACTUEL (pas du pays choisi à la création) et se jugent sur le niveau réel
  // des championnats : la même échelle pour tous les pays, donc une offre étrangère vaut vraiment le niveau du joueur.
  // Après une montée ou un titre, les offres restent au niveau du club ou plus haut ; un club plus bas ne propose jamais
  // un poste de recruteur (seulement directeur sportif).
  const rnd = alea || Math.random, Lici = ici && MO().LIGUES[ici], pays = Lici ? Lici.pays : C.pays;
  const ePoste = C.poste ? nivClub(C.poste.nom) : null;
  const cible = Math.max(repNiv(C.rep), C.monte && ePoste != null ? ePoste : 0);
  const O = [];
  if (garde) O.push({ ...garde, reste: true });
  const pris = new Set(O.map(o => o.nom));
  const ajoute = (paysL, cb, role) => { const L = clubsVers(paysL, cb, pris); if (!L.length) return; const c = L[Math.floor(rnd() * L.length)]; pris.add(c.nom); O.push({ role, nom: c.nom, lg: c.lg }); };
  ajoute([pays], cible, C.rep >= 25 && rnd() < 0.5 ? 'ds' : 'scout');
  ajoute([pays], cible + (C.rep % 25 >= 15 ? 5 : 0), C.rep >= 40 ? 'ds' : 'scout');
  // avec une bonne réputation, un club d'un autre pays peut appeler, au MÊME niveau réel (équivalence entre championnats)
  if (C.rep >= 35) { const autres = MO().PAYS.map(p => p[0]).filter(x => x !== pays && MO().ORDRE.some(k => MO().LIGUES[k].pays === x)); ajoute(autres, cible, C.rep >= 50 ? 'ds' : 'scout'); }
  if (O.length < 3) ajoute([pays], cible, 'scout');
  if (ici) for (const o of O) if (!o.reste && o.role === 'scout' && nivLg(o.lg) < nivLg(ici) - 1) o.role = 'ds';
  return O.slice(0, 3);
}
// 09/12 : chaque offre dit tout pour choisir : classement prévu, budget, salaire, objectif
const mvA = x => x >= 1 ? `${Math.round(x * 10) / 10} M€` : `${Math.round(x * 1000)} k€`;
function infoOffre(o, p) {
  const rev = p.rev || 5, n = p.n || 18, obj = p.obj || 10;
  const sal = o.role === 'ds' ? 0.06 + rev * 0.0012 : 0.025 + rev * 0.00035;
  return [[tt('carr.of.classement'), tt('carr.of.rang', { r: p.rang || '?', n })],
    [o.role === 'ds' ? tt('carr.of.transferts') : tt('carr.of.budget'), o.role === 'ds' ? mvA(rev * 0.2) : mvA(p.maxT || rev * 0.2)],
    [tt('carr.of.salaire'), tt('carr.of.par_an', { mv: mvA(sal) })],
    [tt('carr.of.cote'), '★'.repeat(Math.round((MO().PAYS_C[MO().LIGUES[o.lg].pays] || {}).cote || 3))],
    [tt('carr.of.objectif'), obj <= 1 ? tt('carr.of.titre') : obj <= 4 ? tt('carr.of.top', { n: obj }) : obj >= n - 4 ? tt('carr.of.maintien') : tt('carr.of.finir', { n: obj })]];
}
const carr = () => lireJ(CARR_K, null);
// 10/12 : chaque carrière est rangée sous l'identifiant de sa partie (cm-carr-<pid>) ; cm-carriere = celle en cours
const ecrireC = C => { ecrireJ(CARR_K, C); if (C && C.pid) ecrireJ('cm-carr-' + C.pid, C); };
function carrPerso(retour) {
  // une nouvelle carrière = une NOUVELLE partie (nouvel identifiant) ; on reprend juste le personnage de la précédente
  const P = carr() || {};
  const C = { nom: P.nom || '', nat: P.nat || 'fr', ph: P.ph || PORTRAITS_PERSO[0], pays: P.pays || 'fr', rep: 10, hist: [], pid: window.FS_SAVE ? window.FS_SAVE.idPartie() : null, migre: 1 };
  const draw = () => {
    $('top').innerHTML = `<button class="back" id="bk">${tt('commun.haut.retour')}</button><div class="tmain"><b>${tt('carr.carte')}</b></div>`;
    $('bk').onclick = retour;
    $('main').innerHTML = `${FS_COM.decor('connexion-2-globe')}<h1 class="hd">${tt('carr.perso')}</h1>
      <div class="cmc carrp"><span class="ava carra"><img class="ph" src="portraits/i/${C.ph}.webp" alt=""></span><label class="grow"><span class="mini">${tt('carr.nom')}</span><input id="cnom" class="cinp" maxlength="24" value="${h(C.nom)}" placeholder="${tt('carr.nom_ex')}"></label></div>
      <div class="sh"><h2 class="h2">${tt('carr.portrait')}</h2></div>
      <div class="carrph">${PORTRAITS_PERSO.map(p => `<button class="ava ${p === C.ph ? 'on' : ''}" data-ph="${p}" aria-label="${p}"><img class="ph" src="portraits/i/${p}.webp" alt=""></button>`).join('')}</div>
      <div class="sh"><h2 class="h2">${tt('carr.nat')}</h2></div>
      <div class="row wrap" style="gap:6px">${MO().PAYS.map(([k, n]) => `<button class="chip ${k === C.nat ? 'on' : ''}" data-nat="${k}">${FS_COM.drapeau(k)} ${h(n)}</button>`).join('')}</div>
      <div class="sh"><h2 class="h2">${tt('carr.pays')}</h2></div>
      <div class="row wrap" style="gap:6px">${MO().PAYS.map(([k, n]) => `<button class="chip ${k === C.pays ? 'on' : ''}" data-py="${k}">${FS_COM.drapeau(k)} ${h(n)}</button>`).join('')}</div>
      <button class="ghostlink" id="btq2">${FS_COM.picto('budget', 18)} ${tt('btq.titre')}</button>`;
    $('foot').innerHTML = `<button class="btn" id="cgo">${tt('carr.voir_offres')}</button>`;
    $('cnom').oninput = e => { C.nom = e.target.value; };
    document.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { C.ph = b.dataset.ph; draw(); });
    document.querySelectorAll('[data-nat]').forEach(b => b.onclick = () => { C.nat = b.dataset.nat; draw(); });
    document.querySelectorAll('[data-py]').forEach(b => b.onclick = () => { C.pays = b.dataset.py; draw(); });
    $('btq2').onclick = () => boutique(draw);
    $('cgo').onclick = () => {
      C.nom = (C.nom || '').trim() || tt('carr.nom_ex');
      const B = btq(); if (!C.hist.length) C.rep = 10 + (B.rep ? 10 : 0) + (B.d1 ? 45 : B.d2 ? 20 : 0);
      ecrireC(C); offres(C, null, retour);
    };
  };
  draw();
}
// l'écran des offres : au départ, et à la fin de chaque saison
function offres(C, garde, retour) {
  const ici0 = garde ? garde.lg : (C.poste && ((MONDE_O && FS_CLUBS.profilMonde ? FS_CLUBS.profilMonde(C.poste.nom, MONDE_O) : FS_CLUBS.profil(C.poste.nom)) || {}).lg) || null;
  const O = genOffres(C, garde, ici0);
  $('ov').innerHTML = ''; $('phone').classList.add('nonav'); $('nav').hidden = true;
  $('top').innerHTML = `${retour ? `<button class="back" id="bk">${tt('commun.haut.retour')}</button>` : ''}<div class="tmain"><b>${tt('carr.carte')}</b></div>`;
  if (retour) $('bk').onclick = retour;
  const RL = { scout: tt('accueil.choixRole_innerHTML.recruteur'), ds: tt('accueil.choixRole_innerHTML.directeur_sportif') };
  // 12/12 : chaque offre est une scène (appel, dîner, lettre…), avec une image selon le niveau du club, une phrase et 3 chiffres
  const nivDe = lg => (MO().LIGUES[lg] || {}).niv || 55;
  const ici = garde ? garde.lg : (C.poste && (FS_CLUBS.profil(C.poste.nom) || {}).lg) || null;
  const hasard = L => L[Math.floor(Math.random() * L.length)];
  const STADE = { grand: 'stade-grand', moyen: 'stade-moyen', petit: 'stade-petit' };
  const img = o => o.reste ? 'scene-vestiaire' : STADE[nivDe(o.lg) >= 72 ? 'grand' : nivDe(o.lg) >= 62 ? 'moyen' : 'petit'];
  const SC = ['appel', 'diner', 'lettre', 'agent', 'visite'];
  const scenes = O.map(o => o.reste ? 'prolong' : null); for (let i = 0; i < O.length; i++) if (!scenes[i]) { const L = SC.filter(x => !scenes.includes(x)); scenes[i] = hasard(L.length ? L : SC); }
  const ecart = o => { if (o.reste) return ''; if (ici && MO().LIGUES[ici] && MO().LIGUES[o.lg].pays !== MO().LIGUES[ici].pays) return `<span class="ofd et">${tt('carr.of.etranger')}</span>`; const d = ici ? nivDe(o.lg) - nivDe(ici) : 0; return d > 3 ? `<span class="ofd up">${tt(d > 12 ? 'carr.of.deux_plus_haut' : 'carr.of.plus_haut')}</span>` : d < -3 ? `<span class="ofd">${tt('carr.of.plus_bas')}</span>` : ''; };
  const phrase = o => hasard(tt(`carr.q.${o.reste ? 'reste' : o.role}`).split('|'));
  const kv = (o, I) => [I[4], I[1], I[0]].map(([k, v]) => `<span><small>${k}</small><b>${v}</b></span>`).join('');
  $('main').innerHTML = `<div class="ofhero" style="background-image:linear-gradient(90deg,rgba(6,20,20,.96) 32%,rgba(6,20,20,.25)),url(decors/scene-president.webp)"><img class="ph" src="portraits/i/${C.ph}.webp" alt=""><span class="grow"><b>${h(C.nom)} ${FS_COM.drapeau(C.nat)}</b><span class="mini">${C.hist.length ? tt('carr.saisons', { n: C.hist.length }) : tt('carr.debut')}</span><span class="ofrep"><i style="width:${Math.round(C.rep)}%"></i></span><span class="mini">${tt('carr.rep', { n: Math.round(C.rep) })}</span></span></div>
    <h1 class="hd">${hasard(tt(C.hist.length ? 'carr.titres' : 'carr.titres_debut').split('|'))}</h1>
    ${O.map((o, i) => { const p = (MONDE_O && FS_CLUBS.profilMonde ? FS_CLUBS.profilMonde(o.nom, MONDE_O) : FS_CLUBS.profil(o.nom)) || {}, I = infoOffre(o, p), k = (FS_CLUBS.couleurs && FS_CLUBS.couleurs(o.nom)) || ['#4A5A5C', '#25302F'], lgx = MO().LIGUES[o.lg];
      return `<button class="offre2 ${o.reste ? 'reste' : ''}" data-of="${i}" style="--k:${k[0]}">${o.reste ? `<span class="ofrib">${tt('carr.ton_club')}</span>` : ''}<span class="ofimg" style="background-image:url(decors/${img(o)}.webp)"><span class="ofhow">${tt('carr.sc.' + scenes[i])}</span><span class="ofec">${FS_CLUBS.ecusson(o.nom, 54)}</span></span>
        <span class="ofbody"><span class="ofnom">${h(o.nom)}</span><span class="ofmet ${o.role}">${o.role === 'ds' ? RL.ds : RL.scout}</span><span class="mini">${h(lgx.nom)} ${FS_COM.drapeau(lgx.pays)} ${ecart(o)}</span></span>
        <span class="ofq">« ${h(phrase(o))} »</span><span class="ofkv">${kv(o, I)}</span></button>`; }).join('')}
    ${C.hist.length ? `<div class="sh"><h2 class="h2">${tt('carr.parcours')}</h2></div><div class="panel lines">${C.hist.slice().reverse().map(x => `<div class="e"><span class="x">${h(x.club)}<small>${RL[x.role]}${x.div ? ' · ' + h(x.div) : ''}</small>${x.bilan ? `<small class="cbil">${h(x.bilan)}</small>` : ''}</span></div>`).join('')}</div>` : ''}`;
  $('foot').innerHTML = '';
  document.querySelectorAll('[data-of]').forEach(b => b.onclick = () => {
    const o = O[+b.dataset.of];
    if (o.reste && o.continuer) { o.continuer(); return; }
    // une carrière = UNE partie = UN identifiant (C.pid) : nouveau club → même emplacement ; nouveau métier → l'emplacement de l'autre métier est effacé
    const S = window.FS_SAVE, ancien = C.slot;
    if (!C.pid) C.pid = (ancien && S.pidDe(ancien)) || S.idPartie();
    C.poste = { role: o.role, nom: o.nom };
    C.slot = S.nouveau(o.role, C.pid);
    ecrireC(C);
    // 20/12 : l'ancien emplacement (autre métier) n'est effacé qu'à la PREMIÈRE sauvegarde du nouveau (FS_SAVE.sauver) : sinon, quitter
    // juste après avoir accepté l'offre faisait perdre la partie
    if (ancien && ancien !== C.slot) { C.aEffacer = ancien; ecrireC(C); }
    // 19/12 : le nouveau club vit dans le MÊME monde (montées, descentes, saisons écoulées) : sinon tout repartait en saison 1
    (o.role === 'ds' ? window.FS_DS_CLUB : window.FS_SCOUT_CLUB)(o.nom, { carriere: true, monde: MONDE_O ? JSON.parse(JSON.stringify(MONDE_O)) : null });
  });
}
// fin de saison d'une partie « carrière » : on note la saison, la réputation bouge, puis les offres (dont rester)
// 15/12 : le monde de la partie qui s'achève : les offres montrent la vraie division et un objectif cohérent avec la force du club
let MONDE_O = null;
function finSaison(x) {
  const C = carr(); if (!C) return;
  MONDE_O = x.monde || null;
  // 20/12 : UNE seule réputation, celle de la carrière : la saison ajoute ce qu'elle a gagné (x.gain), plus le titre, la coupe ou la montée du club
  // (une seule fois par saison, même si l'écran des offres est rouvert)
  const cle = `${x.club}:${x.monde ? x.monde.annee : C.hist.length}`;
  if (C.fin !== cle) {
    const e = window.FS_COM && FS_COM.exploits ? FS_COM.exploits(x.bilanMonde, x.club) : {};
    const gain = x.gain != null ? x.gain : x.rep - C.rep;
    C.rep = Math.max(0, Math.min(100, C.rep + gain + (FS_COM.repExploits ? FS_COM.repExploits(e) : 0)));
    C.monte = e.monte || e.titre ? 1 : 0; C.fin = cle;
    C.hist.push({ role: x.role, club: x.club, div: x.div, bilan: x.bilan });
  }
  ecrireC(C);
  // un DS renvoyé (ou un club sorti du monde suivi) ne peut pas rester
  if (window.FS_SON) FS_SON.jouer('offre');
  offres(C, x.lg && (x.continuer || x.role === 'scout') ? { role: x.role, nom: x.club, lg: x.lg, continuer: x.continuer } : null, null);
}
function boutique(retour, role) {
  let fait = '';
  const draw = () => {
    const B = btq(), L = role ? BTQ.filter(x => x.role === role) : BTQ, autres = role ? BTQ.filter(x => x.role === 'carr') : [];
    const item = x => `<div class="cmc btqi ${B[x.id] && !x.once ? 'hot' : ''}"><span class="ic">${FS_COM.picto(x.ic, 30)}</span><span class="grow"><b>${tt('btq.' + x.id)}</b><span class="mini" style="display:block">${tt('btq.' + x.id + '_sous')}</span><s class="mini">${x.prix}</s></span><button class="btn sm ${B[x.id] && !x.once ? 'sec' : ''}" data-bq="${x.id}" ${x.once && fait === x.id ? 'disabled' : ''}>${x.once ? (fait === x.id ? tt('btq.fait') : tt('btq.obtenir')) : B[x.id] ? tt('btq.retirer') : tt('btq.obtenir')}</button></div>`;
    $('top').innerHTML = `<button class="back" id="bk">${tt('commun.haut.retour')}</button><div class="tmain"><b>${tt('btq.titre')}</b></div>`;
    $('bk').onclick = retour;
    $('main').innerHTML = `<h1 class="hd">${tt('btq.titre')}</h1><div class="btqt">${tt('btq.test')}</div>
      ${role ? `<div class="sh"><h2 class="h2">${role === 'ds' ? tt('accueil.choixRole_innerHTML.directeur_sportif') : tt('accueil.choixRole_innerHTML.recruteur')}</h2></div>` : ''}${L.map(item).join('')}
      ${autres.length ? `<div class="sh"><h2 class="h2">${tt('carr.carte')}</h2></div>${autres.map(item).join('')}` : ''}`;
    $('foot').innerHTML = `<button class="btn" id="bko">${tt('commun.debug_innerHTML.fermer')}</button>`;
    $('bko').onclick = retour;
    document.querySelectorAll('[data-bq]').forEach(b => b.onclick = () => {
      const id = b.dataset.bq, x = BTQ.find(y => y.id === id), B2 = btq();
      if (x.once) { fait = id; if (window.FS_BTQ_HOOK) window.FS_BTQ_HOOK(id); return draw(); }
      B2[id] = !B2[id]; if (id === 'd1' && B2.d1) B2.d2 = false; if (id === 'd2' && B2.d2) B2.d1 = false; ecrireJ(BTQ_K, B2);
      if (window.FS_BTQ_HOOK && role) window.FS_BTQ_HOOK(id);
      draw();
    });
  };
  draw();
}
window.FS_CARR = { carr, finSaison, offres, boutique, btq, bonusBudget: () => (btq().budget ? 1.15 : 1) };
// « Mon compte / Mes sauvegardes » : toutes les carrières en cours (plusieurs par métier), à reprendre d'un toucher ; un seul bouton « Nouvelle partie »
let CHOIX_T = 0;
// 10/12 : chaque partie a un identifiant unique (pid) qui relie ses sauvegardes, quoi qu'il arrive.
// Migration des anciennes sauvegardes (avant l'identifiant, APK n°16) : les parties « carrière » de cet appareil jouées dans un club du parcours
// sont la MÊME partie → elles prennent l'identifiant de la carrière ; on garde la plus récente. Les autres parties gardent leur propre identifiant.
function migrerCarriere() {
  const S = window.FS_SAVE, C = window.FS_CARR && window.FS_CARR.carr();
  if (!S || !S.deplacer || !C || !C.poste || C.migre) return;
  const L = S.listeLocale();
  if (!C.pid) C.pid = (C.slot && S.pidDe(C.slot)) || S.idPartie();
  const clubs = new Set([...(C.hist || []).map(x => x.club), C.poste.nom]);
  const enCarr = x => x.pid === C.pid || x.nom === C.slot || (clubs.has(x.club) && (x.carr || /\\"carriere\\":true/.test(S.brut(x.nom) || '')));
  const cand = L.filter(enCarr);
  if (cand.length) {
    const garde = cand[0]; // la plus récente (liste triée)
    const vers = garde.role + '-' + C.pid;
    cand.slice(1).forEach(x => { if (x.nom !== vers) S.effacer(x.nom); });
    S.deplacer(garde.nom, vers);
    C.slot = vers;
  }
  C.migre = 1; ecrireC(C);
}
// une partie = une seule carte : si deux emplacements portent le même identifiant (ex. changement de métier interrompu), on garde le plus récent
function unique(L) {
  const vu = new Set(), trop = [];
  for (const x of L) { const k = x.pid || x.nom; if (vu.has(k)) trop.push(x); else vu.add(k); }
  trop.forEach(x => window.FS_SAVE.effacer(x.nom));
  return L.filter(x => !trop.includes(x));
}
// 18/12 : la sauvegarde ne montre que la saison (plus la phase : « en accéléré », « Mercato d'été semaine 3 »…), anciennes sauvegardes comprises
function labSaison(lab) {
  const m = String(lab || '').match(/^Saison \d+/) || String(lab || '').match(/^\d{4}-\d{2}/);
  return m ? (/^\d/.test(m[0]) ? tt('accueil.sauvegarde.saison', { s: m[0] }) : m[0]) : '';
}
function choix() {
  if (!window.FS_SAVE) return choixRole(false);
  const tok = ++CHOIX_T, ici = () => tok === CHOIX_T && $('main').querySelector('.choixk');
  const METIER = { ds: tt('accueil.choixRole_innerHTML.directeur_sportif'), scout: tt('accueil.choixRole_innerHTML.recruteur') };
  try { migrerCarriere(); } catch (e) { console.warn('migration des sauvegardes', e); }
  const loc = window.FS_SAVE.listeLocale ? window.FS_SAVE.listeLocale() : [];
  // l'accueil s'affiche tout de suite avec les sauvegardes de l'appareil ; le compte en ligne complète ensuite
  if (loc.length) montrer(loc, null);
  else { document.body.classList.remove('ds'); $('phone').classList.add('nonav'); $('nav').hidden = true; $('foot').innerHTML = ''; $('top').innerHTML = `<span class="cmmini">${LOGO('')}</span>`; $('main').innerHTML = `<p class="sub choixk" style="margin-top:30px">${tt('accueil.choix_onclick.chargement')}</p>`; }
  Promise.all([window.FS_SAVE.liste().catch(() => []), window.FS_SAVE.etat ? window.FS_SAVE.etat().catch(() => null) : Promise.resolve(null)]).then(([L, e]) => {
    if (!ici()) return; // l'écran a changé entre-temps
    if (!L.length && !(e && e.connecte)) return choixRole(false);
    if (loc.length && !(e && e.connecte) && L.length === loc.length) return; // rien de neuf
    montrer(L, e);
  });
  function montrer(L, e) {
    L = unique(L);
    const parts = L.map(pk => ({ n: pk.nom, r: pk.role, m: METIER[pk.role], pk }));
    document.body.classList.remove('ds'); $('phone').classList.add('nonav'); $('nav').hidden = true; $('ov').innerHTML = '';
    $('top').innerHTML = `<span class="cmmini">${LOGO('')}</span>`;
    $('main').innerHTML = `<p class="kick choixk">${tt('accueil.choix_innerHTML.mon_compte')}</p><h1 class="hd">${tt('accueil.choix_innerHTML.mes_sauvegardes')}</h1>
      ${e && e.connecte ? `<div class="acct"><span class="ava s">${FS_COM.picto('profil', 22)}</span><span class="grow"><b>${h(e.connecte.nom || e.connecte.email)}</b><span class="mini">${h(e.connecte.email || '')}</span></span><button class="chip ghost" id="deco">${tt('accueil.choix_innerHTML.se_deconnecter')}</button></div>
        <p class="mini" style="margin:4px 2px 12px">${tt('accueil.choix_innerHTML.sauvegarde_automatique_sur_compte')}</p>` : `<p class="mini" style="margin:0 2px 12px">${tt('accueil.choix_innerHTML.sauvegardes_sur_cet_appareil', { x: e && e.google ? ` ${tt('accueil.choix_innerHTML.encore_connecte')}` : '' })}</p>`}
      ${parts.length ? parts.map(x => `<div class="savec"><button class="savem" data-rep="${x.n}"><span class="ava">${FS_COM.picto(x.r === 'ds' ? 'president' : 'jumelles', 24)}</span><span class="grow"><b>${h(x.pk.club || tt('commun.VUES_innerHTML.ma_carriere'))}</b><span class="mini">${x.m}${labSaison(x.pk.lab) ? ' · ' + h(labSaison(x.pk.lab)) : ''}</span><span class="mini">${tt('accueil.choix_innerHTML.sauvegardee', { h: h(window.FS_SAVE.quand(x.pk.at)) })}</span></span></button><button class="chip ghost xs" data-menu="${x.n}" aria-label="${tt('accueil.choix_innerHTML.options_partie')}">${FS_COM.picto('menu', 20)}</button></div>`).join('')
        : `<div class="panel"><p class="mini" style="margin:0">${tt('accueil.choix_innerHTML.aucune_carriere_cours_lance')}</p></div>`}
      ${e && e.admin ? `<a class="btn sec" href="/admin" style="text-decoration:none;display:flex;align-items:center;justify-content:center;margin-top:10px">${tt('accueil.choix_innerHTML.statistiques')}</a>` : ''}`;
    $('foot').innerHTML = `<button class="btn" id="np">${tt('accueil.choixRole_innerHTML.nouvelle_partie_2')}</button>`;
    $('np').onclick = () => choixRole(true);
    if ($('deco')) $('deco').onclick = () => window.FS_SAVE.deconnecter().then(() => location.reload());
    const illisible = b => b.querySelector('.grow').insertAdjacentHTML('beforeend', `<span class="mini neg">${tt('accueil.choix_illisible.cette_sauvegarde_se_lit')}</span>`);
    document.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => {
      if (b.dataset.lit) return; b.dataset.lit = '1';
      const x = parts.find(p => p.n === b.dataset.rep);
      b.querySelector('.grow').insertAdjacentHTML('beforeend', `<span class="mini lit">${tt('accueil.choix_onclick.chargement')}</span>`);
      window.FS_SAVE.lire(x.n).then(pk => {
        const l = b.querySelector('.lit'); if (l) l.remove(); delete b.dataset.lit;
        if (!pk) return illisible(b);
        window.FS_SAVE.choisir(x.r, x.n);
        // une partie carrière reprise redevient la carrière en cours (son parcours, sa réputation)
        const Cp = x.pk.pid && lireJ('cm-carr-' + x.pk.pid, null); if (Cp) ecrireJ(CARR_K, Cp);
        const ok = x.r === 'ds' ? window.FS_DS_REPRENDRE(pk) : window.FS_SCOUT_REPRENDRE(pk);
        if (!ok) illisible(b);
      }, () => { delete b.dataset.lit; illisible(b); });
    });
    document.querySelectorAll('[data-menu]').forEach(b => b.onclick = () => {
      const x = parts.find(p => p.n === b.dataset.menu);
      $('ov').innerHTML = `<div class="ov" id="ovb"><div class="modal"><h2>${h(x.pk.club || tt('commun.VUES_innerHTML.ma_carriere'))}</h2><p>${x.m} · ${h(x.pk.lab || '')}</p><div class="row"><button class="btn sec" id="mno">${tt('commun.debug_innerHTML.fermer')}</button><button class="btn danger" id="msup">${tt('accueil.onclick_innerHTML.supprimer')}</button></div></div></div>`;
      $('mno').onclick = () => { $('ov').innerHTML = ''; };
      $('msup').onclick = () => { $('ov').querySelector('.modal').innerHTML = `<h2>${tt('accueil.onclick_innerHTML.supprimer_cette_carriere')}</h2><p>${tt('accueil.onclick_innerHTML.sera_effacee_pourra_recuperer', { h: h(x.pk.club || ''), m: x.m, x: e && e.connecte ? ` ${tt('accueil.onclick_innerHTML.compte')}` : ` ${tt('accueil.onclick_innerHTML.cet_appareil')}` })}</p><div class="row"><button class="btn sec" id="mno2">${tt('commun.confirmerRecommencerScou.annuler')}</button><button class="btn danger" id="mok">${tt('accueil.onclick_innerHTML.supprimer_2')}</button></div>`;
        $('mno2').onclick = () => { $('ov').innerHTML = ''; };
        $('mok').onclick = () => { try { if (x.pk.pid) { localStorage.removeItem('cm-carr-' + x.pk.pid); const Ca = carr(); if (Ca && Ca.pid === x.pk.pid) localStorage.removeItem(CARR_K); } } catch (e2) { /* rien */ } Promise.resolve(window.FS_SAVE.effacer(x.n)).catch(() => null).then(() => { $('ov').innerHTML = ''; choix(); }); }; };
    });
  }
}
window.FS_CHOIX = choix;
window.FS_LOGO = LOGO;
window.FS_CONNEXION = () => connexionObligatoire(); // pour les captures et les tests
document.addEventListener('click', e => { if (e.target.closest('[data-role-choice]')) { e.preventDefault(); choix(); } });
// Sur le serveur du jeu (Cloudflare), la connexion Google est obligatoire : première page = « Se connecter avec Google ».
// Sans serveur (GitHub Pages, APK, fichier local), le jeu s'ouvre directement, comme avant.
function connexionObligatoire() {
  document.body.classList.remove('ds');
  $('ov').innerHTML = '';
  $('phone').classList.add('nonav', 'login');
  const fonds = ['1-carnet', '2-globe', '3-polaroids', '4-tableau'];
  $('phone').style.setProperty('--fond-cnx', `linear-gradient(180deg,#00191a 0%,rgba(0,25,26,.6) 34%,rgba(0,25,26,0) 58%,rgba(0,25,26,.4) 100%),url(decors/connexion-${fonds[Math.floor(Math.random() * fonds.length)]}.webp)`);
  $('nav').hidden = true; $('nav').innerHTML = '';
  $('top').classList.remove('club');
  $('top').innerHTML = '';
  const erreur = /[?&]connexion=erreur/.test(location.search) || /[?&]error=/.test(location.search);
  $('main').innerHTML = `<div class="cnx">${LOGO()}<div class="globe" aria-hidden="true"></div></div>
    ${erreur ? `<p class="cnxerr" role="alert">${tt('accueil.connexionObligatoire_inn.connexion_abouti_reessaie')}</p>` : ''}`;
  $('foot').innerHTML = `<button class="gbtn" id="cnx">${GOOGLE}<span>${tt('accueil.connexionObligatoire_inn.se_connecter_avec_google')}</span></button>`;
  $('cnx').onclick = allerVersGoogle;
}
// APK : Google refuse les connexions dans une appli « WebView ». On ouvre donc Google dans le navigateur du téléphone,
// qui rend la main à l'appli par clubmercato://connecte?cookie=… ; le jeu pose alors la session (/connexion/appli).
const PLUG = () => (window.Capacitor && window.Capacitor.Plugins) || {};
function allerVersGoogle() {
  const { Browser } = PLUG();
  if (Browser) Browser.open({ url: location.origin + '/connexion/google?appli=1' });
  else location.href = '/connexion/google';
}
if (PLUG().App) PLUG().App.addListener('appUrlOpen', ({ url }) => {
  if (!/^clubmercato:/.test(url || '')) return;
  try { if (PLUG().Browser) PLUG().Browser.close(); } catch (e) { /* déjà fermé */ }
  let cookie = null; try { cookie = new URL(url).searchParams.get('cookie'); } catch (e) { cookie = null; }
  location.href = cookie ? '/connexion/appli?cookie=' + encodeURIComponent(cookie) : '/?connexion=erreur';
});
// 13/12 : bouton retour d'Android = la flèche ← du jeu ; sans flèche (accueil), on demande avant de quitter
if (PLUG().App) PLUG().App.addListener('backButton', () => {
  const b = [...document.querySelectorAll('#bk, .back')].find(x => x.offsetParent !== null);
  if (b) b.click(); else if (window.confirm(tt('com.quitter'))) PLUG().App.exitApp();
});
if (window.FS_SAVE && window.FS_SAVE.etat && /^https?:$/.test(location.protocol) && !(window.FS_SAVE.listeLocale && window.FS_SAVE.listeLocale().length)) {
  $('main').innerHTML = `<p class="sub" style="margin-top:30px">${tt('accueil.choix_onclick.chargement')}</p>`;
  window.FS_SAVE.etat().then(e => { if (e && e.google && !e.connecte) connexionObligatoire(); else choix(); }, () => choix());
} else {
  choix();
  if (window.FS_SAVE && window.FS_SAVE.etat && /^https?:$/.test(location.protocol)) window.FS_SAVE.etat().then(e => { if (e && e.google && !e.connecte && $('main').querySelector('.choixk')) connexionObligatoire(); }, () => null);
}
}
