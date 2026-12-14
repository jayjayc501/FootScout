/* ---------- visages : une banque de portraits réalistes (générés par IA, personnes fictives), dans portraits/ ----------
   Chaque joueur reçoit un visage qui va avec sa nationalité et son âge, le moins utilisé de sa catégorie ;
   il le garde (J.ph, sauvegardé avec la partie). Sans image (fichier absent), les initiales restent. */
window.FS_PORTRAITS = /*PORTRAITS*/{"as":{"y":["as-y-1.webp","as-y-2.webp","as-y-3.webp","as-y-4.webp"],"p":["as-p-1.webp","as-p-2.webp","as-p-3.webp"],"v":["as-v-1.webp","as-v-2.webp"]},"eu":{"y":["eu-m-2.webp","eu-m-9.webp","eu-s-1.webp","eu-s-4.webp","eu-s-7.webp","eu-y-1.webp","eu-y-2.webp","eu-y-3.webp","eu-y-4.webp","eu-y-5.webp","eu-y-6.webp","eu-y-7.webp","eu-y-8.webp","eu-y-9.webp"],"p":["eu-m-1.webp","eu-m-3.webp","eu-m-4.webp","eu-m-8.webp","eu-p-1.webp","eu-p-2.webp","eu-p-3.webp","eu-p-4.webp","eu-p-5.webp","eu-p-6.webp","eu-p-7.webp","eu-p-8.webp","eu-p-9.webp","eu-s-9.webp"],"v":["eu-m-5.webp","eu-v-2.webp","eu-v-3.webp","eu-v-4.webp","eu-v-5.webp","eu-v-7.webp","eu-v-8.webp","eu-v-9.webp"]},"afr":{"y":["afr-1.webp","afr-5.webp","afr-7.webp","afr-y-1.webp","afr-y-2.webp","afr-y-3.webp","afr-y-4.webp","afr-y-5.webp","afr-y-6.webp","afr-y-7.webp","afr-y-8.webp","afr-y-9.webp","eu-m-6.webp"],"p":["afr-2.webp","afr-3.webp","afr-4.webp","afr-8.webp","afr-p-1.webp","afr-p-2.webp","afr-p-3.webp","afr-p-4.webp","afr-p-5.webp","afr-p-6.webp","afr-p-7.webp","afr-p-8.webp","afr-p-9.webp","eu-m-7.webp"],"v":["afr-6.webp","afr-v-1.webp","afr-v-2.webp","afr-v-3.webp","afr-v-4.webp","afr-v-5.webp","afr-v-6.webp","afr-v-7.webp","afr-v-8.webp","afr-v-9.webp"]},"med":{"y":["med-y-1.webp","med-y-2.webp","med-y-3.webp","med-y-4.webp","med-y-5.webp","med-y-6.webp","med-y-7.webp","med-y-8.webp","med-y-9.webp"],"p":["med-p-1.webp","med-p-2.webp","med-p-3.webp","med-p-4.webp","med-p-5.webp","med-p-6.webp","med-p-7.webp","med-p-8.webp","med-p-9.webp"],"v":["med-v-1.webp","med-v-2.webp","med-v-3.webp","med-v-4.webp","med-v-5.webp","med-v-6.webp","med-v-7.webp","med-v-8.webp","med-v-9.webp"]},"mag":{"y":["mag-y-1.webp","mag-y-2.webp","mag-y-3.webp","mag-y-4.webp","mag-y-5.webp","mag-y-6.webp","mag-y-7.webp","mag-y-8.webp","mag-y-9.webp"],"p":["mag-pv-1.webp","mag-pv-2.webp","mag-pv-3.webp","mag-pv-4.webp","mag-pv-7.webp","mag-pv-9.webp"],"v":["mag-pv-5.webp","mag-pv-6.webp","mag-pv-8.webp"]},"br":{"y":["br-yp-1.webp","br-yp-2.webp","br-yp-4.webp","br-yp-6.webp"],"p":["br-pv-1.webp","br-pv-2.webp","br-pv-4.webp","br-pv-8.webp","br-yp-3.webp","br-yp-5.webp","br-yp-7.webp","br-yp-8.webp","br-yp-9.webp"],"v":["br-pv-3.webp","br-pv-5.webp","br-pv-6.webp","br-pv-7.webp","br-pv-9.webp"]}};
(() => {
  // à quoi ressemblent les joueurs de chaque nationalité : des origines variées, comme dans les vrais effectifs
  const LOOK = { fr: [['eu', 45], ['afr', 30], ['mag', 15], ['med', 10]], pt: [['med', 75], ['afr', 15], ['br', 10]], es: [['med', 85], ['mag', 10], ['br', 5]],
    br: [['br', 100]], sn: [['afr', 100]], gh: [['afr', 100]], ci: [['afr', 100]], ma: [['mag', 100]], nl: [['eu', 70], ['afr', 20], ['mag', 10]],
    en: [['eu', 75], ['afr', 25]], de: [['eu', 85], ['afr', 10], ['mag', 5]], be: [['eu', 65], ['afr', 25], ['mag', 10]],
    ar: [['med', 80], ['eu', 20]], jp: [['as', 100]] };
  Object.assign(LOOK, window.FS_LOOK_PLUS || {});
  const h = x => { let a = 2166136261; for (const c of String(x)) { a ^= c.charCodeAt(0); a = Math.imul(a, 16777619); } return a >>> 0; };
  const usage = new Map();
  window.FS_PHOTO = J => {
    if (!J) return '';
    if (J.ph) { return 'portraits/' + J.ph; }
    const P = window.FS_PORTRAITS, nat = typeof J.nat === 'string' ? J.nat : J.nk, cle = (J.uid != null ? 'u' + J.uid : 'i' + J.id) + (J.prenom || '') + (J.nom || '');
    const L = LOOK[nat] || [['eu', 100]]; let r = h(cle) % 100, look = L[0][0];
    for (const [k, w] of L) { if (r < w) { look = k; break; } r -= w; }
    const age = J.age || 25, b = age <= 21 ? 'y' : age <= 29 ? 'p' : 'v', ordre = { y: ['y', 'p', 'v'], p: ['p', 'y', 'v'], v: ['v', 'p', 'y'] }[b];
    const g = P[look] || (look === 'as' ? null : P.eu); if (!g) return ''; // pas encore de visages : les initiales
    const liste = (ordre.map(x => g[x] || []).find(x => x.length)) || []; if (!liste.length) return '';
    // le moins utilisé ; à égalité, celui que désigne le nom (pour que deux joueurs n'aient pas vite le même visage)
    const dep = h(cle + 'v') % liste.length; let best = null, bu = 1e9;
    for (let i = 0; i < liste.length; i++) { const f = liste[(dep + i) % liste.length], u = usage.get(f) || 0; if (u < bu) { bu = u; best = f; } }
    usage.set(best, bu + 1); J.ph = best; return 'portraits/' + best;
  };
  // l'image à glisser dans une pastille .ava (les initiales restent dessous si l'image manque)
  window.FS_IMG = J => { const u = window.FS_PHOTO(J); return u ? `<img class="ph" src="${u}" alt="" loading="lazy" onerror="this.remove()">` : ''; };
})();
