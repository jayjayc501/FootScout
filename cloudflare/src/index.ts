/**
 * Foot Scout sur Cloudflare : un seul Worker.
 * - sert le jeu (index.html, monde.js, portraits, icône) : dossier public/, fabriqué par `npm run preparer` ;
 * - connexion Google FACULTATIVE, par le module `connexion` d'app-modules (le jeu reste jouable sans compte) ;
 * - sauvegardes en ligne des joueurs connectés (base D1) ;
 * - journal des joueurs connectés (connexions, parties lancées, temps de jeu) et erreurs, lisibles sur /admin (réservé aux adresses de ADMINS) ;
 * - statistiques de jeu par appareil (table « activite »).
 */
import { betterAuth } from 'better-auth';
import { gererConnexion, lireSession, methodesActives, optionsConnexion, type Connexion, type OptionsConnexion } from 'app-modules/connexion/serveur';
import { pageAdmin } from './admin.ts';
import { jourParis, noterHorsLigne, noterPartie, noterPresence } from './journal.ts';
import { pageConditions, pageConfidentialite, pageMentions, pageSupprimer, effacerCompte } from './pages.ts';

export type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
  BETTER_AUTH_SECRET: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** Adresses e-mail autorisées sur /admin, séparées par des virgules (secret Cloudflare). */
  ADMINS?: string;
  /** « 1 » : connexion e-mail + mot de passe, pour les tests automatiques seulement. */
  MODE_TEST?: string;
  /** Qui édite le jeu et où (mentions légales, conditions générales) : à renseigner avant la sortie ; vides = brouillon. */
  EDITEUR?: string;
  ADRESSE?: string;
  /** Adresse de contact affichée sur la politique de confidentialité (variable facultative). */
  CONTACT?: string;
};

/** 28/12 : la connexion tient 90 jours sans ouvrir le jeu avec internet (une semaine par défaut : trop court pour jouer hors ligne). */
const DUREE_SESSION = 90 * 86_400;
const creerConnexion = (o: OptionsConnexion) =>
  betterAuth({ ...optionsConnexion(o), session: { expiresIn: DUREE_SESSION } }) as unknown as Connexion;

/** À chaque ouverture du jeu, le cookie de session repart pour 90 jours, comme la session dans la base. */
function prolonger(requete: Request, entetes: Headers): Headers {
  const securise = new URL(requete.url).protocol === 'https:' ? '; Secure' : '';
  for (const m of (requete.headers.get('cookie') ?? '').matchAll(/((?:__Secure-)?better-auth\.session_token)=([^;\s]+)/g))
    entetes.append('set-cookie', `${m[1]}=${m[2]}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DUREE_SESSION}${securise}`);
  return entetes;
}

/** Après la suppression d'un compte : les cookies de session de l'appareil sont effacés aussi. */
function sansCookies(requete: Request, entetes: Headers): Headers {
  const securise = new URL(requete.url).protocol === 'https:' ? '; Secure' : '';
  for (const m of (requete.headers.get('cookie') ?? '').matchAll(/((?:__Secure-)?better-auth\.[\w.]+)=/g))
    entetes.append('set-cookie', `${m[1]}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${securise}`);
  return entetes;
}

// « scout », « ds », « reseau » (anciens noms) ou une carrière parmi d'autres : « scout-xxxx », « ds-xxxx ».
const NOM_PARTIE = /^(?:reseau|(?:scout|ds)(?:-[a-z0-9]{1,12})?)$/;
const PARTIES_MAX = 30;
const MORCEAU = 900_000; // caractères par ligne D1 (une ligne est limitée à 2 Mo)
const TAILLE_MAX = 20_000_000; // une sauvegarde compressée fait bien moins

const json = (donnees: unknown, status = 200) =>
  Response.json(donnees, { status, headers: { 'cache-control': 'no-store' } });

function config(env: Env, origine: string) {
  return {
    base: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    // L'adresse du serveur est celle par laquelle on arrive : …workers.dev aujourd'hui, le nom de domaine demain.
    urlServeur: origine,
    nomAppli: 'ClubMercato',
    schemesAppli: ['clubmercato'], // l'APK revient par clubmercato://connecte après Google
    methodes: { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } },
    modeTest: env.MODE_TEST === '1',
  };
}

const texte = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : null);

function estAdmin(env: Env, email?: string | null): boolean {
  if (!email) return false;
  const liste = (env.ADMINS ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  return liste.includes(email.toLowerCase());
}

/** Les écritures ne viennent que du jeu lui-même (même adresse), jamais d'un autre site. */
function memeOrigine(requete: Request, origine: string): boolean {
  const o = requete.headers.get('origin');
  return !o || o === origine;
}

/** Départ vers Google par une vraie navigation de page (comme la page de test du module, plus fiable sur téléphone). */
async function versGoogle(connexion: Connexion, requete: Request, origine: string, google: boolean): Promise<Response> {
  if (!google) return new Response('La connexion Google n’est pas encore réglée sur ce serveur.', { status: 503 });
  const params = new URL(requete.url).searchParams;
  const retourDemande = params.get('retour') ?? '/';
  const retour = /^\/(?!\/)[\w\-./?=&#]*$/.test(retourDemande) ? retourDemande : '/';
  // APK : Google s'ouvre dans le navigateur du téléphone (Google refuse les connexions dans une appli « WebView ») ;
  // au retour, le navigateur rend la main à l'appli par clubmercato://connecte?cookie=… (plugin Expo de Better Auth).
  const appli = params.get('appli') === '1';
  const reponse = await connexion.api.signInSocial({
    body: appli
      ? { provider: 'google', callbackURL: 'clubmercato://connecte', errorCallbackURL: 'clubmercato://connecte?erreur=1' }
      : { provider: 'google', callbackURL: origine + retour, errorCallbackURL: origine + '/?connexion=erreur' },
    headers: requete.headers,
    asResponse: true,
  });
  const donnees = (await reponse.clone().json().catch(() => null)) as { url?: string } | null;
  if (!reponse.ok || !donnees?.url) return new Response(`Connexion impossible (${reponse.status}).`, { status: 502 });
  const entetes = new Headers({ location: donnees.url, 'cache-control': 'no-store' });
  for (const cookie of reponse.headers.getSetCookie()) entetes.append('set-cookie', cookie);
  return new Response(null, { status: 302, headers: entetes });
}

/**
 * APK : l'appli reçoit la session dans clubmercato://connecte?cookie=…, puis ouvre /connexion/appli?cookie=… dans le jeu.
 * On vérifie que la session est valide, puis on la pose comme cookie du jeu.
 */
async function sessionAppli(connexion: Connexion, requete: Request, origine: string): Promise<Response> {
  const brut = new URL(requete.url).searchParams.get('cookie') ?? '';
  const paires = [...brut.matchAll(/((?:__Secure-)?better-auth\.[\w.]+)=([^;,\s]+)/g)].map((m) => [m[1], m[2]] as const);
  const enTete = paires.map(([n, v]) => `${n}=${v}`).join('; ');
  const session = enTete ? await lireSession(connexion, new Request(requete.url, { headers: { cookie: enTete } })).catch(() => null) : null;
  if (!session) return Response.redirect(`${origine}/?connexion=erreur`, 302);
  const securise = origine.startsWith('https:') ? '; Secure' : '';
  const entetes = new Headers({ location: `${origine}/`, 'cache-control': 'no-store' });
  for (const [n, v] of paires) entetes.append('set-cookie', `${n}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DUREE_SESSION}${securise}`);
  return new Response(null, { status: 302, headers: entetes });
}

async function partie(requete: Request, env: Env, userId: string, nom: string): Promise<Response> {
  if (requete.method === 'GET') {
    const m = await env.DB.prepare('select "at", "club", "lab", "z", "n" from "partie" where "userId" = ? and "nom" = ?')
      .bind(userId, nom)
      .first<{ at: number; club: string | null; lab: string | null; z: number; n: number }>();
    if (!m) return json({ partie: null });
    const { results } = await env.DB.prepare('select "s" from "partie_morceau" where "userId" = ? and "nom" = ? order by "i"')
      .bind(userId, nom)
      .all<{ s: string }>();
    if (results.length !== m.n) return json({ partie: null });
    return json({ partie: { at: m.at, club: m.club, lab: m.lab, z: m.z, s: results.map((r) => r.s).join('') } });
  }

  if (requete.method === 'DELETE') {
    await env.DB.batch([
      env.DB.prepare('delete from "partie" where "userId" = ? and "nom" = ?').bind(userId, nom),
      env.DB.prepare('delete from "partie_morceau" where "userId" = ? and "nom" = ?').bind(userId, nom),
    ]);
    return json({ ok: true });
  }

  if (requete.method === 'PUT') {
    const longueur = Number(requete.headers.get('content-length') ?? 0);
    if (longueur > TAILLE_MAX) return json({ erreur: 'trop grand' }, 413);
    // base : la version du serveur que l'appareil connaissait (jeu depuis le 28/12) ; absente : la plus récente gagne
    const corps = (await requete.json().catch(() => null)) as { at?: unknown; base?: unknown; club?: unknown; lab?: unknown; z?: unknown; s?: unknown } | null;
    if (!corps || typeof corps.s !== 'string' || typeof corps.at !== 'number' || corps.s.length > TAILLE_MAX) {
      return json({ erreur: 'sauvegarde illisible' }, 400);
    }
    // Un appareil resté en retard n'écrase jamais une partie plus récente jouée ailleurs. S'il dit d'où il part (base), on refuse aussi
    // quand la partie a avancé ailleurs entre-temps, même un peu plus tôt : le joueur choisira laquelle garder.
    const actuelle = await env.DB.prepare('select "at" from "partie" where "userId" = ? and "nom" = ?')
      .bind(userId, nom)
      .first<{ at: number }>();
    const base = typeof corps.base === 'number' ? corps.base : null;
    if (actuelle && (base === null ? actuelle.at > corps.at : actuelle.at !== base && actuelle.at !== corps.at)) return json({ ok: false, plusRecente: actuelle.at }, 409);
    if (!actuelle) {
      const nb = await env.DB.prepare('select count(*) as n from "partie" where "userId" = ?').bind(userId).first<{ n: number }>();
      if (nb && nb.n >= PARTIES_MAX) return json({ erreur: 'trop de parties' }, 409);
    }

    const s = corps.s;
    const n = Math.max(1, Math.ceil(s.length / MORCEAU));
    const ordres = [
      ...(actuelle || nom === 'reseau' ? [] : [noterPartie(env.DB, userId, nom, texte(corps.club, 80))]), // avant l'écriture de la partie
      env.DB.prepare('delete from "partie_morceau" where "userId" = ? and "nom" = ?').bind(userId, nom),
      ...Array.from({ length: n }, (_, i) =>
        env.DB.prepare('insert into "partie_morceau" ("userId", "nom", "i", "s") values (?, ?, ?, ?)').bind(
          userId, nom, i, s.slice(i * MORCEAU, (i + 1) * MORCEAU),
        ),
      ),
      env.DB.prepare(
        `insert into "partie" ("userId", "nom", "at", "club", "lab", "z", "n", "majLe") values (?, ?, ?, ?, ?, ?, ?, ?)
         on conflict ("userId", "nom") do update set "at" = excluded."at", "club" = excluded."club", "lab" = excluded."lab",
           "z" = excluded."z", "n" = excluded."n", "majLe" = excluded."majLe"`,
      ).bind(userId, nom, corps.at, texte(corps.club, 80), texte(corps.lab, 120), corps.z ? 1 : 0, n, Date.now()),
    ];
    await env.DB.batch(ordres); // tout ou rien
    return json({ ok: true });
  }

  return json({ erreur: 'méthode' }, 405);
}

async function stat(requete: Request, env: Env, userId: string | null): Promise<Response> {
  const c = (await requete.json().catch(() => null)) as Record<string, unknown> | null;
  const appareil = texte(c?.appareil, 40);
  const role = texte(c?.role, 10);
  if (!c || !appareil || !/^[\w-]{8,40}$/.test(appareil) || (role !== 'scout' && role !== 'ds')) return json({ ok: false }, 400);
  const maintenant = Date.now();
  const pays = (requete as Request & { cf?: { country?: string } }).cf?.country ?? null;
  await env.DB.prepare(
    `insert into "activite" ("jour", "appareil", "role", "userId", "club", "lab", "pays", "plateforme", "etapes", "premier", "dernier")
     values (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
     on conflict ("jour", "appareil", "role") do update set "etapes" = "etapes" + 1, "dernier" = excluded."dernier",
       "club" = excluded."club", "lab" = excluded."lab", "userId" = coalesce(excluded."userId", "userId")`,
  )
    .bind(jourParis(maintenant), appareil, role, userId, texte(c.club, 80), texte(c.lab, 120), pays, texte(c.plateforme, 10) ?? 'web', maintenant, maintenant)
    .run();
  return json({ ok: true });
}

/** Signe de présence d'un joueur connecté : le temps passé depuis le dernier signe, et la partie ouverte (ou aucune). */
async function presence(requete: Request, env: Env, userId: string): Promise<Response> {
  const c = (await requete.json().catch(() => null)) as Record<string, unknown> | null;
  const nom = texte(c?.nom, 20);
  if (!c || typeof c.secondes !== 'number' || !(c.secondes >= 0) || (nom && nom !== 'stage' && (nom === 'reseau' || !NOM_PARTIE.test(nom)))) return json({ ok: false }, 400);
  await noterPresence(env.DB, userId, {
    secondes: Math.min(600, Math.round(c.secondes)),
    nom: nom || null,
    club: texte(c.club, 80),
    plateforme: c.plateforme === 'apk' ? 'apk' : 'web',
  });
  return json({ ok: true });
}

async function erreur(requete: Request, env: Env): Promise<Response> {
  const c = (await requete.json().catch(() => null)) as Record<string, unknown> | null;
  const message = texte(c?.message, 400);
  if (!message) return json({ ok: false }, 400);
  // Garde-fou : au plus 500 erreurs par jour, pour ne pas remplir la base si une version casse partout.
  const depuis = Date.now() - 86_400_000;
  const compte = await env.DB.prepare('select count(*) as n from "erreur" where "at" > ?').bind(depuis).first<{ n: number }>();
  if ((compte?.n ?? 0) >= 500) return json({ ok: false }, 429);
  await env.DB.prepare('insert into "erreur" ("at", "appareil", "message", "ecran", "version") values (?, ?, ?, ?, ?)')
    .bind(Date.now(), texte(c?.appareil, 40), message, texte(c?.ecran, 200), texte(c?.version, 40))
    .run();
  return json({ ok: true });
}

export default {
  async fetch(requete: Request, env: Env): Promise<Response> {
    const url = new URL(requete.url);
    const { pathname } = url;
    const origine = url.origin;

    // Le jeu lui-même : fichiers statiques, sans toucher à la base.
    if (pathname === '/confidentialite') return pageConfidentialite(env.CONTACT);
    const editeur = { nom: env.EDITEUR, adresse: env.ADRESSE, contact: env.CONTACT };
    if (pathname === '/conditions') return pageConditions(editeur);
    if (pathname === '/mentions-legales') return pageMentions(editeur);
    if (!pathname.startsWith('/api/') && !pathname.startsWith('/admin') && !pathname.startsWith('/connexion/') && !pathname.startsWith('/test-connexion') && pathname !== '/compte/supprimer') {
      return env.ASSETS.fetch(requete);
    }

    const cfg = config(env, origine);
    const connexion = creerConnexion(cfg);
    const methodes = methodesActives(cfg);
    const google = methodes.includes('google');

    const module = await gererConnexion(connexion, requete, { nomAppli: 'ClubMercato', methodes, pageTest: true });
    if (module) return module;

    if (pathname === '/connexion/google') return versGoogle(connexion, requete, origine, google);
    if (pathname === '/connexion/appli') return sessionAppli(connexion, requete, origine);

    const session = await lireSession(connexion, requete).catch(() => null);
    const moi = session?.utilisateur ?? null;

    if (pathname === '/api/etat') {
      const etat = json({
        serveur: true,
        google,
        connecte: moi ? { nom: moi.name, email: moi.email, image: moi.image ?? null } : null,
        admin: estAdmin(env, moi?.email),
      });
      if (!moi) return etat;
      return new Response(etat.body, { headers: prolonger(requete, new Headers(etat.headers)) });
    }

    if (requete.method !== 'GET' && !memeOrigine(requete, origine)) return json({ erreur: 'origine' }, 403);

    if (pathname === '/api/parties' && requete.method === 'GET') {
      if (!moi) return json({ erreur: 'pas connecté' }, 401);
      const { results } = await env.DB.prepare('select "nom", "at", "club", "lab" from "partie" where "userId" = ? order by "at" desc')
        .bind(moi.id)
        .all<{ nom: string; at: number; club: string | null; lab: string | null }>();
      return json({ parties: results.filter((p) => p.nom !== 'reseau') });
    }

    const m = pathname.match(/^\/api\/partie\/([a-z0-9-]+)$/);
    if (m) {
      if (!NOM_PARTIE.test(m[1])) return json({ erreur: 'partie inconnue' }, 404);
      if (!moi) return json({ erreur: 'pas connecté' }, 401);
      return partie(requete, env, moi.id, m[1]);
    }

    // 21/12 : supprimer son compte (Google Play) : depuis le jeu (Mon compte) ou depuis la page web /compte/supprimer
    if (pathname === '/api/compte/supprimer' && requete.method === 'POST') {
      if (!moi) return json({ erreur: 'pas connecté' }, 401);
      await effacerCompte(env.DB, moi.id);
      return new Response(JSON.stringify({ ok: true }), { headers: sansCookies(requete, new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' })) });
    }
    if (pathname === '/compte/supprimer') {
      if (requete.method === 'POST' && moi) {
        await effacerCompte(env.DB, moi.id);
        const r = pageSupprimer({ connecte: null, fait: true, adresse: env.CONTACT });
        return new Response(r.body, { status: 200, headers: sansCookies(requete, new Headers(r.headers)) });
      }
      return pageSupprimer({ connecte: moi ? { nom: moi.name, email: moi.email } : null, adresse: env.CONTACT });
    }

    if (pathname === '/api/stat' && requete.method === 'POST') return stat(requete, env, moi?.id ?? null);
    if (pathname === '/api/presence' && requete.method === 'POST') {
      if (!moi) return json({ erreur: 'pas connecté' }, 401);
      return presence(requete, env, moi.id);
    }
    // 28/12 : ce qui a été joué sans internet, envoyé au retour du réseau
    if (pathname === '/api/journal' && requete.method === 'POST') {
      if (!moi) return json({ erreur: 'pas connecté' }, 401);
      const c = (await requete.json().catch(() => null)) as { lignes?: unknown; plateforme?: unknown } | null;
      if (!c || !Array.isArray(c.lignes) || c.lignes.length > 100) return json({ ok: false }, 400);
      await noterHorsLigne(env.DB, moi.id, c.lignes, c.plateforme === 'apk' ? 'apk' : 'web', (n) => n === 'stage' || (n !== 'reseau' && NOM_PARTIE.test(n)));
      return json({ ok: true });
    }
    if (pathname === '/api/erreur' && requete.method === 'POST') return erreur(requete, env);

    if (pathname === '/admin') {
      if (!moi) return Response.redirect(`${origine}/connexion/google?retour=/admin`, 302);
      if (!estAdmin(env, moi.email)) return new Response('Réservé à l’administrateur du jeu.', { status: 403 });
      return pageAdmin(env.DB, moi.email, url.searchParams);
    }

    return json({ erreur: 'adresse inconnue' }, 404);
  },
} satisfies ExportedHandler<Env>;
