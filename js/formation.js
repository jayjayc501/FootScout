/* 21/12 : la formation du recruteur, un stage scénarisé de deux semaines chez le directeur sportif d'un grand club.
   Obligatoire à la toute première partie ; ensuite, « Passer » (o.passer, voir jeuCarriere dans carriere.js). Une seule action à la fois (point doré), des dialogues courts.
   Semaine 1 : le DS choisit l'entraîneur (le stagiaire donne son avis), l'entraîneur demande un latéral droit titulaire,
   le stagiaire devient le recruteur : 3 joueurs, 2 matchs (mercredi, dimanche), rapport le lundi, 2e avis d'un recruteur confirmé,
   décision du DS. Semaine 2 : le métier de DS (négociation, vente, président), le premier match de la recrue.
   Fin : le diplôme (mention), puis les premières propositions de clubs (FS_CARR.offres). Rien n'est tiré au hasard.
   État : cm-formation (étape en cours, reprise après fermeture) ; diplôme : cm-diplome. */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const K = 'cm-formation', KD = 'cm-diplome';
  const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* rien */ } };
  // les robots testeurs posent window.FS_SANS_FORMATION (ils jouent le stage dans un test à part)
  const fait = () => !!lire(KD) || !!window.FS_SANS_FORMATION;
  const niv = n => 45 + n * 10 / 3 + 0.5; // un palier d'étoiles (0-15) → le niveau interne
  const CLUB = 'Liverpool FC';
  let S = null;
  const sauver = () => ecrire(K, S);

  // les personnages (toujours les mêmes visages)
  const GENS = () => ({
    ds: { id: 'fds', nom: 'Richard Hale', role: tt('form.r.ds'), ph: 'i/staff-28.webp' },
    sr: { id: 'fsr', nom: 'Graham Doyle', role: tt('form.r.senior'), ph: 'i/staff-40.webp' },
    co: { id: 'fco', nom: 'Tomás Varela', role: tt('form.r.coach'), ph: 'i/staff-33.webp' },
    pr: { id: 'fpr', nom: 'Arthur Kemp', role: tt('form.r.president'), ph: 'i/staff-25.webp' }
  });
  const COACHS = () => [
    { nom: 'Tomás Varela', age: 46, sys: '4-3-3', st: tt('form.coach.pressing'), mot: tt('form.coach.mot0'), ph: 'staff-33' },
    { nom: 'Martin Kessler', age: 58, sys: '4-4-2', st: tt('form.coach.bloc'), mot: tt('form.coach.mot1'), ph: 'staff-26' }
  ];
  // les trois latéraux droits : le bon (fort tout de suite), le jeune (gros potentiel, bien moins fort), le moyen
  const JOUEURS = {
    faria: { id: 'faria', uid: 91001, prenom: 'Rui', nom: 'Rui Faria', age: 30, nat: 'pt', poste: 'DD', club: 'Benfica', est: [14, 15] },
    lemaire: { id: 'lemaire', uid: 91002, prenom: 'Hugo', nom: 'Hugo Lemaire', age: 26, nat: 'fr', poste: 'DD', club: 'Olympique Lyonnais', est: [10, 11] },
    brandt: { id: 'brandt', uid: 91003, prenom: 'Noah', nom: 'Noah Brandt', age: 19, nat: 'de', poste: 'DD', club: 'Borussia Dortmund', est: [8, 9], pot: 15 }
  };
  const DEFENSE = [['DG', 'Kane Adeyemi', 13], ['DC', 'Jack Hart', 13], ['DC', 'Moses Okafor', 13], ['DD', 'Tom Wilson', 10]];
  // 21/12 soir : un seul joueur par match, comme une vraie supervision ; [minute, signe, but (a = domicile, b = extérieur), x, y sur le terrain]
  const MATCHS = {
    m1: { j: 'faria', a: 'Benfica', b: 'Sporting CP', L: [[8, 'dia', 'a', 330, 214], [33, 'pos', '', 150, 205], [50, '', 'b', 0, 0], [57, 'pos', '', 110, 220], [71, 'neg', '', 300, 200], [88, 'dia', 'a', 340, 214]] },
    m2: { j: 'lemaire', a: 'Olympique Lyonnais', b: 'OGC Nice', L: [[15, '', '', 170, 210], [23, 'pos', '', 130, 214], [41, 'neg', '', 120, 225], [62, 'neg', 'b', 90, 205], [74, 'pos', 'a', 320, 214]] },
    m3: { j: 'brandt', a: 'Borussia Dortmund', b: 'Bayer Leverkusen', L: [[12, 'dia', '', 260, 214], [30, 'neg', 'b', 100, 220], [52, 'pos', 'a', 330, 214], [67, 'neg', '', 140, 225], [80, 'pos', '', 280, 205]] }
  };

  // ---------- l'habillage commun des écrans du stage ----------
  const dot = '<span class="rdot pulse" aria-hidden="true"></span>';
  // une bulle de dialogue avec le nom de celui qui parle (une seule fois quand il enchaîne)
  let dernier = null;
  const bulle = (k, t) => { const c = GENS()[k], qui = dernier === k ? '' : `<small class="fwho">${esc(c.nom)} · ${esc(c.role)}</small>`; dernier = k; return `<div class="msg them"><span class="ava msgp">${esc(c.nom[0])}<img class="ph" src="portraits/${c.ph}" alt=""></span><p>${qui}${esc(t)}</p></div>`; };
  const moi = t => { dernier = 'moi'; return FS_COM.bulle({ nom: S.nom }, t, true); };
  const fil = L => `<div class="fbul">${L.join('')}</div>`;
  const etoiles = (a, b) => FS_COM.etoiles(niv(a), niv(b == null ? a : b), { taille: 'p' });
  // 21/12 soir : le contexte avant chaque choix (budget, latéraux en place, salaires…), en lignes courtes
  const ctx = R => `<div class="fctx">${R.map(([l, v]) => `<div class="e"><span class="x">${tt('form.ctx.' + l)}</span><b>${v}</b></div>`).join('')}</div>`;
  const ar = n => tt.argent(n, 'M');
  const carte = (J, o = {}) => FS_COM.carteJoueur(J, { meta: `${tt('commun.carte.age', { age: J.age })} · ${esc(FS_CLUBS.court ? FS_CLUBS.court(J.club) : J.club)}`, sous: `<span class="fet">${o.vu ? etoiles(J.est[0], J.est[1]) : FS_COM.etoiles(null, null, { inconnu: 1, taille: 'p' })}${o.vu && J.pot ? `<span class="fpot">${tt('form.potentiel')} ${etoiles(J.pot)}</span>` : ''}</span>`, attrs: o.attrs, cl: o.on ? 'on' : '' });
  function ecran(o) {
    if (window.FS_SON) FS_SON.ambiance('');
    document.body.classList.remove('ds'); $('ov').innerHTML = '';
    $('phone').classList.add('nonav'); $('nav').hidden = true; $('nav').innerHTML = '';
    $('top').classList.remove('club');
    $('top').innerHTML = o.retour ? `<button class="back" id="bk">${tt('commun.haut.retour')}</button><div class="tmain"><b>${tt('accueil.choixRole_innerHTML.nouvelle_partie')}</b></div>${FS_COM.btnCompte()}` : `<span class="cmh4"><img src="icone/logo.webp" alt="${tt('commun.haut.club_mercato')}" decoding="async"></span><span class="tpills"><span class="tpill">${FS_COM.picto('calendrier', 17)}<b>${esc(o.date || tt('form.titre'))}</b></span></span>${FS_COM.btnCompte()}`;
    if (o.retour) $('bk').onclick = o.retour;
    $('main').innerHTML = `<div class="form">${o.decor ? FS_COM.decor(o.decor, { cl: 'bd' }) : ''}${o.titre ? `<h1 class="hd">${o.titre}</h1>` : ''}${o.html || ''}</div>`;
    $('foot').innerHTML = (o.boutons || []).map(b => `<button class="btn${b.ghost ? ' ghost' : ''}" id="${b.id}"${b.off ? ' disabled' : ''}>${b.lab}${b.dot === false || b.off || b.ghost ? '' : dot}</button>`).join('');
    (o.boutons || []).forEach(b => { if (b.fn) $(b.id).onclick = b.fn; });
    window.scrollTo(0, 0); dernier = null;
  }
  const aller = e => { S.e = e; S.k = 0; sauver(); ETAPES[e](); };
  const suite = e => ({ id: 'fgo', lab: tt('form.continuer'), fn: () => aller(e) });

  // ---------- les étapes ----------
  const ETAPES = {
    intro() {
      ecran({ retour: RETOUR, decor: 'stade-grand', titre: tt('form.intro.titre'), html: `<p class="fsub">${FS_CLUBS.ecusson(CLUB, 28)} <b>${CLUB}</b> · ${tt('form.intro.duree')}</p>${FS_COM.champNom('fnom', S.nom)}`,
        boutons: [{ id: 'fgo', lab: tt('form.intro.go'), fn: () => { S.nom = FS_COM.lireNom('fnom'); aller('arrivee'); } }].concat(PASSER ? [{ id: 'fpass', lab: tt('form.passer'), ghost: 1, fn: () => { oublier(); PASSER(); } }] : []) });
    },
    arrivee() {
      ecran({ date: tt('form.d.15'), decor: 'stade-grand', titre: tt('form.arrivee.titre'), html: fil([bulle('ds', tt('form.arrivee.b1', { nom: S.nom })), bulle('ds', tt('form.arrivee.b2'))]), boutons: [{ id: 'fgo', lab: tt('form.arrivee.go'), fn: () => aller('coach') }] });
    },
    coach() {
      const C = COACHS();
      ecran({ date: tt('form.d.15'), decor: 'scene-entretien', html: fil([bulle('ds', tt('form.coach.b1')), bulle('ds', tt('form.coach.b2'))]) + ctx([['effectif', tt('form.ctx.effectif_v')], ['objectif', tt('form.ctx.objectif_v')]]) + C.map((c, i) => `<div class="coachw ${S.coach === i ? 'on' : ''}"><button class="coachc" data-c="${i}" type="button"><span class="ava coachp" aria-hidden="true">${esc(c.nom.split(' ').map(x => x[0]).join(''))}<img class="ph" src="portraits/i/${c.ph}.webp" alt=""></span><span class="coachb"><span class="coachn">${esc(c.nom)}<small>${tt('commun.carte.age', { age: c.age })}</small></span><span class="coachs"><span class="tag gold">${esc(c.st)}</span><span>${c.sys}</span></span><span class="coachm">«&nbsp;${esc(c.mot)}&nbsp;»</span></span></button></div>`).join(''),
        boutons: [{ id: 'fgo', lab: tt('form.coach.go'), off: S.coach == null, fn: () => aller('coach2') }] });
      document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.coach = +b.dataset.c; sauver(); ETAPES.coach(); });
    },
    coach2() {
      const C = COACHS(), ok = S.coach === 0;
      ecran({ date: tt('form.d.15'), decor: 'scene-entretien', html: fil([moi(tt('form.coach.moi', { nom: C[S.coach].nom })), bulle('ds', tt(ok ? 'form.coach.oui' : 'form.coach.non')), ok ? '' : bulle('ds', tt('form.coach.choix')), bulle('ds', tt('form.coach.signe'))]), boutons: [suite('besoin')] });
    },
    besoin() {
      ecran({ date: tt('form.d.16'), decor: 'scene-vestiaire', html: fil([bulle('co', tt('form.besoin.b1'))]) + `<div class="panel lines fdef">${DEFENSE.map(([p, n, e]) => `<div class="e${p === 'DD' ? ' fcible' : ''}"><span class="x">${FS_COM.posteB(p)} ${esc(n)}</span>${etoiles(e)}</div>`).join('')}</div>` + fil([bulle('co', tt('form.besoin.b2')), bulle('ds', tt('form.besoin.b3'))]),
        boutons: [{ id: 'fgo', lab: tt('form.besoin.go'), fn: () => aller('demande') }] });
    },
    demande() {
      ecran({ date: tt('form.d.16'), titre: tt('form.demande.titre'), html: `<div class="fdem">${FS_COM.posteB('DD')}<b>${tt('form.demande.type')}</b><span class="tag">${tt('form.demande.budget')}</span><span class="tag">${tt('form.demande.quand')}</span></div>${Object.values(JOUEURS).map(J => carte(J)).join('')}` + fil([bulle('ds', tt('form.demande.b1'))]),
        boutons: [{ id: 'fgo', lab: tt('form.demande.go'), fn: () => aller('m1') }] });
    },
    m1() { match('m1', tt('form.d.17'), 'm1v'); },
    m1v() { apres('m1', tt('form.d.17'), 'm2'); },
    m2() { match('m2', tt('form.d.19'), 'm2v'); },
    m2v() { apres('m2', tt('form.d.19'), 'm3'); },
    m3() { match('m3', tt('form.d.21'), 'm3v'); },
    m3v() { apres('m3', tt('form.d.21'), 'rapport'); },
    rapport() {
      ecran({ date: tt('form.d.22'), titre: tt('form.rapport.titre'), html: ctx([['demande', tt('form.demande.type')], ['budget', ar(45)], ['en_place', `Tom Wilson ${etoiles(10)}`]]) + `<p class="fsub">${tt('form.rapport.q')}${S.rec ? '' : dot}</p>${Object.values(JOUEURS).map(J => carte(J, { vu: 1, on: S.rec === J.id, attrs: `data-j="${J.id}"` })).join('')}`,
        boutons: [{ id: 'fgo', lab: tt('form.rapport.go'), off: !S.rec, fn: () => aller('avis') }] });
      document.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { S.rec = b.dataset.j; sauver(); ETAPES.rapport(); });
    },
    avis() {
      const J = JOUEURS[S.rec], ok = S.rec === 'faria';
      ecran({ date: tt('form.d.22'), decor: 'bureau-recruteur', html: fil([moi(tt('form.avis.moi', { nom: J.nom })), bulle('sr', tt('form.avis.sr_' + S.rec)), bulle('ds', ok ? tt('form.avis.ds_oui') : tt('form.avis.ds_non', { nom: J.prenom }))]),
        boutons: [suite('nego')] });
    },
    nego() {
      const O = [35, 40, 45];
      ecran({ date: tt('form.d.23'), decor: 'scene-negociation', titre: tt('form.sem2'), html: fil([bulle('ds', tt('form.nego.b1'))]) + ctx([['budget', ar(45)], ['valeur', `${ar(38)} – ${ar(42)}`], ['contrat', tt('form.ctx.contrat_v')]]) + fil([bulle('ds', tt('form.nego.q'))]) + `<div class="fch">${O.map(x => `<button class="chip ${S.offre === x ? 'on' : ''}" data-o="${x}">${tt.argent(x, 'M')}</button>`).join('')}</div>` + (S.offre ? fil([bulle('ds', tt('form.nego.r' + S.offre))]) + `<div class="fok">${FS_COM.picto('contrat', 20)} ${tt('form.nego.signe')}</div>` : ''),
        boutons: S.offre ? [suite('vente')] : [] });
      document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (S.offre) return; S.offre = +b.dataset.o; sauver(); ETAPES.nego(); });
    },
    vente() {
      ecran({ date: tt('form.d.25'), decor: 'scene-appel', html: fil([bulle('ds', tt('form.vente.b1'))]) + ctx([['lateraux', `Faria (${tt('form.ctx.titulaire')}) · Wilson (${tt('form.ctx.remplacant')})`], ['budget_reste', ar(4)], ['valeur_w', ar(15)]]) + `<div class="fch">${['v', 'g'].map(x => `<button class="chip ${S.vente === x ? 'on' : ''}" data-v="${x}">${tt('form.vente.' + x)}</button>`).join('')}</div>` + (S.vente ? fil([bulle('ds', tt('form.vente.r' + S.vente))]) + `<div class="fok">${FS_COM.picto('budget', 20)} ${tt('form.vente.solde')}</div>` : ''),
        boutons: S.vente ? [suite('pres')] : [] });
      document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (S.vente) return; S.vente = b.dataset.v; sauver(); ETAPES.vente(); });
    },
    pres() {
      ecran({ date: tt('form.d.26'), decor: 'scene-president', html: fil([bulle('pr', tt('form.pres.b1'))]) + ctx([['budget_reste', ar(22)], ['salaires', tt('form.ctx.salaires_v')], ['star', tt('form.ctx.star_v')]]) + `<div class="fch">${['o', 'n'].map(x => `<button class="chip ${S.pres === x ? 'on' : ''}" data-p="${x}">${tt('form.pres.' + x)}</button>`).join('')}</div>` + (S.pres ? fil([bulle('ds', tt('form.pres.r' + S.pres)), bulle('ds', tt('form.pres.metier'))]) : ''),
        boutons: S.pres ? [suite('debut')] : [] });
      document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (S.pres) return; S.pres = b.dataset.p; sauver(); ETAPES.pres(); });
    },
    debut() {
      const J = JOUEURS.faria;
      ecran({ date: tt('form.d.27'), decor: 'stade-grand', html: `<div class="fmh">${FS_CLUBS.ecusson(CLUB, 44)}<b>3 – 1</b>${FS_CLUBS.ecusson('Brighton', 44)}</div>${FS_COM.carteJoueur(J, { meta: tt('form.debut.meta'), droite: `<b class="fnote">${tt.virg('7.8')}</b>` })}` + fil([bulle('co', tt('form.debut.b1')), bulle('ds', tt('form.debut.b2', { nom: S.nom }))]),
        boutons: [{ id: 'fgo', lab: tt('form.debut.go'), fn: () => aller('diplome') }] });
    },
    diplome() {
      const pts = (S.coach === 0) + (S.rec === 'faria') + (S.offre === 40) + (S.vente === 'v') + (S.pres === 'n');
      const m = pts >= 4 && S.rec === 'faria' ? 'tb' : pts >= 2 ? 'b' : 'ab'; // sans le bon joueur, pas de « Très bien »
      if (!lire(KD)) ecrire(KD, { nom: S.nom, mention: m, at: Date.now() });
      ecran({ date: tt('form.d.29'), decor: 'scene-bilan', html: `<div class="fdip"><span class="mini">${CLUB}</span><h1>${tt('form.dip.titre')}</h1><b class="fdn">${esc(S.nom)}</b><span class="fdm">${tt('form.dip.mention')} <b>${tt('form.dip.' + m)}</b></span><span class="fds">${tt('form.dip.signe')}</span></div>` + fil([bulle('ds', tt('form.dip.b1'))]),
        boutons: [{ id: 'fgo', lab: tt('form.dip.go'), fn: () => propositions(m) }] });
    }
  };
  // un match : le même écran que la supervision (terrain, score, minute, Pause / » / Fin), un seul joueur suivi ; le temps file seul
  let tok = 0;
  function match(id, date, ensuite) {
    const M = MATCHS[id], J = JOUEURS[M.j], n = Object.keys(MATCHS).indexOf(id) + 1, mon = ++tok;
    const abr = FS_COM.abrClub;
    ecran({ date, html: `<div class="supt"><span><h1>${tt('scout.VUES_innerHTML.supervision')}</h1><span class="sw"></span></span><span class="chipm">${tt('form.match.n', { n, t: Object.keys(MATCHS).length })}</span></div>
      ${FS_COM.enteteJoueur(J, { div: '' })}
      <div class="pitch"><div class="pbar">${FS_CLUBS.ecusson(M.a, 28)}<span class="pt">${abr(M.a)}</span><strong id="fsc" class="psc">0 – 0</strong><span class="pt">${abr(M.b)}</span>${FS_CLUBS.ecusson(M.b, 28)}<span class="ptm" id="fmn">0'</span></div>
      <svg id="fpitch" viewBox="0 0 400 262" role="img" aria-label="${tt('commun.VUES_innerHTML.terrain_seul_joueur_observe')}"></svg>
      <div class="pctl"><button class="pbtn" id="fpause">${FS_COM.picto('pause', 16)} <span id="fpl">${tt('scout.VUES_innerHTML.pause')}</span></button><button class="pbtn sm" id="fvite" title="${tt('commun.VUES_innerHTML.accelerer')}">»</button><span class="pprog"><i id="fprog"></i></span><button class="pbtn" id="fgo">${tt('scout.VUES_innerHTML.tout')}</button></div></div>
      <div id="fres"></div><div class="cmc obsm"><h2 class="obst">${FS_COM.picto('rapport', 26)} ${tt('scout.VUES_innerHTML.observations_match')}</h2><div class="lines feed" id="fnt"><div class="e"><span class="d">…</span><span class="x muted">${tt('form.match.coup_envoi')}</span></div></div></div>` });
    const P = $('fpitch');
    let placer = null;
    if (window.FS_SUP) { FS_SUP.terrain(P); placer = FS_SUP.marqueur(P, 2); placer([150, 214]); }
    // 90 minutes en ~7 s, 2,5 s de lecture après chaque action ; » accélère, Fin montre tout
    let t = 0, last = performance.now(), pause = false, vite = 1, tout = false, attente = 0, k = 0, mt = false;
    const sc = [0, 0], vus = [];
    const ligne = ([mn, sg, , x]) => `<div class="e"><span class="d">${mn}'</span><span class="x">${x ? tt('form.match.sujet', { nom: `<b>${FS_COM.nomCourt(J)}</b>`, obs: tt('form.' + id + '.' + mn) }) : tt('form.' + id + '.' + mn)}</span>${FS_COM.sig(sg)}</div>`;
    // 22/12 (Jérome) : à la mi-temps et à la fin, ce que le joueur a apporté (la même carte que la supervision ; textes écrits pour chaque match)
    const resume = p => FS_SUP.carteResume(tt(`form.${id}.${p}_t`), tt(`form.${id}.${p}`), vus.filter(x => x[1] === 'dia' || x[1] === 'pos').length, vus.filter(x => x[1] === 'neg').length);
    const mitemps = () => {
      pause = true;
      $('ov').innerHTML = `<div class="ov"><div class="modal"><h2>${tt('scout.resume.bilan_mi', { score: sc.join(' – ') })}</h2>${resume('mi')}<div class="lines feed">${vus.map(ligne).join('')}</div><div class="row stick"><button class="btn" id="fmt2">${tt('scout.resume.seconde')}</button></div></div></div>`;
      $('fmt2').onclick = () => { $('ov').innerHTML = ''; pause = false; last = performance.now(); };
    };
    const fin = () => {
      // les observations laissent la place au commentaire : tout tient sur un écran
      $('fnt').closest('.obsm').hidden = true;
      $('fres').innerHTML = `<h2 class="cmsh">${tt('scout.resume.bilan_fin', { score: sc.join(' – ') })}</h2>${resume('fin')}`;
      $('fmn').textContent = "90'"; $('fprog').style.width = '100%';
      const b = $('fgo'); b.removeAttribute('id'); b.disabled = true; $('fpause').disabled = true; $('fvite').disabled = true;
      $('foot').innerHTML = `<button class="btn" id="fgo">${tt('form.match.fin')}${dot}</button>`;
      $('fgo').onclick = () => aller(ensuite);
    };
    $('fpause').onclick = () => { pause = !pause; last = performance.now(); $('fpl').textContent = pause ? tt('scout.setPause_textContent.reprendre') : tt('scout.VUES_innerHTML.pause'); };
    $('fvite').onclick = () => { vite = vite > 1 ? 1 : 2.5; $('fvite').classList.toggle('on', vite > 1); };
    $('fgo').onclick = () => { tout = true; };
    const tick = now => {
      if (mon !== tok || !$('fpitch')) return;
      const dt = (now - last) / 1000 * vite; last = now;
      if (tout) t = 90; else if (!pause && !$('cpte')) { if (attente > 0) attente -= dt; else t = Math.min(90, t + dt * 13); }
      while (k < M.L.length && M.L[k][0] <= t && (tout || attente <= 0)) {
        const x = M.L[k++]; vus.unshift(x);
        if (x[2] === 'a') sc[0]++; if (x[2] === 'b') sc[1]++;
        if (placer && x[3]) placer([x[3], x[4]], tout ? 0 : 0.8);
        $('fsc').textContent = sc[0] + ' – ' + sc[1];
        $('fnt').innerHTML = vus.slice(0, 3).map(ligne).join('');
        attente = 2.5;
      }
      // la mi-temps : après la dernière action de la première période (« Fin » la saute, comme en supervision)
      if (!mt && !tout && t >= 45 && attente <= 0) { mt = true; t = 45; mitemps(); }
      const mn = Math.floor(k < M.L.length || attente <= 0 ? t : Math.min(t, M.L[k - 1][0]));
      $('fmn').textContent = mn + "'"; $('fprog').style.width = (mn / 90 * 100) + '%';
      if (t >= 90 && k >= M.L.length && (tout || attente <= 0)) { fin(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  // après un match : ce que tu en retiens (les étoiles de ceux que tu as vus)
  function apres(id, date, ensuite) {
    const vus = [JOUEURS[MATCHS[id].j]];
    ecran({ date, decor: 'stade-grand', titre: tt('form.match.retiens'), html: vus.map(J => carte(J, { vu: 1 })).join('') + fil([bulle('ds', tt('form.' + id + '.ds'))]), boutons: [suite(ensuite)] });
  }
  // la fin : les premières propositions (carrière), avec une réputation selon la mention
  // l'étape « diplome » reste enregistrée jusqu'à l'offre acceptée (FS_FORM.oublier) : quitter avant ne fait pas perdre la mention
  function propositions(m) {
    const P = (window.FS_CARR && FS_CARR.carr()) || {};
    const C = { nom: S.nom, nat: P.nat || 'fr', pays: P.pays || 'fr', rep: 0, stage: 1, hist: [], pid: window.FS_SAVE ? window.FS_SAVE.idPartie() : null, migre: 1 };
    FS_CARR.departCarriere(C, m === 'tb' ? 45 : m === 'b' ? 40 : 36);
    FS_CARR.offres(C, null, () => window.FS_CHOIX_ROLE());
  }
  // o.retour : la flèche ← du premier écran ; o.passer : diplôme déjà obtenu, on peut aller droit à la suite (le stage repart alors du début)
  let RETOUR = null, PASSER = null;
  const oublier = () => localStorage.removeItem(K);
  function lancer(o = {}) {
    if (window.FS_SAVE) FS_SAVE.joue('stage'); // journal de l'admin : le stage compte comme du jeu
    RETOUR = o.retour || null; PASSER = o.passer || null;
    S = lire(K); if (!S || (PASSER && S.e !== 'diplome')) S = { e: 'intro', k: 0 };
    if (S.nom) FS_PROPRES.moi(S.nom); (ETAPES[S.e] || ETAPES.intro)();
  }
  function refaire() { oublier(); lancer({ passer: lire(KD) ? () => window.FS_CHOIX_ROLE() : null }); }
  window.FS_FORM = { fait, lancer, refaire, oublier, ETAPES: () => Object.keys(ETAPES) };
}
