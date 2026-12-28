/* ---------- 28/12 : le lien avec le serveur (sauvegarde en ligne, compte, journal), et le stockage de l'appareil ----------
   Le jeu se joue sans internet : tout s'écrit d'abord sur l'appareil, puis part en ligne quand le réseau répond (FS_SAVE, js/ds.js).
   - Site : les adresses /api/… sont sur la même adresse que le jeu (fetch).
   - Appli (APK) : le jeu est DANS l'appli (window.FS_APPLI, posé par .github/workflows/apk.yml) ; les appels partent vers SITE par le
     téléphone lui-même (CapacitorHttp), qui garde aussi le cookie de connexion. */
window.FS_SRV = (() => {
  const APPLI = window.FS_APPLI || null, SITE = (APPLI && APPLI.site) || 'https://clubmercato.jayjayc501.workers.dev';
  const lireJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const ecrireJ = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* pas de stockage local ici */ } };
  const possible = () => !!APPLI || /^https?:$/.test(location.protocol);
  let joignable = null; // le dernier appel a-t-il eu une réponse ? (null : pas encore essayé)
  // un appel au serveur : { ok, status, json() } ; une erreur est levée quand le réseau ne répond pas
  async function appel(chemin, { methode = 'GET', corps, delai = 20000, garder } = {}) {
    const data = corps === undefined ? undefined : JSON.stringify(corps);
    try {
      let r;
      if (APPLI) {
        const x = await window.Capacitor.Plugins.CapacitorHttp.request({ url: SITE + chemin, method: methode, headers: { 'content-type': 'application/json', origin: SITE }, ...(data === undefined ? {} : { data }), connectTimeout: Math.min(delai, 8000), readTimeout: delai, disableRedirects: true });
        r = { ok: x.status >= 200 && x.status < 300, status: x.status, json: async () => typeof x.data === 'string' ? JSON.parse(x.data) : x.data };
      } else {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), delai);
        try { r = await fetch(chemin, { method: methode, credentials: 'same-origin', cache: 'no-store', signal: ctl.signal, ...(garder ? { keepalive: true } : {}), ...(data === undefined ? {} : { headers: { 'content-type': 'application/json' }, body: data }) }); }
        finally { clearTimeout(t); }
      }
      joignable = true; return r;
    } catch (e) { joignable = false; throw e; }
  }

  // le compte connecté sur cet appareil, gardé pour jouer sans internet
  const COMPTE = 'cm-compte', souvenir = () => lireJ(COMPTE, null);
  let etat0 = null, absent = false; // absent : cette adresse n'a pas de serveur du jeu (fichier local, robots)
  const etat = frais => (!frais && etat0) || (etat0 = (async () => {
    try {
      if (!possible()) return null;
      const r = await appel('/api/etat', { delai: 5000 });
      if (!r.ok) { absent = r.status === 404; return null; }
      const d = await r.json(); if (!d || !d.serveur) return null;
      if (d.connecte) ecrireJ(COMPTE, { nom: d.connecte.nom, email: d.connecte.email, admin: d.admin ? 1 : 0 });
      return d;
    } catch (e) { return null; }
  })());
  // qui joue : ce que dit le serveur, ou sans internet le dernier compte connecté ici ({ horsLigne: true })
  const qui = async frais => { const e = await etat(frais), s = souvenir(); return e || (s ? { serveur: false, horsLigne: true, google: true, admin: !!s.admin, connecte: { nom: s.nom, email: s.email } } : null); };
  const oublier = () => { ecrireJ(COMPTE, null); etat0 = null; };

  // le contenu des parties (plus d'un million de caractères chacune) : IndexedDB, car localStorage est plein après quatre parties
  let base0 = null;
  const base = () => base0 || (base0 = new Promise(ok => {
    try {
      const q = indexedDB.open('clubmercato', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('parties');
      q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); q.onblocked = () => ok(null);
    } catch (e) { ok(null); }
  }));
  async function table(mode, fn) {
    const b = await base(); if (!b) return null;
    return new Promise((ok, non) => { const t = b.transaction('parties', mode), q = fn(t.objectStore('parties')); t.oncomplete = () => ok(q.result === undefined ? null : q.result); t.onerror = t.onabort = () => non(t.error); });
  }
  const disque = {
    ecrire: async (nom, pk) => { try { return (await base()) ? (await table('readwrite', s => s.put(pk, nom)), true) : false; } catch (e) { console.warn('écriture sur l\'appareil impossible', e); return false; } },
    lire: nom => table('readonly', s => s.get(nom)).catch(() => null),
    effacer: nom => table('readwrite', s => s.delete(nom)).catch(() => null),
    vider: () => table('readwrite', s => s.clear()).catch(() => null)
  };

  // le journal des joueurs (page /admin) quand le réseau manque : les mêmes lignes que le serveur, gardées ici puis envoyées
  const JOURNAL = 'cm-journal', PAUSE = 600000;
  function noter(secondes, nom, club) {
    const s = souvenir(); if (!s) return;
    const t = Date.now(), J = lireJ(JOURNAL, []);
    for (const [type, n, c] of [['visite', null, null], ['jeu', nom, club]]) {
      if (type === 'jeu' && !n) continue;
      const l = J.findLast(x => x.t === type && x.n === n && x.u === s.email);
      if (l && t - l.f < PAUSE && new Date(l.d).toDateString() === new Date(t).toDateString()) { l.f = t; l.s += secondes; if (c) l.c = c; }
      else J.push({ t: type, n, c: c || null, d: t - secondes * 1000, f: t, s: secondes, u: s.email });
    }
    ecrireJ(JOURNAL, J.slice(-400));
  }
  async function envoyerJournal(email) {
    const J = lireJ(JOURNAL, []), L = J.filter(x => x.u === email).slice(0, 100); if (!L.length) return;
    const r = await appel('/api/journal', { methode: 'POST', corps: { plateforme: window.Capacitor ? 'apk' : 'web', lignes: L.map(x => ({ type: x.t, nom: x.n, club: x.c, debut: x.d, fin: x.f, secondes: Math.round(x.s) })) } });
    if (!r.ok && r.status !== 400) return;
    const parti = new Set(L.map(x => x.t + x.n + x.d)), reste = lireJ(JOURNAL, []).filter(x => !(x.u === email && parti.has(x.t + x.n + x.d)));
    ecrireJ(JOURNAL, reste.length ? reste : null);
  }
  return { APPLI, SITE, appel, etat, qui, souvenir, oublier, possible, disque, noter, envoyerJournal, lireJ, ecrireJ, get joignable() { return joignable; }, get absent() { return absent; } };
})();
