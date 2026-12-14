/* Club Mercato : musique d'ambiance et sons (window.FS_SON), commun aux deux rôles.
   Fichiers légers dans son/ (générés avec ElevenLabs) : 4 musiques en boucle (une par style), une ambiance de stade, 5 sons courts.
   Réglages gardés sur le téléphone (localStorage « cm_son ») : style de musique ou « coupée », bruitages oui/non.
   Le son démarre au premier toucher (règle des navigateurs). Les robots (navigator.webdriver) ne jouent rien. */
(() => {
  const CLE = 'cm_son', STYLES = ['lounge', 'electro', 'cinema', 'lofi'];
  const lu = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } })();
  const reg = { musique: STYLES.includes(lu.musique) || lu.musique === 'off' ? lu.musique : 'lounge', sons: lu.sons !== false };
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(reg)); } catch (e) { /* stockage plein ou bloqué */ } };
  const VOL = { musique: 0.2, ambiance: 0.32, son: 0.45 }, BAISSE = 0.35; // la musique baisse pendant une ambiance (stade)
  const AC = window.AudioContext || window.webkitAudioContext, robot = !!navigator.webdriver;
  let ctx = null, gM = null, gA = null, gS = null, srcM = null, srcA = null, joue = null, scene = '';
  const tampons = {};

  const charger = nom => tampons[nom] || (tampons[nom] = fetch(`son/${nom}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(b => new Promise((ok, ko) => ctx.decodeAudioData(b, ok, ko))).catch(() => { delete tampons[nom]; return null; }));
  const vers = (g, v, t = 0.6) => { if (g) g.gain.setTargetAtTime(v, ctx.currentTime, t); };
  const boucle = (buf, sortie) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(sortie); s.start(); vers(g, 1, 0.8); s.g = g; return s; };
  const couper = s => { if (!s) return; vers(s.g, 0, 0.4); try { s.stop(ctx.currentTime + 2.5); } catch (e) { /* déjà arrêtée */ } };

  function majMusique() {
    if (!ctx) return;
    const voulu = reg.musique === 'off' ? null : `musique-${reg.musique}`;
    if (voulu === joue) return;
    joue = voulu; couper(srcM); srcM = null;
    if (voulu) charger(voulu).then(b => { if (b && joue === voulu && !srcM) srcM = boucle(b, gM); });
  }
  function majScene() {
    if (!ctx) return;
    const stade = scene === 'stade' && reg.sons;
    vers(gM, stade ? VOL.musique * BAISSE : VOL.musique, 1);
    if (stade && !srcA) { srcA = 'charge'; charger('ambiance-stade').then(b => { if (srcA !== 'charge') return; srcA = b && scene === 'stade' && reg.sons ? boucle(b, gA) : null; }); }
    if (!stade && srcA) { if (srcA !== 'charge') couper(srcA); srcA = null; }
  }
  function demarrer() {
    if (ctx || robot || !AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    gM = ctx.createGain(); gA = ctx.createGain(); gS = ctx.createGain();
    gM.gain.value = 0; gA.gain.value = VOL.ambiance; gS.gain.value = VOL.son;
    [gM, gA, gS].forEach(g => g.connect(ctx.destination));
    majMusique(); majScene();
  }
  // premier toucher : le navigateur autorise enfin le son
  const reveil = () => { demarrer(); if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {}); };
  document.addEventListener('pointerdown', reveil, true);
  document.addEventListener('keydown', reveil, true);
  // appli en arrière-plan : silence ; au retour, ça reprend
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); });

  // un son court (signature, bruit de couloir, bilan, offre, appel)
  const jouer = nom => {
    if (!reg.sons || !ctx) return;
    charger(`son-${nom}`).then(b => { if (!b || !reg.sons) return; const s = ctx.createBufferSource(); s.buffer = b; s.connect(gS); s.start(); });
  };
  // une scène sonore : 'stade' (supervision d'un match) ou '' (rien de spécial)
  const ambiance = nom => { nom = nom || ''; if (nom === scene) return; scene = nom; majScene(); };
  // un changement d'écran du recruteur : la supervision a son ambiance de stade, quelques écrans ont leur son (une fois, à l'arrivée)
  const SON_ECRAN = { bilan: 'bilan', tuyau: 'bruit', appel: 'appel' };
  let dernier = '';
  const ecran = nom => { ambiance(nom === 'match' ? 'stade' : ''); if (nom !== dernier && SON_ECRAN[nom]) jouer(SON_ECRAN[nom]); dernier = nom; };

  /* ---------- le bouton du haut et son petit panneau ---------- */
  const muet = () => reg.musique === 'off' && !reg.sons;
  const ICONE = m => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>${m ? '<path d="M16 9.5l5 5M21 9.5l-5 5"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'}</svg>`;
  const bouton = () => `<button class="sonb${muet() ? ' muet' : ''}" id="sonb" aria-label="${tt('son.titre')}" aria-haspopup="dialog">${ICONE(muet())}</button>`;
  const puce = (k, v, nom, on) => `<button class="sonc${on ? ' on' : ''}" data-son-${k}="${v}" aria-pressed="${on}">${nom}</button>`;
  function panneau() {
    let p = document.getElementById('sonp');
    if (!p) { p = document.createElement('div'); p.id = 'sonp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', tt('son.titre')); document.body.appendChild(p); }
    p.innerHTML = `<b class="sont">${tt('son.musique')}</b><div class="sonl">${STYLES.map(s => puce('m', s, tt(`son.style.${s}`), reg.musique === s)).join('')}${puce('m', 'off', tt('son.coupee'), reg.musique === 'off')}</div>
      <b class="sont">${tt('son.bruitages')}</b><div class="sonl">${puce('s', '1', tt('son.oui'), reg.sons)}${puce('s', '0', tt('son.non'), !reg.sons)}</div>`;
    return p;
  }
  const fermer = () => { const p = document.getElementById('sonp'); if (p) p.remove(); };
  const majBoutons = () => document.querySelectorAll('#sonb').forEach(b => { b.classList.toggle('muet', muet()); b.innerHTML = ICONE(muet()); });
  document.addEventListener('click', e => {
    const b = e.target.closest('#sonb'), m = e.target.closest('[data-son-m]'), s = e.target.closest('[data-son-s]');
    if (b) { e.stopPropagation(); if (document.getElementById('sonp')) fermer(); else { demarrer(); panneau(); } return; }
    if (m || s) {
      e.stopPropagation();
      if (m) reg.musique = m.dataset.sonM; else reg.sons = s.dataset.sonS === '1';
      sauver(); demarrer(); majMusique(); majScene(); panneau(); majBoutons();
      return;
    }
    if (!e.target.closest('#sonp')) fermer();
  }, true);

  window.FS_SON = { jouer, ambiance, ecran, bouton, reglages: () => ({ ...reg }) };
})();
