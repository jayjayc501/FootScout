/* ---------- les noms propres dans la langue choisie (clubs, villes, joueurs, contacts, championnats, coupes) ----------
   Le jeu garde partout le nom d'origine (monde.js, sauvegardes, identifiants) ; seul l'AFFICHAGE change, ici, une seule fois :
   chaque texte posé à l'écran passe par FS_PROPRES.texte(). Les listes sont dans textes/noms-<langue>.js ; en français, rien ne se passe.
   Aussi : les dates (« 31 août »), les guillemets et le « % » à la façon de la langue. Un élément [data-brut] n'est jamais touché. */
(() => {
  const N = window.FS_NOMS, L = tt.langue, ja = L === 'ja';
  const rien = { texte: s => s, appliquer: () => {}, moi: () => {}, derby: s => s };
  // 22/12 : en français, l'espace devant ? ! : ; et » (et après «) est insécable : jamais un « ? » seul à la ligne. À l'affichage seulement :
  // les parties enregistrées et les comparaisons de textes gardent l'espace simple
  if (L === 'fr') {
    const typo = n => { const s = n.data; if (!/ [?!:;»]|« /.test(s) || (n.parentElement && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName))) return; const t = s.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0'); if (t !== s) n.data = t; };
    const tous = r => { if (r.nodeType === 3) return typo(r); if (r.nodeType !== 1) return; const W = document.createTreeWalker(r, 4); while (W.nextNode()) typo(W.currentNode); };
    new MutationObserver(M => { for (const m of M) m.type === 'childList' ? m.addedNodes.forEach(tous) : typo(m.target); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    if (document.body) tous(document.body);
    window.FS_PROPRES = { ...rien, appliquer: r => r && tous(r) }; return;
  }
  if (!N) { window.FS_PROPRES = rien; return; }
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[øØłŁıđĐßæð’]/g, c => ({ 'ø': 'o', 'Ø': 'O', 'ł': 'l', 'Ł': 'L', 'ı': 'i', 'đ': 'd', 'Đ': 'D', 'ß': 'ss', 'æ': 'ae', 'ð': 'd', '’': "'" }[c]));
  const lignes = s => String(s || '').split('\n').filter(Boolean).map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)]; });
  const mots = s => new Map(String(s || '').split(/\s+/).filter(Boolean).map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1)]; }));
  // les phrases, rangées par leur premier mot, la plus longue d'abord
  const PH = new Map(), DEBUT = /^[\p{Script=Latin}\d]+/u; // « Ligaに » : le mot s'arrête avant le japonais
  for (const [a, b] of lignes(N.phrases)) { const k = a.match(DEBUT)[0]; if (!PH.has(k)) PH.set(k, []); PH.get(k).push([a, b]); }
  PH.forEach(v => v.sort((x, y) => y[0].length - x[0].length));
  const DER = new Map(lignes(N.derbys)), MOTS = mots(N.mots), JP = (N.jp || []).map(mots), KR = (N.kr || []).map(mots);
  const LETTRE = /[\p{Script=Latin}\d]/u, MOT = /[\p{Script=Latin}\d][\p{Script=Latin}\d'’]*/yu, PAIRE = /([\p{Lu}][\p{Script=Latin}]+(?:-[\p{Script=Latin}]+)?) ([\p{Lu}][\p{Script=Latin}]+)(?![\p{Script=Latin}])/yu, COMPOSE = /[\p{Lu}][\p{Script=Latin}]+-[\p{Ll}]+/yu;
  const SIGLE = /^(FC|AVS|CPB|GVVV|MYFC|NXT|ROHDA|RSCA|UAI|SP|PB|RS|MG|CRB|CSA|SO|SAS|VF|PSV|KAS|AC|SC|AS|US|SM|CD|CF|UD|SD|RCD|CA|CE|AD|KAA|KRC|KV|KVC|KVK|KSK|KFC|KSC|RSC|SK|SV|VfL|VfB|TSG|TSV|MSV|FCV|RFC|RAAL|RAEC|RCS|RUS|SCU|GD|CS|OGC|LOSC|ESTAC|EA|USL|AJ|UE|CP|DC|GC|VV|VA|BVV|HSV|HHC|RKAV|AFC|NEC|NAC|PEC|RKC|VVV|MVV|ADO|AZ|HSC|HFC|TOP|OH|MK|SSC|SS|LR|SU|UR|JC|SCO|QRM|RC|RB|AF|FCO|KSV|KVV|SSV|RWD|CFC|SG|II|U23|B|0\d|1[89]\d\d)$/;
  // un mot seul : tel quel, sans accent, sans 's
  const mot = w => { for (const x of [w, w.replace(/['’]s?$/, '')]) { for (const k of [x, norm(x)]) for (const T of [MOTS, JP[1], JP[0], KR[1], KR[0]]) if (T && T.has(k)) return T.get(k); } return null; };
  const paire = (s, i) => { for (const T of [JP, KR]) { if (!T.length) continue; PAIRE.lastIndex = i; const m = PAIRE.exec(s); if (m && T[0].has(norm(m[1])) && T[1].has(norm(m[2]))) return [m[0].length, T[1].get(norm(m[2])) + (T === KR ? '・' : '') + T[0].get(norm(m[1]))]; }
    COMPOSE.lastIndex = i; const c = COMPOSE.exec(s); return c && KR[0] && KR[0].has(c[0]) ? [c[0].length, KR[0].get(c[0])] : null; };
  const phrase = (s0, i) => { const s = s0.replace(/\u00a0/g, ' '); const k = s.slice(i, i + 40).match(DEBUT), P = k && PH.get(k[0]); if (!P) return null;
    for (const [a, b] of P) if (s.startsWith(a, i) && !(s[i + a.length] && LETTRE.test(s[i + a.length]))) return [a.length, b]; return null; };
  let moi = null;
  const noms = s => {
    let out = '', i = 0, prec = 0; // prec : le morceau d'avant (0 rien, 1 nom converti, 2 sigle ou numéro de club)
    const coller = (t, type) => { // en japonais : « ・ » entre deux noms, rien entre un nom et un sigle
      if (ja && prec && /[ -]$/.test(out) && /[^\s-][ -]$/.test(out)) { const p = out.slice(0, -1); if (prec === 1 && type === 1) out = p + '・'; else if (type && prec !== type) out = p; }
      out += t; prec = type; };
    while (i < s.length) {
      const c = s[i];
      if (moi && s.startsWith(moi, i)) { out += moi; i += moi.length; prec = 0; continue; }
      if (!LETTRE.test(c)) { out += c; if (c !== ' ' && c !== '-') prec = 0; i++; continue; }
      const p = phrase(s, i) || (ja && paire(s, i));
      if (p) { coller(p[1], 1); i += p[0]; continue; }
      MOT.lastIndex = i; const w = MOT.exec(s)[0];
      if (!ja) { out += w; i += w.length; continue; }
      // « R. Faria » : l'initiale disparaît (elle ne se lit pas en katakana)
      if (w.length === 1 && /\p{Lu}/u.test(w) && s[i + 1] === '.') { const j = i + 2 + (s[i + 2] === ' ' ? 1 : 0); MOT.lastIndex = j; const n = MOT.exec(s); if (n && (phrase(s, j) || mot(n[0]))) { i = j; continue; } }
      const m = mot(w);
      if (m) coller(m, 1); else coller(w, SIGLE.test(w) ? 2 : 0);
      i += w.length;
    }
    return out;
  };
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const DATE = new RegExp(`(?<![\\d])(\\d{1,2}|1er) (${MOIS.join('|')})(?![a-zé])`, 'g');
  const forme = s => {
    s = s.replace(DATE, (m, d, k) => { const j = parseInt(d, 10), n = tt.mois(MOIS.indexOf(k)); return tt.jourMois(j, n); }).replace(/(\d)[ \u00a0\u202f]?%/g, L === 'es' || L === 'de' ? '$1\u00a0%' : '$1%');
    if (L !== 'fr') s = s.replace(/([\p{L}\d)»”])[ \u00a0\u202f]:(?=[ \u00a0])/gu, '$1:');
    if (L === 'en' || ja) s = s.replace(/(?<![\d,])(\d+),(\d\d) ?€/g, '€$1.$2'); // un prix de la boutique ; ailleurs « 1,99 € » reste comme en français
    if (ja) {
      s = s.replace(/(?<![A-Za-z])(btob|df|sb|fw|mf|cb|gk|fk|pk)(?![A-Za-z])/g, m => m === 'btob' ? 'BtoB' : m.toUpperCase());
      s = s.replace(/«[ \u00a0\u202f]?/g, '「').replace(/[ \u00a0\u202f]?»/g, '」');
      if (/[万億]€/.test(s) && /[\u3040-\u309f]/.test(s)) s = s.replace(/([万億])€/g, '$1ユーロ');
      s = s.replace(/(\d)([万億])/g, '$1\u2060$2').replace(/([万億])(€|ユーロ|\d)/g, '$1\u2060$2');
    } else { const g = { en: '“”', pt: '“”', de: '„“' }[L] || '«»'; s = s.replace(/«[ \u00a0\u202f]?/g, g[0]).replace(/[ \u00a0\u202f]?»/g, g[1]); }
    return s;
  };
  const texte = s => s && /[\p{Script=Latin}\d«»]/u.test(s) ? noms(forme(s)) : s;
  // à l'écran : chaque texte ajouté ou changé, et les textes lus à voix haute (aria-label, title, alt, placeholder)
  const ATTR = ['aria-label', 'title', 'alt', 'placeholder'], fait = new WeakMap();
  const noeud = n => { const s = n.data; if (fait.get(n) === s || !s.trim()) return; const p = n.parentElement; if (p && (/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || p.closest('[data-brut]'))) return; const t = texte(s); fait.set(n, t); if (t !== s) n.data = t; };
  const attrs = e => { for (const a of ATTR) { const v = e.getAttribute(a); if (v) { const t = texte(v); if (t !== v) e.setAttribute(a, t); } } };
  const appliquer = r => {
    if (!r) return; if (r.nodeType === 3) return noeud(r); if (r.nodeType !== 1) return;
    const W = document.createTreeWalker(r, 5); let n = r; do { if (n.nodeType === 3) noeud(n); else attrs(n); } while ((n = W.nextNode()));
  };
  new MutationObserver(M => { for (const m of M) { if (m.type === 'childList') m.addedNodes.forEach(appliquer); else if (m.type === 'characterData') noeud(m.target); else attrs(m.target); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  appliquer(document.body);
  // le nom d'un derby (js/histoire.js : « River Plate (Superclásico) ») ; sans nom dans la langue, il reste tel quel ou disparaît (N.derbysInconnus)
  const derby = s => String(s).replace(/ \(([^)]*)\)/g, (m, d) => DER.has(d) ? ` (${DER.get(d)})` : N.derbysInconnus === undefined ? m : N.derbysInconnus);
  window.FS_PROPRES = { texte, appliquer, derby, moi: n => { moi = n && n.trim().length > 1 ? n.trim() : null; } };
})();
