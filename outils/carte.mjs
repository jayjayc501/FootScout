// Fabrique docs/carte-du-code.md : pour chaque fichier du jeu, ses sections et ses fonctions, avec leur ligne.
// À relancer après chaque lot qui ajoute ou déplace du code : node outils/carte.mjs
// Le robot « carte » (workflow robots) vérifie qu'elle est à jour.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAC = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROLE = {
  'moteur.js': "Le moteur de match COMMUN (window.FS_MATCH) : le même pour tous les matchs (monde, recruteur, DS, coupes, barrages) : 6 tranches de 15 min, 4 lignes, styles qui se contrent, 5 changements, rotation, notes, joueur du mois. Chargé avant monde.js (et requis par monde.js dans Node).",
  'textes.js': "Moteur des textes : tt('clé', {variables}), tt.l (variantes), langue. Les textes eux-mêmes sont dans textes/fr.js.",
  'histoire.js': "Histoire réelle des clubs (window.FS_HISTOIRE) : FABRIQUÉ par node outils/histoire.mjs depuis histoire/<pays>.json, ne pas modifier à la main.",
  'clubs.js': "N'importe quel club du monde : profil d'un club tiré de monde.js, écran de choix du club (window.FS_CLUBS).",
  'portraits.js': 'Banque de visages : FS_PORTRAITS (liste des fichiers), LOOK (visages par nationalité), FS_PHOTO, FS_IMG.',
  'commun.js': 'Code COMMUN recruteur + DS (window.FS_COM) : cartes joueur/contact, étoiles, stats, réseau, bruits de couloir, coupes, nationalités en plus (FS_NATS_PLUS). Règle : ce qui est commun aux deux rôles se code ici, une seule fois.',
  'recruteur.js': "Tout le rôle de recruteur (scout), dans UN bloc { } : ses const/let ne sortent pas du fichier. Écrans = méthodes de l'objet VUES (ecran('nom', …)).",
  'ds.js': 'Tout le rôle de directeur sportif, dans UN bloc { } : ses const/let ne sortent pas du fichier.',
  'carriere.js': 'Choix du rôle au lancement, mode carrière (personnage, offres de fin de saison, changement de club ou de métier).',
  'transitions.js': 'Transitions douces entre écrans (les deux rôles).',
  'son.js': "Musique d'ambiance et sons (window.FS_SON), commun aux deux rôles : style de musique ou coupée, bruitages, ambiance de stade en supervision ; réglages dans Mon compte (carriere.js). Fichiers dans son/.",
  'noms.js': "Les noms propres dans la langue choisie (window.FS_PROPRES) : clubs, joueurs, championnats, dates, guillemets, %, posés à l'AFFICHAGE (listes : textes/noms-<langue>.js). Le jeu garde les noms d'origine. [data-brut] = jamais touché.",
  'serveur.js': "Le lien avec le serveur (window.FS_SRV) : appels /api (fetch sur le site, CapacitorHttp dans l'appli qui contient le jeu), compte gardé pour jouer sans internet, stockage des parties sur l'appareil (IndexedDB), journal hors ligne. La sauvegarde elle-même (envoi au retour du réseau, deux appareils) : FS_SAVE dans js/ds.js.",
  'retraduire.js': "Une partie reprise dans une autre langue (window.FS_RETRAD) : les textes déjà écrits dans la sauvegarde sont retrouvés dans textes/ et réécrits."
};
const ORDRE = ['moteur.js', 'textes.js', 'noms.js', 'retraduire.js', 'clubs.js', 'portraits.js', 'histoire.js', 'commun.js', 'son.js', 'serveur.js', 'recruteur.js', 'ds.js', 'carriere.js', 'transitions.js'];
const coupe = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
let md = `# Carte du code de Club Mercato

Fabriquée par \`node outils/carte.mjs\` : ne pas l'écrire à la main, la relancer après chaque lot.
But : savoir quel fichier, et quelles lignes, lire avant de toucher à quelque chose (lire \`sed -n 'A,Bp' fichier\`, pas tout le fichier).

## Les fichiers, dans l'ordre de chargement (index.html)

| Fichier | Rôle |
|---|---|
| \`index.html\` | La page : en-tête, zones #top #main #foot #nav #ov, et la liste des scripts. Plus aucun code. |
| \`style.css\` | Tout le style (un seul fichier, chargé dans <head>). |
| \`textes/fr.js\` | Tous les textes du jeu en français (clés → textes ; listes = variantes au hasard). |
| \`js/moteur.js\` | ${ROLE['moteur.js']} |
| \`monde.js\` | Le monde : championnats réels, clubs, revenus, nationalités par division (natsPour), calendrier, coupes (window.FS_MONDE). |
${ORDRE.filter(f => f !== 'moteur.js').map(f => `| \`js/${f}\` | ${ROLE[f]} |`).join('\n')}

Outils : \`robots/\` (robots testeurs, voir docs/robots-et-apk.md), \`cloudflare/\` (serveur, sauvegardes, connexion), \`outils/carte.mjs\` (cette carte).
Au déploiement, cloudflare/scripts/preparer.mjs et .github/workflows/apk.yml copient index.html, style.css, js/, monde.js, textes/… : un nouveau fichier à la racine doit y être ajouté.

`;
for (const f of ORDRE) {
  const L = readFileSync(join(RAC, 'js', f), 'utf8').split('\n');
  md += `## js/${f} (${L.length} lignes)\n\n${ROLE[f]}\n\n`;
  const secs = [], fns = [];
  L.forEach((l, i) => {
    const s = l.match(/^\s*\/\* -{5,} (.+?)(?: -{3,}|\*\/|$)/);
    if (s) secs.push([i + 1, coupe(s[1].replace(/\s*-+\s*\*\/\s*$/, '').trim(), 110)]);
    const m = l.match(/^(?:async )?function (\w+)/) || l.match(/^  (\w+)\([\w, ={}.]*\) \{$/) || l.match(/^const (\w+) = (?:\(|\w+ =>|async)/);
    if (m) fns.push(`${m[1]}:${i + 1}`);
  });
  if (secs.length) md += `Sections :\n${secs.map(([n, t]) => `- ${n} · ${t}`).join('\n')}\n\n`;
  if (fns.length) md += `Fonctions (nom:ligne) : ${fns.join(' · ')}\n\n`;
}
const sortie = join(RAC, 'docs', 'carte-du-code.md');
if (process.argv.includes('--verifier')) {
  const avant = readFileSync(sortie, 'utf8');
  if (avant !== md) { console.error('docs/carte-du-code.md n\'est plus à jour : lancer node outils/carte.mjs'); process.exit(1); }
  console.log('carte du code à jour');
} else { writeFileSync(sortie, md); console.log('docs/carte-du-code.md écrite'); }
