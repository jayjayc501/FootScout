// Copie les fichiers du jeu (ceux que sert GitHub Pages) dans cloudflare/public/, servi par le Worker.
// Les fichiers du jeu restent à leur place, à la racine du dépôt : GitHub Pages et l'APK ne changent pas.
import { cpSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..', '..');
const PUBLIC = join(ICI, '..', 'public');

rmSync(PUBLIC, { recursive: true, force: true });
mkdirSync(PUBLIC, { recursive: true });
for (const f of ['index.html', 'monde.js', 'style.css', 'js', 'textes', 'portraits', 'icone', 'decors', 'polices', 'son']) cpSync(join(RACINE, f), join(PUBLIC, f), { recursive: true });
// pas de page 404 du jeu : une adresse inconnue renvoie un simple texte
writeFileSync(join(PUBLIC, '404.html'), '<!doctype html><meta charset="utf-8"><title>Club Mercato</title><p>Page introuvable. <a href="/">Retour au jeu</a></p>');
// fichiers de travail de l'icône : pas besoin en ligne
rmSync(join(PUBLIC, 'icone', 'android-res'), { recursive: true, force: true });
rmSync(join(PUBLIC, 'icone', 'fabriquer.mjs'), { force: true });
console.log('Fichiers du jeu prêts dans cloudflare/public/');
