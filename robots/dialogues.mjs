// Robot des dialogues d'entretien (sans navigateur, quelques millisecondes) :
//  1. chaque question propre à un proche (ent.q.<rôle>) a SES trois réponses (ent.r.<rôle>.<i>, du pire au meilleur), toutes différentes ;
//  2. chaque réponse reste sur le sujet de SA question (lexiques : moral, discipline, entourage…) : une réponse qui parle d'un autre sujet = faute ;
//  3. chaque enjeu (argent, peur, jaloux, loyal, medical, fan) a, pour chaque rôle qui peut l'avoir, son piège et sa clé,
//     écrits pour ce rôle (@rôle), et sa clé est ATTEIGNABLE : au moins une question de ce rôle tombe dessus (sinon l'enjeu serait injouable) ;
//  4-7. (19/12) accroches avec leur réponse, plus de description (23/12), jauge expliquée, vouvoiement.
// Lancer : node robots/dialogues.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const RAC = join(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(readFileSync(join(RAC, 'textes', 'fr.js'), 'utf8'), ctx);
const FR = ctx.window.FS_TEXTES.fr, src = readFileSync(join(RAC, 'js', 'recruteur.js'), 'utf8');
const lit = (re, nom) => { const m = src.match(re); if (!m) throw new Error('introuvable dans js/recruteur.js : ' + nom); return vm.runInNewContext('(' + m[1] + ')'); };
const QROLE = lit(/^const QROLE = (\{.*\});$/m, 'QROLE');
const ENJEUX = lit(/^const ENJEUX = (\{[\s\S]*?\n\});/m, 'ENJEUX');
// les questions générales de chaque base (PERS) : [type, clé, sujet]
const BASE = { pere: 'parents', mere: 'parents', soeur: 'parents', frere: 'parents', epouse: 'parents', ami: 'parents', joueur: 'joueur', coequipier: 'coach', formateur: 'coach', capitaine: 'coach', kine: 'coach', coach: 'coach' };
const PERSQ = {};
for (const b of ['parents', 'coach']) { const m = src.match(new RegExp(`^  ${b}: \\{[^\\n]*\\n    q: (\\[.*\\]) \\},?$`, 'm')); PERSQ[b] = m ? vm.runInNewContext(m[1]) : []; }
// le lexique de chaque sujet : une réponse doit en contenir au moins un mot
const LEX = {
  moral: /moral|dort|dors|mange|va bien|va très bien|ça va|soucieu|serein|inquiè|chante|noir|patien|râle|rassure|questions|au top|\bmal\b|étape|semaines|raté|critique/i,
  ada: /déménag|install|intégr|carton|ici|loin|semaines|arriv|coin|prénom|appelle|oublie|dimanche|projet|vie|message/i,
  ent: /décide|agent|gens|entour|conseil|ami|copain|fréquent|éducateur|famille|manager|tourn|place|entouré|bons|soirées/i,
  dis: /écoute|répond|règle|remarque|ancien|engueulade|tête|yeux|repren|conseil|décision|demandait|arrange|vie/i,
  ser: /travail|boss|entraîn|séance|course|sort|couché|soins|footing|matin|cour|gère|tablette|action|foot|plage|répét|premier|arriv|réserve|fort|bandes|attends|regarde l'heure|matchs|grave|fainéant|pousser|sérieux/i,
  hum: /star|simple|au-dessus|changé|même|grosse tête|reconna|voiture|bonjour|vaisselle|servir|jeunes|ignore|frère|sacs|discret|raisonnable|repas|caractère|prête|sûr de lui|aide|vers eux/i,
  amb: /avenir|plus haut|partir|plan|projette|brassard|groupe|faim|rêve|haut|bien ici|perd|envie de plus|un jour/i,
  fragile: /soins|douleur|courbature|récup|massage|prêt|match|salle/i,
  tpos: /talent|facilité|travail|jeu|envie|différent|geste/i
};
// le lexique de CHAQUE question : chacune de ses réponses doit en contenir un mot (ou être une réponse courte et neutre, sans mot d'une autre question)
const QLEX = {
  'pere.0': /décide|agent|manager|gère|famille|ensemble|place/i, 'pere.1': /écoute|tête|dis|appelle|décision|plus du tout|parfois/i,
  'pere.2': /critique|chambre|parle|râle|oublié|note|raté|enferme/i, 'pere.3': /été|plage|footing|matin|courir|reprend|copains/i,
  'mere.0': /mange|dort|soucieux|ogre|bébé|semaines|rassure/i, 'mere.1': /appelle|semaine|dimanche|jours|message|oublie|loin/i,
  'mere.2': /changé|même|sûr de lui|parle|bonjour|voisine/i, 'mere.3': /gens|agent|copains|éducateur|entouré|tournent|conseil/i,
  'soeur.0': /avenir|jour le jour|projette|rêve|haut|aller|temps/i, 'soeur.1': /maison|star|table|servir|aide|vaisselle|rentre|râle/i,
  'soeur.2': /moral|messages|inquiète|ça va|top|chante|douche/i, 'soeur.3': /amis|copains|bons|soirées|voiture|collège|gens/i,
  'frere.0': /avenir|jour le jour|projette|haut|plan|aller|temps/i, 'frere.1': /sort|soir|matin|copains|couché|samedi|grave|récupéré/i,
  'frere.2': /va|dort|fier|semaines|serein/i, 'frere.3': /tête|repas|famille|reconnaisse|raisonnable|voiture|pas du tout/i,
  'epouse.0': /déménag|ici|vie|projet|cartons|prêts|non/i, 'epouse.1': /pression|dort|questions|moments|matchs|rassure|ça va/i,
  'epouse.2': /foot|maison|porte|console|canapé|matchs|tablette|dîner|temps/i, 'epouse.3': /gens|amis|tri|autour|connais|quelques-uns/i,
  'coequipier.0': /vestiaire|au-dessus|jeunes|discret|dérange|simple|sacs/i, 'coequipier.1': /courses|coach|jours|motivé|premier|arrivé|parti|bossait/i,
  'coequipier.2': /partir|ici|perd|haut|jamais|temps/i, 'coequipier.3': /intégr|coin|mois|semaines|jours|prénom/i,
  'formateur.0': /centre|fainéant|pousser|sérieux|génération|exemple|terrain/i, 'formateur.1': /petit|facilités|jeu|envie|travail|séances|gestes/i,
  'formateur.2': /remarques|yeux|reprenait|faisait|demandait|voir/i, 'formateur.3': /tête|bonjour|voiture|caractère|jeunes|centre|éducateurs/i,
  'capitaine.0': /anciens|répond|vestiaire|arrange|vie|conseil|écoute/i, 'capitaine.1': /brassard|groupe|un jour|envie|faim|suivent/i,
  'capitaine.2': /entraînement|gère|week-end|jours|fort|jeudi|joue/i, 'capitaine.3': /jeunes|ignore|preuves|vers eux|frère|invite/i,
  'kine.0': /soins|douleur|souvent|autres|jamais|massages/i, 'kine.1': /récupère|courbatures|match|normalement|lendemain|prêt/i,
  'kine.2': /soins|sèche|attends|vient|heure|bandes|là avant/i, 'kine.3': /blessé|noir|club|râle|patience|étape|vit/i,
  // 22/12 : trois questions de plus par proche, l'ami d'enfance, le joueur et l'entraîneur
  'pere.4': /ici|haut|ambition/i, 'pere.5': /repas|apprend|cuisine|compliqué/i, 'pere.6': /montres|plaisir|voiture/i,
  'mere.4': /bagarre|petites|professeurs/i, 'mere.5': /ici|parfois|grands matchs/i, 'mere.6': /minuit|avant les matchs|heures/i,
  'soeur.4': /claquée|cartes|énerve/i, 'soeur.5': /rentre|adresses|boulanger/i, 'soeur.6': /burgers|semaines|pâtes/i,
  'frere.4': /agent|tout le monde|avis/i, 'frere.5': /changé|défendre|criait/i, 'frere.6': /vacances|rues|quartier/i,
  'epouse.4': /reconnaisse|redescend|courses/i, 'epouse.5': /carton|défaite|stade/i, 'epouse.6': /bouger|temps|haut/i,
  'coequipier.4': /retenir|parle|calme/i, 'coequipier.5': /gens|agent|famille/i, 'coequipier.6': /ailleurs|un jour|ambiance/i,
  'formateur.4': /pleurait|mois|installer/i, 'formateur.5': /copains|pro\b|clubs/i, 'formateur.6': /appelait|jours|gens/i,
  'capitaine.4': /seul|temps|table/i, 'capitaine.5': /cache|souvent|travail/i, 'capitaine.6': /rien|va|sourire/i,
  'kine.4': /doigts|correct|prénom/i, 'kine.5': /yeux|fête|emmener/i, 'kine.6': /repos|arrange/i,
  'ami.0': /répond|anniversaires|quartier/i, 'ami.1': /cousins|quelques-uns|autour/i, 'ami.2': /annule|semaines|joyeux/i, 'ami.3': /rêve|pro\b|coupe/i, 'ami.4': /arrive|lendemain|neuf heures/i, 'ami.5': /courir|laissait|rentrait/i,
  'joueur.0': /dors|soins|revois/i, 'joueur.1': /ici|joue|valise/i, 'joueur.2': /nom|premier match|parents/i, 'joueur.3': /arbitre|taire|excusé/i, 'joueur.4': /chez moi|café|visite/i, 'joueur.5': /agent|ma mère/i,
  'coach.0': /boude|tête|encourage/i, 'coach.1': /seul|temps|chez lui/i, 'coach.2': /moitié|fait|redemande/i, 'coach.3': /ici|ans|pense/i
};
const fautes = [];
let nq = 0, nr = 0;
for (const [role, Q] of Object.entries(QROLE)) {
  const textes = FR['ent.q.' + role];
  if (!Array.isArray(textes) || textes.length !== Q.length) { fautes.push(`${role} : ${Q.length} questions dans QROLE, ${textes ? textes.length : 0} textes ent.q.${role}`); continue; }
  Q.forEach(([, sujet], i) => {
    nq++;
    const R = FR[`ent.r.${role}.${i}`];
    if (!Array.isArray(R) || R.length !== 3 || R.some(x => !x || typeof x !== 'string')) return fautes.push(`${role}.${i} « ${textes[i]} » : il faut 3 réponses (ent.r.${role}.${i})`);
    if (new Set(R).size !== 3) fautes.push(`${role}.${i} : deux réponses identiques`);
    const lx = LEX[sujet];
    if (!lx) return fautes.push(`${role}.${i} : sujet « ${sujet} » sans lexique dans robots/dialogues.mjs`);
    // hors sujet : la réponse ne contient aucun mot de son sujet, mais des mots d'un AUTRE sujet (ex. « Il sort le soir ? » → une réponse sur ses gestes techniques)
    // (une réponse courte et neutre, « Normalement. », reste permise : elle répond à la question sans changer de sujet)
    const ql = QLEX[`${role}.${i}`], autresQ = Object.entries(QLEX).filter(([k]) => k.startsWith(role + '.') && k !== `${role}.${i}`);
    if (!ql) fautes.push(`${role}.${i} « ${textes[i]} » : pas de lexique dans QLEX (robots/dialogues.mjs) : l'ajouter avec la question`);
    else R.forEach((a, t) => { const hors = autresQ.find(([, re]) => re.test(a)); if (!ql.test(a) && (a.split(/\s+/).length > 6 || hors)) fautes.push(`${role}.${i} « ${textes[i]} » → réponse ${t} ne répond pas à la question${hors ? ` (elle répond à ${hors[0]})` : ''} : « ${a} »`); });
    // (le lexique large du sujet ne sert que si la réponse ne porte pas déjà un mot du lexique précis de SA question)
    R.forEach((a, t) => { nr++; const autre = Object.entries(LEX).find(([k, re]) => k !== sujet && re.test(a)); if (!lx.test(a) && !(ql && ql.test(a)) && autre) fautes.push(`${role}.${i} « ${textes[i]} » → réponse ${t} hors sujet (${sujet}, parle de ${autre[0]}) : « ${a} »`); });
    if (!R.some(a => lx.test(a) || (ql && ql.test(a)))) fautes.push(`${role}.${i} « ${textes[i]} » : aucune des trois réponses ne parle de son sujet (${sujet})`);
  });
}
// 17/12 : le joueur, son entraîneur, l'agent (et les parents) : chaque question générale dont la réponse vient de REP2 a SON lexique ;
// chaque réponse possible (les 3 niveaux × 2 variantes) doit le contenir (ex. « Ta famille te soutient ? » → parler de la famille, pas de l'argent)
const REP2 = lit(/^const REP2 = (\{[\s\S]*?\n\});/m, 'REP2');
const PK = { joueur: 'k', parents: 'p', coach: 'c', agent: 'c' };
const QLEXP = {
  'joueur.amb': /ici|bouger|ligue|division|monter|champions|objectifs|nationale|ans/i, 'joueur.ser': /entraînement|séance|bosse|courses|frappes|carnet|demande|réveille/i,
  'joueur.hum': /au-dessus|apprendre|rien fait|assez|appris|regarde|bosser|bon/i, 'joueur.ent': /famille|père|mère|parents/i,
  'joueur.dis': /arbitre|énerv|carton|poussé|frappe|relève/i, 'joueur.ada': /pays|manque|habitue|amis|chez moi|adapte|langue|vestiaire/i,
  'parents.ser': /lit|console|séance|sérieux|entraînement|courir|filmer|garçon/i, 'parents.ent': /agent|argent|papiers|études|négocie/i,
  'parents.dis': /sang|battu|râle|respecte|cartons|mot|gentil|lettre/i, 'parents.hum': /contrat|changé|lui|tête|fier|écoute|salaire|rien n'est fait/i,
  'parents.ada': /ville|grand-mère|amis|adapté|seul|rejoindre|mieux/i,
  'coach.ser': /entraîne|travail|pluie|bobo|correct|arrivé|exercices|fait/i, 'coach.dis': /retards|clash|rouges|cartons|arbitre|irréprochable|problème/i,
  'coach.hum': /signé|pro|haut|anciens|ego|tête|humble|écoute|sacs|coéquipiers/i, 'coach.amb': /carrière|faim|monter|ambitieux|ligue|étranger|content/i,
  'agent.amb': /carrière|faim|monter|ambitieux|ligue|étranger|content/i
};
let np = 0;
for (const b of Object.keys(PK)) {
  const m = src.match(new RegExp(`^  ${b}: \\{[^\\n]*\\n    q: (\\[.*\\]) \\},?$`, 'm')); if (!m) { fautes.push(`questions de « ${b} » introuvables dans PERS`); continue; }
  for (const [, cle, sujet] of vm.runInNewContext(m[1])) {
    if (!REP2[sujet]) continue;
    const lx = QLEXP[`${b}.${sujet}`], q = FR[cle];
    if (!lx) { fautes.push(`${b} « ${q} » : pas de lexique dans QLEXP (robots/dialogues.mjs)`); continue; }
    for (const niv of REP2[sujet]) for (const a of [].concat(FR[niv[PK[b]]] || [])) { np++; if (!lx.test(a)) fautes.push(`${b} « ${q} » → réponse hors de la question : « ${a} »`); }
  }
}
console.log(`${np} réponses du joueur, de l'entraîneur, de l'agent et des parents vérifiées.`);
let ne = 0;
for (const [e, E] of Object.entries(ENJEUX)) {
  if (!FR[`ent.enjeu.${e}.nom`]) fautes.push(`enjeu ${e} : pas de nom (ent.enjeu.${e}.nom)`);
  for (const role of E.roles) {
    ne++;
    const cles = ['piege', ...(E.cle.medical || E.cle.rival ? ['cle_oui', 'cle_non'] : ['cle'])];
    for (const k of cles) { const v = FR[`ent.enjeu.${e}.${k}@${role}`]; if (!v || (Array.isArray(v) && !v.length)) fautes.push(`enjeu ${e} · ${role} : texte manquant ent.enjeu.${e}.${k}@${role}`); }
    const qs = [...(QROLE[role] || []), ...(PERSQ[BASE[role]] || []).map(q => [q[0], q[2]])];
    const tombe = x => qs.some(([ty, su]) => x.t.includes(su) && (!x.ty || x.ty.includes(ty)));
    if (!tombe(E.cle)) fautes.push(`enjeu ${e} · ${role} : aucune question ne peut ouvrir sa clé (${E.cle.t.join(', ')})`);
    if (!tombe(E.piege)) fautes.push(`enjeu ${e} · ${role} : son piège n'existe jamais (${E.piege.t.join(', ')})`);
  }
}
// 19/12 : 4. chaque phrase d'accroche (ent.acc.<catégorie>.<style>) a SA réponse, chaleureuse et froide (ent.acc_ans / ent.acc_ans_froid, même rang),
//   pour que la personne réponde à ce qu'on lui a demandé (« Ton match de samedi ? » → pas « Vous avez fait vos devoirs ») ;
let na = 0;
for (const k of Object.keys(FR).filter(k => /^ent\.acc\.[a-z]+\.[a-z]+(@[a-z]+)?$/.test(k))) {
  const L = FR[k], c = k.replace(/^ent\.acc\./, ''), A = FR['ent.acc_ans.' + c], F = FR['ent.acc_ans_froid.' + c];
  if (!Array.isArray(A) || A.length !== L.length) fautes.push(`accroche ${c} : ${L.length} phrases, ${A ? A.length : 0} réponses (ent.acc_ans.${c})`);
  if (!Array.isArray(F) || F.length !== L.length) fautes.push(`accroche ${c} : ${L.length} phrases, ${F ? F.length : 0} réponses froides (ent.acc_ans_froid.${c})`);
  na += L.length;
}
//   5. (23/12) plus aucune phrase qui décrit la scène ou la tête de la personne : ni indice, ni réaction, ni remarque, ni geste dans une bulle ;
for (const k of Object.keys(FR)) if (/^ent\.(indice|rea|remarque|enjeu\.\w+\.indice)\b|^scout\.TELL_/.test(k)) fautes.push(`${k} : phrase descriptive (supprimées le 23/12)`);
for (const k of Object.keys(FR).filter(k => /^(ent\.(fin|mal|plus|tour_oui|rep)\.|scout\.SECRETS_txt\.)/.test(k))) for (const x of [].concat(FR[k])) if (/^«|»$|\b[Uu]n regard\b|à la main/.test(x)) fautes.push(`${k} : description ou guillemets dans la bulle : « ${x} »`);
//   6. ce qui explique la jauge (ent.mal.*) et la suite de « dis-m'en plus » (ent.plus.*) : complets, chaque niveau différent de la première réponse ;
for (const k of ['sens', 'direct', 'doux', 'defaut', 'argent', 'encore', 'piege']) if (!Array.isArray(FR['ent.mal.' + k]) || FR['ent.mal.' + k].length < 3) fautes.push(`ent.mal.${k} : il faut au moins 3 phrases`);
for (const su of Object.keys(REP2)) for (const w of ['k', 'a']) { const L = FR[`ent.plus.${w}.${su}`]; if (!Array.isArray(L) || L.length !== 3 || new Set(L).size !== 3) fautes.push(`ent.plus.${w}.${su} : il faut 3 suites (bas, moyen, haut)`); }
//   7. tout le monde vouvoie le recruteur ;
for (const k of Object.keys(FR).filter(k => /^(ent\.(r|acc_ans|acc_ans_froid|acc_rep|tour|tour_ans|tour_oui|fin|mal|plus|rep|enjeu\.\w+\.(piege|cle\w*))\b|scout\.(REP2_|ESQUIVE_|reponse_[aA]\.|r_a\.|t_|T_|SECRETS_txt))/.test(k))) for (const x of [].concat(FR[k])) if (/(^|[^\p{L}])(tu |te |t'|toi[ ,.?])|crois-moi|(^|[.!?…] )(Écoute|Demande|Regarde)[ ,-]/u.test(x)) fautes.push(`${k} : tutoie le recruteur : « ${x} »`);
console.log(`${na} phrases d'accroche avec leur réponse, descriptions et vouvoiement vérifiés.`);
// 22/12 : les questions que la personne te pose : trois choix (franc, promettre, esquiver) et SA réponse à chacun
let nt = 0;
for (const c of ['joueur', 'famille', 'foot', 'agent']) for (let i = 0; i < (c === 'joueur' ? 6 : 4); i++) { nt++; if (!FR[`ent.tour_oui.${c}.${i}`]) fautes.push(`question de la personne ${c}.${i} : pas de réponse quand elle croit la promesse (ent.tour_oui.${c}.${i})`); for (const k of ['tour_rep', 'tour_ans']) { const L = FR[`ent.${k}.${c}.${i}`]; if (!FR[`ent.tour.${c}.${i}`] || !Array.isArray(L) || L.length !== 3 || new Set(L).size !== 3) fautes.push(`question de la personne ${c}.${i} : il faut trois ${k === 'tour_rep' ? 'choix' : 'réponses'} (ent.${k}.${c}.${i})`); } }
console.log(`${nt} questions posées par la personne vérifiées.`);
console.log(`${nq} questions de proches, ${nr} réponses, ${ne} couples enjeu × rôle vérifiés.`);
if (fautes.length) { console.log(`${fautes.length} faute(s) :\n` + fautes.join('\n')); process.exitCode = 1; }
else console.log('Chaque réponse va avec sa question, chaque enjeu est complet et jouable.');
