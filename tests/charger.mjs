// Charge le vrai code du jeu dans Node, sans navigateur : les mêmes fichiers que index.html, dans le même ordre.
// js/recruteur.js et js/ds.js sont deux blocs { } fermés : on glisse juste avant leur dernière accolade une porte (eval) qui laisse
// les tests appeler leurs fonctions privées. Les fichiers du jeu ne changent pas.
//   const { ds, rec, w } = charger();   ds('G = …') fonctionne aussi
//   ds('valeur')(joueur)   rec('envDe')(demande)   w.FS_COM.palier(70)
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const lire = f => readFileSync(join(RACINE, f), 'utf8');

// une page vide : tout élément existe, accepte tout et n'affiche rien
function element() {
  const cible = function () {}, props = { style: { setProperty() {}, removeProperty() {} }, dataset: {}, children: [], innerHTML: '', textContent: '', value: '', scrollTop: 0 };
  const liste = { add() {}, remove() {}, toggle() {}, contains: () => false };
  return new Proxy(cible, {
    get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? liste : k in props ? props[k] : /^(querySelectorAll|getElementsBy)/.test(String(k)) ? () => [] : /^(querySelector|closest)$/.test(String(k)) ? () => null : /^(parentNode|parentElement|firstChild)$/.test(String(k)) ? null : () => element(),
    set: (_, k, v) => { props[k] = v; return true; }
  });
}
const stockage = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; };

export function charger({ graine = 7 } = {}) {
  let s = graine;
  const hasard = () => (s = s * 16807 % 2147483647) / 2147483647; // toujours le même hasard : un test donne toujours le même résultat
  const els = {}, el = id => els[id] || (els[id] = element());
  const document = { getElementById: el, querySelector: () => null, querySelectorAll: () => [], createElement: element, addEventListener() {}, removeEventListener() {}, body: element(), documentElement: element(), head: element(), write() {}, visibilityState: 'visible' };
  const w = {
    console, document, localStorage: stockage(), sessionStorage: stockage(), URL, URLSearchParams,
    location: { hash: '#rapide-capture', search: '', protocol: 'file:', hostname: '', href: 'file:///index.html', reload() {}, replace() {} },
    navigator: { language: 'fr', languages: ['fr'], userAgent: 'tests', onLine: false }, history: { pushState() {}, replaceState() {} },
    // rien ne part tout seul : ni minuterie, ni animation, ni réseau
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    fetch: () => Promise.reject(new Error('pas de réseau dans les tests')), matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {}, removeEventListener() {}, scrollTo() {}, confirm: () => true, alert() {}, performance: { now: () => 0 },
    MutationObserver: class { observe() {} disconnect() {} }, Image: function () {}, Audio: function () { return element(); }, FS_SANS_FORMATION: true, FS_ADMIN: true
  };
  w.window = w.self = w.globalThis = w;
  vm.createContext(w);
  vm.runInContext('Math', w).random = hasard;
  const fichiers = [...lire('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.includes('+'));
  const porte = { 'js/recruteur.js': 'FS_TEST_REC', 'js/ds.js': 'FS_TEST_DS' };
  for (const f of fichiers) {
    let src = lire(f);
    if (porte[f]) { const i = src.lastIndexOf('}'); src = src.slice(0, i) + `\n;window.${porte[f]} = c => eval(c);\n` + src.slice(i); }
    vm.runInContext(src, w, { filename: f });
  }
  return { w, ds: w.FS_TEST_DS, rec: w.FS_TEST_REC };
}

// une vraie partie qui commence : directeur sportif ou recruteur, dans le club donné
export function partieDS(club = 'Grenoble Foot 38', o) { const J = charger(o); J.w.FS_DS_CLUB(club); J.G = J.ds('G'); return J; }
export function partieRec(club = 'Grenoble Foot 38', o) { const J = charger(o); J.w.FS_SCOUT_CLUB(club); J.G = J.rec('G'); return J; }
// les objets du jeu viennent d'un autre contexte : une copie simple se compare avec deepEqual
export const copie = x => JSON.parse(JSON.stringify(x));
export const proche = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
