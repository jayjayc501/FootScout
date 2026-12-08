// ATTENTION (08/12) : les icônes en place viennent maintenant de l’icône de référence validée (dossier ChatGPT, 02_icone_reference_validee.png), ballon blanc bien visible ; ce script (ancienne icône loupe) n’est plus utilisé.
// Fabrique les icônes de Foot Scout à partir de icone.svg (Android : android-res/, site : icone-*.png).
// Lancer : node icone/fabriquer.mjs /tmp/sortie  puis copier sortie/res vers icone/android-res et sortie/web/* vers icone/
// Choix de Jérome (08/12) : icône RONDE partout. Android : ic_launcher = ic_launcher_round, pas d'icône adaptative (mipmap-anydpi-v26 supprimé) ; icone-512/192 rognées en rond (coins transparents).
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(new URL('../robots/', import.meta.url))('playwright');
const svg = readFileSync('' + new URL('./icone.svg', import.meta.url).pathname + '', 'utf8');
const out = process.argv[2];
const b = await chromium.launch(); const p = await b.newPage();
async function rendre(file, size, mode) {
  // mode : full (fond+avant), fg (avant seul, transparent), round (rond), web (carré arrondi)
  let s = svg;
  if (mode === 'fg') s = s.replace(/<g id="fond">[\s\S]*?<\/g>/, '');
  if (mode === 'bg') s = s.replace(/<g id="avant"[\s\S]*<\/g>\s*<\/svg>/, '</svg>');
  // légende de zone : icône « legacy » = l'image complète, recadrée au centre (72/108)
  const vb = (mode === 'full' || mode === 'round' || mode === 'web') ? 'viewBox="18 18 72 72"' : 'viewBox="0 0 108 108"';
  s = s.replace('viewBox="0 0 108 108"', vb);
  const clip = mode === 'round' ? 'border-radius:50%;' : mode === 'web' ? 'border-radius:22%;' : '';
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<html><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;overflow:hidden;${clip}">${s.replace('<svg ', `<svg width="${size}" height="${size}" `)}</div></body></html>`);
  mkdirSync(file.replace(/\/[^/]*$/, ''), { recursive: true });
  await p.screenshot({ path: file, omitBackground: true });
}
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(D)) {
  await rendre(`${out}/res/mipmap-${d}/ic_launcher.png`, 48 * k, 'full');
  await rendre(`${out}/res/mipmap-${d}/ic_launcher_round.png`, 48 * k, 'round');
  await rendre(`${out}/res/mipmap-${d}/ic_launcher_foreground.png`, 108 * k, 'fg');
  await rendre(`${out}/res/mipmap-${d}/ic_launcher_background.png`, 108 * k, 'bg');
}
await rendre(`${out}/web/icone-512.png`, 512, 'full');
await rendre(`${out}/web/icone-192.png`, 192, 'full');
await rendre(`${out}/web/apple-touch-icon.png`, 180, 'full');
await rendre(`${out}/apercu.png`, 256, 'web');
await rendre(`${out}/apercu-rond.png`, 128, 'round');
await b.close();
