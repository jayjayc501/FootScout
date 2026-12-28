// Robot « APK » (28/12) : le vrai fichier ClubMercato.apk, dans un Android (émulateur), réseau coupé puis rétabli.
// Lancé par .github/workflows/apk.yml avant la publication : un APK qui ne s'ouvre pas sans internet n'est jamais publié.
//   node robots/apk.mjs ClubMercato.apk [ancien.apk]     (ancien : la version déjà publiée ; la mise à jour doit garder la partie)
// Il parle à la page par le port de débogage de la WebView (adb), sans rien installer d'autre.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const APP = 'io.github.jayjayc501.footscout', [NEUF, ANCIEN] = process.argv.slice(2);
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 5e7 }).trim(), pause = ms => new Promise(r => setTimeout(r, ms));
const jusqua = async (fn, quoi, ms = 60000) => { const t = Date.now(); let err = ''; for (;;) { try { const r = await fn(); if (r) return r; } catch (e) { err = e.message; } if (Date.now() - t > ms) throw new Error(`attendu : ${quoi} ${err}`); await pause(500); } };
const reseau = async oui => { adb('shell', 'cmd', 'connectivity', 'airplane-mode', oui ? 'disable' : 'enable'); await pause(oui ? 8000 : 2000); };
const fermer = () => adb('shell', 'am', 'force-stop', APP);
// une expression évaluée dans la page de l'appli
async function page(expression) {
  const prise = /webview_devtools_remote_\d+/.exec(adb('shell', 'cat', '/proc/net/unix')); assert.ok(prise, 'WebView pas encore ouverte');
  adb('forward', 'tcp:9333', 'localabstract:' + prise[0]);
  const L = await (await fetch('http://127.0.0.1:9333/json')).json(), p = L.find(x => x.type === 'page' && /^https?:/.test(x.url)); assert.ok(p, 'pas de page');
  const ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = () => non(new Error('port de débogage')); });
  let n = 0; const envoyer = (method, params = {}) => new Promise((ok, non) => { const id = ++n, t = setTimeout(() => non(new Error('pas de réponse de la page')), 30000); ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id === id) { clearTimeout(t); ok(d.result); } }); ws.send(JSON.stringify({ id, method, params })); });
  try {
    if (expression === 'COOKIES') return (await envoyer('Network.getCookies')).cookies;
    const r = await envoyer('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
    return r.result.value;
  } finally { ws.close(); }
}
const ouvrir = async () => { fermer(); await pause(1000); adb('shell', 'am', 'start', '-n', APP + '/.MainActivity'); await jusqua(() => page('document.readyState === "complete" && !!window.FS_SAVE && document.querySelector("#main").innerText.trim().length + document.querySelectorAll("#foot button").length > 0'), 'le jeu ouvert', 90000); await pause(2500); };
// en cas d'échec : ce qu'Android dit de l'appli (arrêtée par qui, plantage), puis la fin du journal
const pid = () => { try { return adb('shell', 'pidof', APP); } catch (e) { return ''; } };
const journal = () => {
  const lignes = adb('logcat', '-d', '-b', 'main,system,events,crash', '-v', 'time').split('\n');
  return `appli en marche : ${pid() || 'non'}\n` + lignes.filter(l => l.includes(APP) || /FATAL|am_proc_died|am_kill|am_crash|lowmemorykiller|Capacitor|chromium/.test(l)).slice(-80).join('\n').slice(-12000);
};
const etape = async (nom, fn) => {
  try { await fn(); console.log(`✓ ${nom}`); }
  catch (e) { console.log(`✗ ${nom}\n  ${e.message}`); try { writeFileSync('apk-echec.png', execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 5e7 })); } catch (x) { /* pas d'image */ } console.log(journal()); process.exit(1); }
};
// REPETER=8 : la mise à jour puis l'ouverture sans réseau, plusieurs fois de suite (chercher un arrêt qui n'arrive que de temps en temps)
if (ANCIEN && +process.env.REPETER) {
  let rates = 0;
  // les services Google redémarrent (ils le font seuls pour se mettre à jour) : l'appli ouverte doit rester ouverte
  const google = async () => { const p = pid(); const g = adb('shell', 'pidof', 'com.google.android.gms.persistent'); adb('shell', 'kill', '-9', g); await pause(2000); return !!p && pid() === p; };
  adb('root'); await pause(3000); adb('wait-for-device');
  for (let i = 1; i <= +process.env.REPETER; i++) {
    let p = '';
    try {
      try { adb('uninstall', APP); } catch (e) { /* pas installée */ }
      await reseau(true); adb('install', '-r', ANCIEN); await ouvrir(); console.log(`  version publiée, services Google redémarrés : ${await google() ? 'reste ouverte' : 'FERMÉE par Android'}`); await pause(5000); fermer(); adb('logcat', '-b', 'all', '-c'); adb('install', '-r', NEUF); await reseau(false); await ouvrir(); p = pid(); assert.ok(await google(), 'fermée avec les services Google');
      for (let k = 0; k < 10; k++) { await pause(1000); assert.ok(p && pid() === p, `appli arrêtée après ${k + 1} s`); }
      console.log(`✓ essai ${i}`);
    } catch (e) { rates++; console.log(`✗ essai ${i} : ${e.message} (${p})\n${journal()}`); }
  }
  console.log(`${rates} raté(s) sur ${process.env.REPETER}`); process.exit(rates ? 1 : 0);
}
if (ANCIEN) await etape('la version déjà publiée, avec quelque chose dans sa mémoire', async () => { await reseau(true); adb('install', '-r', ANCIEN); await ouvrir(); await page('localStorage.setItem("cm-essai", "gardé"); location.origin'); await pause(8000); fermer(); });
await etape('mise à jour par-dessus (ou installation)', async () => { adb('install', '-r', NEUF); });
await etape('réseau coupé, jamais connecté : le jeu s\'ouvre et demande internet pour la première connexion', async () => {
  await reseau(false); await ouvrir(); assert.equal(await page('!!window.FS_APPLI'), true, 'le jeu n\'est pas dans l\'APK');
  await jusqua(() => page('!!document.querySelector(".cnxnet")'), 'le message de première connexion');
  if (ANCIEN) assert.equal(await page('localStorage.getItem("cm-essai")'), 'gardé', 'la mise à jour a perdu la mémoire du jeu');
});
await etape('réseau coupé, déjà connecté : une partie se lance, avec ses images et ses sons', async () => {
  await page('localStorage.setItem("cm-compte", JSON.stringify({ nom: "Essai", email: "essai@test.fr" })); localStorage.setItem("cm-langue", "fr"); 1'); await pause(8000); await ouvrir(); // Android écrit la mémoire de la page sur le disque après quelques secondes
  assert.equal(await page('window.FS_SRV.souvenir().email'), 'essai@test.fr');
  await page('window.FS_SAVE.nouveau("ds"); window.FS_DS_CLUB("Amiens SC"); 1');
  await jusqua(async () => { await page('(() => { const v = e => e && e.offsetParent !== null && !e.disabled; const m = [...document.querySelectorAll("#main button, #main .tile")].filter(e => v(e) && !e.matches(".back,.ghostlink,#cptb")); window.__k = (window.__k || 0) + 1; const b = [...document.querySelectorAll("#ov button")].find(v) || (window.__k % 2 && [...document.querySelectorAll("#foot button")].filter(v).pop()) || m[window.__k % Math.max(1, m.length)]; if (b) b.click(); })()'); return page('window.FS_SAVE.listeLocale().length === 1'); }, 'la première sauvegarde', 180000);
  const r = await page('(async () => { const i = new Image(); i.src = "decors/metier-ds.webp"; await i.decode(); const s = [...performance.getEntriesByType("resource")].filter(x => !x.name.startsWith(location.origin)).length; const f = await fetch("style.css"); return { w: i.naturalWidth, dehors: s, css: f.ok }; })()');
  assert.ok(r.w > 100 && r.css); assert.equal(r.dehors, 0, 'le jeu va chercher des fichiers ailleurs');
});
await etape('réseau coupé, appli fermée puis relancée : la partie est là et se relit', async () => {
  await pause(5000); await ouvrir(); assert.equal(await page('document.querySelectorAll("[data-rep]").length'), 1);
  assert.ok(await page('window.FS_SAVE.lire(window.FS_SAVE.listeLocale()[0].nom).then(p => p && p.s && p.s.length || 0)') > 100000, 'contenu perdu');
  assert.equal(await page('window.FS_SAVE.enAttente()'), true, 'la partie devrait attendre le réseau');
  writeFileSync('apk-hors-ligne.png', execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 5e7 }));
});
await etape('réseau rétabli : l\'appli joint le serveur du jeu et garde ses cookies', async () => {
  await reseau(true); await jusqua(() => page('window.FS_SRV.etat(true).then(e => !!(e && e.serveur && e.google))'), 'la réponse du serveur', 90000);
  await page('window.FS_SRV.appel("/connexion/google?appli=1").then(r => r.status)');
  const c = await page('COOKIES'); assert.ok(c.some(x => /better-auth/.test(x.name)), 'cookie du serveur pas gardé : ' + c.map(x => x.name).join(', '));
});
console.log('\nTout est bon.');
