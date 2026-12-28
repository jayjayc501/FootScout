/**
 * 21/12 : deux pages publiques, demandées par Google Play et liées depuis le jeu (Mon compte) :
 * - /confidentialite : la politique de confidentialité (lien web de la fiche Play) ;
 * - /compte/supprimer : supprimer son compte et ses sauvegardes (lien web « suppression du compte » de la fiche Play).
 * 27/12 : /conditions (conditions générales) et /mentions-legales, liées aussi depuis Mon compte : BROUILLONS tant que l'éditeur
 * n'est pas renseigné (variables EDITEUR, ADRESSE et CONTACT du Worker) ; les blancs se voient, rien n'est inventé.
 * Fabriquées côté serveur, sans JavaScript, lisibles sur téléphone.
 */

const esc = (t: unknown) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const STYLE = `body{margin:0;background:#0b1a1c;color:#e2eeea;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:680px;margin:0 auto;padding:24px 18px 48px}h1{font-size:26px;margin:0 0 4px;color:#fff}h2{font-size:18px;margin:26px 0 6px;color:#92f2bc}
p,li{color:#cfdcd8}a{color:#92f2bc}.date{color:#8aa39d;font-size:14px;margin:0 0 18px}
.carte{background:#132a2b;border:1px solid #2f4a4a;border-radius:14px;padding:16px;margin:18px 0}
.btn{display:inline-block;border:0;border-radius:12px;padding:13px 18px;font:600 16px system-ui,sans-serif;text-decoration:none;cursor:pointer}
.ok{background:#22704f;color:#fff}.danger{background:#b3261e;color:#fff}.mini{font-size:14px;color:#8aa39d}.blanc{color:#f5c54a}`;

function page(titre: string, corps: string, status = 200, robots = 'index'): Response {
  return new Response(
    `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titre)} · Club Mercato</title><meta name="robots" content="${robots}"><style>${STYLE}</style></head><body><main>${corps}<p class="mini" style="margin-top:32px"><a href="/">Club Mercato</a></p></main></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
  );
}

/** Le contact affiché : la variable CONTACT du Worker si elle existe, sinon la fiche Google Play du jeu. */
const contact = (adresse?: string) =>
  adresse ? `à l’adresse <a href="mailto:${esc(adresse)}">${esc(adresse)}</a>` : 'par l’adresse de contact indiquée sur la fiche Google Play du jeu';

export function pageConfidentialite(adresse?: string): Response {
  return page(
    'Politique de confidentialité',
    `<h1>Politique de confidentialité</h1><p class="date">Club Mercato · mise à jour le 28 décembre 2026</p>
<p>Club Mercato est un jeu de gestion de football. Cette page dit quelles données le jeu garde, pourquoi, et comment les effacer.</p>
<h2>Ce que le jeu garde</h2>
<ul>
<li><b>Ton compte Google</b> : ton nom, ton adresse e-mail et ta photo de profil, donnés par Google quand tu te connectes. Ils servent à retrouver tes parties et à tenir le journal décrit ci-dessous.</li>
<li><b>Tes sauvegardes</b> : l’état de tes parties (club, saison, joueurs suivis…), pour les reprendre sur un autre appareil.</li>
<li><b>Un journal d’utilisation, lié à ton compte</b> : la date de création du compte, tes connexions, les parties que tu lances, celles que tu joues (métier et club) et le temps passé dans le jeu (joué sans internet, il est envoyé au retour du réseau). L’éditeur du jeu, et lui seul, peut le lire avec ton nom et ton adresse e-mail. Il sert à savoir si le jeu plaît et comment il est utilisé.</li>
<li><b>Des statistiques de jeu</b> : un numéro tiré au hasard sur l’appareil, ton compte si tu es connecté, le jour, le métier joué, le club, l’avancement, le pays de connexion et le type d’appareil (site ou appli). Elles servent à voir où le jeu bloque.</li>
<li><b>Les erreurs</b> : le message d’une erreur du jeu et l’écran où elle est arrivée, pour la corriger.</li>
<li><b>Tes achats</b> : quand tu achètes un bonus dans l’appli, le paiement passe par Google Play ; le jeu ne voit jamais ta carte ni tes coordonnées bancaires.</li>
</ul>
<h2>Ce que le jeu ne fait pas</h2>
<ul><li>Pas de publicité, pas de traçage publicitaire.</li><li>Aucune donnée vendue ni prêtée.</li><li>Pas d’accès à tes contacts, tes photos ou ta position.</li></ul>
<h2>Où sont les données</h2>
<p>Le jeu et ses données sont hébergés par Cloudflare. La connexion passe par Google, et les achats dans l’appli par Google Play. Les échanges sont chiffrés (HTTPS).</p>
<h2>Combien de temps</h2>
<p>Ton compte et tes sauvegardes restent tant que tu ne les supprimes pas. Le journal d’utilisation est gardé un an. Les statistiques de jeu et les erreurs sont gardées au plus deux ans.</p>
<h2>Supprimer tes données</h2>
<p>Dans le jeu : <b>Bureau › Mon compte › Supprimer mon compte</b>. Ou sur cette page : <a href="/compte/supprimer">supprimer mon compte</a>. Ton compte, tes sauvegardes, ton journal d’utilisation et les statistiques liées à ton compte sont effacés tout de suite et pour de bon.</p>
<h2>Tes droits</h2>
<p>Tu peux demander à voir, corriger ou effacer tes données, ${contact(adresse)}.</p>
<h2>Enfants</h2>
<p>Le jeu ne demande pas l’âge et ne vise pas spécialement les enfants de moins de 13 ans.</p>`,
  );
}

/** Qui édite le jeu : trois variables du Worker, à renseigner avant la sortie. */
export interface Editeur {
  nom?: string;
  adresse?: string;
  contact?: string;
}
const blanc = (v: string | undefined, quoi: string) => (v ? esc(v) : `<span class="blanc">[${quoi} : à compléter]</span>`);
const legale = (titre: string, e: Editeur, corps: string) => {
  const brouillon = !e.nom || !e.adresse || !e.contact;
  return page(titre, `<h1>${titre}</h1><p class="date">Club Mercato · version du 27 décembre 2026</p>${brouillon ? '<p class="carte"><b>Brouillon.</b> Ce texte n’est pas encore définitif.</p>' : ''}${corps}`, 200, brouillon ? 'noindex' : 'index');
};

export function pageMentions(e: Editeur): Response {
  return legale(
    'Mentions légales',
    e,
    `<h2>Éditeur du jeu</h2>
<p>${blanc(e.nom, 'nom et statut de l’éditeur')}<br>${blanc(e.adresse, 'adresse')}<br>${blanc(e.contact, 'e-mail de contact')}</p>
<p>Directeur de la publication : ${blanc(e.nom, 'nom')}.</p>
<h2>Hébergement</h2>
<p>Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis (<a href="https://www.cloudflare.com">cloudflare.com</a>).</p>
<h2>Clubs, championnats et joueurs</h2>
<p>Club Mercato est un jeu indépendant. Il n’est ni affilié à un club, une ligue ou une fédération, ni approuvé par eux. Les noms cités appartiennent à leurs propriétaires. Les écussons sont des dessins propres au jeu. Les joueurs, leurs visages et leurs histoires sont imaginaires.</p>
<h2>Données personnelles</h2>
<p>Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>`,
  );
}

export function pageConditions(e: Editeur): Response {
  return legale(
    'Conditions générales',
    e,
    `<p>Ces conditions s’appliquent quand tu joues à Club Mercato et quand tu prends un bonus dans la boutique du jeu.</p>
<h2>1. Le vendeur</h2>
<p>${blanc(e.nom, 'nom et statut de l’éditeur')}, ${blanc(e.adresse, 'adresse')}, ${blanc(e.contact, 'e-mail de contact')}. Voir les <a href="/mentions-legales">mentions légales</a>.</p>
<h2>2. Le jeu</h2>
<p>Le jeu est gratuit en entier. Il se joue seul, sans abonnement. Un compte Google peut être demandé : il sert à retrouver tes parties sur un autre appareil.</p>
<p>Tu as le droit de jouer pour ton usage personnel. Tu ne peux pas copier, revendre ou modifier le jeu, ni perturber son fonctionnement.</p>
<h2>3. Les bonus</h2>
<p>Les bonus sont facultatifs. Chacun est décrit dans la boutique avant l’achat. Ils sont à usage unique ou durent un temps de jeu indiqué (par exemple jusqu’à la fin de la saison). Ils n’ont aucune valeur en dehors du jeu : ils ne s’échangent pas contre de l’argent et ne se revendent pas.</p>
<p>Un bonus utilisé fait partie de la partie où il a été pris : si tu effaces cette partie, il est perdu. Un bonus en réserve est gardé sur l’appareil : il est perdu si les données du jeu y sont effacées.</p>
<p>Pendant la période d’essai, les bonus sont gratuits.</p>
<h2>4. Prix et paiement</h2>
<p>Les prix sont affichés dans la boutique, toutes taxes comprises, avant de confirmer. Le paiement passe par Google Play, selon les conditions de Google. Le jeu ne voit jamais ta carte.</p>
<p>Si tu es mineur, demande l’accord de tes parents avant tout achat.</p>
<h2>5. Livraison et droit de rétractation</h2>
<p>Un bonus est fourni tout de suite après le paiement. Pour un achat à distance, la loi donne en principe 14 jours pour changer d’avis. Pour un contenu numérique fourni tout de suite, ce droit prend fin dès la fourniture, si tu l’as demandée et accepté expressément de renoncer à ce droit.</p>
<h2>6. Remboursement</h2>
<p>Les demandes de remboursement se font auprès de Google Play (<a href="https://support.google.com/googleplay/answer/2479637">aide de Google</a>). Si un bonus payé n’arrive pas ou ne marche pas, écris-nous : ${blanc(e.contact, 'e-mail de contact')}. Tes garanties légales de conformité s’appliquent dans tous les cas.</p>
<h2>7. Disponibilité</h2>
<p>Le jeu évolue : des règles, des clubs ou des bonus peuvent changer. Une panne ou une maintenance peut le rendre indisponible un moment. Nous faisons au mieux pour garder tes sauvegardes, sans pouvoir garantir qu’aucune ne sera jamais perdue. Rien ici ne limite les droits que la loi te donne.</p>
<h2>8. Arrêter</h2>
<p>Tu peux arrêter quand tu veux et <a href="/compte/supprimer">supprimer ton compte</a>.</p>
<h2>9. Droit et litiges</h2>
<p>Ces conditions suivent le droit français. Si tu habites dans un autre pays, tu gardes les protections obligatoires de ce pays. En cas de désaccord, écris-nous d’abord. Tu peux ensuite saisir gratuitement un médiateur de la consommation : ${blanc(undefined, 'nom et site du médiateur, si l’éditeur est un professionnel')}.</p>`,
  );
}

export function pageSupprimer(o: { connecte: { nom: string; email: string } | null; fait?: boolean; adresse?: string }): Response {
  if (o.fait)
    return page('Compte supprimé', `<h1>Compte supprimé</h1><div class="carte"><p>Ton compte et tes sauvegardes ont été effacés.</p></div>`);
  const corps = o.connecte
    ? `<div class="carte"><p><b>${esc(o.connecte.nom)}</b><br><span class="mini">${esc(o.connecte.email)}</span></p>
<p>Ton compte, toutes tes sauvegardes, ton journal d’utilisation et les statistiques liées à ton compte seront effacés tout de suite. On ne pourra pas les récupérer.</p>
<form method="post" action="/compte/supprimer"><button class="btn danger" type="submit">Supprimer mon compte</button></form></div>`
    : `<div class="carte"><p>Connecte-toi avec le compte Google utilisé dans le jeu.</p><a class="btn ok" href="/connexion/google?retour=/compte/supprimer">Se connecter avec Google</a></div>`;
  return page(
    'Supprimer mon compte',
    `<h1>Supprimer mon compte</h1><p class="date">Club Mercato</p>${corps}
<p class="mini">Aussi dans le jeu : Bureau › Mon compte › Supprimer mon compte. Une question : ${contact(o.adresse)}.</p>`,
  );
}

/** Efface un compte et tout ce qui s'y rattache : sauvegardes, journal, statistiques liées, sessions, liens Google, le compte lui-même. */
export async function effacerCompte(db: D1Database, userId: string): Promise<void> {
  await db.batch([
    db.prepare('delete from "partie_morceau" where "userId" = ?').bind(userId),
    db.prepare('delete from "partie" where "userId" = ?').bind(userId),
    db.prepare('delete from "journal" where "userId" = ?').bind(userId),
    db.prepare('delete from "activite" where "userId" = ?').bind(userId),
    db.prepare('delete from "session" where "userId" = ?').bind(userId),
    db.prepare('delete from "account" where "userId" = ?').bind(userId),
    db.prepare('delete from "user" where "id" = ?').bind(userId),
  ]);
}
