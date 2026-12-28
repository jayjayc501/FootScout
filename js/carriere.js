{
/* ---------- le choix du rôle ---------- */
const $ = id => document.getElementById(id);
const h = s => String(s == null ? '' : s).replace(/[<>&"]/g, '');
// le logo Club Mercato, le même dans toutes les langues, sans slogan (27/12, Jérome)
const LOGO = () => `<div class="cmlogo" role="img" aria-label="${tt('commun.haut.club_mercato')}"><img src="icone/logo.webp" alt="${tt('commun.haut.club_mercato')}" decoding="async"></div>`;
const GOOGLE = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l7.9-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6C6.6 42.6 14.6 48 24 48z"/></svg>';
// une nouvelle partie : ton nom (Recruteur et DS ; la Carrière et le stage ont le même champ sur leur premier écran)
function nommer(role, retour) {
  $('top').innerHTML = `<button class="back" id="bk">${tt('commun.haut.retour')}</button><div class="tmain"><b>${tt(role === 'ds' ? 'accueil.choixRole_innerHTML.directeur_sportif' : 'accueil.choixRole_innerHTML.recruteur')}</b></div>${FS_COM.btnCompte()}`;
  $('bk').onclick = retour;
  $('main').innerHTML = `${FS_COM.decor(role === 'ds' ? 'metier-ds' : 'metier-recruteur')}<h1 class="hd">${tt('accueil.choixRole_innerHTML.nouvelle_partie')}</h1>${FS_COM.champNom('nomj')}`;
  $('foot').innerHTML = `<button class="btn" id="nomgo">${tt('form.continuer')}</button>`;
  $('nomgo').onclick = () => { FS_COM.lireNom('nomj'); if (window.FS_SAVE && window.FS_SAVE.nouveau) window.FS_SAVE.nouveau(role); (role === 'ds' ? window.FS_DS : window.FS_SCOUT)(); };
}
// 22/12 (Jérome) : seul le compte admin choisit son mode (Carrière, Stage, Recruteur, DS). Tous les autres : le stage (diplôme), puis leur carrière.
// L'admin est reconnu par le serveur (/api/etat, secret ADMINS du Worker), aucune adresse dans le code ; les robots posent window.FS_ADMIN.
const estAdmin = e => !!(window.FS_ADMIN || (e && e.admin));
function nouvellePartie(retour, parties = 0) {
  if (estAdmin()) return choixRole(retour);
  const S = window.FS_SAVE, avant = $('main').firstChild;
  const suite = e => { if ($('main').firstChild !== avant) return; if (estAdmin(e)) choixRole(retour); else jeuCarriere(retour, parties); }; // l'écran a changé entre-temps : on n'y touche pas
  if (!S || !S.qui) return suite(null);
  // une réponse manquée (réseau) est redemandée une fois : sinon l'admin perdrait son choix jusqu'au prochain rechargement
  S.etat().then(e => S.qui(!e)).then(suite, () => suite(null));
}
// le stage peut être passé quand le diplôme est déjà obtenu (sur cet appareil, ou une partie existe déjà sur le compte)
function jeuCarriere(retour, parties) {
  const deja = parties || FS_FORM.fait() || window.FS_SAVE.listeLocale().length;
  FS_FORM.lancer({ retour: retour ? choix : null, passer: deja ? () => carrPerso(choix) : null });
}
// une nouvelle partie : le choix du métier (admin)
function choixRole(retour) {
  if (window.FS_SAVE) FS_SAVE.joue(null);
  if (window.FS_SON) FS_SON.ambiance('');
  document.body.classList.remove('ds'); $('phone').classList.remove('login');
  $('ov').innerHTML = '';
  $('phone').classList.add('nonav');
  $('nav').hidden = true; $('nav').innerHTML = '';
  $('top').classList.remove('club');
  $('top').innerHTML = retour ? `<button class="back" id="bk">${tt('commun.haut.retour')}</button><div class="tmain"><b>${tt('accueil.choixRole_innerHTML.nouvelle_partie')}<span>${tt('commun.haut.club_mercato')}</span></b></div>${FS_COM.btnCompte()}` : `<span class="cmmini">${LOGO()}</span>${FS_COM.btnCompte()}`;
  if (retour) $('bk').onclick = choix;
  $('foot').innerHTML = '';
  $('main').innerHTML = `
    <h1 class="hd">${tt('accueil.choixRole_innerHTML.quel_metier')}</h1>
    <button class="tile hot role" data-role="scout"><span class="rimg" style="background-image:url(decors/metier-recruteur.webp)"></span><span class="rbody"><span class="ib gold">${FS_COM.picto('jumelles', 24)}</span><span class="grow"><span class="lab" style="font-size:22px">${tt('accueil.choixRole_innerHTML.recruteur')}</span></span><span class="chev">›</span></span></button>
    <button class="tile hot role" data-role="ds"><span class="rimg" style="background-image:url(decors/metier-ds.webp)"></span><span class="rbody"><span class="ib gold">${FS_COM.picto('president', 24)}</span><span class="grow"><span class="lab" style="font-size:22px">${tt('accueil.choixRole_innerHTML.directeur_sportif')}</span></span><span class="chev">›</span></span></button>`;
  document.querySelectorAll('[data-role]').forEach(b => b.onclick = () => nommer(b.dataset.role, () => choixRole(retour)));
  // 08/12 nuit : le mode carrière (en premier) et la boutique (test gratuit)
  $('main').insertAdjacentHTML('afterbegin', `<button class="tile hot role" data-carr="1"><span class="rimg" style="background-image:url(decors/connexion-2-globe.webp)"></span><span class="rbody"><span class="ib gold">${FS_COM.picto('trophee', 24)}</span><span class="grow"><span class="lab" style="font-size:22px">${tt('carr.carte')}</span></span><span class="chev">›</span></span></button>`);
  $('main').querySelector('h1.hd') && $('main').prepend($('main').querySelector('h1.hd'));
  $('main').insertAdjacentHTML('beforeend', `<button class="ghostlink" id="btq">${FS_COM.picto('budget', 18)} ${tt('btq.titre')}</button>`);
  // 21/12 soir : Carrière commence par le stage de recruteur (diplôme) tant qu'il n'est pas fait ; Recruteur et DS restent directs (tests de Jérome)
  $('main').querySelector('[data-carr]').onclick = () => window.FS_FORM && !FS_FORM.fait() ? FS_FORM.lancer() : carrPerso(() => choixRole(retour));
  $('btq').onclick = () => boutique(() => choixRole(retour));
  // 21/12 soir : le stage de recruteur = une vraie carte illustrée, juste sous Carrière (Jérome : « un visuel comme le reste »)
  { $('main').querySelector('[data-carr]').insertAdjacentHTML('afterend', `<button class="tile hot role" id="fstage"><span class="rimg" style="background-image:url(decors/connexion-1-carnet.webp)"></span><span class="rbody"><span class="ib gold">${FS_COM.picto('rapport', 24)}</span><span class="grow"><span class="lab" style="font-size:22px">${tt('form.refaire')}</span></span><span class="chev">›</span></span></button>`); $('fstage').onclick = () => window.FS_FORM && FS_FORM.refaire(); }
  // les 4 cartes en grille 2 × 2 : tout le choix tient sur un écran
  const g = document.createElement('div'); g.className = 'roles4'; $('main').querySelectorAll('.tile.role').forEach(t => g.appendChild(t)); $('main').querySelector('h1.hd').after(g);
}

/* ================= MODE CARRIÈRE (08/12 nuit) =================
   Un personnage (nom, nationalité), un pays de départ, un premier poste en bas (D3) ;
   à la fin de chaque saison, des offres (recruteur ou directeur sportif) selon la réputation : rester, monter avec son club, ou partir plus haut.
   Tout est gardé sur l'appareil (cm-carriere). La boutique (test gratuit, aucun paiement) donne de petits coups de pouce. */
const CARR_K = 'cm-carriere';
const lireJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const ecrireJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* rien */ } };
// 09/12 : la boutique est une rubrique à part, ouverte aussi en partie (Bureau), avec ce qui sert au métier en cours
const BTQ = [
  { id: 'conf', ic: 'president', prix: '0,99 €', role: 'scout' },
  { id: 'budget', ic: 'budget', prix: '1,99 €', role: 'ds' }, { id: 'pres', ic: 'president', prix: '0,99 €', role: 'ds' },
  { id: 'd2', ic: 'fusee', prix: '1,99 €', role: 'carr' }, { id: 'd1', ic: 'trophee', prix: '3,99 €', role: 'carr' },
  { id: 'ds', ic: 'contrat', prix: '1,99 €', role: 'carr' }, { id: 'rep', ic: 'etoile', prix: '0,99 €', role: 'carr' }
];
// 27/12 (Jérome) : la boutique ne montre que ce qui sert là où on en est. En partie, chaque métier donne sa situation :
// window.FS_BTQ_CTX = { pays, ok: { id: vrai/faux }, packs: [ouverts], bloque(nat) : le quota d'étrangers est plein pour elle, voir(id) }. Hors partie : seulement les départs de carrière.
const PACK = id => ({ id: 'pk-' + id, pack: id, ic: 'globe', prix: '1,99 €', role: 'pack' });
const btqDispo = role => {
  const B = btq(), X = role && window.FS_BTQ_CTX;
  if (role) return { L: BTQ.filter(x => x.role === role && (!X || X.ok[x.id])), P: X ? FS_COM.packsPour(X.pays).filter(id => !X.bloque || X.packs.includes(id) || FS_COM.PACKS[id].some(n => !X.bloque(n))).map(PACK) : [], C: [] };
  return { L: [], P: [], C: BTQ.filter(x => x.role === 'carr' && !(x.id === 'd2' && B.d1) && !(x.id === 'rep' && B.rep >= 9)) }; // la D1 prise, la D2 ne sert plus ; au-delà de +90, la réputation non plus
};
// 22/12 : TOUT GRATUIT pour tester, même dans l'APK (demande de Jérome). AVANT LE LANCEMENT : passer BTQ_GRATUITE à false,
// les prix et le paiement Google Play reviennent, et les réserves prises gratuitement sont oubliées (autre clé).
const BTQ_GRATUITE = true;
const PAY = () => (BTQ_GRATUITE ? null : PLUG().NativePurchases || null);
const SKU = id => 'cm_' + String(id).replace(/^pk-.*/, 'pack'); // produits consommables à créer dans la Play Console (cm_conf, cm_budget… ; un seul, cm_pack, pour tous les packs)
// 22/12 (Jérome) : tous les bonus sont temporaires ou à usage unique : jamais « Activé », on peut en prendre plusieurs.
// conf, pres, budget : tout de suite dans la partie ; pack : jusqu'à la fin de la saison ; d2, d1, ds, rep : pour la prochaine carrière.
// La réserve = ceux qui attendent d'être utilisés, { id: nombre } ; elle survit au changement de club.
const BTQ_K = BTQ_GRATUITE ? 'cm-reserve-essai' : 'cm-reserve';
const btq = () => lireJ(BTQ_K, {});
const reserver = (id, n) => { const B = btq(); B[id] = Math.max(0, (B[id] || 0) + n); ecrireJ(BTQ_K, B); };
const prendreReserve = id => { if (!btq()[id]) return false; reserver(id, -1); return true; };
// une carrière démarre : elle utilise un départ (D1 avant D2), un départ en directeur sportif et les réputations comptées dans son départ
const consommerDepart = C => { if (!prendreReserve('d1')) prendreReserve('d2'); prendreReserve('ds'); if (C.repB) reserver('rep', -C.repB); delete C.repB; };
// la réputation de départ d'une carrière (créée à la main ou après le stage), avec les bonus de la boutique
// (100 au plus : les réputations qui ne serviraient à rien restent en réserve ; C.repB = combien celle-ci en utilise)
function departCarriere(C, base) {
  C.base = base; // gardée : un bonus pris juste après, sur l'écran des offres, refait le calcul
  const B = btq(), b = Math.max(base, B.d1 ? 55 : B.d2 ? 30 : 0);
  C.repB = Math.min(B.rep || 0, Math.ceil((100 - b) / 10)); C.rep = Math.min(100, b + 10 * C.repB); return C;
}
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
// div : 1 = première division seulement, 2 = deuxième (bonus « Démarrer en D1 / D2 » de la boutique), 3 = troisième (départ normal), 0 = toutes
const rangDiv = k => { let n = 1; for (let l = MO().LIGUES[k]; l && l.haut; l = MO().LIGUES[l.haut]) n++; return n; };
function clubsVers(paysL, cible, pris, div) {
  const tous = MO().ORDRE.filter(k => !k.startsWith('res-') && (!div || rangDiv(k) === div) && paysL.includes(MO().LIGUES[k].pays)).flatMap(clubsNiv).filter(c => !pris.has(c.nom));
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
  const B = btq(), div = garde || C.poste || C.hist.length ? 0 : B.d1 ? 1 : B.d2 ? 2 : C.repB ? 0 : 3; // premières offres seulement : D3, sauf bonus de la boutique (22/12, Jérome : le stage menait à la D2)
  const dsD = B.ds && !garde && !C.poste && !C.hist.length; // bonus « Démarrer directeur sportif » : toutes les premières offres
  const O = [];
  if (garde) O.push({ ...garde, reste: true });
  const pris = new Set(O.map(o => o.nom));
  const ajoute = (paysL, cb, role, dv = div) => { const L = clubsVers(paysL, cb, pris, dv); if (!L.length) return; const c = L[Math.floor(rnd() * L.length)]; pris.add(c.nom); O.push({ role: dsD ? 'ds' : role, nom: c.nom, lg: c.lg }); };
  // 21/12 : au sortir du stage de recruteur, trois à cinq clubs, tous de pays différents (postes de recruteur)
  if (C.stage) { const L = MO().PAYS.map(p => p[0]).filter(x => MO().ORDRE.some(k => MO().LIGUES[k].pays === x)); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } const n = 3 + (rnd() < 0.5 ? 1 : 0) + (rnd() < 0.25 ? 1 : 0); for (const x of L) { if (O.length >= n) break; ajoute([x], cible, 'scout'); } return O; }
  // 23/12 (retours de Jérome) : entre 3 et 5 offres (rester compris), plus nombreuses quand on est connu ; l'étranger n'attend plus une grosse
  // réputation (toujours au moins une offre d'un autre pays dès 4 offres, sinon une fois sur deux) ; tant qu'on est peu connu, un club de
  // troisième division cherche souvent un directeur sportif
  const x3 = C.rep / 100, N = 3 + (rnd() < 0.5 + x3 * 0.5 ? 1 : 0) + (rnd() < 0.25 + x3 * 0.5 ? 1 : 0);
  // 25/12 (Jérome) : en fin de saison, seuls les clubs du même calendrier appellent (Europe et Japon ; Brésil et Argentine) ; les autres : offreSurprise
  const meme = x => !C.poste || MO().grPays(x) === MO().grPays(pays), autres = MO().PAYS.map(p => p[0]).filter(x => x !== pays && meme(x) && MO().ORDRE.some(k => MO().LIGUES[k].pays === x));
  const nEtr = N >= 4 ? (N === 5 && rnd() < 0.2 + x3 * 0.6 ? 2 : 1) : rnd() < 0.5 ? 1 : 0;
  const dsD3 = (!div || div === 3) && C.rep < 45 && rnd() < 0.65 - x3 * 0.6;
  ajoute([pays], cible, C.rep >= 25 && rnd() < 0.5 ? 'ds' : 'scout');
  for (let i = 0; i < nEtr; i++) ajoute(autres, cible, rnd() < (C.rep >= 50 ? 0.7 : C.rep >= 25 ? 0.4 : 0.15) ? 'ds' : 'scout');
  if (dsD3 && O.length < N) ajoute(rnd() < 0.75 ? [pays] : autres, Math.min(cible, repNiv(20)), 'ds', 3);
  for (let i = 0; i < 6 && O.length < N; i++) ajoute([pays], cible + (C.rep % 25 >= 15 && !i ? 5 : 0), rnd() < (C.rep >= 40 ? 0.75 : C.rep >= 25 ? 0.4 : 0.15) ? 'ds' : 'scout');
  if (ici) for (const o of O) if (!o.reste && o.role === 'scout' && nivLg(o.lg) < nivLg(ici) - 1) o.role = 'ds';
  return O.slice(0, N);
}
// 09/12 : chaque offre dit tout pour choisir : classement prévu, budget, salaire, objectif
const mvA = x => x >= 1 ? tt.argent(tt.virg(Math.round(x * 10) / 10), 'M') : tt.argent(Math.round(x * 1000), 'k');
function infoOffre(o, p) {
  const rev = p.rev || 5, n = p.n || 18, obj = p.obj || 10;
  const sal = o.role === 'ds' ? 0.06 + rev * 0.0012 : 0.025 + rev * 0.00035;
  return [[tt('carr.of.classement'), tt('carr.of.rang', { r: p.rang ? tt.ord(p.rang) : '?', n })],
    [o.role === 'ds' ? tt('carr.of.transferts') : tt('carr.of.budget'), o.role === 'ds' ? mvA(rev * 0.2) : mvA(p.maxT || rev * 0.2)],
    [tt('carr.of.salaire'), tt('carr.of.par_an', { mv: mvA(sal) })],
    [tt('carr.of.cote'), '★'.repeat(Math.round((MO().PAYS_C[MO().LIGUES[o.lg].pays] || {}).cote || 3))],
    [tt('carr.of.objectif'), obj <= 1 ? tt('carr.of.titre') : obj <= 4 ? tt('carr.of.top', { n: obj }) : obj >= n - 4 ? tt('carr.of.maintien') : tt('carr.of.finir', { n: obj, o: tt.ord(obj) })]];
}
// 22/12 : son parcours (bilans, divisions, historique) suit la langue choisie
const carr = () => { let C = lireJ(CARR_K, null); if (C && C.langue !== tt.langue) { C = FS_RETRAD.objet(C, C.langue || null); C.langue = tt.langue; ecrireJ(CARR_K, C); } return C; };
// 10/12 : chaque carrière est rangée sous l'identifiant de sa partie (cm-carr-<pid>) ; cm-carriere = celle en cours
const ecrireC = C => { if (C) C.langue = tt.langue; ecrireJ(CARR_K, C); if (C && C.pid) ecrireJ('cm-carr-' + C.pid, C); };
function carrPerso(retour) {
  // une nouvelle carrière = une NOUVELLE partie (nouvel identifiant) ; on reprend juste le personnage de la précédente
  const P = carr() || {};
  const C = { nom: P.nom || '', nat: P.nat || 'fr', pays: P.pays || 'fr', rep: 10, hist: [], pid: window.FS_SAVE ? window.FS_SAVE.idPartie() : null, migre: 1 };
  const draw = () => {
    $('top').innerHTML = `<button class="back" id="bk">${tt('commun.haut.retour')}</button><div class="tmain"><b>${tt('carr.carte')}</b></div>${FS_COM.btnCompte()}`;
    $('bk').onclick = retour;
    $('main').innerHTML = `${FS_COM.decor('connexion-2-globe')}<h1 class="hd">${tt('carr.perso')}</h1>
      ${FS_COM.champNom('cnom', C.nom)}
      <div class="sh"><h2 class="h2">${tt('carr.nat')}</h2></div>
      <div class="row wrap" style="gap:6px">${MO().PAYS.map(([k, n]) => `<button class="chip ${k === C.nat ? 'on' : ''}" data-nat="${k}">${FS_COM.drapeau(k)} ${h(n)}</button>`).join('')}</div>
      <div class="sh"><h2 class="h2">${tt('carr.pays')}</h2></div>
      <div class="row wrap" style="gap:6px">${MO().PAYS.map(([k, n]) => `<button class="chip ${k === C.pays ? 'on' : ''}" data-py="${k}">${FS_COM.drapeau(k)} ${h(n)}</button>`).join('')}</div>
      ${btqBandeau()}`;
    $('foot').innerHTML = `<button class="btn" id="cgo">${tt('carr.voir_offres')}</button>`;
    $('cnom').oninput = e => { C.nom = e.target.value; };
    document.querySelectorAll('[data-nat]').forEach(b => b.onclick = () => { C.nat = b.dataset.nat; draw(); });
    document.querySelectorAll('[data-py]').forEach(b => b.onclick = () => { C.pays = b.dataset.py; draw(); });
    $('btq2').onclick = () => boutique(draw);
    $('cgo').onclick = () => {
      C.nom = FS_COM.lireNom('cnom');
      if (!C.hist.length) departCarriere(C, 10);
      ecrireC(C); offres(C, null, retour);
    };
  };
  draw();
}
// l'écran des offres : au départ, et à la fin de chaque saison
// surp : une seule offre, en pleine saison ({ o, non, quitter }) : on ouvre directement la page du club, « Refuser » ou « Signer »
function offres(C, garde, retour, adieu, surp) {
  const ici0 = garde ? garde.lg : (C.poste && ((MONDE_O && FS_CLUBS.profilMonde ? FS_CLUBS.profilMonde(C.poste.nom, MONDE_O) : FS_CLUBS.profil(C.poste.nom)) || {}).lg) || null;
  const O = surp ? [surp.o] : genOffres(C, garde, ici0);
  const debut = !C.poste && !C.hist.length && !surp && !garde;
  // 27/12 (Jérome) : avec « Démarrer en D1 / D2 », on choisit soi-même son club dans cette division, au lieu d'attendre des offres
  const B0 = btq(), divC = debut ? (B0.d1 ? 1 : B0.d2 ? 2 : 0) : 0, stC = { pays: C.pays };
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
  const liste = `<div class="ofhero" style="background-image:linear-gradient(90deg,rgba(6,20,20,.96) 32%,rgba(6,20,20,.25)),url(decors/scene-president.webp)"><span class="grow"><b><span data-brut>${h(C.nom)}</span> ${FS_COM.drapeau(C.nat)}</b><span class="mini">${C.hist.length ? tt('carr.saisons', { n: C.hist.length }) : tt('carr.debut')}</span><span class="ofrep"><i style="width:${Math.round(C.rep)}%"></i></span><span class="mini">${tt('carr.rep', { n: Math.round(C.rep) })}</span></span></div>
    <h1 class="hd">${hasard(tt(divC ? 'commun.VUES_innerHTML.choisis_club' : C.hist.length ? 'carr.titres' : 'carr.titres_debut').split('|'))}</h1>${debut ? btqBandeau() : ''}
    ${divC ? '<div id="choixClub"></div>' : O.map((o, i) => { const p = (MONDE_O && FS_CLUBS.profilMonde ? FS_CLUBS.profilMonde(o.nom, MONDE_O) : FS_CLUBS.profil(o.nom)) || {}, I = infoOffre(o, p), k = (FS_CLUBS.couleurs && FS_CLUBS.couleurs(o.nom)) || ['#4A5A5C', '#25302F'], lgx = MO().LIGUES[o.lg];
      return `<button class="offre2 ${o.reste ? 'reste' : ''}" data-of="${i}" style="--k:${k[0]}">${o.reste ? `<span class="ofrib">${tt('carr.ton_club')}</span>` : ''}<span class="ofimg" style="background-image:url(decors/${img(o)}.webp)"><span class="ofhow">${tt('carr.sc.' + scenes[i])}</span><span class="ofec">${FS_CLUBS.ecusson(o.nom, 54)}</span></span>
        <span class="ofbody"><span class="ofnom">${h(o.nom)}</span><span class="ofmet ${o.role}">${o.role === 'ds' ? RL.ds : RL.scout}</span><span class="mini">${h(lgx.nom)} ${FS_COM.drapeau(lgx.pays)} ${ecart(o)}</span></span>
        <span class="ofq">«&nbsp;${h(phrase(o))}&nbsp;»</span><span class="ofkv">${kv(o, I)}</span></button>`; }).join('')}
    ${C.hist.length ? `<div class="sh"><h2 class="h2">${tt('carr.parcours')}</h2></div><div class="panel lines">${C.hist.slice().reverse().map(x => `<div class="e"><span class="x">${h(x.club)}<small>${RL[x.role]}${x.div ? ' · ' + h(x.div) : ''}</small>${x.bilan ? `<small class="cbil">${h(x.bilan)}</small>` : ''}</span></div>`).join('')}</div>` : ''}`;
  // 24/12 (Jérome) : toucher une offre ouvre la page du club (tout ce qu'il faut savoir) ; retour aux offres autant de fois qu'on veut ; rien n'est définitif avant « Signer »
  let haut = 0; const VUS = [];
  const montrer = () => {
    $('ov').innerHTML = ''; $('phone').classList.add('nonav'); $('nav').hidden = true;
    $('top').innerHTML = `${retour ? `<button class="back" id="bk">${tt('commun.haut.retour')}</button>` : ''}<div class="tmain"><b>${tt('carr.carte')}</b></div>${FS_COM.btnCompte()}`;
    if (retour) $('bk').onclick = retour;
    $('main').innerHTML = liste; $('foot').innerHTML = ''; $('main').scrollTop = haut;
    if (divC) FS_CLUBS.choix($('choixClub'), { st: stC, ligue: lg => rangDiv(lg) === divC && !lg.startsWith('res-'), meta: p => `<span class="meta">${tt('commun.VUES_meta.titulaires', { div: h(p.div), etoiles: FS_COM.etoiles(p.T0, null, { taille: 'p' }) })}</span>`,
      choisir: p => { haut = $('main').scrollTop; O[0] = { role: B0.ds ? 'ds' : 'scout', nom: p.nom, lg: p.lg }; VUS[0] = null; voir(0); } });
    $('main').scrollTop = haut;
    // un bonus pris ici change les offres ; rien pris : les mêmes offres (on ne les retire pas au sort en ouvrant la boutique)
    if ($('btq2')) $('btq2').onclick = () => { const av = JSON.stringify(btq()); boutique(() => { if (JSON.stringify(btq()) === av) return montrer(); if (C.base != null) departCarriere(C, C.base); offres(C, garde, retour, adieu, surp); }); };
    document.querySelectorAll('[data-of]').forEach(b => b.onclick = () => { haut = $('main').scrollTop; voir(+b.dataset.of); });
  };
  const voir = i => {
    const o = O[i], F = o.role === 'ds' ? window.FS_DS_CLUB : window.FS_SCOUT_CLUB, reste = o.reste && o.continuer, p = (MONDE_O && FS_CLUBS.profilMonde ? FS_CLUBS.profilMonde(o.nom, MONDE_O) : FS_CLUBS.profil(o.nom)) || {}, I = infoOffre(o, p);
    const v = VUS[i] = VUS[i] || (reste ? F.ici() : F.apercu(o.nom, MONDE_O ? JSON.parse(JSON.stringify(MONDE_O)) : null));
    let der = ''; for (const [lg, T] of Object.entries((BILAN_O && BILAN_O.classements) || {})) { const k = T.findIndex(x => x[0] === o.nom); if (k >= 0) der = tt('carr.of.derniere', { r: tt.ord(k + 1), div: h(MO().LIGUES[lg].nom) }); }
    document.body.classList.toggle('ds', o.role === 'ds');
    $('top').innerHTML = `${surp ? '' : `<button class="back" id="bk">${tt('commun.haut.retour')}</button>`}<div class="tmain"><b>${tt(surp ? 'carr.surp.titre' : 'carr.carte')}</b></div>${FS_COM.btnCompte()}`;
    if (surp) { $('ov').innerHTML = ''; $('phone').classList.add('nonav'); $('nav').hidden = true; } else $('bk').onclick = montrer;
    // l'argent des transferts d'un DS est dit une seule fois, avec le vrai montant de sa partie
    $('main').innerHTML = FS_COM.pageOffre({ nom: o.nom, lg: o.lg, W: MONDE_O || (v.partie && (v.partie.monde || (v.partie.G && v.partie.G.monde))), metier: RL[o.role], mot: surp ? surp.mot : v.mot, attend: v.attend, L: v.L,
      chiffres: [...(v.attend ? [] : [I[4]]), [tt('carr.of.der_titre'), der], ...(v.attend ? [] : [I[1]]), I[2], ...v.chiffres] });
    $('main').scrollTop = 0;
    $('foot').innerHTML = surp ? `<div class="row duo"><button class="btn sec" id="ofno">${tt('carr.surp.refuser')}</button><button class="btn" id="ofsi">${tt('carr.signer')}</button></div>` : `<button class="btn" id="ofsi">${tt('carr.signer')}</button>`;
    if (surp) $('ofno').onclick = surp.non;
    $('ofsi').onclick = () => signer(o, v);
  };
  const signer = (o, v) => {
    if (o.reste && o.continuer) { o.continuer(); return; }
    if (surp && surp.quitter) { surp.quitter(); surp.quitter = null; }
    // 25/12 (Jérome) : on ne quitte pas un club sans lui dire au revoir (une page, puis on part)
    const A = adieu && C.poste && C.poste.nom !== o.nom ? adieu() : null; adieu = null;
    if (A) {
      const S = saisonsAu(C, A.nom), der = S[S.length - 1] || {}, an = S[0] && S[0].an || 2026 + C.hist.length - S.length;
      document.body.classList.toggle('ds', C.poste.role === 'ds');
      $('top').innerHTML = `<div class="tmain"><b>${tt('carr.carte')}</b></div>${FS_COM.btnCompte()}`;
      $('main').innerHTML = FS_COM.adieuHtml({ ...A, saisons: Math.max(1, S.length), de: an, a: der.a || an + Math.max(1, S.length), div: [(S[0] || {}).div, (S[S.length - 1] || {}).div], trophees: S.reduce((t, x) => t + (x.tro || 0), 0) });
      $('main').scrollTop = 0; $('foot').innerHTML = `<button class="btn" id="adgo">${tt('adieu.partir')}</button>`;
      $('adgo').onclick = () => signer(o, v);
      return;
    }
    // une carrière = UNE partie = UN identifiant (C.pid) : nouveau club → même emplacement ; nouveau métier → l'emplacement de l'autre métier est effacé
    const S = window.FS_SAVE, ancien = C.slot;
    if (!C.pid) C.pid = (ancien && S.pidDe(ancien)) || S.idPartie();
    if (!C.poste && !C.hist.length) consommerDepart(C);
    // mes signatures suivent toute la carrière : l'ancien club les passe au nouveau
    const signa = C.poste ? (C.poste.role === 'ds' ? window.FS_DS_CLUB : window.FS_SCOUT_CLUB).signa() : null;
    C.poste = { role: o.role, nom: o.nom }; if (C.stage) { delete C.stage; FS_FORM.oublier(); }
    C.slot = S.nouveau(o.role, C.pid);
    ecrireC(C);
    // 20/12 : l'ancien emplacement (autre métier) n'est effacé qu'à la PREMIÈRE sauvegarde du nouveau (FS_SAVE.sauver) : sinon, quitter
    // juste après avoir accepté l'offre faisait perdre la partie
    if (ancien && ancien !== C.slot) { C.aEffacer = ancien; ecrireC(C); }
    // 19/12 : le nouveau club vit dans le MÊME monde (montées, descentes, saisons écoulées) : sinon tout repartait en saison 1
    (o.role === 'ds' ? window.FS_DS_CLUB : window.FS_SCOUT_CLUB)(o.nom, { carriere: true, partie: v.partie, signa });
  };
  if (surp) voir(0); else montrer();
}
// les saisons passées d'affilée dans ce club, jusqu'à aujourd'hui
const saisonsAu = (C, nom) => { let i = C.hist.length; while (i > 0 && C.hist[i - 1].club === nom) i--; return C.hist.slice(i); };
// fin de saison d'une partie « carrière » : on note la saison, la réputation bouge, puis les offres (dont rester)
// 15/12 : le monde de la partie qui s'achève : les offres montrent la vraie division et un objectif cohérent avec la force du club
let MONDE_O = null, BILAN_O = null;
function finSaison(x) {
  const C = carr(); if (!C) return;
  MONDE_O = x.monde || null; BILAN_O = x.bilanMonde || null;
  // 20/12 : UNE seule réputation, celle de la carrière : la saison ajoute ce qu'elle a gagné (x.gain), plus le titre, la coupe ou la montée du club
  // (une seule fois par saison, même si l'écran des offres est rouvert)
  const cle = `${x.club}:${x.monde ? x.monde.annee : C.hist.length}`;
  if (C.fin !== cle) {
    const e = window.FS_COM && FS_COM.exploits ? FS_COM.exploits(x.bilanMonde, x.club) : {};
    const gain = x.gain != null ? x.gain : x.rep - C.rep;
    C.rep = Math.max(0, Math.min(100, C.rep + gain + (FS_COM.repExploits ? FS_COM.repExploits(e) : 0)));
    C.monte = e.monte || e.titre ? 1 : 0; C.fin = cle;
    const an = x.bilanMonde && x.bilanMonde.annee; // l'année où la saison commence, celle où elle finit (la même au Brésil et en Argentine)
    C.hist.push({ role: x.role, club: x.club, div: x.div, bilan: x.bilan, ...(an ? { an, a: x.bilanMonde.g === 'S' ? an : an + 1 } : {}), ...(e.titre || e.coupe ? { tro: (e.titre ? 1 : 0) + e.coupe } : {}) });
  }
  ecrireC(C);
  // un DS renvoyé (ou un club sorti du monde suivi) ne peut pas rester
  if (window.FS_SON) FS_SON.jouer('offre');
  offres(C, x.lg && (x.continuer || x.role === 'scout') ? { role: x.role, nom: x.club, lg: x.lg, continuer: x.continuer } : null, null, x.adieu);
}
// 25/12 (Jérome) : l'offre surprise, en pleine saison. Quand les saisons d'en face se terminent (mi-mai et juin en Europe, décembre au Brésil et en
// Argentine), un club de là-bas appelle parfois : signer = partir tout de suite, sans finir son contrat ; refuser = la saison continue.
// x = { role, G, jour (depuis le début de la saison), alea, div, bilan, adieu, retour } ; rend true si l'écran s'est ouvert
const CHANCE_SURP = 0.15;
function offreSurprise(x) {
  const C = carr(), W = x.G.monde; if (!C || !C.poste || !W || !W.g || W.uni || x.G.surp === (x.G.saison || 1)) return false;
  const F = W.g === 'S' ? [134, 178] : [153, 180]; if (x.jour < F[0] || x.jour >= F[1]) return false;
  x.G.surp = x.G.saison || 1; if (!x.force && x.alea() >= CHANCE_SURP) return false;
  // le monde de là-bas, au début de sa prochaine saison
  const M = MO(), vers = M.PAYS.map(p => p[0]).filter(p => M.grPays(p) !== W.g), W2 = JSON.parse(JSON.stringify(W)); delete W2.cache;
  M.installer(W2, M.clubsDe(W2, M.ORDRE.find(k => vers.includes(M.LIGUES[k].pays)))[0].nom);
  const M0 = MONDE_O, B0 = BILAN_O; MONDE_O = W2; BILAN_O = W2.hist.filter(b => b.g === W2.g).pop() || null;
  const ici = nivClub(x.G.club.nom), L = clubsVers(vers, Math.max(repNiv(C.rep), ici || 0), new Set(), 0), c = L[Math.floor(x.alea() * L.length)];
  if (!c) { MONDE_O = M0; BILAN_O = B0; return false; }
  const lgIci = (M.club(W, x.G.club.nom) || {}).lg, role = x.alea() < (C.rep >= 50 ? 0.7 : C.rep >= 25 ? 0.4 : 0.15) || (LIGUES_OK(lgIci) && nivLg(c.lg) < nivLg(lgIci) - 1) ? 'ds' : 'scout';
  const mots = tt('carr.surp.mots').split('|');
  offres(C, null, null, x.adieu, { o: { role, nom: c.nom, lg: c.lg }, mot: mots[Math.floor(x.alea() * mots.length)],
    non: () => { MONDE_O = M0; BILAN_O = B0; document.body.classList.toggle('ds', x.role === 'ds'); x.retour(); },
    quitter: () => { C.hist.push({ role: x.role, club: x.G.club.nom, div: x.div, bilan: x.bilan, an: W.annee, a: W.annee }); C.monte = 0; ecrireC(C); } });
  return true;
}
const LIGUES_OK = lg => !!MO().LIGUES[lg];
// la boutique : une page entière depuis l'accueil (retour, bouton Fermer), ou le contenu de l'onglet Boutique en partie (o.onglet)
let PRIX = null, FAIT = { id: '', n: 0, t: 0 }, BTQ_MSG = '';
function chargerPrix() {
  const P = PAY(); if (!P || PRIX) return Promise.resolve(PRIX);
  return P.getProducts({ productIdentifiers: BTQ.map(x => SKU(x.id)).concat('cm_pack'), productType: 'inapp' })
    .then(r => { PRIX = {}; (r && r.products || []).forEach(p => { PRIX[String(p.identifier).replace(/^cm_/, '')] = p.priceString; }); return PRIX; }, () => (PRIX = {}));
}
function btqHtml(role) {
  const B = btq(), pay = !!PAY();
  const { L, P, C } = btqDispo(role), X = role && window.FS_BTQ_CTX, prixDe = x => PRIX && PRIX[x.pack ? 'pack' : x.id];
  const nom = x => x.pack ? FS_COM.nomPack(x.pack) : tt('btq.' + x.id), sous = x => x.pack ? tt('pack.sous') : tt('btq.' + x.id + '_sous');
  const carte = x => {
    const dispo = !pay || !PRIX || !!prixDe(x), ouvert = x.pack && X && X.packs.includes(x.pack), frais = FAIT.id === x.id && Date.now() - FAIT.t < 4000;
    // sous le texte : ce qu'on vient de prendre, sinon ce qui attend (réserve), sinon le prix barré de l'essai
    const etat = ouvert ? tt('btq.saison') : B[x.id] ? tt('btq.reserve', { n: B[x.id] }) : frais ? tt('btq.fait') + (FAIT.n > 1 ? ` ×${FAIT.n}` : '') : '';
    return `<div class="btqc"><span class="btqic">${FS_COM.picto(x.ic, 28)}</span><b>${nom(x)}</b><span class="mini">${sous(x)}</span>${etat ? `<span class="btqe" role="status">${etat}</span>` : pay ? '' : `<s class="mini">${x.prix}</s>`}${ouvert ? `<button class="btn sm sec" data-bqv="${x.pack}">${tt('pack.voir')}</button>` : `<button class="btn sm gold" data-bq="${x.id}" ${dispo ? '' : 'disabled'}>${pay ? (PRIX ? prixDe(x) || '' : '…') : tt('btq.obtenir')}</button>`}</div>`;
  };
  const metier = role === 'ds' ? tt('accueil.choixRole_innerHTML.directeur_sportif') : tt('accueil.choixRole_innerHTML.recruteur');
  return `<div class="btqh">${FS_COM.decor('scene-boutique', { h: 120 })}<div class="btqhx"><h1 class="hd">${tt('btq.titre')}</h1>${pay ? '' : `<span class="tag gold">${tt('btq.essai')}</span>`}</div></div>
    ${L.length ? `<h2 class="cmsh">${metier}</h2><div class="btqg">${L.map(carte).join('')}</div>` : ''}
    ${P.length ? `<h2 class="cmsh">${tt('pack.titre')}</h2><div class="btqg">${P.map(carte).join('')}</div>` : ''}
    ${C.length ? `<h2 class="cmsh">${tt('btq.debut')}</h2><div class="btqg">${C.map(carte).join('')}</div>` : ''}
    ${BTQ_MSG ? `<p class="mini btqmsg" role="status">${BTQ_MSG}</p>` : ''}`;
}
// un achat : avec Google Play, une confirmation (nom, prix de Google) puis la feuille de paiement de Google ; sans, c'est offert (essai)
function acheter(x, fini) {
  const P = PAY();
  const donner = () => {
    FAIT = { id: x.id, n: FAIT.id === x.id && Date.now() - FAIT.t < 4000 ? FAIT.n + 1 : 1, t: Date.now() };
    if (x.role === 'carr') reserver(x.id, 1);
    fini(true);
  };
  if (!P) return donner();
  $('ov').innerHTML = `<div class="ov"><div class="modal btqconf"><span class="btqic">${FS_COM.picto(x.ic, 30)}</span><h2>${x.pack ? FS_COM.nomPack(x.pack) : tt('btq.' + x.id)}</h2><p>${x.pack ? tt('pack.sous') : tt('btq.' + x.id + '_sous')}</p><p class="btqprix">${(PRIX && PRIX[x.pack ? 'pack' : x.id]) || ''}</p><div class="row"><button class="btn sec" id="bqn">${tt('commun.confirmerRecommencerScou.annuler')}</button><button class="btn gold" id="bqo">${tt('btq.acheter')}</button></div></div></div>`;
  $('bqn').onclick = () => { $('ov').innerHTML = ''; };
  $('bqo').onclick = () => {
    $('ov').innerHTML = '';
    P.purchaseProduct({ productIdentifier: SKU(x.id), productType: 'inapp', isConsumable: true }).then(t => {
      if (t && String(t.purchaseState) === '2') { BTQ_MSG = tt('btq.en_attente'); return fini(false); }
      donner();
    }, e => { BTQ_MSG = /cancel|annul/i.test(String(e && (e.message || e.code) || '')) ? '' : tt('btq.echec'); fini(false); });
  };
}
let BTQ_VU = false;
// 27/12 (Jérome) : avant la première carrière, la boutique se voit (création du personnage et choix du premier club)
const btqBandeau = () => `<button class="btqban" id="btq2" type="button"><span class="btqic">${FS_COM.picto('boutique', 26)}</span><span class="grow"><b>${tt('btq.titre')}</b><small>${tt('btq.bandeau')}</small></span><span class="chev">›</span></button>`;
function brancherBoutique(role, redraw) {
  document.querySelectorAll('[data-bq]').forEach(b => b.onclick = () => {
    BTQ_MSG = '';
    acheter(b.dataset.bq.startsWith('pk-') ? PACK(b.dataset.bq.slice(3)) : BTQ.find(y => y.id === b.dataset.bq), ok => { if (ok && role && window.FS_BTQ_HOOK) window.FS_BTQ_HOOK(b.dataset.bq); redraw(); });
  });
  document.querySelectorAll('[data-bqv]').forEach(b => b.onclick = () => window.FS_BTQ_CTX && window.FS_BTQ_CTX.voir(b.dataset.bqv));
  // dans l'APK : les prix de Google, une fois par lancement
  if (PAY() && !BTQ_VU) { BTQ_VU = true; chargerPrix().then(redraw); }
}
function boutique(retour, role) {
  BTQ_MSG = '';
  const draw = () => {
    $('top').innerHTML = `<button class="back" id="bk">${tt('commun.haut.retour')}</button><div class="tmain"><b>${tt('btq.titre')}</b></div>`;
    $('bk').onclick = retour;
    $('main').innerHTML = btqHtml(role);
    $('foot').innerHTML = `<button class="btn" id="bko">${tt('commun.debug_innerHTML.fermer')}</button>`;
    $('bko').onclick = retour;
    brancherBoutique(role, draw);
  };
  draw();
}
// l'onglet Boutique en partie (recruteur et DS) : le même contenu, dans #main, sans changer le haut ni la barre
function ongletBoutique(role, redraw) { BTQ_MSG = BTQ_MSG || ''; $('main').innerHTML = btqHtml(role); brancherBoutique(role, redraw); }

/* ---------- 21/12 : Mon compte : la partie, les sauvegardes, le compte Google, la confidentialité, supprimer le compte ---------- */
const SITE = 'https://clubmercato.jayjayc501.workers.dev';
const enLigne = () => /^https?:$/.test(location.protocol) && !/github\.io$/.test(location.hostname);
function ouvrirWeb(url) { const { Browser } = PLUG(); if (Browser) Browser.open({ url }); else window.open(url, '_blank', 'noopener'); }
// 22/12 : une page posée PAR-DESSUS l'écran en cours (#cpte) : on l'ouvre de partout, et « Retour » laisse l'écran exactement comme il était
const fermerCompte = () => { const p = $('cpte'); if (p) p.remove(); };
function compte() {
  fermerCompte();
  const P = document.createElement('div'); P.id = 'cpte'; P.className = 'cpte'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-modal', 'true'); P.setAttribute('aria-label', tt('compte.titre'));
  $('phone').appendChild(P);
  const accueil = $('main').querySelector('.choixk,.roles4'); // déjà à l'accueil : pas de « Retour à l'accueil » (et seulement pour l'admin : ailleurs, l'accueil = Mes sauvegardes)
  const draw = e => {
    if ($('cpte') !== P) return;
    const moi = e && e.connecte, y = P.scrollTop, son = window.FS_SON && FS_SON.reglages();
    const li = (id, ic, lab, cls = '', val = '') => `<button class="cmli ${cls}" id="${id}"><span class="ic">${FS_COM.picto(ic, 26)}</span><span class="grow">${lab}</span>${val ? `<span class="cpv" data-brut>${val}</span>` : ''}<span class="chev">›</span></button>`;
    P.innerHTML = `<div class="cptt"><button class="back" id="cpbk">${tt('commun.haut.retour')}</button><h1 class="hd">${tt('compte.titre')}</h1></div>
      <div class="acct cpt">${moi && moi.image ? `<img class="ava s" src="${h(moi.image)}" alt="" referrerpolicy="no-referrer">` : `<span class="ava s">${FS_COM.picto('profil', 22)}</span>`}<span class="grow"><b data-brut>${moi ? h(moi.nom || moi.email) : tt('compte.invite')}</b><span class="mini" data-brut>${moi ? h(moi.email || '') : e === undefined ? tt('accueil.choix_onclick.chargement') : tt('compte.sur_appareil')}</span></span></div>${e && e.horsLigne ? `<p class="mini" style="margin:6px 2px 0">${tt('compte.hors_ligne')}</p>` : ''}
      <h2 class="cmsh">${tt('compte.partie')}</h2>
      <div class="cmc cmlist">${li('cs', 'historique', tt('accueil.choix_innerHTML.mes_sauvegardes'))}${accueil || !estAdmin(e) ? '' : li('ch', 'porte', tt('compte.accueil'))}</div>
      <h2 class="cmsh">${tt('compte.reglages')}</h2>
      <div class="cmc cmlist">${li('clg', 'globe', tt('compte.langue'), '', tt.LANGUES[tt.langue])}${son ? li('cmu', 'note', tt('son.musique'), '', tt(son.musique === 'off' ? 'son.coupee' : `son.style.${son.musique}`)) + li('cst', 'stade', tt('son.bruitages'), '', tt(son.sons ? 'son.oui' : 'son.non')) : ''}</div>
      <h2 class="cmsh">${tt('compte.google')}</h2>
      <div class="cmc cmlist">${e && e.horsLigne ? '' : moi ? li('cd', 'porte', tt('accueil.choix_innerHTML.se_deconnecter')) + li('cg', 'google', tt('compte.gerer_google')) : e && e.google ? li('cc', 'google', tt('accueil.connexionObligatoire_inn.se_connecter_avec_google')) : ''}${li('cp', 'cadenas', tt('compte.confidentialite'))}${li('cgu', 'contrat', tt('compte.conditions'))}${li('cml', 'contrat', tt('compte.mentions'))}${e && e.admin ? li('ca', 'historique', tt('compte.admin')) : ''}</div>
      ${moi && !e.horsLigne ? `<div class="cmc cmlist" style="margin-top:14px">${li('cx', 'poubelle', tt('compte.supprimer'), 'neg')}</div>` : ''}`;
    P.scrollTop = y;
    const go = (id, f) => { if ($(id)) $(id).onclick = f; };
    go('cpbk', fermerCompte);
    // la partie est déjà sauvegardée : on la retrouve dans Mes sauvegardes
    go('cs', () => { fermerCompte(); choix(); });
    go('ch', () => { fermerCompte(); choixRole(false); });
    go('clg', () => liste(tt('compte.langue'), Object.keys(tt.LANGUES).map(l => [l, tt.LANGUES[l]]), tt.langue, 'lg', l => { try { localStorage.setItem('cm-langue', l); } catch (er) { /* pas de stockage */ } location.reload(); }));
    go('cmu', () => liste(tt('son.musique'), FS_SON.STYLES.map(s => [s, tt(`son.style.${s}`)]).concat([['off', tt('son.coupee')]]), son.musique, 'mu', m => { FS_SON.regler({ musique: m }); draw(e); }));
    go('cst', () => { FS_SON.regler({ sons: !son.sons }); draw(e); });
    go('cd', () => window.FS_SAVE.deconnecter().then(() => location.reload()));
    go('cg', () => ouvrirWeb('https://myaccount.google.com/connections'));
    go('cc', allerVersGoogle);
    go('ca', () => { if (FS_SRV.APPLI) ouvrirWeb(SITE + '/admin'); else location.href = '/admin'; });
    go('cp', () => ouvrirWeb((enLigne() ? location.origin : SITE) + '/confidentialite'));
    go('cgu', () => ouvrirWeb((enLigne() ? location.origin : SITE) + '/conditions'));
    go('cml', () => ouvrirWeb((enLigne() ? location.origin : SITE) + '/mentions-legales'));
    go('cx', () => {
      $('ov').innerHTML = `<div class="ov"><div class="modal"><h2>${tt('compte.supprimer_q')}</h2><p>${tt('compte.supprimer_p', { e: h(moi.email || '') })}</p><div class="row"><button class="btn sec" id="xn">${tt('commun.confirmerRecommencerScou.annuler')}</button><button class="btn danger" id="xo">${tt('accueil.onclick_innerHTML.supprimer_2')}</button></div></div></div>`;
      $('xn').onclick = () => { $('ov').innerHTML = ''; };
      $('xo').onclick = () => {
        $('xo').disabled = true;
        FS_SRV.appel('/api/compte/supprimer', { methode: 'POST', corps: {} }).then(async r => {
          if (!r.ok) throw new Error(r.status);
          await FS_SRV.disque.vider();
          // les sauvegardes et la carrière de cet appareil partent aussi
          try { Object.keys(localStorage).filter(k => /^(footscout-|cm-)/.test(k) && k !== BTQ_K).forEach(k => localStorage.removeItem(k)); } catch (e2) { /* rien */ }
          location.href = '/';
        }).catch(() => { $('ov').querySelector('.modal p').textContent = tt('compte.supprimer_echec'); $('xo').disabled = false; });
      };
    });
  };
  draw(undefined);
  const S = window.FS_SAVE;
  (S && S.qui ? S.qui().catch(() => null) : Promise.resolve(null)).then(draw);
}
// une liste à choix (langue, musique) : une fenêtre qui défile, le choix actuel coché
function liste(titre, L, actuel, k, fn) {
  $('ov').innerHTML = `<div class="ov"><div class="modal lchoix"><h2>${titre}</h2><div class="cmc cmlist lcl">${L.map(([v, n]) => `<button class="cmli" data-${k}="${v}" aria-pressed="${v === actuel}"><span class="grow" data-brut>${n}</span>${v === actuel ? '<span class="lok">✓</span>' : ''}</button>`).join('')}</div><button class="btn sec" id="lcx">${tt('commun.debug_innerHTML.fermer')}</button></div></div>`;
  const clore = () => { $('ov').innerHTML = ''; };
  $('lcx').onclick = clore;
  $('ov').querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { clore(); if (b.dataset[k] !== actuel) fn(b.dataset[k]); });
}
document.addEventListener('click', e => { if (e.target.closest('#cptb')) { e.preventDefault(); e.stopPropagation(); compte(); } }, true);
window.FS_CARR = { carr, btqDispo, offreSurprise, finSaison, offres, boutique, ongletBoutique, compte, btq, prendreReserve, departCarriere, genOffres };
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
  const s = String(lab || ''), m = s.match(/\d{4}-\d{2}/) || s.match(/\d+/);
  return m ? tt('accueil.sauvegarde.saison', { s: m[0] }) : '';
}
function choix() {
  if (!window.FS_SAVE) return nouvellePartie(false);
  FS_SAVE.joue(null); // retour à l'accueil : plus de partie ouverte
  const tok = ++CHOIX_T, ici = () => tok === CHOIX_T && $('main').querySelector('.choixk');
  const METIER = { ds: tt('accueil.choixRole_innerHTML.directeur_sportif'), scout: tt('accueil.choixRole_innerHTML.recruteur') };
  try { migrerCarriere(); } catch (e) { console.warn('migration des sauvegardes', e); }
  const loc = window.FS_SAVE.listeLocale ? window.FS_SAVE.listeLocale() : [];
  // l'accueil s'affiche tout de suite avec les sauvegardes de l'appareil ; le compte en ligne complète ensuite
  if (loc.length) montrer(loc, null);
  else { document.body.classList.remove('ds'); $('phone').classList.add('nonav'); $('nav').hidden = true; $('foot').innerHTML = ''; $('top').innerHTML = `<span class="cmmini">${LOGO()}</span>${FS_COM.btnCompte()}`; $('main').innerHTML = `<p class="sub choixk" style="margin-top:30px">${tt('accueil.choix_onclick.chargement')}</p>`; }
  Promise.all([window.FS_SAVE.liste().catch(() => []), window.FS_SAVE.qui ? window.FS_SAVE.qui().catch(() => null) : Promise.resolve(null)]).then(([L, e]) => {
    if (!ici()) return; // l'écran a changé entre-temps
    if (!L.length && !(e && e.connecte)) return nouvellePartie(false);
    if (loc.length && !(e && e.connecte) && L.length === loc.length) return; // rien de neuf
    montrer(L, e);
  });
  function montrer(L, e) {
    L = unique(L);
    const parts = L.map(pk => ({ n: pk.nom, r: pk.role, m: METIER[pk.role], pk }));
    document.body.classList.remove('ds'); $('phone').classList.add('nonav'); $('nav').hidden = true; $('ov').innerHTML = '';
    $('top').innerHTML = `<span class="cmmini">${LOGO()}</span>${FS_COM.btnCompte()}`;
    $('main').innerHTML = `<p class="kick choixk">${tt('accueil.choix_innerHTML.mon_compte')}</p><h1 class="hd">${tt('accueil.choix_innerHTML.mes_sauvegardes')}</h1>
      ${e && e.connecte ? `<div class="acct"><span class="ava s">${FS_COM.picto('profil', 22)}</span><span class="grow"><b>${h(e.connecte.nom || e.connecte.email)}</b><span class="mini">${h(e.connecte.email || '')}</span></span></div>
        <p class="mini" style="margin:4px 2px 12px">${tt(e.horsLigne ? 'compte.hors_ligne' : 'accueil.choix_innerHTML.sauvegarde_automatique_sur_compte')}</p>` : `<p class="mini" style="margin:0 2px 12px">${tt('accueil.choix_innerHTML.sauvegardes_sur_cet_appareil', { x: e && e.google ? ` ${tt('accueil.choix_innerHTML.encore_connecte')}` : '' })}</p>`}
      ${parts.length ? parts.map(x => `<div class="savec"><button class="savem" data-rep="${x.n}"><span class="ava">${FS_COM.picto(x.r === 'ds' ? 'president' : 'jumelles', 24)}</span><span class="grow"><b>${h(x.pk.club || tt('commun.VUES_innerHTML.ma_carriere'))}</b><span class="mini">${x.m}${labSaison(x.pk.lab) ? ' · ' + h(labSaison(x.pk.lab)) : ''}</span><span class="mini">${tt('accueil.choix_innerHTML.sauvegardee', { h: h(window.FS_SAVE.quand(x.pk.at)) })}</span></span></button><button class="chip ghost xs" data-menu="${x.n}" aria-label="${tt('accueil.choix_innerHTML.options_partie')}">${FS_COM.picto('menu', 20)}</button></div>`).join('')
        : `<div class="panel"><p class="mini" style="margin:0">${tt('accueil.choix_innerHTML.aucune_carriere_cours_lance')}</p></div>`}`;
    $('foot').innerHTML = `<button class="btn" id="np">${tt('accueil.choixRole_innerHTML.nouvelle_partie_2')}</button>`;
    $('np').onclick = () => nouvellePartie(true, parts.length);
    const illisible = b => b.querySelector('.grow').insertAdjacentHTML('beforeend', `<span class="mini neg">${tt('accueil.choix_illisible.cette_sauvegarde_se_lit')}</span>`);
    document.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => {
      if (b.dataset.lit) return; b.dataset.lit = '1';
      const x = parts.find(p => p.n === b.dataset.rep);
      b.querySelector('.grow').insertAdjacentHTML('beforeend', `<span class="mini lit">${tt('accueil.choix_onclick.chargement')}</span>`);
      window.FS_SAVE.lire(x.n, deuxVersions).then(pk => {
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
// 28/12 : la partie a avancé sur deux appareils (l'un des deux sans internet) : le joueur choisit celle qu'il garde
function deuxVersions(ici, ailleurs) {
  return new Promise(ok => {
    const carte = (v, pk, ic, lab) => `<button class="cmli" data-ver="${v}"><span class="ic">${FS_COM.picto(ic, 26)}</span><span class="grow"><b>${lab}</b><span class="mini" style="display:block">${[h(pk.club || ''), h(labSaison(pk.lab))].filter(Boolean).join(' · ')}</span><span class="mini" style="display:block">${tt('accueil.choix_innerHTML.sauvegardee', { h: h(window.FS_SAVE.quand(pk.at)) })}</span></span><span class="chev">›</span></button>`;
    $('ov').innerHTML = `<div class="ov"><div class="modal"><h2>${tt('compte.deux_titre')}</h2><p>${tt('compte.deux_texte')}</p><div class="cmc cmlist">${carte('ici', ici, 'telephone', tt('compte.deux_ici'))}${carte('ailleurs', ailleurs, 'globe', tt('compte.deux_ailleurs'))}</div></div></div>`;
    $('ov').querySelectorAll('[data-ver]').forEach(b => b.onclick = () => { $('ov').innerHTML = ''; ok(b.dataset.ver); });
  });
}
window.FS_CHOIX = choix;
window.FS_CHOIX_ROLE = () => nouvellePartie(false);
window.FS_LOGO = LOGO;
window.FS_CONNEXION = () => connexionObligatoire(); // pour les captures et les tests
document.addEventListener('click', e => { if (e.target.closest('[data-role-choice]')) { e.preventDefault(); choix(); } });
// Sur le serveur du jeu (Cloudflare), la connexion Google est obligatoire : première page = « Se connecter avec Google ».
// Sans serveur (GitHub Pages, APK, fichier local), le jeu s'ouvre directement, comme avant.
function connexionObligatoire(sansReseau) {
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
  // dans l'appli, le jeu s'ouvre sans internet, mais la première connexion en a besoin
  const sans = () => { if ($('cnx') && !$('foot').querySelector('.cnxnet')) $('foot').insertAdjacentHTML('afterbegin', `<p class="cnxerr cnxnet" role="alert">${tt('compte.premiere_internet')}</p>`); };
  if (sansReseau) sans();
  $('cnx').onclick = !FS_SRV.APPLI ? allerVersGoogle : () => FS_SRV.etat(true).then(e => {
    const m = $('foot').querySelector('.cnxnet'); if (m) m.remove();
    if (!e) sans(); else if (e.connecte) location.href = '/'; else allerVersGoogle();
  });
}
// APK : Google refuse les connexions dans une appli « WebView ». On ouvre donc Google dans le navigateur du téléphone,
// qui rend la main à l'appli par clubmercato://connecte?cookie=… ; le jeu pose alors la session (/connexion/appli).
const PLUG = () => (window.Capacitor && window.Capacitor.Plugins) || {};
function allerVersGoogle() {
  const { Browser } = PLUG();
  if (Browser) Browser.open({ url: (FS_SRV.APPLI ? FS_SRV.SITE : location.origin) + '/connexion/google?appli=1' });
  else location.href = '/connexion/google';
}
if (PLUG().App) PLUG().App.addListener('appUrlOpen', ({ url }) => {
  if (!/^clubmercato:/.test(url || '')) return;
  try { if (PLUG().Browser) PLUG().Browser.close(); } catch (e) { /* déjà fermé */ }
  let cookie = null; try { cookie = new URL(url).searchParams.get('cookie'); } catch (e) { cookie = null; }
  const erreur = () => { location.href = '/?connexion=erreur'; };
  if (!cookie) return erreur();
  const adr = '/connexion/appli?cookie=' + encodeURIComponent(cookie);
  if (!FS_SRV.APPLI) { location.href = adr; return; }
  // le jeu est dans l'appli : le téléphone reçoit le cookie, puis on relance le jeu, connecté
  FS_SRV.appel(adr).then(() => FS_SRV.etat(true)).then(e => { if (e && e.connecte) location.href = '/'; else erreur(); }, erreur);
});
// 13/12 : bouton retour d'Android = la flèche ← du jeu ; sans flèche (accueil), on demande avant de quitter
if (PLUG().App) PLUG().App.addListener('backButton', () => {
  const b = $('lcx') || $('cpbk') || [...document.querySelectorAll('#bk, .back')].find(x => x.offsetParent !== null);
  if (b) b.click(); else if (window.confirm(tt('com.quitter'))) PLUG().App.exitApp();
});
// 28/12 : sans réponse du serveur, le jeu s'ouvre quand même si quelqu'un s'est déjà connecté ici ; dans l'appli, la toute première fois demande internet
const aConnecter = e => e ? e.google && !e.connecte : !!FS_SRV.APPLI && !FS_SRV.souvenir();
if (window.FS_SAVE && FS_SRV.possible() && !window.FS_SAVE.listeLocale().length) {
  $('main').innerHTML = `<p class="sub" style="margin-top:30px">${tt('accueil.choix_onclick.chargement')}</p>`;
  FS_SRV.etat().then(e => { if (aConnecter(e)) connexionObligatoire(!e); else choix(); }, () => choix());
} else {
  choix();
  if (window.FS_SAVE && FS_SRV.possible()) FS_SRV.etat().then(e => { if (e && aConnecter(e) && $('main').querySelector('.choixk')) connexionObligatoire(); }, () => null);
}
}
