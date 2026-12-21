/**
 * 21/12 : deux pages publiques, demandées par Google Play et liées depuis le jeu (Mon compte) :
 * - /confidentialite : la politique de confidentialité (lien web de la fiche Play) ;
 * - /compte/supprimer : supprimer son compte et ses sauvegardes (lien web « suppression du compte » de la fiche Play).
 * Fabriquées côté serveur, sans JavaScript, lisibles sur téléphone.
 */

const esc = (t: unknown) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const STYLE = `body{margin:0;background:#0b1a1c;color:#e2eeea;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:680px;margin:0 auto;padding:24px 18px 48px}h1{font-size:26px;margin:0 0 4px;color:#fff}h2{font-size:18px;margin:26px 0 6px;color:#92f2bc}
p,li{color:#cfdcd8}a{color:#92f2bc}.date{color:#8aa39d;font-size:14px;margin:0 0 18px}
.carte{background:#132a2b;border:1px solid #2f4a4a;border-radius:14px;padding:16px;margin:18px 0}
.btn{display:inline-block;border:0;border-radius:12px;padding:13px 18px;font:600 16px system-ui,sans-serif;text-decoration:none;cursor:pointer}
.ok{background:#22704f;color:#fff}.danger{background:#b3261e;color:#fff}.mini{font-size:14px;color:#8aa39d}`;

function page(titre: string, corps: string, status = 200): Response {
  return new Response(
    `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titre)} · Club Mercato</title><meta name="robots" content="index"><style>${STYLE}</style></head><body><main>${corps}<p class="mini" style="margin-top:32px"><a href="/">Club Mercato</a></p></main></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
  );
}

/** Le contact affiché : la variable CONTACT du Worker si elle existe, sinon la fiche Google Play du jeu. */
const contact = (adresse?: string) =>
  adresse ? `à l’adresse <a href="mailto:${esc(adresse)}">${esc(adresse)}</a>` : 'par l’adresse de contact indiquée sur la fiche Google Play du jeu';

export function pageConfidentialite(adresse?: string): Response {
  return page(
    'Politique de confidentialité',
    `<h1>Politique de confidentialité</h1><p class="date">Club Mercato · mise à jour le 21 décembre 2026</p>
<p>Club Mercato est un jeu de gestion de football. Cette page dit quelles données le jeu garde, pourquoi, et comment les effacer.</p>
<h2>Ce que le jeu garde</h2>
<ul>
<li><b>Ton compte Google</b> : ton nom, ton adresse e-mail et ta photo de profil, donnés par Google quand tu te connectes. Ils servent seulement à retrouver tes parties.</li>
<li><b>Tes sauvegardes</b> : l’état de tes parties (club, saison, joueurs suivis…), pour les reprendre sur un autre appareil.</li>
<li><b>Des statistiques anonymes</b> : un numéro tiré au hasard sur l’appareil, le jour, le métier joué, le club, l’avancement, le pays de connexion et le type d’appareil (site ou appli). Elles servent à savoir si le jeu plaît et où il bloque.</li>
<li><b>Les erreurs</b> : le message d’une erreur du jeu et l’écran où elle est arrivée, pour la corriger.</li>
<li><b>Tes achats</b> : quand tu achètes un bonus dans l’appli, le paiement passe par Google Play ; le jeu ne voit jamais ta carte ni tes coordonnées bancaires.</li>
</ul>
<h2>Ce que le jeu ne fait pas</h2>
<ul><li>Pas de publicité, pas de traçage publicitaire.</li><li>Aucune donnée vendue ni prêtée.</li><li>Pas d’accès à tes contacts, tes photos ou ta position.</li></ul>
<h2>Où sont les données</h2>
<p>Le jeu et ses données sont hébergés par Cloudflare. La connexion passe par Google, et les achats dans l’appli par Google Play. Les échanges sont chiffrés (HTTPS).</p>
<h2>Combien de temps</h2>
<p>Ton compte et tes sauvegardes restent tant que tu ne les supprimes pas. Les statistiques anonymes et les erreurs sont gardées au plus deux ans.</p>
<h2>Supprimer tes données</h2>
<p>Dans le jeu : <b>Bureau › Mon compte › Supprimer mon compte</b>. Ou sur cette page : <a href="/compte/supprimer">supprimer mon compte</a>. Ton compte, tes sauvegardes et les statistiques liées à ton compte sont effacés tout de suite et pour de bon.</p>
<h2>Tes droits</h2>
<p>Tu peux demander à voir, corriger ou effacer tes données, ${contact(adresse)}.</p>
<h2>Enfants</h2>
<p>Le jeu ne demande pas l’âge et ne vise pas spécialement les enfants de moins de 13 ans.</p>`,
  );
}

export function pageSupprimer(o: { connecte: { nom: string; email: string } | null; fait?: boolean; adresse?: string }): Response {
  if (o.fait)
    return page('Compte supprimé', `<h1>Compte supprimé</h1><div class="carte"><p>Ton compte et tes sauvegardes ont été effacés.</p></div>`);
  const corps = o.connecte
    ? `<div class="carte"><p><b>${esc(o.connecte.nom)}</b><br><span class="mini">${esc(o.connecte.email)}</span></p>
<p>Ton compte, toutes tes sauvegardes et les statistiques liées à ton compte seront effacés tout de suite. On ne pourra pas les récupérer.</p>
<form method="post" action="/compte/supprimer"><button class="btn danger" type="submit">Supprimer mon compte</button></form></div>`
    : `<div class="carte"><p>Connecte-toi avec le compte Google utilisé dans le jeu.</p><a class="btn ok" href="/connexion/google?retour=/compte/supprimer">Se connecter avec Google</a></div>`;
  return page(
    'Supprimer mon compte',
    `<h1>Supprimer mon compte</h1><p class="date">Club Mercato</p>${corps}
<p class="mini">Aussi dans le jeu : Bureau › Mon compte › Supprimer mon compte. Une question : ${contact(o.adresse)}.</p>`,
  );
}

/** Efface un compte et tout ce qui s'y rattache : sauvegardes, statistiques liées, sessions, liens Google, le compte lui-même. */
export async function effacerCompte(db: D1Database, userId: string): Promise<void> {
  await db.batch([
    db.prepare('delete from "partie_morceau" where "userId" = ?').bind(userId),
    db.prepare('delete from "partie" where "userId" = ?').bind(userId),
    db.prepare('delete from "activite" where "userId" = ?').bind(userId),
    db.prepare('delete from "session" where "userId" = ?').bind(userId),
    db.prepare('delete from "account" where "userId" = ?').bind(userId),
    db.prepare('delete from "user" where "id" = ?').bind(userId),
  ]);
}
