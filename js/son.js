/* Club Mercato : musique d'ambiance et sons (window.FS_SON), commun aux deux rôles.
   Fichiers légers dans son/ (générés avec ElevenLabs) : 4 musiques en boucle (une par style), une ambiance de stade (plus de sons courts depuis le 17/12).
   Réglages gardés sur le téléphone (localStorage « cm_son ») : style de musique ou « coupée », ambiance de stade oui/non.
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

  // 17/12 : plus de bruitages courts (trop rares, ils surprenaient) : seuls restent la musique et l'ambiance de stade.
  // jouer() reste là pour les appels existants (signature, offre…), sans rien jouer.
  const jouer = () => {};
  // une scène sonore : 'stade' (supervision d'un match) ou '' (rien de spécial)
  const ambiance = nom => { nom = nom || ''; if (nom === scene) return; scene = nom; majScene(); };
  // un changement d'écran du recruteur : la supervision a son ambiance de stade
  const ecran = nom => ambiance(nom === 'match' ? 'stade' : '');

  // 22/12 : les réglages sont dans Mon compte (js/carriere.js)
  const regler = o => { Object.assign(reg, o); sauver(); demarrer(); majMusique(); majScene(); };

  window.FS_SON = { STYLES, jouer, ambiance, ecran, regler, reglages: () => ({ ...reg }) };
})();
