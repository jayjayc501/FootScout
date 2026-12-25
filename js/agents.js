/* 24/12 (Jérome) : les agents sont de vrais personnages, les mêmes pour le recruteur et le directeur sportif (window.FS_AGENTS).
   Chacun a un nom, des pays, une réputation, un caractère, et une dizaine de joueurs : de vrais joueurs du monde (monde.js), gardés d'une
   saison à l'autre, plus ceux que je suis et qu'il représente. Après DEUX affaires conclues ensemble, il entre dans le Réseau.
   Ce qui change pendant la partie est dans G.agts[nom] = { rel (0 à 5), sig (affaires), res (dans le Réseau), L (ses joueurs du monde), an }. */
{
const FC = window.FS_COM, H = FC.hashF, MO = () => window.FS_MONDE;
// [nom, femme, pays où il travaille (vide = partout), réputation sur 10, âpre au gain, franc]
const TOUS = [
  ['Karim Bensaïd', 0, ['fr', 'be'], 6, 1, 1], ['Marc Olivier', 0, ['fr'], 4, 0, 1], ['Claire Dumas', 1, ['fr', 'be'], 7, 0, 0], ['Yassine Haddad', 0, ['fr'], 2, 1, 0], ['Pierre Vasseur', 0, ['fr', 'be'], 3, 0, 0],
  ['Luc Verbeke', 0, ['be', 'nl'], 5, 1, 0], ['Anouk de Wit', 1, ['nl', 'be'], 4, 0, 1], ['Kevin Brandt', 0, ['de', 'nl'], 7, 0, 1], ['Lena Hofmann', 1, ['de'], 3, 1, 1],
  ['Tom Fletcher', 0, ['en'], 8, 1, 0], ['Emily Carter', 1, ['en'], 5, 0, 1], ['Samuel Okafor', 0, ['en', 'fr'], 3, 0, 0],
  ['Marco Bellini', 0, ['it'], 7, 1, 0], ['Giulia Conti', 1, ['it'], 4, 0, 1], ['Nelson Duarte', 0, ['es', 'pt'], 6, 0, 0], ['Diego Arrieta', 0, ['es', 'ar'], 4, 1, 1],
  ['Rui Teixeira', 0, ['pt', 'br'], 8, 1, 1], ['Ana Ribeiro', 1, ['pt', 'br'], 5, 0, 1], ['Paulo Sá', 0, ['pt'], 2, 1, 0], ['Hugo Ferreira', 0, ['br'], 6, 1, 0],
  ['Martín Sosa', 0, ['ar'], 6, 0, 1], ['Sofia Mendes', 1, ['es', 'ar'], 7, 1, 0], ['Yuki Tanabe', 0, ['jp'], 5, 0, 1], ['Akira Mori', 0, ['jp'], 3, 1, 0], ['Jorge Lopes', 0, [], 10, 1, 1]
].map(([nom, f, pays, rep, cupide, franc]) => ({ nom, f: !!f, pays, rep, cupide: !!cupide, franc: !!franc }));
const PAR = Object.fromEntries(TOUS.map(a => [a.nom, a]));
// un agent d'une ancienne partie, absent de la liste : le même caractère à chaque fois, tiré de son nom
const agent = nom => PAR[nom] || (PAR[nom] = { nom, f: /^(Sofia|Claire|Ana) /.test(nom), pays: [], rep: 2 + Math.floor(H('r', nom) * 5), cupide: H('c', nom) < 0.5, franc: H('f', nom) < 0.4 });
const visage = nom => window.FS_VISAGE_I('agents', { f: agent(nom).f ? 1 : 0, cle: nom })[0];
const cote = n => (n - 50) / 3.6; // le niveau (échelle du monde) des joueurs qu'il représente d'habitude, en réputation
// l'agent d'un joueur : toujours le même ; un agent de son pays, à sa hauteur
const pour = (cle, pays, niv) => { const L = TOUS.filter(a => !a.pays.length || a.pays.includes(pays)); return L.map(a => [Math.abs(a.rep - cote(niv)) + H('ag', a.nom, cle) * 5, a.nom]).sort((x, y) => x[0] - y[0])[0][1]; };
const etat = (G, nom) => { const A = G.agts = G.agts || {}; return A[nom] = A[nom] || { rel: G.cred && G.cred[nom] != null ? G.cred[nom] : 2.5, sig: 0 }; };
const rel = (G, nom, d) => { const e = etat(G, nom); if (d) e.rel = Math.max(0, Math.min(5, e.rel + d)); return e.rel; };
// une affaire conclue ensemble (un joueur à lui signé ou vendu) ; vrai quand il vient d'entrer dans le Réseau (la deuxième)
const affaire = (G, nom) => { const e = etat(G, nom); e.sig++; rel(G, nom, 0.5); if (e.res || e.sig < 2) return false; return (e.res = true); };
// il annonce ses joueurs plus cher qu'ils ne valent, moins quand on se connaît bien
const marge = (G, nom) => 1.25 - 0.05 * rel(G, nom);
// surtout des joueurs à sa hauteur, quelques-uns nettement au-dessus ou en dessous
const ecart = d => { const x = Math.abs(d); return x > 3.5 ? 9 : x > 1.8 ? 0.004 : 0; };
/* ses joueurs dans le monde : 10 à 14, tirés une fois puis gardés ; chaque saison, les retraités sont remplacés */
function joueurs(G, nom) {
  const W = G.monde, M = MO(); if (!W || !M) return [];
  const a = agent(nom), e = etat(G, nom), ou = new Map();
  for (const c of W.clubs) if (c.E && M.LIGUES[c.lg]) for (const j of c.E) ou.set(j[0], [j, c]);
  e.L = (e.L || []).filter(id => ou.has(id));
  if (e.an !== W.annee) {
    e.an = W.annee; const n = 10 + Math.floor(H('n', nom) * 5), nb = {}, pris = new Set(Object.values(G.agts).flatMap(x => x.L || []));
    for (const id of e.L) { const p = ou.get(id)[0][4]; nb[p] = (nb[p] || 0) + 1; }
    if (e.L.length < n) {
      const L = [...ou.values()].filter(([j, c]) => !pris.has(j[0]) && c.nom !== G.club.nom && (!a.pays.length || a.pays.includes(M.LIGUES[c.lg].pays))).map(([j]) => [H('jo', nom, j[0]) + ecart(cote(j[2]) - a.rep), j]).sort((x, y) => x[0] - y[0]);
      for (const [, j] of L) { if (e.L.length >= n) break; if ((nb[j[4]] || 0) >= 2) continue; nb[j[4]] = (nb[j[4]] || 0) + 1; e.L.push(j[0]); }
    }
  }
  return e.L.map(id => ou.get(id));
}
// un joueur du monde qu'on vient de faire venir : il quitte sa place (un autre la prend) et la liste de son agent
const parti = (G, id) => { const W = G.monde; if (!W || id == null) return; for (const c of W.clubs) for (const j of c.E || []) if (j[0] === id) j[0] = ++W.uid; for (const e of Object.values(G.agts || {})) if (e.L) e.L = e.L.filter(x => x !== id); };
/* celui qu'il propose à un poste : un des siens, jamais proposé, le meilleur dans nos moyens ; o = { p: poste, vise: niveau cherché, cal, nats, ok(j) } ; rien = il n'a personne */
function propose(G, nom, o) {
  const e = etat(G, nom), L = joueurs(G, nom).filter(([j]) => !(e.dit || []).includes(j[0]) && (j[4] === o.p || window.FS_MATCH.postes2(j[0], j[4]).includes(o.p)) && Math.abs(j[2] + o.cal - o.vise) <= 9 && (!o.ok || o.ok(j)));
  const x = L.sort((x, y) => Math.abs(x[0][2] + o.cal - o.vise) - Math.abs(y[0][2] + o.cal - o.vise))[0]; if (!x) return null;
  (e.dit = e.dit || []).push(x[0][0]);
  const [j, c] = x, [prenom, ...n] = FC.nomMonde(j[0], j[5], o.nats).split(' ');
  const qui = { id: 'm' + j[0], prenom, nom: n.join(' '), nk: j[5], nat: o.nats[j[5]] ? j[5] : 'fr', age: j[1], poste: j[4], v: 1 }; window.FS_IMG(qui); // le même visage que sur la liste de son agent
  return { mid: j[0], ph: qui.ph, nk: o.nats[j[5]] ? j[5] : 'fr', prenom, nomF: n.join(' '), club: c.nom, lg: c.lg, age: j[1], poste: j[4], niv: j[2] + o.cal, pot: j[3] + o.cal, postes2: window.FS_MATCH.postes2(j[0], j[4]) };
}
const role = nom => { const a = agent(nom); return a.pays.length ? tt('agt.role', { pays: a.pays.map(p => (MO().PAYS.find(x => x[0] === p) || [0, p])[1]).join(', ') }) : tt('agt.role_monde'); };
// sa fiche de contact, au même format que les autres contacts du Réseau
const contact = (G, nom) => { const a = agent(nom); return { id: 'ag:' + nom, nom, type: 'agent', role: role(nom), fiab: a.franc ? 0.75 : 0.5, rel: rel(G, nom), ph: visage(nom), f: a.f, dehors: !etat(G, nom).res }; };
const dansReseau = G => Object.keys(G.agts || {}).filter(n => G.agts[n].res).map(n => contact(G, n));
/* sa page : trois chiffres, son caractère, ses joueurs. suivis = ceux que je connais déjà [{ J, cle, p, e, v, a }], cal et val(niv, age) viennent du rôle */
function pageHtml(G, nom, o) {
  const a = agent(nom), e = etat(G, nom), vus = new Set(o.suivis.map(x => x.J.mid).filter(x => x != null)), M = MO();
  const L = o.suivis.map(x => ({ ...x, info: x.J.club && FS_CLUBS.court ? FS_CLUBS.court(x.J.club) : x.J.club })).concat(joueurs(G, nom).filter(([j]) => !vus.has(j[0])).map(([j, c]) => { const [prenom, ...n] = FC.nomMonde(j[0], j[5], o.nats).split(' ');
    return { J: { id: 'm' + j[0], prenom, nom: n.join(' '), nk: j[5], nat: o.nats[j[5]] ? j[5] : 'fr', age: j[1], poste: j[4], v: 1 }, cle: j[0], p: j[4], e: j[2] + o.cal, v: o.val(j[2] + o.cal, j[1], j[3] + o.cal), a: j[1], info: FS_CLUBS.court ? FS_CLUBS.court(c.nom) : c.nom }; })).sort((x, y) => y.v - x.v);
  return `<div class="cmc st3"><span><b>${a.rep}/10</b>${tt('agt.reputation')}</span><span><b>${FC.noteRel({ rel: e.rel })}/10</b>${tt('res.relation')}</span><span><b>${e.sig}</b>${tt('agt.affaires', { n: e.sig })}</span></div>
    <p class="agc">${tt(`agt.car.${a.cupide ? 1 : 0}${a.franc ? 1 : 0}`)}</p>
    <h2 class="cmsh">${tt('agt.joueurs', { n: L.length })}</h2>${FC.listeTri('agent', L.map(x => ({ h: FC.ligneFine(x.J, x), p: x.p, e: x.e, v: x.v, a: x.a })), 'cmc lj')}`;
}
window.FS_AGENTS = { TOUS, agent, visage, pour, etat, rel, affaire, marge, joueurs, parti, propose, contact, dansReseau, pageHtml, role };
}
