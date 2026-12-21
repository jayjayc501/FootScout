/* 21/12 : la formation du recruteur, un stage scénarisé de deux semaines chez le directeur sportif d'un grand club.
   Obligatoire à la toute première partie ; ensuite, « Passer ». Une seule action à la fois (point doré), des dialogues courts.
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
  const MATCHS = {
    m1: { a: 'Benfica', b: 'Olympique Lyonnais', L: [[8, 'faria', 'dia', 'a'], [23, 'lemaire', 'pos'], [41, 'lemaire', 'neg'], [57, 'faria', 'pos'], [74, 'lemaire', 'pos', 'b'], [88, 'faria', 'dia', 'a']] },
    m2: { a: 'Borussia Dortmund', b: 'Bayer Leverkusen', L: [[12, 'brandt', 'dia'], [30, 'brandt', 'neg', 'b'], [52, 'brandt', 'pos', 'a'], [67, 'brandt', 'neg'], [80, 'brandt', 'pos']] }
  };

  // ---------- l'habillage commun des écrans du stage ----------
  const dot = '<span class="rdot pulse" aria-hidden="true"></span>';
  // une bulle de dialogue avec le nom de celui qui parle (une seule fois quand il enchaîne)
  let dernier = null;
  const bulle = (k, t) => { const c = GENS()[k], qui = dernier === k ? '' : `<small class="fwho">${esc(c.nom)} · ${esc(c.role)}</small>`; dernier = k; return `<div class="msg them"><span class="ava msgp">${esc(c.nom[0])}<img class="ph" src="portraits/${c.ph}" alt=""></span><p>${qui}${esc(t)}</p></div>`; };
  const moi = t => { dernier = 'moi'; return FS_COM.bulle({ nom: S.nom }, t, true); };
  const fil = L => `<div class="fbul">${L.join('')}</div>`;
  const etoiles = (a, b) => FS_COM.etoiles(niv(a), niv(b == null ? a : b), { taille: 'p' });
  const carte = (J, o = {}) => FS_COM.carteJoueur(J, { meta: `${tt('commun.carte.age', { age: J.age })} · ${esc(FS_CLUBS.court ? FS_CLUBS.court(J.club) : J.club)}`, sous: `<span class="fet">${o.vu ? etoiles(J.est[0], J.est[1]) : FS_COM.etoiles(null, null, { inconnu: 1, taille: 'p' })}${o.vu && J.pot ? `<span class="fpot">${tt('form.potentiel')} ${etoiles(J.pot)}</span>` : ''}</span>`, attrs: o.attrs, cl: o.on ? 'on' : '' });
  function ecran(o) {
    if (window.FS_SON) FS_SON.ambiance('');
    document.body.classList.remove('ds'); $('ov').innerHTML = '';
    $('phone').classList.add('nonav'); $('nav').hidden = true; $('nav').innerHTML = '';
    $('top').classList.remove('club');
    $('top').innerHTML = `<span class="cmh4"><img src="icone/logo.webp" alt="${tt('commun.haut.club_mercato')}" decoding="async"></span><span class="tpills"><span class="tpill">${FS_COM.picto('calendrier', 17)}<b>${esc(o.date || tt('form.titre'))}</b></span></span>${window.FS_SON ? FS_SON.bouton() : ''}`;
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
      const D = lire(KD);
      ecran({ decor: 'stade-grand', titre: tt('form.intro.titre'), html: `<p class="fsub">${FS_CLUBS.ecusson(CLUB, 28)} <b>${CLUB}</b> · ${tt('form.intro.duree')}</p><label class="cmc fnom"><span class="mini">${tt('form.nom')}</span><input id="fnom" class="cinp" maxlength="24" value="${esc(S.nom || '')}" placeholder="${tt('form.nom_ex')}"></label>`,
        boutons: [{ id: 'fgo', lab: tt('form.intro.go'), fn: () => { S.nom = ($('fnom').value || '').trim() || tt('form.nom_ex'); aller('arrivee'); } }].concat(D ? [{ id: 'fpass', lab: tt('form.passer'), ghost: 1, fn: () => { localStorage.removeItem(K); window.FS_CHOIX_ROLE(); } }] : []) });
    },
    arrivee() {
      ecran({ date: tt('form.d.15'), decor: 'stade-grand', titre: tt('form.arrivee.titre'), html: fil([bulle('ds', tt('form.arrivee.b1', { nom: S.nom })), bulle('ds', tt('form.arrivee.b2'))]), boutons: [{ id: 'fgo', lab: tt('form.arrivee.go'), fn: () => aller('coach') }] });
    },
    coach() {
      const C = COACHS();
      ecran({ date: tt('form.d.15'), decor: 'scene-entretien', html: fil([bulle('ds', tt('form.coach.b1')), bulle('ds', tt('form.coach.b2'))]) + C.map((c, i) => `<div class="coachw ${S.coach === i ? 'on' : S.coach == null ? 'att' : ''}"><button class="coachc" data-c="${i}" type="button"><span class="ava coachp" aria-hidden="true">${esc(c.nom.split(' ').map(x => x[0]).join(''))}<img class="ph" src="portraits/i/${c.ph}.webp" alt=""></span><span class="coachb"><span class="coachn">${esc(c.nom)}<small>${tt('commun.carte.age', { age: c.age })}</small></span><span class="coachs"><span class="tag gold">${esc(c.st)}</span><span>${c.sys}</span></span><span class="coachm">« ${esc(c.mot)} »</span></span></button></div>`).join(''),
        boutons: [{ id: 'fgo', lab: tt('form.coach.go'), off: S.coach == null, fn: () => aller('coach2') }] });
      document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.coach = +b.dataset.c; sauver(); ETAPES.coach(); });
    },
    coach2() {
      const C = COACHS(), ok = S.coach === 0;
      ecran({ date: tt('form.d.15'), decor: 'scene-entretien', html: fil([moi(tt('form.coach.moi', { nom: C[S.coach].nom })), bulle('ds', tt(ok ? 'form.coach.oui' : 'form.coach.non')), ok ? '' : bulle('ds', tt('form.coach.choix')), bulle('ds', tt('form.coach.signe'))]), boutons: [suite('besoin')] });
    },
    besoin() {
      ecran({ date: tt('form.d.16'), decor: 'scene-vestiaire', html: fil([bulle('co', tt('form.besoin.b1'))]) + `<div class="panel lines fdef">${DEFENSE.map(([p, n, e]) => `<div class="e${p === 'DD' ? ' fpb' : ''}"><span class="x">${FS_COM.posteB(p)} ${esc(n)}</span>${etoiles(e)}</div>`).join('')}</div>` + fil([bulle('co', tt('form.besoin.b2')), bulle('ds', tt('form.besoin.b3'))]),
        boutons: [{ id: 'fgo', lab: tt('form.besoin.go'), fn: () => aller('demande') }] });
    },
    demande() {
      ecran({ date: tt('form.d.16'), titre: tt('form.demande.titre'), html: `<div class="fdem">${FS_COM.posteB('DD')}<b>${tt('form.demande.type')}</b><span class="tag">${tt('form.demande.budget')}</span><span class="tag">${tt('form.demande.quand')}</span></div>${Object.values(JOUEURS).map(J => carte(J)).join('')}` + fil([bulle('ds', tt('form.demande.b1'))]),
        boutons: [{ id: 'fgo', lab: tt('form.demande.go'), fn: () => aller('m1') }] });
    },
    m1() { match('m1', tt('form.d.17'), 'm2v'); },
    m2v() { apres('m1', tt('form.d.17'), 'm2'); },
    m2() { match('m2', tt('form.d.21'), 'm3v'); },
    m3v() { apres('m2', tt('form.d.21'), 'rapport'); },
    rapport() {
      ecran({ date: tt('form.d.22'), titre: tt('form.rapport.titre'), html: `<p class="fsub">${tt('form.rapport.q')}${S.rec ? '' : dot}</p>${Object.values(JOUEURS).map(J => carte(J, { vu: 1, on: S.rec === J.id, attrs: `data-j="${J.id}"` })).join('')}`,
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
      ecran({ date: tt('form.d.23'), decor: 'scene-negociation', titre: tt('form.sem2'), html: fil([bulle('ds', tt('form.nego.b1')), bulle('ds', tt('form.nego.q'))]) + `<div class="fch ${S.offre ? '' : 'att'}">${O.map(x => `<button class="chip ${S.offre === x ? 'on' : ''}" data-o="${x}">${tt.argent(x, 'M')}</button>`).join('')}</div>` + (S.offre ? fil([bulle('ds', tt('form.nego.r' + S.offre))]) + `<div class="fok">${FS_COM.picto('contrat', 20)} ${tt('form.nego.signe')}</div>` : ''),
        boutons: S.offre ? [suite('vente')] : [] });
      document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (S.offre) return; S.offre = +b.dataset.o; sauver(); ETAPES.nego(); });
    },
    vente() {
      ecran({ date: tt('form.d.25'), decor: 'scene-appel', html: fil([bulle('ds', tt('form.vente.b1'))]) + `<div class="fch ${S.vente ? '' : 'att'}">${['v', 'g'].map(x => `<button class="chip ${S.vente === x ? 'on' : ''}" data-v="${x}">${tt('form.vente.' + x)}</button>`).join('')}</div>` + (S.vente ? fil([bulle('ds', tt('form.vente.r' + S.vente))]) + `<div class="fok">${FS_COM.picto('budget', 20)} ${tt('form.vente.solde')}</div>` : ''),
        boutons: S.vente ? [suite('pres')] : [] });
      document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (S.vente) return; S.vente = b.dataset.v; sauver(); ETAPES.vente(); });
    },
    pres() {
      ecran({ date: tt('form.d.26'), decor: 'scene-president', html: fil([bulle('pr', tt('form.pres.b1'))]) + `<div class="fch ${S.pres ? '' : 'att'}">${['o', 'n'].map(x => `<button class="chip ${S.pres === x ? 'on' : ''}" data-p="${x}">${tt('form.pres.' + x)}</button>`).join('')}</div>` + (S.pres ? fil([bulle('ds', tt('form.pres.r' + S.pres)), bulle('ds', tt('form.pres.metier'))]) : ''),
        boutons: S.pres ? [suite('debut')] : [] });
      document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (S.pres) return; S.pres = b.dataset.p; sauver(); ETAPES.pres(); });
    },
    debut() {
      const J = JOUEURS.faria;
      ecran({ date: tt('form.d.27'), decor: 'stade-grand', html: `<div class="fmh">${FS_CLUBS.ecusson(CLUB, 44)}<b>3 – 1</b>${FS_CLUBS.ecusson('Brighton', 44)}</div>${FS_COM.carteJoueur(J, { meta: tt('form.debut.meta'), droite: `<b class="fnote">7,8</b>`, cl: 'on' })}` + fil([bulle('co', tt('form.debut.b1')), bulle('ds', tt('form.debut.b2', { nom: S.nom }))]),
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
  // un match : les temps forts arrivent un par un (« Suite du match »), le score avec
  function match(id, date, ensuite) {
    const M = MATCHS[id], L = M.L.slice(0, S.k), sc = [0, 0];
    L.forEach(x => { if (x[3] === 'a') sc[0]++; if (x[3] === 'b') sc[1]++; });
    const fin = S.k >= M.L.length;
    ecran({ date, decor: 'scene-supervision', html: `<div class="fmh">${FS_CLUBS.ecusson(M.a, 40)}<span class="fmn">${esc(FS_CLUBS.court ? FS_CLUBS.court(M.a) : M.a)}</span><b>${sc[0]} – ${sc[1]}</b><span class="fmn">${esc(FS_CLUBS.court ? FS_CLUBS.court(M.b) : M.b)}</span>${FS_CLUBS.ecusson(M.b, 40)}</div>
      <div class="fml">${L.length ? L.map(([mn, j, s]) => { const J = JOUEURS[j]; return `<div class="fmo"><span class="fmm">${mn}'</span><span class="ava fma">${window.FS_IMG(J)}</span><span class="grow"><b>${FS_COM.nomCourt(J)}</b> ${tt('form.' + id + '.' + mn)}</span>${FS_COM.sig(s)}</div>`; }).join('') : `<p class="fsub">${tt('form.match.coup_envoi')}</p>`}</div>`,
      boutons: [fin ? { id: 'fgo', lab: tt('form.match.fin'), fn: () => aller(ensuite) } : { id: 'fgo', lab: tt('form.match.suite'), fn: () => { S.k++; sauver(); match(id, date, ensuite); } }] });
  }
  // après un match : ce que tu en retiens (les étoiles de ceux que tu as vus)
  function apres(id, date, ensuite) {
    const vus = [...new Set(MATCHS[id].L.map(x => x[1]))].map(j => JOUEURS[j]);
    ecran({ date, decor: 'stade-grand', titre: tt('form.match.retiens'), html: vus.map(J => carte(J, { vu: 1 })).join('') + fil([bulle('ds', tt('form.' + id + '.ds'))]), boutons: [suite(ensuite)] });
  }
  // la fin : les premières propositions (carrière), avec une réputation selon la mention
  function propositions(m) {
    localStorage.removeItem(K);
    const P = (window.FS_CARR && FS_CARR.carr()) || {};
    const C = { nom: S.nom, nat: P.nat || 'fr', ph: P.ph || 'staff-1', pays: P.pays || 'fr', rep: m === 'tb' ? 45 : m === 'b' ? 40 : 36, stage: 1, hist: [], pid: window.FS_SAVE ? window.FS_SAVE.idPartie() : null, migre: 1 };
    FS_CARR.offres(C, null, () => window.FS_CHOIX_ROLE());
  }
  function lancer() { S = lire(K) || { e: 'intro', k: 0 }; (ETAPES[S.e] || ETAPES.intro)(); }
  function refaire() { localStorage.removeItem(K); lancer(); }
  window.FS_FORM = { fait, lancer, refaire, ETAPES: () => Object.keys(ETAPES) };
}
