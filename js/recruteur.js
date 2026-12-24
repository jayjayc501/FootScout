{
/* ---------- hasard ---------- */
let seed = Date.now() % 2147483647;
// 17/12 : une graine négative ou nulle (Date.now() ^ … peut donner un nombre négatif) rendait rnd() négatif : pick() renvoyait undefined (plantage « fiab »)
const rnd = () => { if (!(seed > 0)) seed = Math.abs(Math.round(seed || 0)) % 2147483646 + 1; return (seed = seed * 16807 % 2147483647) / 2147483647; };
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const R = Math.round;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FAST = /rapide/.test(location.hash) ? 8 : 1;
// vitesse des matchs et des séquences : normale, accélérée (multiplient le temps de base)
const VN = 2.2, VA = 3;
/* ---------- règles (fiche V1) ---------- */
const ATT = [
  ['vit', tt('commun.ATT.vitesse'), 'phy'], ['end', tt('commun.ATT.endurance'), 'phy'], ['pui', tt('commun.ATT.puissance'), 'phy'],
  ['dri', tt('commun.ATT.dribble'), 'tec'], ['pas', tt('commun.ATT.passe'), 'tec'], ['vis', tt('commun.ATT.vision'), 'tec'],
  ['fin', tt('commun.ATT.finition'), 'att'], ['tet', tt('commun.ATT.jeu_tete'), 'att'], ['app', tt('commun.ATT.appels'), 'att'],
  ['mar', tt('commun.ATT.marquage'), 'def'], ['tac', tt('commun.ATT.tacle'), 'def'], ['sf', tt('commun.ATT.sang_froid'), 'def']
];
const AN = Object.fromEntries(ATT.map(a => [a[0], a[1]]));
const FAM = [['phy', tt('commun.FAM.physique')], ['tec', tt('commun.FAM.technique')], ['att', tt('commun.FAM.attaque')], ['def', tt('commun.FAM.defense')]];

/* ---------- postes ---------- */
const { POSTES, NOMPOSTE, POIDS, ATTQ, COTE, POSTE2 } = FS_COM; // les postes : communs aux deux rôles (js/commun.js)
const w = (p, k) => POIDS[p][k] || 0.5;
const chanceVu = (p, k) => { const x = w(p, k); if (x === 3) return 0.9; if (x === 2) return 0.5; if (ATTQ.includes(p)) return k === 'tet' && p !== 'BU' ? 0.15 : ['mar', 'tac'].includes(k) ? 0.3 : 0.5; return ['fin', 'app'].includes(k) ? 0.15 : 0.45; };
const niveau = (vals, p) => { let s = 0, t = 0; for (const [k] of ATT) { s += vals[k] * w(p, k); t += w(p, k); } return s / t; };
const EXP = 2; const bruit = () => Math.max(4, 12 - 1.5 * EXP) * (oeilOn() ? 0.7 : 1); // expérience 2 : bruit 9 (œil d'expert de la boutique : −30 % pendant une saison)

/* ---------- le monde : nationalités, championnats, clubs (joueurs inventés, clubs réels) ---------- */
const NATS = {
  fr: { pays: tt('commun.NATS_pays.france'), sel: tt('commun.NATS_sel.bleus'), villes: ['Lyon', 'Bordeaux', 'Créteil', 'Marseille', 'Nantes', 'Toulouse', 'Roubaix'], pre: ['Lucas', 'Enzo', 'Mathis', 'Théo', 'Yanis', 'Noah', 'Ilan', 'Hugo', 'Rayan', 'Nathan', 'Kylian', 'Bastien', 'Romain', 'Quentin', 'Florian', 'Maxence', 'Loïc', 'Gaëtan', 'Adrien', 'Clément', 'Sofiane', 'Mehdi', 'Bilal', 'Wesley', 'Kévin', 'Jordan', 'Anthony', 'Corentin', 'Évan', 'Malo', 'Tanguy', 'Aurélien', 'Killian', 'Samy', 'Ibrahim'], nom: ['Martin', 'Lefèvre', 'Garnier', 'Moreau', 'Fontaine', 'Diarra', 'Benali', 'Rousseau', 'Mercier', 'Lambert', 'Chevalier', 'Perrin', 'Gauthier', 'Lemoine', 'Barbier', 'Roux', 'Faure', 'Marchand', 'Boyer', 'Leroux', 'Le Goff', 'Kerbrat', 'Pujol', 'Delmas', 'Ancelin', 'Vasseur', 'Hamidou', 'Traoré', 'Bensaïd', 'Ait-Ali', 'Tessier', 'Gallet', 'Morvan', 'Duchêne'] },
  pt: { pays: tt('commun.NATS_pays.portugal'), sel: tt('commun.NATS_sel.selecao'), villes: ['Braga', 'Guimarães', 'Setúbal', 'Viseu', 'Aveiro'], pre: ['Tiago', 'Rúben', 'Diogo', 'Gonçalo', 'Nuno', 'Rafael', 'Duarte', 'Afonso', 'Rodrigo', 'Tomás', 'Martim', 'Bernardo', 'Vasco', 'Simão', 'Lourenço', 'Henrique', 'Leandro', 'Hélder', 'Rui', 'Mauro', 'Iuri', 'Salvador', 'Gil'], nom: ['Ferreira', 'Matos', 'Pires', 'Barros', 'Moreira', 'Teixeira', 'Lopes', 'Carvalho', 'Rocha', 'Sequeira', 'Antunes', 'Cardoso', 'Brandão', 'Figueiredo', 'Vieira', 'Seabra', 'Tavares', 'Azevedo', 'Fontes', 'Mesquita', 'Valente', 'Correia', 'Pinheiro', 'Esteves', 'Gouveia', 'Loureiro'] },
  sn: { pays: tt('commun.NATS_pays.senegal'), sel: tt('commun.NATS_sel.lions_teranga'), villes: ['Dakar', 'Thiès', 'Ziguinchor', 'Saint-Louis'], pre: ['Amadou', 'Ibrahima', 'Cheikh', 'Mamadou', 'Ousmane', 'Lamine', 'Babacar', 'Modou', 'Alioune', 'Saliou', 'Serigne', 'Malick', 'Assane', 'Djibril', 'Bamba', 'Souleymane'], nom: ['Diallo', 'Sow', 'Ndiaye', 'Sarr', 'Faye', 'Cissé', 'Diop', 'Mbaye', 'Seck', 'Thiam', 'Diouf', 'Fall', 'Ba', 'Niang', 'Ndao', 'Sy', 'Mbengue', 'Badji', 'Sagna', 'Diatta', 'Tine', 'Wade'] },
  gh: { pays: tt('commun.NATS_pays.ghana'), sel: tt('commun.NATS_sel.black_stars'), villes: ['Kumasi', 'Accra', 'Tamale', 'Cape Coast'], pre: ['Kofi', 'Kwame', 'Samuel', 'Yaw', 'Emmanuel', 'Kojo', 'Kwabena', 'Kwaku', 'Kwesi', 'Ebenezer', 'Prince', 'Isaac', 'Daniel', 'Felix', 'Nana', 'Fiifi', 'Godfred', 'Ransford', 'Michael', 'Abdul-Rahman'], nom: ['Mensah', 'Owusu', 'Asante', 'Appiah', 'Osei', 'Agyei', 'Badu', 'Darko', 'Ofori', 'Amponsah', 'Antwi', 'Gyamfi', 'Frimpong', 'Opoku', 'Quaye', 'Tetteh', 'Nkansah', 'Adjei', 'Bonsu', 'Acheampong', 'Sarpong'] },
  br: { pays: tt('commun.NATS_pays.bresil'), sel: tt('commun.NATS_sel.selecao'), villes: ['Recife', 'Fortaleza', 'Belo Horizonte', 'Curitiba'], pre: ['Gabriel', 'Vitor', 'Matheus', 'Caio', 'Igor', 'Pedro', 'Thiago', 'Lucas', 'Guilherme', 'Wellington', 'Everton', 'Rodrigo', 'Felipe', 'João Victor', 'Luiz Henrique', 'Yuri', 'Breno', 'Kauã', 'Wesley', 'Diego', 'Renan', 'Murilo', 'Douglas', 'Danilo'], nom: ['Souza', 'Oliveira', 'Santos', 'Lima', 'Almeida', 'Carvalho', 'Nascimento', 'Araújo', 'Cavalcanti', 'Monteiro', 'Batista', 'Fagundes', 'Mendonça', 'Rezende', 'Siqueira', 'Prado', 'Medeiros', 'Paiva', 'Brito', 'Gomes', 'Moraes'] },
  ci: { pays: tt('commun.NATS_pays.cote_ivoire'), sel: tt('commun.NATS_sel.elephants'), villes: ['Abidjan', 'Bouaké', 'Yamoussoukro'], pre: ['Yann', 'Serge', 'Christ', 'Wilfried', 'Jean-Eudes', 'Arsène', 'Hervé', 'Franck', 'Junior', 'Seydou', 'Lassina', 'Max-Alain', 'Didier', 'Romaric', 'Ange', 'Hamed', 'Sékou', 'Cédric', 'Jérémie'], nom: ['Kouassi', 'Koné', 'Bamba', 'Touré', 'Yao', 'Kouamé', 'Zahui', 'Coulibaly', 'Ouattara', 'Gnahoré', 'Aké', 'Konan', 'Tiéné', 'Diomandé', 'Gohi', 'Yapi', 'Sangaré'] },
  ma: { pays: tt('commun.NATS_pays.maroc'), sel: tt('commun.NATS_sel.lions_atlas'), villes: ['Casablanca', 'Rabat', 'Tanger', 'Fès'], pre: ['Ayoub', 'Hamza', 'Ilyas', 'Zakaria', 'Anas', 'Yassine', 'Achraf', 'Soufiane', 'Bilal', 'Adam', 'Othmane', 'Amine', 'Nabil', 'Reda', 'Mehdi', 'Ismaël', 'Walid', 'Younes', 'Karim', 'Tarik'], nom: ['El Amrani', 'Benjelloun', 'Haddad', 'Tahiri', 'Alaoui', 'El Idrissi', 'Benali', 'Bennani', 'Chraibi', 'Lahlou', 'Bouzidi', 'Tazi', 'Mernissi', 'Berrada', 'Ezzaki', 'Ouazzani'] },
  it: { pays: tt('commun.NATS_pays.italie'), sel: tt('commun.NATS_sel.squadra_azzurra'), villes: ['Naples', 'Turin', 'Bergame', 'Bari', 'Vérone'], pre: ['Lorenzo', 'Matteo', 'Alessandro', 'Federico', 'Davide', 'Riccardo', 'Nicolò', 'Gianluca', 'Simone', 'Andrea', 'Tommaso', 'Pietro', 'Francesco', 'Samuele', 'Christian', 'Mattia', 'Giacomo', 'Daniele', 'Filippo', 'Manuel'], nom: ['Rossi', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini', 'Costa', 'Giordano', 'Rizzo', 'Lombardi', 'Moretti', 'Barbieri', 'Fontana', 'Santoro', 'Caruso'] },
  ar: { pays: tt('commun.NATS_pays.argentine'), sel: tt('commun.NATS_sel.albiceleste'), villes: ['Rosario', 'Córdoba', 'Buenos Aires', 'Mendoza'], pre: ['Thiago', 'Facundo', 'Lautaro', 'Valentín', 'Agustín', 'Joaquín', 'Franco', 'Nicolás', 'Gonzalo', 'Matías', 'Emiliano', 'Santiago', 'Ezequiel', 'Tomás', 'Bautista', 'Julián'], nom: ['González', 'Fernández', 'Pereyra', 'Acosta', 'Sosa', 'Benítez', 'Medina', 'Romero', 'Ledesma', 'Paredes', 'Domínguez', 'Gutiérrez', 'Barrios', 'Giménez', 'Correa', 'Aguirre'] },
  es: { pays: tt('commun.NATS_pays.espagne'), sel: tt('commun.NATS_sel.roja'), villes: ['Séville', 'Bilbao', 'Valence', 'Saragosse'], pre: ['Pablo', 'Álvaro', 'Iker', 'Sergio', 'Unai', 'Marc', 'Adrián', 'Javier', 'Rubén', 'Hugo', 'Mario', 'Óscar', 'Pau', 'Jon', 'Aitor', 'Íñigo', 'Dani', 'Borja', 'Nico', 'Gerard', 'Fermín'], nom: ['García', 'Ruiz', 'Navarro', 'Etxeberria', 'Romero', 'Vidal', 'Morales', 'Ortega', 'Delgado', 'Castro', 'Herrera', 'Iglesias', 'Medina', 'Garrido', 'Arrieta', 'Zubiría', 'Puig', 'Ferrer', 'Soler', 'Cabrera', 'Molina', 'Lozano', 'Gallego', 'Aranda'] },
  nl: { pays: tt('commun.NATS_pays.pays_bas'), sel: tt('commun.NATS_sel.oranje'), villes: ['Rotterdam', 'Utrecht', 'Eindhoven', 'Groningue'], pre: ['Daan', 'Jesse', 'Milan', 'Sem', 'Luuk', 'Thijs', 'Bram', 'Ruben', 'Stijn', 'Joris', 'Niels', 'Wout', 'Tijn', 'Jurriën', 'Kenneth', 'Quinten', 'Mees', 'Lars', 'Sven', 'Xavi'], nom: ['de Vries', 'Bakker', 'Jansen', 'Visser', 'Smit', 'Mulder', 'Bos', 'Vos', 'Hendriks', 'van Leeuwen', 'Dekker', 'Brouwer', 'de Graaf', 'Kuipers', 'Verbeek', 'van der Berg', 'Willems', 'Hoekstra', 'Postma'] },
  en: { pays: tt('commun.NATS_pays.angleterre'), sel: tt('commun.NATS_sel.three_lions'), villes: ['Manchester', 'Leeds', 'Bristol', 'Sheffield'], pre: ['Jack', 'Harry', 'Callum', 'Oliver', 'Kian', 'Reece', 'Mason', 'Tyler', 'Jamie', 'Connor', 'Lewis', 'Ethan', 'Josh', 'Kieran', 'Alfie', 'Owen', 'Rhys', 'Danny', 'Liam', 'Archie', 'Morgan', 'Theo'], nom: ['Hughes', 'Clarke', 'Turner', 'Ward', 'Bennett', 'Hall', 'Fletcher', 'Pritchard', 'Holloway', 'Doyle', 'Barnes', 'Ashworth', 'Cartwright', 'Whitaker', 'Gibbs', 'Lowe', 'Marsh', 'Pearce', 'Dixon', 'Fowler', 'Okonkwo', 'Mills', 'Harding'] },
  de: { pays: tt('commun.NATS_pays.allemagne'), sel: tt('commun.NATS_sel.mannschaft'), villes: ['Cologne', 'Hambourg', 'Brême', 'Leipzig'], pre: ['Jonas', 'Leon', 'Finn', 'Lukas', 'Niklas', 'Tim', 'Julian', 'Maximilian', 'Felix', 'Moritz', 'Jannik', 'Florian', 'Kevin', 'Marvin', 'Dennis', 'Tobias', 'Elias', 'Luca', 'Malte', 'Henrik'], nom: ['Schmidt', 'Becker', 'Wagner', 'Krüger', 'Neumann', 'Schulz', 'Richter', 'Wolf', 'Braun', 'Zimmermann', 'Hartmann', 'Lange', 'Engel', 'Seidel', 'Kühn', 'Fuchs', 'Lorenz', 'Pohl', 'Winkler'] },
  jp: { pays: tt('commun.NATS_pays.japon'), sel: tt('commun.NATS_sel.samourais'), villes: ['Tokyo', 'Osaka', 'Saitama', 'Kobe', 'Sapporo', 'Fukuoka'], pre: ['Haruto', 'Ren', 'Sota', 'Yuto', 'Kaito', 'Riku', 'Takumi', 'Daiki', 'Kenta', 'Ryota', 'Shota', 'Yuki', 'Kazuki', 'Hiroki', 'Daichi', 'Koki'], nom: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato', 'Yoshida', 'Yamada', 'Sasaki', 'Matsumoto', 'Inoue', 'Kimura'] },
  be: { pays: tt('commun.NATS_pays.belgique'), sel: tt('commun.NATS_sel.diables_rouges'), villes: ['Liège', 'Anvers', 'Charleroi', 'Gand'], pre: ['Maxime', 'Jarne', 'Senne', 'Noa', 'Arthur', 'Thibaut', 'Dries', 'Lander', 'Arne', 'Matthias', 'Jules', 'Cédric', 'Wout', 'Siebe', 'Mathéo', 'Nathan', 'Loïs', 'Brecht', 'Ilias', 'Romeo'], nom: ['Peeters', 'Janssens', 'Dubois', 'Claes', 'Lemaire', 'Maes', 'Jacobs', 'Willems', 'Goossens', 'Wouters', 'De Smet', 'Vermeulen', 'Lambrecht', 'Desmet', 'Verstraete', 'Lenaerts', 'Coppens', 'Hermans', 'Dupont', 'Van Damme', 'Lejeune'] }
};
Object.assign(NATS, window.FS_NATS_PLUS || {}); if (window.FS_FR_PLUS && !NATS.fr.plus) { NATS.fr.plus = 1; NATS.fr.pre = NATS.fr.pre.concat(FS_FR_PLUS.pre); NATS.fr.nom = NATS.fr.nom.concat(FS_FR_PLUS.nom); }
if (window.FS_NOMS_ENRICHIR) FS_NOMS_ENRICHIR(NATS);
const LIGUES = {
  N: { nom: 'Ligue 3', pays: 'fr', langue: tt('commun.LIGUES_langue.francais'), niv: 58, nats: ['fr', 'fr', 'fr', 'sn', 'ci', 'ma'], clubs: ['FC Rouen 1899', 'SM Caen', 'Amiens SC', 'US Orléans', 'FC Versailles', 'SC Bastia', 'Valenciennes FC', 'US Concarneau', 'Le Puy Foot', 'FC Fleury 91'] },
  L2: { nom: 'Ligue 2', pays: 'fr', langue: tt('commun.LIGUES_langue.francais'), niv: 64, nats: ['fr', 'fr', 'fr', 'sn', 'ci', 'ma', 'gh'], clubs: ['Grenoble Foot 38', 'FC Annecy', 'AS Saint-Étienne', 'Clermont Foot', 'Stade Lavallois', 'Rodez AF', 'EA Guingamp', 'Pau FC', 'Red Star FC', 'FC Sochaux-Montbéliard'] },
  L1: { nom: 'Ligue 1', pays: 'fr', langue: tt('commun.LIGUES_langue.francais'), niv: 75, nats: ['fr', 'fr', 'sn', 'ci', 'ma', 'br', 'be'], clubs: ['LOSC Lille', 'Stade Rennais', 'RC Lens', 'OGC Nice', 'Olympique Lyonnais', 'RC Strasbourg', 'Toulouse FC', 'AS Monaco', 'Stade Brestois'] },
  LP2: { nom: 'Liga 2', pays: 'pt', langue: tt('commun.LIGUES_langue.portugais'), niv: 62, nats: ['pt', 'pt', 'br', 'gh', 'sn'], clubs: ['Leixões SC', 'CD Feirense', 'Académico de Viseu', 'SCU Torreense', 'FC Penafiel', 'UD Oliveirense', 'FC Paços de Ferreira'] },
  LP: { nom: 'Liga Portugal', pays: 'pt', langue: tt('commun.LIGUES_langue.portugais'), niv: 71, nats: ['pt', 'pt', 'br', 'br', 'sn', 'gh', 'es'], clubs: ['FC Famalicão', 'SC Braga', 'Vitória SC', 'Gil Vicente', 'Moreirense FC', 'Rio Ave FC', 'Casa Pia AC', 'Estoril Praia', 'FC Arouca'] },
  BE: { nom: 'Pro League', pays: 'be', langue: tt('commun.LIGUES_langue.francais'), niv: 70, nats: ['be', 'be', 'nl', 'fr', 'ci', 'gh', 'ma'], clubs: ['Club Brugge', 'KRC Genk', 'Royal Antwerp', 'KAA Gent', 'Standard de Liège', 'Union Saint-Gilloise', 'Sporting Charleroi'] },
  NL: { nom: 'Eredivisie', pays: 'nl', langue: tt('commun.LIGUES_langue.neerlandais'), niv: 73, nats: ['nl', 'nl', 'be', 'ma', 'br', 'gh'], clubs: ['PSV', 'Feyenoord', 'AZ Alkmaar', 'FC Twente', 'FC Utrecht', 'Ajax', 'sc Heerenveen'] },
  PL: { nom: 'Premier League', pays: 'en', langue: tt('commun.LIGUES_langue.anglais'), niv: 82, nats: ['en', 'en', 'fr', 'es', 'br', 'pt', 'gh', 'nl'], clubs: ['Liverpool FC', 'Brighton', 'Brentford', 'Aston Villa', 'Newcastle United', 'Crystal Palace', 'Fulham', 'Bournemouth'] },
  LL: { nom: 'Liga', pays: 'es', langue: tt('commun.LIGUES_langue.espagnol'), niv: 80, nats: ['es', 'es', 'br', 'fr', 'ma', 'pt'], clubs: ['Real Sociedad', 'Villarreal', 'Real Betis', 'Athletic Club', 'Sevilla FC', 'Valencia CF'] },
  BL: { nom: 'Bundesliga', pays: 'de', langue: tt('commun.LIGUES_langue.allemand'), niv: 79, nats: ['de', 'de', 'fr', 'nl', 'ci', 'be'], clubs: ['Bayer Leverkusen', 'RB Leipzig', 'Eintracht Francfort', 'VfB Stuttgart', 'SC Fribourg', 'Borussia Dortmund'] }
};
// les vrais clubs de la saison 2026-27 (monde.js) ; le directeur sportif les remet à jour quand le monde bouge
// toutes les divisions du monde (3 par pays), avec leurs vrais clubs
const LANGUE = { fr: tt('commun.LIGUES_langue.francais'), en: tt('commun.LIGUES_langue.anglais'), es: tt('commun.LIGUES_langue.espagnol'), de: tt('commun.LIGUES_langue.allemand'), it: tt('commun.LIGUES_langue.italien'), pt: tt('commun.LIGUES_langue.portugais'), nl: tt('commun.LIGUES_langue.neerlandais'), be: tt('commun.LIGUES_langue.francais'), br: tt('commun.LIGUES_langue.portugais'), ar: tt('commun.LIGUES_langue.espagnol'), jp: tt('commun.LIGUES_langue.japonais') };
if (window.FS_MONDE) for (const k of window.FS_MONDE.ORDRE) { const M = window.FS_MONDE.LIGUES[k]; if (!LIGUES[k]) LIGUES[k] = { nom: M.nom, pays: M.pays, langue: k === 'BE3V' ? tt('commun.LIGUES_langue.neerlandais') : LANGUE[M.pays], niv: M.niv, nats: M.nats, clubs: [] }; LIGUES[k].clubs = M.clubs.filter(c => c[2] !== 'B').map(c => c[0]); LIGUES[k].nats = M.nats; }
const CLUBS = [
  { id: 'rouen', nom: 'FC Rouen 1899', court: 'Rouen', ville: 'Rouen', pays: 'fr', div: 'Ligue 3', T0: 58, budget: 3000, maxT: 0.7, prestige: 0.3, rivaux: ['SM Caen', 'Amiens SC', 'FC Versailles'], prestR: 0.4, feed: [['N', 0.65], ['L2', 0.35]],
    desc: tt('commun.CLUBS_desc.troisieme_division_francaise_zone') },
  { id: 'grenoble', nom: 'Grenoble Foot 38', court: 'Grenoble', ville: 'Grenoble', pays: 'fr', div: 'Ligue 2', T0: 64, budget: 6000, maxT: 2.5, prestige: 0.42, rivaux: ['FC Annecy', 'AS Saint-Étienne', 'Clermont Foot'], prestR: 0.5, feed: [['N', 0.3], ['L2', 0.5], ['BE', 0.2]],
    desc: tt('commun.CLUBS_desc.deuxieme_division_francaise_vise') },
  { id: 'famalicao', nom: 'FC Famalicão', court: 'Famalicão', ville: 'Famalicão', pays: 'pt', div: tt('commun.CLUBS_div.liga_portugal_milieu_tableau'), T0: 70, budget: 8000, maxT: 5, prestige: 0.5, rivaux: ['Vitória SC', 'SC Braga', 'Gil Vicente', 'Moreirense FC'], prestR: 0.68, feed: [['LP2', 0.4], ['LP', 0.4], ['BE', 0.2]],
    desc: tt('commun.CLUBS_desc.premiere_division_portugaise_club') },
  { id: 'lille', nom: 'LOSC Lille', court: 'Lille', ville: 'Lille', pays: 'fr', div: tt('commun.CLUBS_div.ligue_1_haut_tableau'), T0: 77, budget: 20000, maxT: 35, prestige: 0.72, rivaux: ['RC Lens', 'Olympique Lyonnais', 'AS Monaco'], prestR: 0.74, feed: [['L1', 0.3], ['BE', 0.3], ['NL', 0.2], ['LP', 0.2]],
    desc: tt('commun.CLUBS_desc.haut_tableau_ligue_1') },
  { id: 'liverpool', nom: 'Liverpool FC', court: 'Liverpool', ville: 'Liverpool', pays: 'en', div: 'Premier League', T0: 86, budget: 60000, maxT: 140, prestige: 0.97, rivaux: ['Manchester United', 'Manchester City', 'Arsenal', 'Everton'], prestR: 0.93, feed: [['PL', 0.3], ['LL', 0.2], ['BL', 0.2], ['NL', 0.15], ['LP', 0.15]],
    desc: tt('commun.CLUBS_desc.geant_europeen_gros_budget') }
];
const EXK = ['scout.EXIGS.temps_jeu', 'scout.EXIGS.club_proche_siens', 'scout.EXIGS.vrai_projet_jeu', 'scout.EXIGS.bon_salaire'];
const EXIGS = [
  tt.l('scout.EXIGS.temps_jeu'),
  tt.l('scout.EXIGS.club_proche_siens'),
  tt.l('scout.EXIGS.vrai_projet_jeu'),
  tt.l('scout.EXIGS.bon_salaire')
];

/* ---------- le temps : 46 semaines, de S1 (début juillet) à S46 (mi-mai) ----------
   On ne joue jour par jour que les deux mercatos ; le reste de la saison passe en accéléré, avec un résumé. */
const TREVES = [11, 15, 20, 38];
const FIN = 46 * 7; // lundi de S47, mi-mai : bilan
let FENETRES = [{ nom: tt('scout.FENETRES_nom.mercato_ete'), de: 0, a: 63 }, { nom: tt('scout.FENETRES_nom.mercato_hiver'), de: 182, a: 210 }];
const fenetre = d => FENETRES.find(f => d >= f.de && d < f.a);
// 14/12 : chaque championnat a ses dates de mercato (monde.js) ; le jour 0 du recruteur est le lundi 6 juillet, celui du monde le 1er juillet
const JOFF = 5;
function fixerFenetres() {
  const M = window.FS_MONDE, pays = G && G.club && G.club.pays;
  if (!M || !pays || !G.calV) { FENETRES = [{ nom: tt('scout.FENETRES_nom.mercato_ete'), de: 0, a: 63 }, { nom: tt('scout.FENETRES_nom.mercato_hiver'), de: 182, a: 210 }]; return; }
  FENETRES = M.fenetres(pays).map((f, i) => ({ nom: tt(i ? 'scout.FENETRES_nom.mercato_hiver' : 'scout.FENETRES_nom.mercato_ete'), de: Math.max(0, f.de - JOFF), a: f.a - JOFF, fin: f.fin, debut: f.debut }));
}
const HIV = () => FENETRES[1].de;
// 14/12 : plus de limite (décision de Jérome) : le recruteur enchaîne les saisons, comme le directeur sportif
const NB_SAISONS = Infinity;
const JN = [0, 1, 2, 3, 4, 5, 6].map(tt.jourC), JL = [0, 1, 2, 3, 4, 5, 6].map(tt.jourL);
const sem = d => Math.floor(d / 7) + 1;
const periode = s => { const d = (s - 1) * 7, f = fenetre(d); return f ? f.nom : d < HIV() ? tt('scout.periode.saison_accelere') : tt('scout.periode.fin_saison_accelere'); };
const DIST = { region: [tt('scout.DIST_region.region'), 80], pays: [tt('scout.DIST_pays.meme_pays'), 220], europe: [tt('scout.DIST_europe.etranger'), 450] };
const H = (a, b) => { let x = (Math.imul(a, 73856093) ^ Math.imul(b + 7, 19349663)) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return (x ^ (x >>> 16)) >>> 0; };
const quand = d => { const n = d - G.d; return n <= 0 ? (n === 0 ? tt('scout.quand.aujourd_hui') : tt('scout.quand.retard', { x: -n })) : tt('scout.quand.dans', { n, x: JL[d % 7], sem: sem(d) }); };
const mv = x => x < 1 ? tt.argent(R(x * 100) * 10, 'k') : x < 10 ? tt.argent(virg(x.toFixed(1)), 'M') : tt.argent(R(x), 'M');

/* ---------- âge : la question du rapport et la vérité ---------- */
const declin = a => [1, 2, 3].reduce((s, i) => s + 1.5 * Math.max(0, a + i - 29), 0) / 3;
const verite = J => J.age < 22 ? J.pot : J.age < 26 ? R(J.niveau + 0.7 * (J.pot - J.niveau)) : R(J.niveau - declin(J.age));
const tranche = a => a < 19 ? { q: tt('scout.tranche_q.quel_niveau_aura_sommet'), quand: tt('scout.tranche_quand.quand_aura_fini_progresser'), mot: tt('scout.tranche_mot.niveau_sommet'), ans: tt('scout.tranche_ans.cinq_ans_plus_tard') }
  : a < 22 ? { q: tt('scout.tranche_q.quel_niveau_aura_sommet'), quand: tt('scout.tranche_quand.dans_3_4_ans'), mot: tt('scout.tranche_mot.niveau_sommet'), ans: tt('scout.tranche_ans.quatre_ans_plus_tard') }
  : a < 26 ? { q: tt('scout.tranche_q.quel_niveau_aura_dans'), quand: tt('scout.tranche_quand.dans_deux_saisons'), mot: tt('scout.tranche_mot.niveau_dans_deux_saisons'), ans: tt('scout.tranche_ans.deux_saisons_plus_tard') }
  : { q: tt('scout.tranche_q.quel_niveau_tiendra_sur'), quand: tt('scout.tranche_quand.sur_trois_saisons_declin'), mot: tt('scout.tranche_mot.niveau_moyen_sur_trois'), ans: tt('scout.tranche_ans.trois_saisons_plus_tard') };

/* ---------- génération des joueurs ---------- */
let UID = 0, G = null, S = null;
const ALLP = {}, DS = {};
function feeder() { let r = rnd(); for (const [lg, p] of G.club.feed) { if ((r -= p) <= 0) return lg; } return G.club.feed[0][0]; }
const valeurNette = (niv, age) => 0.091 * Math.exp((niv + (age < 22 ? 5 : 0) - 50) / 6) * (age < 22 ? 1.3 : age >= 30 ? 0.5 : age >= 27 ? 0.8 : 1);
const valeur = J => Math.max(0.05, valeurNette(J.niveau, J.age) * (1 + gauss() * 0.15));
// o.qui : un joueur qui existe déjà dans le monde (proposé par son agent) : nom, club, âge, poste et niveau sont les siens
function genJoueur(o) {
  const Q = o.qui; if (Q) o = { ...o, lg: Q.lg, poste: o.poste, age: Q.age, voisin: 0 };
  // 18/12 : quota d'étrangers plein → plus aucun joueur hors quota proposé (sinon tout le travail est perdu à la signature)
  const L = LIGUES[o.lg], natsOk = quotaPlein() ? L.nats.filter(k => !estEtr({ nk: k })) : L.nats, nk = Q ? Q.nk : pick(natsOk.length ? natsOk : L.nats), N = NATS[nk], age = o.age,
    // 23/12 : quand on cherche un poste (o.voisin), une fois sur cinq c'est un joueur d'un autre poste qui sait aussi jouer là
    poste = Q ? Q.poste : o.voisin && rnd() < 0.2 ? pick(FS_MATCH.versP(o.poste)) || o.poste : o.poste;
  const [prenom, nomF] = Q ? [Q.prenom, Q.nomF] : FS_NOM_LIBRE(N, pick, G.nomsVus = G.nomsVus || {});
  let niv, gap = 0;
  if (age < 22) { gap = age < 19 ? 10 + rnd() * 12 : 4 + rnd() * 8; niv = o.cible - gap; }
  else if (age < 26) { gap = rnd() * 6; niv = o.cible - 0.7 * gap; }
  else niv = o.cible + declin(age);
  if (Q) { niv = Q.niv; gap = Math.max(0, Q.pot - Q.niv); }
  niv = clamp(niv, 38, 92);
  const v = {};
  for (const [k] of ATT) { const x = w(poste, k); v[k] = niv + (x === 3 ? 6 : x === 2 ? 2 : -9) + gauss() * 6; }
  const d0 = niv - niveau(v, poste);
  for (const [k] of ATT) v[k] = R(clamp(v[k] + d0, 20, 97));
  const nv = R(niveau(v, poste));
  const pot = age < 22 ? clamp(R(nv + gap), nv + 1, 97) : age < 26 ? R(nv + gap) : nv;
  const traits = [];
  if (rnd() < 0.5) traits.push(pick([tt('commun.genJoueur.costaud'), tt('commun.genJoueur.magicien'), tt('commun.genJoueur.renard_surfaces'), tt('commun.genJoueur.pied_magique'), tt('commun.genJoueur.guerrier'), tt('commun.genJoueur.maitre_airs'), tt('commun.genJoueur.capitaine'), tt('scout.genJoueur.se_transcende')]));
  if (rnd() < 0.4) { let t; do t = pick([tt('commun.TRAITS_Fragile.fragile'), tt('commun.TRAITS_Violent.violent'), tt('scout.genJoueur.febrile'), tt('scout.TRAITS_Maladroit.maladroit'), tt('scout.TRAITS_Irrgulier.irregulier'), tt('commun.TRAITS_Perso.perso')]); while (t === tt('scout.genJoueur.febrile') && traits.includes(tt('scout.genJoueur.se_transcende'))); traits.push(t); }
  const h = {};
  for (const [k] of HORS) h[k] = R(clamp(60 + gauss() * 16, 20, 95));
  if (traits.includes(tt('commun.TRAITS_Violent.violent'))) h.dis = Math.min(h.dis, 35);
  const r = rnd(), moral = r < 0.3 ? 'doute' : r < 0.38 ? 'deprime' : r < 0.5 ? 'confiance' : 'ok';
  const gaucher = rnd() < 0.3;
  const J = { nk, uid: ++UID, prenom, nom: `${prenom} ${nomF}`, age, poste, poste2: null, nat: N, lg: o.lg,
    club: Q ? Q.club : pick(L.clubs.filter(c => c !== G.club.nom)), v, h, pot, niveau: nv, traits, moral, pf: 1 + Math.floor(rnd() * 5), fort: gaucher ? 'gauche' : 'droit', faible: gaucher ? 'droit' : 'gauche',
    num: 2 + Math.floor(rnd() * 27), ville: pick(N.villes), exig: 0 };
  ficheSecrete(J);
  // 23/12 : ses autres postes (0 à 3), publics comme en vrai, écrits à côté du principal
  J.postes2 = Q ? Q.postes2.slice() : FS_MATCH.postes2('d' + J.uid, poste); if (Q) { J.mid = Q.mid; if (Q.ph) J.ph = Q.ph; }
  if (o.poste !== poste && !J.postes2.includes(o.poste)) J.postes2 = [o.poste, ...J.postes2].slice(0, 3);
  J.poste2 = J.postes2[0] || null;
  // la pépite : rare (un sur 28 parmi les 21 ans et moins, environ un joueur sur quarante en tout), un vrai potentiel
  // très au-dessus du titulaire du club, caché derrière un masque qui fait baisser ce que tout le monde voit (et donc sa cote)
  if (!Q && age <= 21 && G.eff[poste] && rnd() < 1 / 28) {
    const mq = pick(Object.keys(MASQUES));
    J.pep = { masque: mq };
    if (mq === 'moral') J.moral = 'deprime';
    if (mq === 'corps') { J.v.pui = clamp(J.v.pui - 12, 20, 97); J.v.vit = clamp(J.v.vit - 6, 20, 97); J.niveau = R(niveau(J.v, poste)); }
    if (mq === 'poste') { J.p2Cache = pick(POSTE2[poste].filter(p => !J.postes2.includes(p))) || POSTE2[poste][0]; J.postes2 = J.postes2.filter(p => p !== J.p2Cache); J.poste2 = J.p2Cache; } // son vrai poste reste caché : à découvrir au stade ou en entretien
    if (mq === 'contexte') J.ctx = 1;
    J.pot = clamp(G.eff[poste][0] + 12 + Math.floor(rnd() * 6), J.niveau + 10, 97);
  } else if (rnd() < 0.06) J.ctx = 1; // équipe faible, sans rien cacher
  J.profil = profilDe(J);
  J.dist = L.pays === G.club.pays ? (rnd() < 0.45 ? 'region' : 'pays') : 'europe';
  J.val = valeur(J);
  // les stats et le profil data : le même code que le DS (FS_COM)
  const st = FS_COM.stats(J, L.niv, rnd, gauss, { pd: J.pep && J.pep.masque === 'corps' ? 3 : 0 }), { m, b, pd } = st;
  Object.assign(J, { m, b, pd, dataStats: st.txt, dataT: st.tuiles, dataProf: FS_COM.profilData(J, 0.6, rnd) });
  J.stat = tt('scout.genJoueur_stat.matchs_dec_cote', { nom: LIGUES[o.lg].nom, m, b, pd, mv: mv(J.val) });
  ALLP[J.uid] = J;
  return J;
}
const titreP = p => tt('scout.titreP.ans', { nom: p.nom, age: p.age, poste: FS_COM.pc(p.poste), club: p.club });

/* ---------- la pépite : le masque et le geste qui la trahit ---------- */
const MASQUES = { poste: tt.l('scout.MASQUES_poste.mal_place'), moral: tt.l('scout.MASQUES_moral.moral_casse'), corps: tt.l('scout.MASQUES_corps.corps_retard'), contexte: tt.l('scout.MASQUES_contexte.mauvais_contexte') };
const ECLAIR = tt.l('scout.ECLAIR.controle_oriente_exterieur_elimine');
const MASQUE_NOTE = { poste: [tt('scout.MASQUE_NOTE_poste.quand_coach_fait_monter'), 'app'], moral: [tt('scout.MASQUE_NOTE_moral.tete_basse_puis_eclair'), 'dri'], corps: [tt('scout.MASQUE_NOTE_corps.plus_petit_terrain_mais'), 'sf'], contexte: [tt('scout.MASQUE_NOTE_contexte.appel_parfait_dans_dos'), 'app'] };
const cleDe = p => Object.entries(POIDS[p]).sort((a, b) => b[1] - a[1])[0][0];
function eclairs(K, vid) {
  const L = [], k = cleDe(K.poste);
  if (rnd() < (K.pep ? 0.65 : 0.06)) L.push({ k, ti: 3, eclair: 1, txt: pick(ECLAIR), tags: [[tt('scout.eclairs_tags.geste_rare'), 'pos']], apply: () => { S.obs[k].push(K.pep ? K.pot - 4 + gauss() * 4 : K.v[k] + 8); S.vuMatch.push(k); } });
  const m = K.pep ? K.pep.masque : !vid && rnd() < 0.05 ? pick(Object.keys(MASQUE_NOTE)) : null;
  if (m && (!K.pep || rnd() < 0.5)) { const [txt, kk] = MASQUE_NOTE[m]; L.push({ txt, tags: [[AN[kk] + ' ?', 'amb']], apply: () => {}, pic: 'oeil' }); }
  return L;
}

/* ---------- les matchs : un vrai calendrier par championnat ----------
   Chaque semaine, une journée : tous les clubs du championnat jouent entre eux (tableau « en cercle »),
   donc un club ne joue qu'un match par journée, contre un seul adversaire, le même pour tous ses joueurs.
   Parfois une journée en semaine (le mercredi). Rien pendant les trêves. */
const hs = t => { let x = 7; for (const c of t) x = (Math.imul(x, 31) + c.charCodeAt(0)) >>> 0; return x; };
const TOP = ['PL', 'LL', 'BL', 'L1', 'LP', 'NL'];
const CAL = {};
function calendrier(lg) {
  if (CAL[lg]) return CAL[lg];
  const L = LIGUES[lg], cl = L.clubs.slice(); if (cl.length % 2) cl.push(null); // nombre impair : un club au repos
  const n = cl.length, top = TOP.includes(lg), tours = [];
  const tour = r => { const rot = [cl[0], ...cl.slice(1).map((_, i) => cl[1 + ((i + r) % (n - 1))])], m = {};
    for (let i = 0; i < n / 2; i++) { const a = rot[i], b = rot[n - 1 - i]; if (!a || !b) continue; const dom = (r + i) % 2 === 0; m[a] = { adv: b, dom }; m[b] = { adv: a, dom: !dom }; }
    return m; };
  let r = 0, j = 0;
  for (let s = 1; s * 7 <= FIN + 7; s++) {
    if (TREVES.includes(s)) continue;
    if (s > 3 && hs(lg + s) % (top ? 3 : 6) === 0) tours.push({ s, jour: 2, r: r++, j: ++j, sem: 1 });
    tours.push({ s, jour: null, r: r++, j: s > 3 ? ++j : 0, sem: 0 });
  }
  return CAL[lg] = tours.map(t => ({ ...t, m: tour(t.r) }));
}
// 14/12 : les matchs de coupe (coupe nationale, coupes continentales) du monde : le mercredi de leur semaine
function coupeDe(club, d) {
  const W = G && G.monde, Mo = window.FS_MONDE; if (!W || !Mo || d % 7 !== 2) return null;
  const x = Mo.matchsCoupe(W, club, d - 2 + JOFF, d + 5 + JOFF)[0]; if (!x) return null;
  const dom = x.m.a === club;
  return { dom, adv: dom ? x.m.b : x.m.a, comp: `${x.C.nom} · ${x.T.nom}`, gros: x.C.type === 'cont' || x.T.n <= 8 };
}
function matchDe(J, d) {
  const s = sem(d), jd = d % 7;
  if (d >= FIN) return null;
  const L = LIGUES[J.lg], mk = (dom, ext, adv, jour, comp, gros) => jour !== jd ? null : { id: d, d, dom, ext, adv, comp, gros, cout: DIST[J.dist][1], lieu: DIST[J.dist][0], jours: 1 };
  const cp = J.club && coupeDe(J.club, d);
  if (cp) return mk(cp.dom ? J.club : cp.adv, cp.dom ? cp.adv : J.club, cp.adv, jd, cp.comp, cp.gros);
  if (TREVES.includes(s)) return null;
  let joue = false;
  for (const t of calendrier(J.lg)) {
    if (t.s !== s) continue;
    const x = t.m[J.club]; if (!x) continue;
    joue = true;
    const dom = x.dom ? J.club : x.adv, ext = x.dom ? x.adv : J.club, h = hs(dom + ext + s);
    const jour = t.jour != null ? t.jour : h % 2 ? 5 : 6; // samedi ou dimanche, le même pour les deux clubs
    const m = mk(dom, ext, x.adv, jour, s <= 3 ? tt('scout.match_amical') : tt('scout.matchDe_comp.journee', { nom: L.nom, j: tt.ord(t.j, 1), x: t.sem ? ` ${tt('scout.matchDe_comp.semaine')}` : '' }), s > 3 && (h >>> 9) % 7 === 0);
    if (m) return m;
  }
  if (joue) return null;
  // 13/12 : pas de match officiel cette semaine (club au repos, ou absent du calendrier après une montée/un transfert).
  // Règle de Jérome : une semaine sans match de temps en temps, jamais deux de suite → sinon un match amical.
  const officiel = x => x >= 1 && !TREVES.includes(x) && calendrier(J.lg).some(t => t.s === x && t.m[J.club]);
  if (s > 3 && officiel(s - 1) && officiel(s + 1)) return null;
  const autres = L.clubs.filter(c => c !== J.club); if (!autres.length) return null;
  const h = hs(J.club + s), adv = autres[h % autres.length], dom = h % 3 ? J.club : adv;
  return mk(dom, dom === J.club ? adv : J.club, adv, (h >>> 4) % 2 ? 5 : 6, tt('scout.match_amical'), false);
}

/* ---------- les demandes du club : beaucoup au mercato, peu mais longues en saison ---------- */
/* 24/12 (Jérome) : plus toutes d'un coup avant le mercato : une ou deux juste avant, puis une par une PENDANT, chacune avec sa raison (vente,
   blessure, coach, recrue qui déçoit). Deux avant et quatre pendant l'été, une avant et deux pendant l'hiver, toutes à rendre avant la fermeture.
   [été 1 / hiver 0, moment d'arrivée dans la fenêtre (0 = avant, à préparer), jours pour répondre] */
const DEM = [[1, 0, 14], [1, 0, 18], [1, 0.12, 16], [1, 0.32, 18], [1, 0.55, 16], [1, 0.84, 9], [0, 0, 12], [0, 0.08, 14], [0, 0.5, 13]];
const TYPES = {
  normal: [p => tt('scout.un_poste', { x: NOMPOSTE[p] }), [18, 31], 0],
  jeune: [p => tt('scout.TYPES_jeune.jeune_pour_avenir_20', { x: NOMPOSTE[p] }), [17, 20], 0],
  titulaire: [p => tt('scout.TYPES_titulaire.titulaire_tout_suite', { x: NOMPOSTE[p] }), [20, 29], -1],
  remplacant: [p => tt('scout.TYPES_remplacant.pour_rotation_cher', { x: NOMPOSTE[p] }), [22, 32], 1],
  perso: [p => tt('scout.perso.titre', { x: NOMPOSTE[p] }), [16, 36], 0],
  joker: [p => tt('cal.joker_titre', { x: NOMPOSTE[p] }), [24, 33], 0]
};
// 14/12 : le quota d'étrangers du club (hors UE en France, Espagne, Italie ; non-nationaux au Brésil, en Argentine, au Japon)
function quotaS() {
  const P = window.FS_MONDE && FS_MONDE.PAYS_C[G.club.pays]; if (!P || !P.quota) return null;
  if (!G.quota || G.quota.s !== G.saison) G.quota = { s: G.saison, q: P.quota, n: P.quota - (rnd() < 0.4 ? 0 : 1 + Math.floor(rnd() * 2)), qt: P.qt };
  return G.quota;
}
const estEtr = J => !!(window.FS_MONDE && G.club.pays && FS_MONDE.etranger(J.nk, G.club.pays));
const quotaPlein = () => { const q = quotaS(); return !!q && q.n >= q.q; };
// 18/12 : des pastilles discrètes, sans phrase (joker médical, quota)
const quotaTag = () => { const q = quotaS(); return q ? `<span class="tag ${q.n >= q.q ? 'gold' : 'gray'}">${tt('cal.quota_tag', { n: q.n, q: q.q, x: tt('cal.quota_' + q.qt) })}</span>` : ''; };
// 14/12 : le joker médical : hors mercato, un titulaire se blesse pour plusieurs mois ; le club a le droit de signer un joueur libre
const jokerOuvert = () => G.dossiers.some(D => D.dem.joker && (D.statut === 'ouvert' || D.statut === 'nouveau'));
// 09/12 : « Mes joueurs suivis » : un joueur repéré par soi-même devient une supervision à soi, sans échéance ni demande du club ;
// le rapport le propose au club (même sans besoin). Hors mercato, on le met de côté : la supervision s'ouvre au mercato suivant.
function suivrePerso(u, silencieux) {
  const J = ALLP[u];
  let D = G.dossiers.find(x => x.dem.perso && x.actifs.includes(u) && x.statut === 'ouvert');
  // 14/12 : hors mercato aussi (joueurs gardés pour le mercato), rangés par poste : un seul dossier perso par poste
  const Dp = !D && G.dossiers.find(x => x.dem.perso && x.dem.poste === J.poste && x.statut === 'ouvert');
  if (Dp) { Dp.prosp[u] = J; D = Dp; if (!D.actifs.includes(u)) D.actifs.push(u); D.ecartes = D.ecartes.filter(x => x !== u); if (!D.arch[u]) D.arch[u] = etatNeuf(D, J); }
  if (!D) {
    const id = (G.saison - 1) * 100 + 50 + G.dossiers.filter(x => x.dem.perso).length;
    D = { id, saison: G.saison, dem: { id, s: Math.floor(G.d / 7) + 1, ech: FIN, poste: J.poste, type: 'perso', perso: true }, titre: TYPES.perso[0](J.poste), cands: [], k: null, actifs: [], star: null, ecartes: [], arch: {}, arr: G.d, ech: FIN, statut: 'nouveau', prosp: { [u]: J }, liste: [], vu: {}, vuVid: {}, mq: {}, parti: {}, proposees: [], rival: pick(G.club.rivaux), vuArr: 1 };
    DS[id] = D; G.dossiers.push(D); ouvrirDossier(D, [u]);
  }
  if (G.deCote) G.deCote = G.deCote.filter(x => x !== u);
  if (!silencieux) aller('fiche', { D, u });
}
/* ---------- 14/12 : hors mercato, la saison se joue mois par mois ----------
   Une action par jour, comme au mercato (20/12 ; avant : 2 par semaine) ; le repérage et les appels ne comptent pas.
   On garde des joueurs pour le mercato ; à son ouverture, on voit ce qu'ils sont devenus. */
// 19/12 : les « Outils de test » sont cachés dans le jeu ; seulement avec #test (ou #capture, pour les robots) dans l'adresse
const OUTILS = /test|capture/.test(location.hash);
const moisK = d => G.saison + ':s' + sem(d);
const actFaites = () => (G.actM || {})[moisK(G.d)] || 0;
// 19/12 : dès que les demandes du club sont arrivées (avant le mercato), une action par jour, comme pendant le mercato
const preMercato = () => G.dossiers.some(D => !D.dem.perso && (D.statut === 'ouvert' || D.statut === 'nouveau'));
// 20/12 (Jérome) : toute l'année, UNE action par jour, comme pendant le mercato (chaque action finit la journée) ;
// « Match suivant » et « Mois suivant » restent pour avancer vite. Plus de quota par semaine.
const actRest = () => 99;
const phaseSaison = d => d < HIV() ? 1 : 2;
const prochainMercatoJ = d => d < FENETRES[0].de ? FENETRES[0].de : d < HIV() ? HIV() : FIN;
// le premier jour du mois suivant (jamais au-delà de l'ouverture du mercato ou de la fin de saison)
// 19/12 : on s'arrête toujours le jour où arrivent les demandes de l'hiver (quatre semaines avant l'ouverture), puis à l'ouverture
function debutMoisSuivant(d) { const m = dateDe(d).getMonth(), fut = G.demandes.filter(dm => !DS[dm.id] && jDem(dm) > d).map(dm => jDem(dm)), j0 = Math.min(...fut, !fut.some(x => x <= HIV()) && HIV() - AVANCE > d ? HIV() - AVANCE : 1e9); let x = d + 1; while (x < prochainMercatoJ(d) && x < j0 && dateDe(x).getMonth() === m) x++; return x; }
function sauterMois() {
  const cible = debutMoisSuivant(G.d);
  while (G.d < cible && G.d < FIN) { finJour('repos', 'repos'); if (G.dossiers.some(newsDue) || reponseDue() || G.demandes.some(dem => !DS[dem.id] && jDem(dem) <= G.d) || avanceDue()) break; }
  suite();
}
// 19/12 : hors mercato, « Match suivant » : droit au prochain jour où joue un de mes joueurs gardés (sinon le jour suivant)
function prochainMatchJ(d) { const us = ouverts().flatMap(D => D.actifs); for (let x = d + 1; x < prochainMercatoJ(d) && x < FIN; x++) if (us.some(u => ALLP[u] && matchDe(ALLP[u], x))) return x; return null; }
function sauterMatch() {
  const cible = prochainMatchJ(G.d);
  if (cible == null) { finJour('repos', 'repos'); suite(); return; }
  while (G.d < cible && G.d < FIN) { finJour('repos', 'repos'); if (G.dossiers.some(newsDue) || reponseDue() || G.demandes.some(dem => !DS[dem.id] && jDem(dem) <= G.d) || avanceDue()) break; }
  suite();
}
// le championnat de mon club (pour le calendrier de ses matchs)
function lgDuClub() { const pr = window.FS_CLUBS && FS_CLUBS.profil(G.club.nom); const lg = G.lgC && LIGUES[G.lgC] ? G.lgC : pr && LIGUES[pr.lg] ? pr.lg : G.club.feed[0][0]; return LIGUES[lg].clubs.includes(G.club.nom) ? lg : null; }
const matchClub = d => { const lg = lgDuClub(); return lg ? matchDe({ lg, club: G.club.nom, dist: 'region' }, d) : null; };
// les joueurs d'un adversaire à aller voir : trois par club, les mêmes toute la saison
function joueursAdv(club) {
  G.advJ = G.advJ || {}; const k = G.saison + ':' + club, lg = lgDuClub();
  if (!G.advJ[k] && lg) G.advJ[k] = shuffle(POSTES.slice()).slice(0, 3).map(po => { const J = genJoueur({ lg, poste: po, age: 19 + Math.floor(rnd() * 12), cible: G.eff[po][0] + gauss() * 6 }); J.club = club; return J.uid; });
  return (G.advJ[k] || []).filter(u => ALLP[u]);
}
// le repérage libre : les meilleurs joueurs d'un championnat de ma zone, par poste (renouvelés à chaque demi-saison)
const liguesZone = () => [...new Set([lgDuClub(), ...G.club.feed.map(f => f[0])].filter(lg => lg && LIGUES[lg]))];
function joueursRep(lg, po) {
  G.rep2 = G.rep2 || {}; const k = `${G.saison}:${phaseSaison(G.d)}:${lg}:${po}`;
  if (!G.rep2[k]) G.rep2[k] = Array.from({ length: 4 }, () => genJoueur({ lg, poste: po, age: 18 + Math.floor(rnd() * 14), cible: LIGUES[lg].niv + 3 + gauss() * 5 }).uid);
  return G.rep2[k].filter(u => ALLP[u]).sort((a, b) => FS_COM.scoreData(ALLP[b]) - FS_COM.scoreData(ALLP[a]));
}
// à l'ouverture du mercato : ce que sont devenus les joueurs gardés (même règle que le DS : FS_COM.evolGarde)
function ouvertureGardes() {
  const L = [];
  for (const D of G.dossiers.filter(x => x.dem.perso && x.statut === 'ouvert')) for (const u of D.actifs.slice()) {
    const J = ALLP[u], ev = FS_COM.evolGarde(J, J.val, rnd, gauss), avant = J.val;
    if (ev.parti) { const club = pick(LIGUES[J.lg].clubs.filter(c => c !== J.club && c !== G.club.nom)) || J.club; J.club = club; D.parti[u] = club; D.actifs = D.actifs.filter(x => x !== u); L.push({ J, parti: club, avant }); continue; }
    J.val = ev.val; L.push({ J, avant, D });
  }
  for (const D of G.dossiers.filter(x => x.dem.perso && x.statut === 'ouvert' && !x.actifs.length)) D.statut = 'abandon';
  return L;
}
const estPerso = u => G.dossiers.some(x => x.dem.perso && x.actifs.includes(u) && x.statut === 'ouvert') || (G.deCote || []).includes(u);
const persoDe = u => G.dossiers.find(x => x.dem.perso && x.actifs.includes(u) && x.statut === 'ouvert');
const mesSuivis = () => [...new Set([...G.dossiers.filter(x => x.dem.perso && x.statut === 'ouvert').flatMap(x => x.actifs), ...(G.deCote || [])])].filter(u => ALLP[u]);
function retirerPerso(u) { const D = persoDe(u); if (D) { D.actifs = D.actifs.filter(x => x !== u); if (!D.actifs.length) D.statut = 'abandon'; } if (G.deCote) G.deCote = G.deCote.filter(x => x !== u); }
// 18/12, resserré le 24/12 : les premières demandes arrivent un peu AVANT l'ouverture du mercato, pour le préparer (supervisions, entretiens, rapports
// tout de suite ; signatures seulement à l'ouverture). L'hiver : deux semaines avant. L'été : mi-mai, pendant la saison d'avant (sn = la saison qui
// vient ; part 'ete' = seulement les deux premières demandes d'été, 'reste' = toutes les autres et le joker).
const AVANCE = 14;
const jDem = dem => R((dem.s - 1) * 7); // le jour d'arrivée d'une demande
function genDemandes(o = {}) {
  const sn = o.sn || G.saison, part = o.part;
  const types = shuffle(['jeune', 'jeune', 'jeune', 'jeune', 'titulaire', 'titulaire', 'titulaire', 'remplacant', 'remplacant', 'remplacant', 'normal', 'normal', 'normal', 'normal', 'normal']);
  let prev = null;
  const RAIS = shuffle(['vente', 'vente', 'blesse', 'blesse', 'coach', 'coach']);
  return DEM.map(([ete, f, dl], i) => {
    const faibles = postesClub().sort((a, b) => (G.eff[a][0] + rnd() * 8) - (G.eff[b][0] + rnd() * 8)).filter(p => p !== prev);
    const poste = prev = faibles[Math.floor(rnd() * 4)];
    // 14/12 : calées sur les fenêtres du championnat du club (l'été du Brésil ouvre le 20 juillet, l'hiver dure jusqu'à fin mars…)
    const F = FENETRES[ete ? 0 : 1], L = F.a - F.de, tot = !f, raison = tot ? null : RAIS[i % RAIS.length];
    // l'hiver, la première demande arrive deux semaines avant l'ouverture ; l'été, celles d'avant sont créées par demandesEte()
    const j = tot ? (ete ? Math.max(0, F.de - AVANCE) : Math.max(F.de - AVANCE, FENETRES[0].a + 7)) : F.de + Math.min(L - 8, R(f * L + (rnd() - 0.5) * 4)), ech = Math.min(F.a, tot ? F.de + dl : j + dl);
    return { id: (sn - 1) * 100 + i + 1, s: j / 7 + 1, ech, poste, type: raison === 'vente' || raison === 'blesse' ? 'titulaire' : types[i], raison, impose: rnd() < 0.3, ete, tot: tot ? 1 : 0 };
  }).filter(d => !part || (part === 'ete') === !!(d.ete && d.tot)).concat(part !== 'ete' && G.calV && rnd() < 0.6 ? [(() => {
    // le joker médical : une fois par saison (souvent), en pleine saison, quinze jours pour trouver un joueur libre
    const p1 = [FENETRES[0].a + 21, FENETRES[1].de - 14], p2 = [FENETRES[1].a + 7, FIN - 35], P = rnd() < 0.6 && p1[1] > p1[0] ? p1 : p2;
    const d = P[0] + Math.floor(rnd() * Math.max(1, P[1] - P[0])), s = sem(d), poste = pick(postesClub());
    return { id: (sn - 1) * 100 + 20, s, ech: (s - 1) * 7 + 14, poste, type: 'joker', joker: true, impose: false };
  })()] : []);
}
// 14/12 : l'enveloppe d'une recherche, à la place du « Budget max » fixe. Le club la fixe à l'ouverture de la recherche,
// selon ce qui lui reste cette saison : ce qu'il a déjà dépensé sur mes rapports, les achats des autres recruteurs, les ventes.
// 19/12 : filet de sécurité : les demandes de l'hiver arrivent forcément (quatre semaines avant l'ouverture). Une demande dont le numéro
// est déjà pris par un autre dossier (ancienne partie, vieille sauvegarde) n'arrivait jamais : elle change de numéro ; s'il n'y en a aucune, le club en fait.
function hiverAssure() {
  const j0 = HIV() - AVANCE; if (G.d < j0 || G.d >= FENETRES[1].a || G.hivOk === G.saison) return; G.hivOk = G.saison;
  const base = (G.saison - 1) * 100, libre = id => { while (DS[id] || G.demandes.some(x => x.id === id)) id += 10; return id; };
  for (const d of G.demandes) if (DS[d.id] && DS[d.id].dem !== d && DS[d.id].dem.id === d.id && DS[d.id].saison !== G.saison) d.id = libre(d.id);
  if (G.demandes.some(d => !d.ete && !d.joker && d.id > base && d.id < base + 50)) return;
  for (const d of genDemandes({ part: 'reste' }).filter(x => !x.joker && !x.ete)) { d.id = libre(d.id); if (d.tot) d.s = Math.min(d.s, sem(G.d)); d.ech = Math.min(FENETRES[1].a, Math.max(d.ech, G.d + 8)); G.demandes.push(d); }
}
// les premières demandes de l'été qui vient, reçues une semaine avant la fin de la saison (mi-mai)
const avanceDue = () => G.d >= FIN - 8 && G.demAv !== G.saison;
function demandesEte() {
  G.demAv = G.saison;
  G.demEte = genDemandes({ sn: G.saison + 1, part: 'ete' });
  for (const dem of G.demEte) { const D = creerDossier({ ...dem }); D.prochaine = 1; D.saison = G.saison + 1; D.arr = G.d; D.ech = 364 + dem.ech; D.dem.ech = D.ech; } // jours comptés depuis le début de CETTE saison : la date affichée est juste
}
function budgetSaison() {
  if (!G.budS || G.budS.s !== G.saison) G.budS = { s: G.saison, autres: G.club.maxT * (0.1 + rnd() * 0.35), ventes: rnd() < 0.5 ? G.club.maxT * rnd() * 0.6 : 0 };
  return G.budS;
}
// 17/12 : ce qui reste vraiment au club cette saison (calculé au moment où l'on en a besoin, jamais figé)
function resteClub() {
  const b = budgetSaison(), mi = R(G.d / 7) < 26 ? 0 : 1;
  const depense = G.dossiers.filter(x => x.signe === 'nous' && x.saison === G.saison).reduce((a, x) => a + (x.prix || (x.sig && x.sig.prix) || 0) + (x.prix2 || 0), 0);
  return Math.max(G.club.maxT * 0.15, G.club.maxT * 1.2 + b.ventes - b.autres * (mi ? 1 : 0.6) - depense);
}
function envDe(dem) {
  if (!dem) return G.club.maxT;
  if (dem.perso) return Math.max(0.05, Math.round(resteClub() * 20) / 20);
  if (dem.env == null) {
    const reste = resteClub();
    const part = { titulaire: 0.85, normal: 0.6, joker: 0.6, remplacant: 0.45, jeune: 0.4, perso: 0.6 }[dem.type] || 0.6;
    dem.env = Math.max(0.05, Math.round(Math.min(G.club.maxT * 1.3, reste * part) * 20) / 20);
  }
  return dem.env;
}
const envJ = J => J && J.ds != null && DS[J.ds] ? envDe(DS[J.ds].dem) : S && S.dem ? envDe(S.dem) : G.club.maxT;
// la raison d'une demande reçue pendant le mercato : elle est VRAIE dans l'équipe (le titulaire vendu quitte le onze, le blessé ne joue plus)
const slotDe = p => placesXI().find(k => (k === 'GB' ? 'G' : k.replace(/\d/, '')) === p);
function appliquerRaison(dem) {
  slotsXI();
  const miens = mesRecrues(), prec = (G.statsRec || {})[G.saison - 1] || {};
  if (dem.raison === 'coach') { // une recrue de la saison dernière qui n'a presque pas joué : le coach en veut une autre
    const x = miens.find(y => { const v = prec[y.J.uid]; return v && v[7] && v[1] / (v[7] * 90) < 0.2 && postesClub().includes(posteRec(y.J)) && !(G.rateeVu || []).includes(y.J.uid); });
    if (x) { (G.rateeVu = G.rateeVu || []).push(x.J.uid); dem.raison = 'ratee'; dem.nom = x.J.nom; dem.u = x.J.uid; dem.poste = posteRec(x.J); }
    return;
  }
  const k = slotDe(dem.poste), nom = k && G.xi[k];
  if (!nom || miens.some(x => x.J.nom === nom) || absentXI(nom)) { dem.raison = 'coach'; return; }
  dem.nom = nom;
  if (dem.raison === 'blesse') { (G.absXI = G.absXI || {})[nom] = (G.saison - 1) * 364 + G.d + 90; return; }
  delete G.xi[k]; if (G.fatE) delete G.fatE.f['x' + k]; const [T, Rr] = G.eff[dem.poste]; G.eff[dem.poste] = [Math.min(T, Math.max(Rr + 2, T - 6)), Rr];
}
const absentXI = nom => ((G.absXI || {})[nom] || 0) > (G.saison - 1) * 364 + G.d;
const raisonHtml = D => D.dem.raison ? `<div class="cmc cmrow rais">${FS_COM.picto({ vente: 'transfert', blesse: 'pause', coach: 'sifflet', ratee: 'sifflet' }[D.dem.raison], 24)}<span>${esc(tt('scout.raison.' + D.dem.raison, { nom: D.dem.nom || '' }))}</span></div>` : '';
function creerDossier(dem) {
  if (dem.raison && !dem.raisonOk) { dem.raisonOk = 1; appliquerRaison(dem); }
  const [T, Rr] = G.eff[dem.poste], ty = TYPES[dem.type], env = envDe(dem);
  const centre = { jeune: T - 2, titulaire: T + 1, remplacant: Rr + 2, normal: T - 2, joker: T - 3 }[dem.type];
  // les noms proposés par le club doivent être prenables : un nom imposé tient dans le budget, la liste data à peine au-dessus au plus
  const cands = Array.from({ length: dem.impose ? 1 : 3 }, () => {
    let c, cib = centre + gauss() * 11, k = 0;
    const age = ty[1][0] + Math.floor(rnd() * (ty[1][1] - ty[1][0] + 1)), lg = feeder();
    do { c = genJoueur({ lg, poste: dem.poste, voisin: !dem.impose, age, cible: cib }); cib -= 2; } while (c.val > env * (dem.impose ? 1 : 1.1) && ++k < 25);
    return c;
  });
  const D = { id: dem.id, saison: G.saison, dem, titre: ty[0](dem.poste), cands, k: null, actifs: [], star: null, ecartes: [], arch: {}, arr: jDem(dem), ech: dem.ech, statut: 'nouveau', prosp: {}, liste: [], vu: {}, vuVid: {}, mq: {}, parti: {}, proposees: [], rival: pick(G.club.rivaux) };
  cands.forEach(c => { c.ds = D.id; D.prosp[c.uid] = c; });
  // joker médical : seulement des joueurs libres (sans club, une prime à la signature au lieu d'un transfert)
  if (dem.joker) for (const c of cands) { c.club = tt('cal.libre'); c.libre = true; c.val = Math.max(0.03, c.val * 0.1); }
  // 14/12 : mes joueurs gardés à ce poste entrent dans la demande, avec tout ce que je sais déjà d'eux
  // 18/12 : une demande reçue avant l'ouverture ne les prend qu'à l'ouverture (après « Tes joueurs gardés »)
  if (fenetre(G.d) || dem.joker) absorberGardes(D);
  // la course : un scout rival vise parfois le meilleur des noms proposés, et peut le faire signer avant ton rapport
  if (!dem.impose && rnd() < 0.4) { const u = cands.slice().sort((a, b) => verite(b) - verite(a))[0].uid; D.course = { u, d: D.arr + 6 + Math.floor(rnd() * 7), club: D.rival, su: 0, fini: 0 }; }
  if (rnd() < 0.2) D.attire = pick(cands).uid; // rumeur à impact : ce joueur rêve de notre club (signature plus facile)
  DS[D.id] = D; G.dossiers.push(D);
  if (dem.impose) ouvrirDossier(D, [cands[0].uid]);
  return D;
}
function absorberGardes(D) {
  const dem = D.dem; if (dem.impose || D.gardesPris) return; D.gardesPris = 1;
  for (const P of G.dossiers.filter(x => x.dem.perso && x.statut === 'ouvert')) for (const u of P.actifs.slice()) {
    const J = ALLP[u]; if (D.cands.includes(J) || !FS_COM.joueA(J, dem.poste)) continue;
    D.cands.push(J); D.prosp[u] = J; D.arch[u] = P.k && P.k.uid === u ? Object.fromEntries(ETAT.map(k => [k, P[k]])) : P.arch[u]; J.garde = 1;
    if (D.statut === 'ouvert' && !D.actifs.includes(u)) D.actifs.push(u);
    P.actifs = P.actifs.filter(x => x !== u); if (!P.actifs.length) P.statut = 'abandon';
  }
}
// une demande suit autant de candidats que le scout veut, tous au poste demandé et à égalité ; le rapport peut en recommander plusieurs
function ouvrirDossier(D, uids, star) {
  D.statut = 'ouvert'; D.reco = null; D.faitBase = 0; D.actifs = uids.slice(); D.star = star != null ? star : null;
  uids.forEach(u => { if (!D.arch[u]) D.arch[u] = etatNeuf(D, ALLP[u]); });
  focus(D, D.star != null ? D.star : uids[0]);
}
// ce que le scout sait d'un candidat : propre à chaque joueur
function etatNeuf(D, J) {
  const e = { obs: Object.fromEntries(ATT.map(a => [a[0], []])), prev: {}, vuMatch: [], hobs: Object.fromEntries(HORS.map(a => [a[0], []])), tr: {}, moralSu: false, moralSignes: 0, exig: false, poste2Su: false, piedVu: 0,
    trust: { joueur: 2.5, parents: 2.5, coach: 2.5, agent: 2.5 }, agSu: null, agPrix: null, vus: [], journal: [], secrets: {}, entretiens: [], potC: G.eff[J.poste][0], potM: 10, pot: null, faitVideo: 0, sens: {}, humeur: {}, scene: {}, carnet: [], rivInfo: null, inter: null, interU: null, vusI: [] };
  for (const [id, P] of Object.entries(PERS)) { const tops = [...new Set(P.q.map(q => q[2]))].filter(t => !['tpos', 'pitch', 'agint', 'poste', 'cache'].includes(t)); e.sens[id] = shuffle(tops).slice(0, 2); e.humeur[id] = (rnd() - 0.5) * 0.5; e.scene[id] = Math.floor(rnd() * SCENES[id].length); }
  if (J.nk !== LIGUES[J.lg].pays) e.scene.parents = 2; // famille restée au pays : en visio
  e.prefs = Object.fromEntries(Object.keys(PERS).map(id => [id, pick(['foot', 'perso', 'direct'])]));
  e.evt = Object.fromEntries(Object.keys(PERS).map(id => [id, pick(id === 'agent' ? EVTS_AG : EVTS)]));
  e.noms = { agent: J.agent || (J.agent = FS_AGENTS.pour('u' + J.uid, LIGUES[J.lg].pays, J.niveau + CAL_F)), soeur: pick(['Ama', 'Inès', 'Sofia', 'Lina', 'Maya']), frere: pick(['Tom', 'Malik', 'Joao', 'Elias', 'Sami']),
    coach: pick(['Bruno', 'Carlos', 'Didier', 'Pascal', 'Hélder', 'Marco']), ville: J.ville, prenom: J.prenom, pays: J.nat.pays, sel: J.nat.sel, desel: tt.langue !== 'fr' ? J.nat.sel : /^les /i.test(J.nat.sel) ? 'des ' + J.nat.sel.slice(4) : /^le /i.test(J.nat.sel) ? 'du ' + J.nat.sel.slice(3) : 'de ' + J.nat.sel, langue: LIGUES[J.lg].langue, club: J.club, div: LIGUES[J.lg].nom,
    age: J.age, rival: D.rival, nous: G.club.court, notreVille: G.club.ville };
  return e;
}
// charge l'état d'un candidat sur la demande (S.k, S.obs…) ; gratuit, ne change rien au jeu
function focus(D, u) {
  if (u == null || (D.k && D.k.uid === u) || D.statut === 'rendu' || D.statut === 'abandon') return;
  if (D.k) D.arch[D.k.uid] = Object.fromEntries(ETAT.map(k => [k, D[k]]));
  if (!D.arch[u]) D.arch[u] = etatNeuf(D, ALLP[u]);
  D.k = ALLP[u]; Object.assign(D, D.arch[u]);
}
function genPiste(D, o = {}) {
  const [T] = G.eff[D.dem.poste];
  const p = genJoueur({ lg: o.lg || feeder(), poste: o.poste || D.dem.poste, voisin: !o.poste, age: o.age || 17 + Math.floor(rnd() * 8), cible: o.cible || T - 3 + gauss() * 9, qui: o.qui });
  p.ds = D.id; D.prosp[p.uid] = p;
  return p;
}

const MORAL = { deprime: [tt('scout.MORAL_deprime.deprime'), -7], doute: [tt('commun.MORAL_doute.dans_doute'), -3], ok: [tt('scout.MORAL_ok.tout_va_bien'), 0], confiance: [tt('commun.MORAL_confiance.confiance'), 4] };
const HORS = [['ser', tt('scout.HORS.serieux')], ['dis', tt('scout.HORS.discipline')], ['hum', tt('scout.HORS.humilite')], ['amb', tt('scout.HORS.ambition')], ['ada', tt('scout.HORS.adaptation')], ['ent', tt('scout.HORS.entourage')]];
const HN = Object.fromEntries(HORS);
const TRAITS = {
  [tt('commun.genJoueur.costaud')]: { pos: 1, sign: [tt('scout.TRAITS_sign.passe_force_dans_1')], fx: { pui: 4, vit: 2 } },
  [tt('commun.genJoueur.magicien')]: { pos: 1, sign: tt.l('scout.TRAITS_sign.geste_fou_talonnade_ratee'), fx: { dri: 3 } },
  [tt('commun.genJoueur.renard_surfaces')]: { pos: 1, sign: [tt('scout.TRAITS_sign.encore_bon_endroit_dans')], fx: { fin: 4, app: 4 } },
  [tt('commun.genJoueur.pied_magique')]: { pos: 1, sign: tt.l('scout.TRAITS_sign.frappe_25_metres_barre'), fx: { fin: 2 } },
  [tt('commun.genJoueur.guerrier')]: { pos: 1, sign: [tt('scout.TRAITS_sign.harcele_porteur_recupere_ballon')], fx: { mar: 4, tac: 4 } },
  [tt('commun.genJoueur.maitre_airs')]: { pos: 1, sign: [tt('scout.TRAITS_sign.domine_tout_monde_tete')], fx: { tet: 6 } },
  [tt('commun.genJoueur.capitaine')]: { pos: 1, sign: [tt('scout.TRAITS_sign.rassemble_coequipiers_apres_but')], fx: {} },
  [tt('scout.genJoueur.se_transcende')]: { pos: 1, gros: 1, sign: [tt('scout.TRAITS_sign.dans_derby_partout_autre')], fx: {} },
  [tt('commun.TRAITS_Fragile.fragile')]: { pos: 0, sign: [tt('scout.TRAITS_sign.se_tient_cuisse_soigne')], fx: {}, val: -20 },
  [tt('commun.TRAITS_Violent.violent')]: { pos: 0, sign: tt.l('scout.TRAITS_sign.carton_jaune_pour_semelle'), fx: {} },
  [tt('scout.genJoueur.febrile')]: { pos: 0, gros: 1, sign: [tt('scout.TRAITS_sign.dans_derby_se_cache')], fx: {} },
  [tt('scout.TRAITS_Maladroit.maladroit')]: { pos: 0, sign: tt.l('scout.TRAITS_sign.rate_passe_cinq_metres'), fx: { fin: -4, pas: -4 } },
  [tt('scout.TRAITS_Irrgulier.irregulier')]: { pos: 0, sign: [tt('scout.TRAITS_sign.rien_voir_avec_autre')], fx: {} },
  [tt('commun.TRAITS_Perso.perso')]: { pos: 0, sign: tt.l('scout.TRAITS_sign.garde_ballon_alors_partenaire'), fx: { mar: -6, tac: -6 } }
};

/* ---------- textes des notes ---------- */
const TX = {
  vit: [tt.l('scout.TX_vit.rattrape_facilement_par_vis'), tt.l('scout.TX_vit.vitesse_correcte_sans_plus'), tt.l('scout.TX_vit.bon_demarrage_prend_dos'), tt.l('scout.TX_vit.laisse_lateral_sur_place')],
  end: [tt.l('scout.TX_end.crame_mains_sur_genoux'), tt.l('scout.TX_end.coup_moins_bien_marche'), tt.l('scout.TX_end.tient_rythme_fait_encore'), tt.l('scout.TX_end.encore_sprints_fond_aucun')],
  pui: [[tt('scout.TX_pui.bouscule_trop_court_physiquement')], [tt('scout.TX_pui.perd_duel_epaule_contre')], [tt('scout.TX_pui.tient_bien_sur_appuis')], [tt('scout.TX_pui.gagne_duel_defenseur_rebondit')]],
  dri: [tt.l('scout.TX_dri.perd_ballon_tente'), tt.l('scout.TX_dri.dribble_previsible_contre'), tt.l('scout.TX_dri.bon_dribble_dans_petit'), tt.l('scout.TX_dri.elimine_deux_joueurs_crochet')],
  pas: [tt.l('scout.TX_pas.passe_ratee_directement_touche'), tt.l('scout.TX_pas.passe_simple_juste'), tt.l('scout.TX_pas.centre_precis_second_poteau'), tt.l('scout.TX_pas.passe_lumineuse_entre_lignes')],
  fin: [tt.l('scout.TX_fin.seul_face_but_frappe'), tt.l('scout.TX_fin.frappe_sur_gardien'), tt.l('scout.TX_fin.frappe_croisee_belle_parade'), tt.l('scout.TX_fin.frappe_enroulee_pleine_lucarne')],
  tet: [[tt('scout.TX_tet.rate_completement_timing_aerien')], [tt('scout.TX_tet.tete_molle_sans_danger')], [tt('scout.TX_tet.bonne_tete_cadree')], [tt('scout.TX_tet.monte_plus_haut_tout')]],
  mar: [tt.l('scout.TX_mar.oublie_joueur_sur_centre'), tt.l('scout.TX_mar.laisse_trop_espace_vis'), tt.l('scout.TX_mar.bon_replacement_defensif'), tt.l('scout.TX_mar.suit_ailier_jusqu_bout')],
  tac: [tt.l('scout.TX_tac.tacle_rate_elimine'), tt.l('scout.TX_tac.tacle_retard_sans_faute'), [tt('scout.TX_tac.bon_tacle'), tt('scout.TX_tac.recupere_ballon_dans_pieds')], tt.l('scout.TX_tac.tacle_glisse_parfait_ballon')],
  vis: [[tt('scout.TX_vis.tete_baissee_voit_partenaire')], [tt('scout.TX_vis.joue_souvent_premier_choix')], [tt('scout.TX_vis.bonne_lecture_renverse_jeu')], [tt('scout.TX_vis.voit_appel_personne_vu')]],
  app: [tt.l('scout.TX_app.reste_plante_se_demarque'), tt.l('scout.TX_app.appel_classique_bien_suivi'), tt.l('scout.TX_app.appel_croise_bien_senti'), tt.l('scout.TX_app.appel_parfait_dans_dos')],
  sf: [[tt('scout.TX_sf.panique_sous_pression_ballon')], [tt('scout.TX_sf.peu_precipite_sous_pression')], [tt('scout.TX_sf.lucide_dans_surface')], [tt('scout.TX_sf.presse_par_trois_joueurs')]]
};
const TIER = ['faible', 'moyen', 'bon', tt('scout.TIER.tres_bon')];
const ECHO = ['vit', 'dri', 'app', 'fin', 'pas', 'end', 'mar', 'tac'];
const INCONNU = { lo: 20, hi: 90 };
// ce qu'on sait sans l'avoir vu : le niveau de son championnat (une fourchette resserrée, cohérente avec la division et le prix)
const aPriori = () => { const K = S && S.k, L = K && LIGUES[K.lg]; if (!L) return INCONNU; const parPrix = K.val ? 50 + 6 * Math.log(Math.max(0.05, K.val) / 0.091 / (K.age < 22 ? 1.3 : K.age >= 30 ? 0.5 : K.age >= 27 ? 0.8 : 1)) - (K.age < 22 ? 5 : 0) : L.niv; const n = clamp(0.4 * L.niv + 0.6 * parPrix, L.niv - 12, L.niv + 12); return { lo: R(n - 8), hi: R(n + 8) }; };
const tierOf = v => v < 55 ? 0 : v < 67 ? 1 : v < 78 ? 2 : 3;
// réponses par sujet, par niveau (bas / moyen / haut) et par personne (k : le joueur, p : la famille, c : l\'entraîneur)
const REP2 = {
  ser: [
    { k: 'scout.REP2_k.entrainement_honnetement_mon_truc',
      p: 'scout.REP2_p.matin_faut_tirer_lit',
      c: 'scout.REP2_c.entraine_comme_joue_quand' },
    { k: 'scout.REP2_k.fais_me_demande_ni',
      p: 'scout.REP2_p.serieux_enfin_comme_garcon',
      c: 'scout.REP2_c.fait_travail_ai_rien' },
    { k: 'scout.REP2_k.reste_apres_seance_pour',
      p: 'scout.REP2_p.meme_dimanche_va_courir',
      c: 'scout.REP2_c.premier_arrive_dernier_parti' }],
  dis: [
    { k: 'scout.REP2_k.si_arbitre_nul_lui',
      p: 'scout.REP2_p.sang_chaud_comme_pere',
      c: 'scout.REP2_c.retards_clash_avec_mon' },
    { k: 'scout.REP2_k.enerve_parfois_comme_tout',
      p: 'scout.REP2_p.rale_peu_mais_respecte',
      c: 'scout.REP2_c.quelques_cartons_rien_inquietant' },
    { k: 'scout.REP2_k.reponds_jamais_arbitre_mon',
      p: 'scout.REP2_p.jamais_mot_plus_haut',
      c: 'scout.REP2_c.irreprochable_jamais_probleme_trois' }],
  hum: [
    { k: 'scout.REP2_k.franchement_suis_deja_dessus',
      p: 'scout.REP2_p.depuis_premier_contrat_change',
      c: 'scout.REP2_c.depuis_signe_pro_se' },
    { k: 'scout.REP2_k.ai_encore_choses_apprendre',
      p: 'scout.REP2_p.tete_peu_pres_sur',
      c: 'scout.REP2_c.peu_ego_comme_beaucoup' },
    { k: 'scout.REP2_k.ai_encore_rien_fait',
      p: 'scout.REP2_p.donne_partie_salaire_ur',
      c: 'scout.REP2_c.tres_humble_ecoute_tout' }],
  amb: [
    { k: 'scout.REP2_k.ici_suis_bien_besoin',
      p: 'scout.REP2_p.serait_bien_ici_toute',
      c: 'scout.REP2_c.jouerait_ici_toute_carriere' },
    { k: 'scout.REP2_k.jouer_premiere_division_serait',
      p: 'scout.REP2_p.veut_monter_sans_bruler',
      c: 'scout.REP2_c.veut_monter_sans_bruler' },
    { k: 'scout.REP2_k.veux_ligue_champions_dans',
      p: 'scout.REP2_p.parle_ligue_champions_poster',
      c: 'scout.REP2_c.parle_ligue_champions' }],
  ada: [
    { k: 'scout.REP2_k.pays_me_manque_beaucoup',
      p: 'scout.REP2_p.mal_loin_appelle_grand',
      c: 'scout.REP2_c.reste_dans_coin_vestiaire' },
    { k: 'scout.REP2_k.ca_va_habitue',
      p: 'scout.REP2_p.fait_quelques_amis_ca',
      c: 'scout.REP2_c.fait_quelques_amis_ca' },
    { k: 'scout.REP2_k.ici_suis_chez_moi',
      p: 'scout.REP2_p.adapte_tout_suite_traduit',
      c: 'scout.REP2_c.adapte_tout_suite_fait' }],
  ent: [
    { k: 'scout.REP2_k.mon_agent_dit_faut',
      p: 'scout.REP2_p.appelle_tous_jours_veut',
      c: 'scout.REP2_c.agent_appelle_tout_monde' },
    { k: 'scout.REP2_k.decide_avec_ma_famille',
      p: 'scout.REP2_p.agent_negocie_dur_mais',
      c: 'scout.REP2_c.famille_presente_agent_fait' },
    { k: 'scout.REP2_k.mes_parents_veulent_juste',
      p: 'scout.REP2_p.nous_voulons_soit_heureux',
      c: 'scout.REP2_c.famille_saine_protege' }]
};
// parfois on esquive, même sans sujet sensible
const ESQUIVE = { k: 'scout.ESQUIVE_k.hmm_sais_trop_pourquoi', p: 'scout.ESQUIVE_p.difficile_dire_vous_savez', c: 'scout.ESQUIVE_c.ecoutez_prefere_juger_joueur' };
const remplir = t => t.replace(/\{(\w+)\}/g, (_, k) => S.noms[k] || k);
const htier = v => v < 45 ? 0 : v < 70 ? 1 : 2;
const QT = { D: [tt('scout.QT_D.directe'), tt('scout.QT_D.beaucoup_info_confiance_0'), 0.8, -0.5], I: [tt('scout.QT_I.indirecte'), 'info normale', 1, 0], A: [tt('scout.QT_A.attentionnee'), tt('scout.QT_A.moitie_info_confiance_0'), 1.6, 0.5], R: [tt('scout.QT_R.relance'), '', 0.7, -0.25] };
const moralFx = () => MORAL[S.k.moral][1];
function fourchette(k) {
  const o = S.obs[k];
  if (!o.length) return null;
  let m = o.reduce((a, b) => a + b, 0) / o.length;
  if (S.moralSu) m -= moralFx();
  let hw = Math.min(30, 1.3 * Math.sqrt(bruit() ** 2 + 25) / Math.sqrt(o.length));
  // ce qu'on sait déjà (division, prix) resserre l'estimation : elle reste cohérente avec eux (moyenne pondérée par la précision)
  const ap = aPriori(), c = (ap.lo + ap.hi) / 2, hp = 12;
  if (ap !== INCONNU) { m = (m / (hw * hw) + c / (hp * hp)) / (1 / (hw * hw) + 1 / (hp * hp)); hw = 1 / Math.sqrt(1 / (hw * hw) + 1 / (hp * hp)); }
  return { lo: clamp(R(m - hw), 1, 100), hi: clamp(R(m + hw), 1, 100), hw, n: o.length };
}
function fourchetteHors(k) {
  const o = S.hobs[k];
  if (!o.length) return null;
  let sw = 0, sv = 0;
  for (const x of o) { sw += 1 / (x.sd * x.sd); sv += x.v / (x.sd * x.sd); }
  const m = sv / sw, hw = Math.min(30, 1.3 / Math.sqrt(sw));
  return { lo: clamp(R(m - hw), 1, 100), hi: clamp(R(m + hw), 1, 100), hw, n: o.length };
}

/* ---------- affichage en étoiles : les notes sur 100 restent cachées ----------
   Échelle Club Mercato commune (FS_COM) : 15 paliers absolus, Bronze < Argent < Or, cinq étoiles toujours. */
const ETV = x => FS_COM.palier(x);
const etH = (lo, hi) => FS_COM.etoiles(lo, hi, hi != null && hi !== lo ? { deux: 1 } : {}); // joueur observé : deux groupes d'étoiles, minimum et maximum
const etA = (lo, hi) => FS_COM.etoiles(lo, hi); // hors match : même échelle
const etT = (lo, hi) => FS_COM.etTexte(lo, hi);
const certi = hw => hw > 15 ? [tt('commun.certi.flou'), 't-flou'] : hw > 8 ? [tt('scout.certi.correct'), tt('scout.certi.correct_2')] : hw > 5 ? [tt('commun.certi.solide'), tt('scout.certi.solide')] : [tt('scout.certi.sur'), 't-sur'];
const coul = hw => hw > 15 ? 'var(--grey)' : hw > 8 ? 'var(--amber)' : hw > 5 ? 'var(--lime)' : 'var(--cyan)';
function niveauFourchette(p) {
  let lo = 0, hi = 0, t = 0;
  // niveau au poste = moyenne pondérée des attributs ; les erreurs se compensent en partie (même échelle que les jauges et les étoiles)
  const ap = aPriori(); let c = 0, v = 0;
  for (const [k] of ATT) { const f = fourchette(k) || ap, wk = w(p, k); c += (f.lo + f.hi) / 2 * wk; v += Math.pow((f.hi - f.lo) / 2 * wk, 2); t += wk; }
  const hw = Math.max(3, Math.sqrt(v) / t * 1.6);
  return [R(c / t - hw), R(c / t + hw)];
}
function statutTrait(n) {
  const t = S.tr[n];
  if (!t) return null;
  const preuves = t.m.length + t.src.length;
  return preuves >= 2 || t.src.some(s => s >= 0.9) ? tt('scout.statutTrait.confirme') : 'possible';
}

/* ---------- entretiens : lieux, accroches, événements, signes, secrets ---------- */
const SCENES = {
  joueur: [
    { lieu: tt('scout.SCENES_lieu.cafe_pres_stade'), intro: tt('scout.SCENES_intro.arrive_survetement_club_ecouteurs'),
      acc: [[tt('scout.SCENES_acc.match_samedi_as_vecu'), 'foot'], [tt('scout.SCENES_acc.ca_va_famille_ca'), 'perso'], [tt('scout.SCENES_acc.vais_tourner_autour_pot'), 'direct']],
      rea: { good: tt('scout.SCENES_good.retire_ecouteurs_sourit_pour'), mid: tt('scout.SCENES_mid.hoche_tete_poli_sans'), bad: tt('scout.SCENES_bad.jette_vers_porte_cafe') } },
    { lieu: tt('scout.SCENES_lieu.parking_centre_entrainement'), intro: tt('scout.SCENES_intro.sort_voiture_sac_sport'),
      acc: [[tt('scout.SCENES_acc.ai_vu_fin_seance'), 'foot'], [tt('scout.SCENES_acc.salut_comment_vas_toi'), 'perso'], [tt('scout.SCENES_acc.bonjour_travaille_pour_voici'), 'direct']],
      rea: { good: tt('scout.SCENES_good.pose_sac_par_terre'), mid: tt('scout.SCENES_mid.regarde_montre_mais_reste'), bad: tt('scout.SCENES_bad.garde_main_sur_portiere') } },
    { lieu: tt('scout.SCENES_lieu.petit_restaurant_choisi'), intro: tt('scout.SCENES_intro.patron_appelle_par_prenom'),
      acc: [[tt('scout.SCENES_acc.championnat_serre_cette_annee'), 'foot'], [tt('scout.SCENES_acc.dehors_foot_te_plait'), 'perso'], [tt('scout.SCENES_acc.suis_parce_mon_club'), 'direct']],
      rea: { good: tt('scout.SCENES_good.rit_enfin_quelqu_parle'), mid: tt('scout.SCENES_mid.ecoute_mangeant_sans_rien'), bad: tt('scout.SCENES_bad.repose_fourchette_ah_encore') } }],
  parents: [
    { lieu: tt('scout.SCENES_lieu.chez_parents'), intro: tt('scout.SCENES_intro.mere_ouvre_sert_the'),
      acc: [[tt('scout.SCENES_acc.sur_photo_avait_deja'), 'perso'], [tt('scout.SCENES_acc.pense_quoi_match_monsieur'), 'foot'], [tt('scout.SCENES_acc.viens_vous_presenter_propose'), 'direct']],
      rea: { good: tt('scout.SCENES_good.pere_eteint_television_se'), mid: tt('scout.SCENES_mid.mere_sourit_poliment_pere'), bad: tt('scout.SCENES_bad.pere_soupire_encore_recruteur') } },
    { lieu: tt('scout.SCENES_lieu.tribune_match_petit_frere'), intro: tt('scout.SCENES_intro.ils_suivent_match_jeunes'),
      acc: [[tt('scout.SCENES_acc.se_debrouille_bien_joue'), 'perso'], [tt('scout.SCENES_acc.vous_trouvez_ils_jouent'), 'foot'], [tt('scout.SCENES_acc.voulais_vous_expliquer_propose'), 'direct']],
      rea: { good: tt('scout.SCENES_good.mere_range_telephone_se'), mid: tt('scout.SCENES_mid.pere_hoche_tete_sans'), bad: tt('scout.SCENES_bad.pour_petit_aujourd_hui') } },
    { lieu: tt('scout.SCENES_lieu.visio_dimanche_soir'), intro: tt('scout.SCENES_intro.image_saute_mere_se'),
      acc: [[tt('scout.SCENES_acc.bonsoir_tout_monde_va'), 'perso'], [tt('scout.SCENES_acc.ai_vu_jouer_samedi'), 'foot'], [tt('scout.SCENES_acc.parlons_franchement_aimerait_lui'), 'direct']],
      rea: { good: tt('scout.SCENES_good.pere_approche_chaise_vous'), mid: tt('scout.SCENES_mid.oui_oui_vous_entendez'), bad: tt('scout.SCENES_bad.mere_regarde_ailleurs_quelqu') } }],
  coach: [
    { lieu: tt('scout.SCENES_lieu.bord_terrain_entrainement'), intro: tt('scout.SCENES_intro.entraineur_te_serre_main'),
      acc: [[tt('scout.SCENES_acc.finissez_votre_seance_suis'), 'perso'], [tt('scout.SCENES_acc.cet_exercice_pour_travailler'), 'foot'], [tt('scout.SCENES_acc.viens_pour_vous_avez'), 'direct']],
      rea: { good: tt('scout.SCENES_good.siffle_fin_exercice_vient'), mid: tt('scout.SCENES_mid.ai_cinq_minutes'), bad: tt('scout.SCENES_bad.vous_voyez_bien_travaille') } },
    { lieu: tt('scout.SCENES_lieu.bureau_sous_tribune'), intro: tt('scout.SCENES_intro.piece_minuscule_feuilles_match'),
      acc: [[tt('scout.SCENES_acc.cette_photo_mur_montee'), 'perso'], [tt('scout.SCENES_acc.pourquoi_avoir_choisi_jouer'), 'foot'], [tt('scout.SCENES_acc.suis_recruteur_pour_voici'), 'direct']],
      rea: { good: tt('scout.SCENES_good.enfonce_dans_chaise_sourit'), mid: tt('scout.SCENES_mid.pousse_feuilles_match_pour'), bad: tt('scout.SCENES_bad.regarde_carte_sans_prendre') } },
    { lieu: tt('scout.SCENES_lieu.couloir_vestiaires_apres_defaite'), intro: tt('scout.SCENES_intro.traits_tires_voix_cassee'),
      acc: [[tt('scout.SCENES_acc.score_severe_vous_meritiez'), 'perso'], [tt('scout.SCENES_acc.match_bascule_sur_but'), 'foot'], [tt('scout.SCENES_acc.vous_retiens_longtemps_viens'), 'direct']],
      rea: { good: tt('scout.SCENES_good.souffle_merci_venez_sera'), mid: tt('scout.SCENES_mid.oui_bon_allez'), bad: tt('scout.SCENES_bad.vous_avez_choisi_votre') } }]
};
SCENES.agent = [
  { lieu: tt('scout.agent_lieu.salon_grand_hotel'), intro: tt('scout.agent_intro.attend_dans_fauteuil_cuir'),
    acc: [[tt('scout.agent_acc.vous_avez_vu_samedi'), 'foot'], [tt('scout.agent_acc.vous_suivez_depuis_longtemps'), 'perso'], [tt('scout.agent_acc.viens_pour_interesse'), 'direct']],
    rea: { good: tt('scout.agent_good.pose_telephones_ecran_contre'), mid: tt('scout.agent_mid.sourit_poli_regarde_montre'), bad: tt('scout.agent_bad.decroche_appel_avant_te') } },
  { lieu: tt('scout.agent_lieu.appel_video_entre_deux'), intro: tt('scout.agent_intro.marche_dans_rue_bruyante'),
    acc: [[tt('scout.agent_acc.championnat_vous_suivez_pres'), 'foot'], [tt('scout.agent_acc.vous_etes_toujours_entre'), 'perso'], [tt('scout.agent_acc.vais_droit_but_pense'), 'direct']],
    rea: { good: tt('scout.agent_good.arrete_assoit_sur_banc'), mid: tt('scout.agent_mid.oui_oui_allez'), bad: tt('scout.agent_bad.envoyez_moi_mail_sera') } },
  { lieu: tt('scout.agent_lieu.tribune_presidentielle_match'), intro: tt('scout.agent_intro.serre_mains_tous_rangs'),
    acc: [[tt('scout.agent_acc.joue_bien_soir_vous'), 'foot'], [tt('scout.agent_acc.vous_connaissez_tout_monde'), 'perso'], [tt('scout.agent_acc.suis_par_hasard_suit'), 'direct']],
    rea: { good: tt('scout.agent_good.rit_baisse_voix_vous'), mid: tt('scout.agent_mid.hoche_tete_sans_quitter'), bad: tt('scout.agent_bad.te_tourne_moitie_dos') } }];
// une petite scène qui change l'humeur, sans chiffre
const EVTS_AG = [[tt('scout.EVTS_AG.telephones_sonne_sans_arret'), -0.15], [tt('scout.EVTS_AG.commande_pour_toi_sans'), 0.15], [tt('scout.EVTS_AG.autre_agent_passe_lui'), -0.1], ['', 0], ['', 0]];
const EVTS = [[tt('scout.EVTS.telephone_vibre_sur_ecran'), -0.25], [tt('scout.EVTS.petite_ur_passe_salue'), 0.25],
  [tt('scout.EVTS.dehors_pleut_cordes_tout'), -0.15], [tt('scout.EVTS.supporter_vient_demander_selfie'), 0.15],
  [tt('scout.EVTS.journal_traine_ouvert_sur'), -0.1], ['', 0], ['', 0], ['', 0]];
// ce qu'on confie à un scout en qui on a confiance (confiance 3,5 ou plus à la fin)
// 24/12 : une confidence n'est possible que si elle dit vrai : elle découle de la fiche secrète du joueur (envie, moral, corps), de son club ou d'une vraie offre
const ENVIE = { banc: 0, siens: 1, projet: 2, argent: 3 };
const offreDe = () => S.course && !S.course.fini && S.course.u === S.k.uid;
// un club qui doit vendre : le même fait pour tous ceux qui en parlent, toute la saison
const clubVend = () => FS_COM.hashF('vend', S.k.club, G.saison) < 0.4;
const confie = (cle, info, si, plus) => () => si() ? { txt: tt('scout.SECRETS_txt.' + cle), info: tt('scout.SECRETS_info.' + info, { x: EXIGS[S.k.exig][0] }), atout: 1, ...plus } : null;
const envie = (cle, e) => confie(cle, 'sait_envie', () => S.k.exig === ENVIE[e], { fx: () => { S.exig = true; } });
const estFragile = () => S.k.traits.includes(tt('commun.TRAITS_Fragile.fragile'));
const vuFragile = { atout: 0, fx: () => noterTrait(tt('commun.TRAITS_Fragile.fragile'), 1) };
const SECRETS = {
  joueur: [envie('j_banc', 'banc'), envie('j_siens', 'siens'), envie('j_projet', 'projet'), envie('j_argent', 'argent'),
    confie('partant_ajoute_voix_basse', 'atout_pour_moment_signer', () => S.k.exig === ENVIE.siens && S.k.age >= 19 && !(S.inter || []).some(x => x.id === 'epouse')),
    confie('entre_nous_appele_mais', 'atout_hesite_sur_offre', () => offreDe() && S.k.exig === ENVIE.projet),
    confie('j_rival_salaire', 'atout_hesite_sur_offre', () => offreDe() && S.k.exig !== ENVIE.argent),
    confie('j_corps', 'trait_confirme_fragile', estFragile, vuFragile)],
  parents: [envie('p_banc', 'banc'), envie('p_loin', 'siens'), envie('p_projet', 'projet'), envie('p_argent', 'argent'),
    confie('sur_porte_mere_avoue', 'connais_offre_club_pourra', offreDe),
    confie('p_rival_peur', 'connais_offre_club_pourra', offreDe),
    confie('veut_reste_serieux_si', 'atout_famille_veut_club', () => S.k.age <= 22 && S.k.h.ser < 70)],
  coach: [envie('c_banc', 'banc'), envie('c_siens', 'siens'), envie('c_projet', 'projet'), envie('c_argent', 'argent'),
    confie('entre_nous_ete_opere', 'trait_confirme_fragile', estFragile, vuFragile),
    confie('entre_nous_doit_vendre', 'atout_besoin_argent', clubVend, { vend: 1 }),
    confie('c_president', 'atout_besoin_argent', clubVend),
    confie('c_tete', 'atout_pour_moment_signer', () => S.k.moral === 'doute')],
  agent: [envie('a_banc', 'banc'), envie('a_siens', 'siens'), envie('a_argent', 'argent'),
    confie('vais_etre_franc_votre', 'atout_agent_penche_pour', () => S.k.exig === ENVIE.projet),
    confie('te_raccompagnant_glisse_entre', 'atout_besoin_argent', clubVend, { vend: 1 }),
    confie('a_rival_flou', 'atout_hesite_sur_offre', offreDe),
    confie('a_dette', 'atout_besoin_argent', clubVend)]
};
/* 24/12 : la FICHE SECRÈTE d'un joueur = son envie (exig), son moral, son caractère (h), son corps (Fragile). Tout ce que disent le joueur, son agent,
   ses proches et son entraîneur en découle. Ici, les morceaux de la fiche vont ensemble : un déraciné n'est pas heureux, un ambitieux ne reste pas près de chez lui… */
function ficheSecrete(J) {
  const h = J.h, L = [2.5, h.ada < 45 ? 5 : h.ada < 70 && h.amb < 70 ? 1.5 : 0, h.amb < 45 ? 0.5 : h.amb < 70 ? 2 : 3.5, h.ent < 45 ? 4 : h.ent < 70 ? 2 : 0];
  let x = rnd() * L.reduce((a, b) => a + b); J.exig = 0; while (x >= L[J.exig] && J.exig < 3) x -= L[J.exig++];
  if (h.ada < 45 && (J.moral === 'ok' || J.moral === 'confiance')) { if (rnd() < 0.5) J.moral = 'doute'; else { h.ada = 46 + Math.floor(rnd() * 12); if (J.exig === 1 && h.amb >= 70) J.exig = 0; } }
  return J;
}
const titrePers = (pid, K) => pid === 'agent' ? tt('scout.titrePers.agent', { agent: S.noms.agent }) : pid === 'joueur' ? tt('scout.titrePers.lui_meme', { prenom: K.prenom }) : pid === 'parents' ? (K.age < 24 ? tt('scout.titrePers.parents') : tt('scout.titrePers.famille')) : K.age < 20 ? tt('scout.titrePers.entraineur_jeunes') : tt('scout.titrePers.entraineur');
const PK = { joueur: 'k', parents: 'p', coach: 'c', agent: 'c' };
const PERS = {
  joueur: { fiab: 0.6, biais: tt('scout.PERS_biais.minimise_defauts'), moi: 1,
    q: [['D', 'scout.PERS_q.te_vois_ou_dans', 'amb'], ['I', 'scout.PERS_q.comment_se_passent_entrainements', 'ser'], ['A', 'scout.PERS_q.te_sens_bien_ici', 'moral'], ['D', 'scout.PERS_q.te_faut_pour_signer', 'exig'], ['I', 'scout.PERS_q.coach_te_parle_souvent', 'hum'], ['A', 'scout.PERS_q.famille_te_soutient_dans', 'ent'], ['D', 'scout.PERS_q.as_deja_eu_blessures', 'fragile'], ['I', 'scout.PERS_q.ca_arrive_enerver_sur', 'dis'], ['A', 'scout.PERS_q.es_fait_amis_club', 'ada']] },
  parents: { fiab: 0.7, biais: tt('scout.PERS_biais.cachent_blessure_1_fois'), moi: 0,
    q: [['A', 'scout.PERS_q.comment_va_moment', 'moral'], ['I', 'ent.pq.serieux', 'ser'], ['D', 'ent.pq.contrats', 'ent'], ['A', 'scout.PERS_q.compte_pour_vous_dans', 'exig'], ['I', 'ent.pq.calme', 'dis'], ['D', 'scout.PERS_q.se_blesse_souvent', 'fragile'], ['I', 'scout.PERS_q.tete_sur_epaules', 'hum'], ['A', 'scout.PERS_q.bien_habitue', 'ada'], ['A', 'scout.PERS_q.beaucoup_change_ces_derniers', 'cache']] },
  coach: { fiab: 0.8, biais: tt('scout.PERS_biais.information_depassee_3_fois'), moi: 0,
    q: [['D', 'scout.PERS_q.quel_vrai_point_faible', 'tneg'], ['I', 'scout.PERS_q.bosse_entrainement', 'ser'], ['I', 'scout.PERS_q.peut_jouer_autre_poste', 'poste'], ['A', 'scout.PERS_q.rend_unique', 'tpos'], ['D', 'scout.PERS_q.deja_pose_probleme', 'dis'], ['I', 'ent.pq.tete', 'hum'], ['A', 'scout.PERS_q.reve_quoi_garcon', 'amb'], ['I', 'scout.PERS_q.autres_voient_chez_lui', 'cache']] },
  // l'agent vend son joueur : il en dit beaucoup, pas toujours vrai ; ce qu'on apprend sert à la négociation
  agent: { fiab: 0.4, biais: tt('scout.PERS_biais.vend_joueur_peut_enfumer'), moi: 0,
    q: [['I', 'scout.PERS_q.vous_attendez_transfert_vous', 'agint'], ['D', 'scout.PERS_q.autres_clubs_sont_vraiment', 'autres'], ['I', 'scout.PERS_q.vous_avez_prix_tete', 'prix'], ['D', 'scout.PERS_q.combien_vous_prenez_vous', 'commission'], ['A', 'scout.PERS_q.quelque_chose_devrais_savoir', 'agcache'], ['I', 'scout.PERS_q.rend_meilleur_autres', 'pitch'], ['A', 'scout.PERS_q.veut_vraiment_quoi', 'agexig'], ['I', 'scout.PERS_q.reve_quoi_garcon', 'amb']] }
};
// chaque agent a sa nature, la même toute la partie : gourmand ou non, franc ou non
const agentDe = nom => FS_AGENTS.agent(nom); // son caractère, le même partout (js/agents.js)
const NEGT = [tt('commun.TRAITS_Fragile.fragile'), tt('commun.TRAITS_Violent.violent'), tt('scout.genJoueur.febrile'), tt('scout.TRAITS_Maladroit.maladroit'), tt('scout.TRAITS_Irrgulier.irregulier'), tt('commun.TRAITS_Perso.perso')];
// parler à l'agent ne compte pas comme parler au joueur ou à son entourage
const aParle = e => e.entretiens.some(p => p !== 'agent');
/* ---------- les interlocuteurs d'un joueur : toujours lui, son entraîneur, son agent (presque toujours), puis trois proches qui varient ----------
   Chacun a un visage et un caractère. Le caractère se devine dès la première ligne et décide de ce qui marche :
   une même question ne fait pas le même effet sur un père protecteur et sur un capitaine qui va droit au but. */
const ROLES_I = {
  joueur: { base: 'joueur', cat: 'joueur' }, coach: { base: 'coach', cat: 'foot', face: 'staff' }, agent: { base: 'agent', cat: 'agent', face: 'agents' },
  pere: { base: 'parents', cat: 'famille', face: 'peres' }, mere: { base: 'parents', cat: 'famille', face: 'meres', f: 1 },
  soeur: { base: 'parents', cat: 'famille', face: 'femmes', f: 1 }, frere: { base: 'parents', cat: 'famille', face: 'copains' },
  epouse: { base: 'parents', cat: 'famille', face: 'femmes', f: 1 }, ami: { base: 'parents', cat: 'famille', face: 'copains' }, coequipier: { base: 'coach', cat: 'foot', face: 'copains' },
  formateur: { base: 'coach', cat: 'foot', face: 'staff' }, capitaine: { base: 'coach', cat: 'foot', face: 'copains' }, kine: { base: 'coach', cat: 'foot', face: 'staff' }
};
// 13/12 : une agente a un prénom féminin et un visage féminin (et un agent, l'inverse)
const PRENOMS_F = { as: ['Yuko', 'Keiko', 'Naomi', 'Haruka', 'Emi', 'Akiko', 'Mayumi', 'Sakura'], kr: ['Ji-yeon', 'Min-ji', 'Soo-jin', 'Eun-ji', 'Hye-jin', 'Seo-yeon'], med: ['Lucía', 'Carmen', 'Giulia', 'Francesca', 'Inês', 'Rosa', 'Elif', 'Ayşe', 'Valeria', 'Sofía'], eu: ['Sophie', 'Nathalie', 'Isabelle', 'Sandrine', 'Céline', 'Laura', 'Julie', 'Camille', 'Elena', 'Marta'], mag: ['Fatima', 'Nadia', 'Samira', 'Leïla', 'Karima', 'Yasmina', 'Amina', 'Salma'], afr: ['Aminata', 'Fatou', 'Awa', 'Mariama', 'Aïssatou', 'Grace', 'Esther', 'Ramatou'], br: ['Ana', 'Juliana', 'Fernanda', 'Camila', 'Larissa', 'Mariana', 'Patrícia', 'Renata'] };
const PRENOMS_H = { as: ['Hiroshi', 'Takeshi', 'Kenji', 'Masato', 'Yoshio', 'Akira'], kr: ['Jae-ho', 'Sung-min', 'Dong-hyun', 'Young-soo', 'Kwang-ho'], med: ['Antonio', 'Giuseppe', 'Rui', 'Javier', 'Mehmet', 'Diego', 'Nikos'], eu: ['Philippe', 'Thierry', 'Laurent', 'Pascal', 'Marco', 'Jorge', 'Stefan', 'Luca'], mag: ['Rachid', 'Mustapha', 'Karim', 'Mehdi', 'Youssef', 'Hamid'], afr: ['Mamadou', 'Ousmane', 'Ibrahim', 'Joseph', 'Emmanuel', 'Moussa'], br: ['Carlos', 'Paulo', 'Marcos', 'Roberto', 'Sérgio', 'Fábio'] };
const CARAC = { joueur: ['bavard', 'chaleureux', 'presse', 'fier', 'blagueur', 'reserve'], coach: ['presse', 'cash', 'fier', 'chaleureux', 'blagueur'], pere: ['protecteur', 'mefiant', 'fier', 'cash'], mere: ['protecteur', 'chaleureux', 'bavard'], soeur: ['bavard', 'chaleureux', 'cash', 'reserve'], frere: ['bavard', 'chaleureux', 'cash', 'fier', 'blagueur'], epouse: ['protecteur', 'mefiant', 'chaleureux'], ami: ['bavard', 'blagueur', 'cash', 'mefiant'], coequipier: ['bavard', 'chaleureux', 'cash', 'blagueur'], formateur: ['fier', 'bavard', 'chaleureux'], capitaine: ['cash', 'fier', 'bavard'], kine: ['mefiant', 'bavard', 'presse', 'reserve'] };
// ce que chaque caractère aime en ouverture, ce qui le braque, et l'effet des types de question (D directe, I indirecte, A attentionnée)
const PERSO_I = {
  mefiant: { aime: 'foot', deteste: 'direct', q: { D: -0.3, A: 0.1 }, bloque: 0.85 },
  bavard: { aime: 'perso', deteste: null, q: { I: 0.3 }, bloque: 0.3 },
  fier: { aime: 'foot', deteste: 'direct', q: {}, bloque: 0.6 },
  protecteur: { aime: 'perso', deteste: 'direct', q: { D: -0.3, A: 0.2 }, bloque: 0.7 },
  presse: { aime: 'direct', deteste: 'perso', q: { D: 0.5, A: -0.7 }, bloque: 0.6, max: 2 },
  chaleureux: { aime: 'perso', deteste: 'direct', q: { D: 0.15, I: 0.15, A: 0.15 }, bloque: 0.5 },
  cash: { aime: 'direct', deteste: 'perso', q: { D: 0.6, A: -0.6 }, bloque: 0.5 },
  blagueur: { aime: 'perso', deteste: null, q: { I: 0.2, D: -0.1 }, bloque: 0.35 },
  reserve: { aime: 'foot', deteste: 'direct', q: { D: -0.2, I: 0.1 }, bloque: 0.75, max: 3 }
};
// 09/12 : des phrases qui ne se répètent pas d'un entretien à l'autre (on écarte les 80 dernières vues)
const pickV = k => { const L = tt.l(k), U = G.vuPh || (G.vuPh = []), f = L.filter(x => !U.includes(x)), x = pick(f.length ? f : L); U.push(x); if (U.length > 80) U.shift(); return x; };
// 23/12 : dans un même entretien, jamais deux fois la même phrase (DITS = ce qui y a déjà été dit)
let DITS = new Set();
// 24/12 : un joueur qui parle déjà la langue du pays où il joue ne l'apprend pas, et le pays ne lui manque pas
const FRANCOS = ['sn', 'ci', 'ma', 'cm', 'ml', 'dz', 'tn', 'gn', 'bf', 'bj', 'cd', 'cg', 'ga', 'tg', 'ht', 'lu', 'mg'];
const parleLangue = K => { const L = LIGUES[K.lg]; return K.nk === L.pays || Object.values(LIGUES).some(x => x.pays === K.nk && x.langue === L.langue) || (FRANCOS.includes(K.nk) && L.langue === LIGUES.L1.langue); };
const lignesDe = k => { const L = tt.l(k); if (!S || !S.k || !S.k.lg || !/^scout\.REP2_.\.(adapte_tout|fait_quelques|reste_dans|ici_suis|pays_me)/.test(k) || !parleLangue(S.k)) return L; const M = L.filter((x, i) => !x.includes('{langue}') && !(i === 0 && /traduit|pays_me|reste_dans/.test(k))); return M.length ? M : L; };
const dire = k => { const L = lignesDe(k), U = G.vuPh || (G.vuPh = []), n = L.filter(x => !DITS.has(x)), f = n.filter(x => !U.includes(x)); if (!n.length) return null; const x = pick(f.length ? f : n); U.push(x); if (U.length > 80) U.shift(); DITS.add(x); return x; };
// le sujet dont parle vraiment une question de situation : on ne pose pas deux questions sur la même chose
const SUJET_DE = { pere: 'exig', vraiexig: 'exig', boite: 'fragile', infirmerie: 'fragile', malpays: 'ada', caprice: 'hum', voix: 'amb' };
const FAIBLESSES = ['tneg', 'fragile', 'dis', 'ser', 'boite', 'infirmerie', 'caprice'], ARGENT = ['ent', 'exig', 'prix', 'commission', 'pere'];
// les questions propres à chaque rôle : [type, sujet] (le texte est dans textes/<langue>.js, ent.q.<rôle>)
const QROLE = { pere: [['D', 'ent'], ['I', 'dis'], ['A', 'moral'], ['I', 'ser'], ['I', 'amb'], ['A', 'ada'], ['D', 'hum']], mere: [['A', 'moral'], ['A', 'ada'], ['I', 'hum'], ['D', 'ent'], ['I', 'dis'], ['I', 'amb'], ['I', 'ser']], soeur: [['I', 'amb'], ['A', 'hum'], ['A', 'moral'], ['I', 'ent'], ['D', 'dis'], ['A', 'ada'], ['I', 'ser']], frere: [['I', 'amb'], ['D', 'ser'], ['A', 'moral'], ['I', 'hum'], ['D', 'ent'], ['I', 'dis'], ['A', 'ada']], epouse: [['D', 'ada'], ['A', 'moral'], ['I', 'ser'], ['I', 'ent'], ['I', 'hum'], ['D', 'dis'], ['I', 'amb']], coequipier: [['I', 'hum'], ['D', 'ser'], ['I', 'amb'], ['A', 'ada'], ['D', 'dis'], ['I', 'ent'], ['A', 'moral']], formateur: [['I', 'ser'], ['A', 'tpos'], ['I', 'dis'], ['D', 'hum'], ['A', 'ada'], ['I', 'amb'], ['D', 'ent']], capitaine: [['I', 'dis'], ['D', 'amb'], ['I', 'ser'], ['I', 'hum'], ['A', 'ada'], ['D', 'ser'], ['A', 'moral']], kine: [['D', 'fragile'], ['I', 'fragile'], ['I', 'ser'], ['A', 'moral'], ['I', 'hum'], ['A', 'ada'], ['I', 'dis']], ami: [['I', 'hum'], ['D', 'ent'], ['A', 'moral'], ['I', 'amb'], ['I', 'ser'], ['D', 'dis']], joueur: [['I', 'ser'], ['D', 'amb'], ['I', 'hum'], ['D', 'dis'], ['A', 'ada'], ['I', 'ent']], coach: [['I', 'dis'], ['A', 'ada'], ['I', 'ser'], ['D', 'amb']] };
/* 14/12 : l'enjeu d'un proche, ce qui le guide vraiment (pas toujours : environ 2 fois sur 3). Il se devine dès l'arrivée (un indice dans la pièce
   ou dans son attitude) et décide de ce qui marche : un PIÈGE (une question qui le braque, ou qu'il esquive) et une CLÉ (une question qui l'ouvre
   et le rend franc sur ce sujet). Certains enjeux faussent ce qu'il dit du joueur (biais) : un fan le surestime, un jaloux le rabaisse.
   Rien n'est gratuit : l'enjeu est rappelé à la fin de l'entretien, pour que chaque réaction se comprenne après coup.
   t = sujets, ty = types de question (D directe, I indirecte, A attentionnée), d = effet sur la confiance, bloque = il ne répond pas */
const ENJEUX = {
  argent: { roles: ['pere', 'frere', 'epouse'], biais: 8, piege: { t: ['moral', 'hum', 'ada'], ty: ['A'], d: -0.35 }, cle: { t: ['ent', 'exig', 'amb'], d: 0.5, exact: 1 } },
  peur: { roles: ['mere', 'epouse', 'soeur'], piege: { t: ['amb', 'exig'], d: -0.6 }, cle: { t: ['ada', 'moral'], d: 0.45, exact: 1 } },
  jaloux: { roles: ['frere', 'coequipier'], biais: -8, piege: { t: ['tpos', 'amb'], d: -0.5 }, cle: { t: ['hum', 'dis', 'ser'], ty: ['D', 'I'], d: 0.3, exact: 1 } },
  loyal: { roles: ['capitaine', 'formateur', 'coach'], piege: { t: ['amb', 'autres', 'exig'], d: -0.6, bloque: 1 }, cle: { t: ['ser', 'dis', 'tpos', 'hum'], d: 0.3, exact: 1 } },
  medical: { roles: ['kine'], piege: { t: ['fragile'], ty: ['D'], d: -0.5, bloque: 1 }, cle: { t: ['fragile'], ty: ['I', 'A'], d: 0.2, medical: 1 } },
  // 22/12 : un autre club est déjà passé (la clé dit si son offre est vraie) ; une promesse d'un ancien recruteur n'a pas été tenue
  rival: { roles: ['pere', 'frere', 'epouse', 'ami'], piege: { t: ['hum', 'dis'], d: -0.35 }, cle: { t: ['exig', 'amb'], d: 0.4, rival: 1 } },
  decu: { roles: ['mere', 'soeur', 'formateur', 'ami'], piege: { t: ['exig', 'ent', 'amb'], d: -0.5 }, cle: { t: ['moral', 'ada', 'dis'], d: 0.45, exact: 1 } },
  fan: { roles: ['mere', 'pere', 'soeur'], biais: 10, piege: { t: ['tpos', 'amb', 'hum'], ty: ['I', 'A'], d: 0.1 }, cle: { t: ['dis', 'ser', 'ent'], ty: ['D'], d: 0.15, exact: 1 } }
};
const enjeuQ = (I, q) => { const E = I && I.enjeu && ENJEUX[I.enjeu]; if (!E || q[0] === 'R' || q[5] === 'capitaine.1') return [null, null]; /* « porter le brassard » : rien à voir avec un départ */ const m = x => x.t.includes(q[2]) && (!x.ty || x.ty.includes(q[0])); return m(E.piege) ? ['piege', E.piege] : m(E.cle) ? ['cle', E.cle] : [null, null]; };
const hashI = x => { let a = 2166136261; for (const c of String(x)) { a ^= c.charCodeAt(0); a = Math.imul(a, 16777619); } return a >>> 0; };
// 18/12 : l'âge qu'on attend de chaque proche (par rapport au joueur) et la marge acceptée
const AGE_I = { mere: [27, 10], pere: [29, 11], soeur: [0, 7], frere: [0, 7], epouse: [-1, 6], ami: [0, 5], coequipier: [0, 6], capitaine: [31, 6, 1], formateur: [50, 16, 1], kine: [42, 16, 1], coach: [50, 16, 1] };
function interDe(e, J) {
  J = J || S.k;
  if (e.inter && e.inter.length && e.interU === J.uid) return e.inter;
  e.vusI = [];
  const look = (FS_PHOTO(J).split('/').pop() || 'eu').split('-')[0], lk = PRENOMS_F[J.nk] ? J.nk : PRENOMS_F[look] ? look : 'eu';
  const nomF = J.nom.replace(J.prenom, '').trim() || J.nom, pris = [], seed = 'I' + J.uid;
  const fam = shuffle(['mere', 'pere', J.age >= 23 ? 'epouse' : 'soeur', 'frere', 'soeur', 'ami'].filter((x, i, a) => a.indexOf(x) === i));
  const foot = shuffle(['coequipier', J.age < 26 ? 'formateur' : 'capitaine', 'kine', 'capitaine'].filter((x, i, a) => a.indexOf(x) === i));
  const nFam = J.age <= 21 ? 2 : rnd() < 0.5 ? 1 : 2;
  const ids = ['joueur', 'coach', ...(rnd() < 0.9 ? ['agent'] : []), ...fam.slice(0, nFam), ...foot.slice(0, 3 - nFam)];
  const prof = J.profil, AG = agentDe(e.noms.agent);
  const L = ids.map(id => {
    const R0 = ROLES_I[id], x = { id, base: R0.base };
    if (id === 'joueur') { x.nom = J.nom; x.ph = null; x.perso = prof === 'timide' || prof === 'blesse' ? 'mefiant' : prof === 'star' ? 'fier' : prof === 'exile' ? 'chaleureux' : prof === 'leader' ? 'cash' : pick(CARAC.joueur); return x; }
    const ag = AGE_I[id], fem = id === 'agent' ? FS_AGENTS.agent(e.noms.agent).f : id === 'kine' ? null : R0.f ? 1 : 0;
    const [ph, vf] = FS_VISAGE_I(R0.face, { look: R0.face === 'agents' || R0.face === 'staff' ? null : look, age: ag ? (ag[2] ? 0 : J.age) + ag[0] : null, tol: ag && ag[1], f: fem == null ? null : fem ? 1 : 0, cle: seed + id, pris });
    x.ph = ph;
    if (id === 'agent') { x.nom = e.noms.agent; x.f = FS_AGENTS.agent(x.nom).f; x.ph = FS_AGENTS.visage(x.nom);
      x.perso = AG.franc ? 'cash' : AG.cupide ? pick(['presse', 'fier']) : pick(['bavard', 'mefiant']); const gk = (G.gardes || []).find(c => c.type === 'agent' && c.nom === x.nom); if (gk) Object.assign(x, { ph: gk.ph, f: gk.f, perso: gk.perso }); return x; }
    x.f = !!R0.f || vf; x.perso = pick(CARAC[id]);
    { const ej = Object.keys(ENJEUX).filter(k => ENJEUX[k].roles.includes(id)); if (ej.length && rnd() < 0.65) x.enjeu = pick(ej); }
    const pre = x.f ? pick(PRENOMS_F[lk]) : pick((NATS[J.nk] || NATS.fr).pre.filter(p => p !== J.prenom));
    x.nom = id === 'coach' ? `${e.noms.coach} ${pick((NATS[J.nk] || NATS.fr).nom)}` : R0.cat === 'famille' ? `${pre} ${nomF}` : `${R0.face === 'staff' ? pick((x.f ? PRENOMS_F : PRENOMS_H)[lk]) : pre} ${pick((NATS[J.nk] || NATS.fr).nom)}`;
    return x;
  });
  e.inter = L; e.interU = J.uid;
  return L;
}
// 24/12 : le décor de l'entretien suit la personne (cuisine ou salon chez les proches, bureau ou cantine du club pour l'entraîneur…) ; jamais deux fois le même de suite
const LIEUX = { joueur: ['cantine', 'appart', 'cafe', 'tribune'], coach: ['bureau', 'cantine', 'tribune'], formateur: ['bureau', 'tribune'], capitaine: ['cantine', 'tribune'], coequipier: ['cantine', 'cafe', 'tribune'], kine: ['soins'], agent: ['cafe', 'tribune'], ami: ['cafe', 'tribune'] };
function lieuDe(I, J) { const L = LIEUX[I.id] || ['cuisine', 'salon'], n = Math.floor(FS_COM.hashF('lieu', J.uid, I.id) * L.length), l = L[n] === G.lieuE && L.length > 1 ? L[(n + 1) % L.length] : L[n]; G.lieuE = l; return l; }
const roleI = I => tt('ent.role.' + (I.id === 'agent' && I.f ? 'agente' : I.id));
const photoI = (I, J) => I.id === 'joueur' ? FS_IMG(J) : `<img class="ph" src="portraits/${I.ph}" alt="" loading="lazy" onerror="this.remove()">`;
const avaI = (I, J, cls = '') => `<span class="ava ${cls}">${esc((I.nom || '?')[0])}${photoI(I, J)}</span>`;
// qui, dans mon réseau, connaît ce joueur : un proche gardé après un entretien, ou son agent si je l'ai gardé
function connaissent(D, u) {
  const e = lire(D, u), ag = e && e.noms && e.noms.agent;
  const L = (G.gardes || []).filter(c => c.uid === u || (c.type === 'agent' && ag && c.nom === ag));
  if (ag && FS_AGENTS.etat(G, ag).res && !L.some(c => c.nom === ag)) L.push(FS_AGENTS.contact(G, ag));
  return L;
}
const signalReseau = () => !!(G && G.dossiers) && (Object.keys(G.tuy || {}).length > 0 || ouverts().some(D => D.actifs.some(u => connaissent(D, u).some(c => !dejaAppele(c, u)))));
// les notes lisibles du réseau : Relation (ton lien) et Fiabilité (la qualité de ses tuyaux), sur 10
const { noteRel, noteFiab, notesC } = FS_COM;
const dejaAppele = (c, u) => (G.appels || {})[c.id + ':' + u] != null; // un seul appel par contact et par joueur
const connusDe = c => { const L = []; for (const D of ouverts()) for (const u of D.actifs) if (connaissent(D, u).some(y => y.id === c.id) && !L.includes(ALLP[u])) L.push(ALLP[u]); return L; };
// « Appeler » : un entretien au téléphone avec ce contact, pour parler du joueur qu'il connaît
function appeler(c, u) {
  const D = ouverts().find(x => x.actifs.includes(u)); if (!D) return;
  G.appels = G.appels || {}; G.appels[c.id + ':' + u] = sem(G.d);
  S = D; focus(D, u);
  const L = interDe(S, ALLP[u]), I = c.uid === u ? L.find(x => x.id === c.iid) : L.find(x => x.id === 'agent' && x.nom === c.nom);
  if (!I) return;
  aller('entretien', { iid: I.id, tel: 1 });
}
// on garde le contact seulement après un bon entretien : c'est là qu'une vraie relation naît
function garderContact(I, J, tr) {
  G.gardes = G.gardes || [];
  if (G.gardes.some(c => c.iid === I.id && c.uid === J.uid)) return;
  G.gardes.push({ id: 'g:' + J.uid + ':' + I.id, iid: I.id, uid: J.uid, nom: I.nom, ph: I.ph, f: !!I.f, perso: I.perso, base: I.base, roleI: I.id, type: I.base === 'agent' ? 'agent' : I.base === 'coach' ? 'coach' : 'famille', fiab: Math.min(0.95, PERS[I.base].fiab + (I.id === 'kine' || I.id === 'formateur' ? 0.1 : 0)), rel: tr, s: G.saison });
}
/* ---------- l'entretien change selon le joueur : sa situation, qui l'accompagne, ce qu'il cache ---------- */
// 23/12 : plus de scène racontée autour (phrases dorées supprimées par Jérome) : seulement des questions qui vont avec sa situation
const PROFILS = {
  timide: { q: { joueur: [['A', tt('ent.pq.envie'), 'voix']], parents: [['A', tt('ent.pq.attend'), 'pere']] } },
  star: { q: { joueur: [['D', tt('ent.pq.agent_clubs'), 'agent'], ['I', tt('scout.PROFILS_joueur.te_ferait_vraiment_choisir'), 'vraiexig']], coach: [['I', tt('scout.PROFILS_coach.facile_gerer_quotidien'), 'caprice']] } },
  blesse: { q: { joueur: [['A', tt('ent.pq.coup'), 'boite']], coach: [['D', tt('scout.PROFILS_coach.etait_infirmerie_cette_semaine'), 'infirmerie']] } },
  exile: { q: { joueur: [['A', tt('scout.PROFILS_joueur.te_manque_plus'), 'malpays']], parents: [['A', tt('scout.PROFILS_parents.vous_arrivez_voir_souvent'), 'malpays']] } },
  leader: { q: { joueur: [['D', tt('scout.PROFILS_joueur.age_tiens_encore_90'), 'age']], coach: [['I', tt('scout.PROFILS_coach.encore_jambes_pour_haut'), 'age']] } },
  normal: { q: {} }
};
function profilDe(J) {
  if (J.traits.includes(tt('commun.TRAITS_Fragile.fragile')) && rnd() < 0.7) return 'blesse';
  if (J.age <= 20 && rnd() < 0.55) return 'timide';
  if (J.age >= 19 && J.h.hum < 52 && rnd() < 0.7) return 'star';
  if (J.nk !== LIGUES[J.lg].pays && rnd() < 0.7) return 'exile';
  if (J.age >= 27 && rnd() < 0.7) return 'leader';
  return rnd() < 0.15 ? 'blesse' : 'normal';
}
// une question écrite à partir de ce que tu as vu : la personne voit que tu as fait ton travail
const TRAITQ = { [tt('commun.TRAITS_Fragile.fragile')]: tt.l('scout.TRAITQ_Fragile.es_tenu_cuisse_fin'), [tt('commun.TRAITS_Violent.violent')]: tt.l('scout.TRAITQ_Violent.geste_enervement_envers_arbitre'), [tt('scout.genJoueur.febrile')]: tt.l('scout.TRAITQ_Fbrile.as_disparu_dans_gros'), [tt('scout.TRAITS_Maladroit.maladroit')]: tt.l('scout.TRAITQ_Maladroit.rates_sur_gestes_simples'), [tt('scout.TRAITS_Irrgulier.irregulier')]: tt.l('scout.TRAITQ_Irrgulier.match_fantome_sans_raison'), [tt('commun.TRAITS_Perso.perso')]: tt.l('scout.TRAITQ_Perso.as_garde_ballon_alors'),
  [tt('commun.genJoueur.costaud')]: tt.l('scout.TRAITQ_Costaud.passes_force_chaque_duel'), [tt('commun.genJoueur.magicien')]: tt.l('scout.TRAITQ_Magicien.gestes_personne_ose'), [tt('commun.genJoueur.renard_surfaces')]: tt.l('scout.TRAITQ_Renarddessurfaces.es_toujours_bon_endroit'), [tt('commun.genJoueur.pied_magique')]: tt.l('scout.TRAITQ_Piedmagique.frappe_loin_terrible'), [tt('commun.genJoueur.guerrier')]: tt.l('scout.TRAITQ_Guerrier.laches_jamais_porteur'), [tt('commun.genJoueur.maitre_airs')]: tt.l('scout.TRAITQ_Matredesairs.gagnes_tout_tete'), [tt('commun.genJoueur.capitaine')]: tt.l('scout.TRAITQ_Capitaine.parles_beaucoup_autres'), [tt('scout.genJoueur.se_transcende')]: tt.l('scout.TRAITQ_Setranscende.etais_partout_dans_gros') };
function questionsDossier(pid, dejaP = () => false) {
  const Q = [];
  if (pid === 'parents') return Q;
  const notes = S.journal.flatMap(j => j.notes.filter(n => n.k && (n.ti === 0 || n.ti === 3)).map(n => ({ ...n, e: j.e, id: `note:${n.k}:${n.min}:${j.e.dom}` }))).filter(n => !dejaP(n.id));
  if (notes.length) {
    const n = pick(notes), mn = parseInt(n.min, 10), quand = n.e.video ? tt('scout.questionsDossier_quand.dans_resume_agent') : tt('scout.questionsDossier_quand.contre', { x: n.e.dom === S.k.club ? n.e.ext : n.e.dom, x2: mn ? tt('scout.questionsDossier_quand.minute', { mno: tt.ord(mn, 1) }) : '' });
    if (pid === 'agent') Q.push(['I', tt('scout.questionsDossier.ai_note_vous_me', { replace: quand.replace(tt('scout.questionsDossier_quand.dans_resume_agent'), tt('scout.questionsDossier.dans_votre_montage')), txt: n.txt }), 'note', n.k, n.ti, null, n.id]);
    else Q.push(['I', pid === 'joueur' ? tt('scout.questionsDossier.ai_note_ca_arrive', { quand, txt: n.txt }) : tt('scout.questionsDossier.ai_note_habituel_chez', { replace: quand.replace(tt('scout.questionsDossier.agent'), tt('scout.questionsDossier.agent_2')), txt: n.txt }), 'note', n.k, n.ti, null, n.id]);
  }
  const tp = Object.keys(S.tr).filter(t => TRAITQ[t] && statutTrait(t) === 'possible' && !dejaP('trait:' + t));
  if (tp.length) { const t = pick(tp); Q.push(['D', pid === 'joueur' ? tt('scout.questionsDossier.ai_cru_voir_quelque', { x: TRAITQ[t][0] }) : tt('scout.questionsDossier.frequent', { x: TRAITQ[t][1] }), 'trait', t, null, null, 'trait:' + t]); }
  return Q;
}


/* ---------- la semaine, toujours affichée en haut ---------- */
const ouverts = () => G.dossiers.filter(D => D.statut === 'ouvert');
function evenementsDu(d) {
  const ev = [];
  for (const D of ouverts()) {
    for (const u of D.actifs) if (matchDe(ALLP[u], d)) ev.push({ t: 'm', nom: ALLP[u].prenom, D, J: ALLP[u] });
    for (const u of D.liste) if (!D.actifs.includes(u) && matchDe(ALLP[u], d) && !/^vu en vrai/.test(D.vu[u] || '')) ev.push({ t: 'p', nom: ALLP[u].prenom, D, J: ALLP[u] });
    if (D.ech === d) ev.push({ t: 'r', nom: D.k ? D.k.prenom : '', D });
  }
  for (const dem of G.demandes) if (jDem(dem) === d && !dem.raison && !DS[dem.id]) ev.push({ t: 'n' });
  return ev;
}
function semaineHtml() {
  const s = sem(G.d), d0 = (s - 1) * 7;
  return `<div class="wkr">${JN.map((j, i) => {
    const di = d0 + i, f = G.fait[di], n = dateDe(di).getDate();
    if (di < G.d) return `<div class="done" title="${f ? esc(f.lab) : ''}"><b>${j}</b><span>${n}</span><i>${icon('check', 11)}</i></div>`;
    const ev = evenementsDu(di), m = ev.filter(e => e.t === 'm').length, p = ev.filter(e => e.t === 'p').length, r = ev.some(e => e.t === 'r');
    const lab = [r ? tt('scout.semaineHtml_lab.rapport_rendre') : '', m ? tt('scout.semaineHtml_lab.texte', { m }) : '', p ? tt('scout.semaineHtml_lab.texte_2', { p }) : ''].filter(Boolean).join(', ');
    const mk = r ? icon('report', 11) : m ? icon('ball', 11) + (m > 1 ? `<small>${m}</small>` : '') : p ? '•' : di === G.d ? icon('play', 9) : '';
    return `<div class="${di === G.d ? 'now' : ''} ${m ? 'mt' : ''} ${r ? 'rp' : ''}" title="${esc(lab)}"><b>${j}</b><span>${n}</span><i>${mk}</i></div>`;
  }).join('')}</div>`;
}
function finJour(lab, ic) { G.fait[G.d] = { lab, ic }; if (lab !== 'repos' && !fenetre(G.d)) { G.actM = G.actM || {}; G.actM[moisK(G.d)] = actFaites() + 1; } G.d++; }

/* ---------- simulation d'un match du joueur suivi ---------- */
// la force d'un club (moyenne de ses onze meilleurs, monde.js) ; à défaut, le niveau de son championnat
function forceClub(nom, lg) { const c = G.monde && window.FS_MONDE && FS_MONDE.club(G.monde, nom); return c && c.f ? c.f : (LIGUES[lg] || {}).niv || 65; }
// le contexte du match : on juge une action par rapport au niveau du jour (championnat + adversaire), pas sur l'échelle absolue
function tierCtx(def, lg) { const niv = (LIGUES[lg] || {}).niv || 65, ctx = def && def.adv && !def.video ? (niv + forceClub(def.adv, lg)) / 2 : niv; return v => tierOf(v - (ctx - 63)); }
// probabilités du match (même modèle que monde.js : écart de force + avantage du terrain, buts selon Poisson)
function probasMatch(dom, ext, lg) {
  const fa = forceClub(dom, lg), fb = forceClub(ext, lg), lam = x => 3.2 * Math.tanh(1.3 * Math.exp(x / 13) / 3.2);
  const pois = (l, k) => { let p = Math.exp(-l); for (let i = 1; i <= k; i++) p *= l / i; return p; };
  const Q = [[-2, 0.054], [-1, 0.244], [0, 0.403], [1, 0.244], [2, 0.054]];
  let v = 0, n = 0, d = 0;
  for (const [z, w] of Q) { const x = fa - fb + 1.2 + z * 2.12, la = lam(x), lb = lam(-x);
    for (let i = 0; i <= 9; i++) for (let j = 0; j <= 9; j++) { const p = w * pois(la, i) * pois(lb, j); if (i > j) v += p; else if (i === j) n += p; else d += p; } }
  const t = v + n + d, a = R(v / t * 100), b = R(n / t * 100);
  return [a, b, 100 - a - b];
}
function preparerMatch(def) {
  const K = S.k, poste = !def.video && K.poste2 && rnd() < 0.2 ? K.poste2 : K.poste, VID = def.video ? 0.7 : 1, FLATTE = def.video ? 6 : 0;
  const formeSd = K.traits.includes(tt('scout.TRAITS_Irrgulier.irregulier')) ? 12 : 5;
  // 15/12 : la forme du moment déplace la moyenne ; l'irrégulier garde ses écarts d'un match à l'autre
  const formeJour = FS_COM.forme('s' + K.uid, semF()) + gauss() * (K.traits.includes(tt('scout.TRAITS_Irrgulier.irregulier')) ? 8 : 2);
  const notes = [], tireur = ATTQ.includes(K.poste), tierOf = tierCtx(def, K.lg);
  S.vuMatch = [];
  S.prev = Object.fromEntries(ATT.map(a => [a[0], fourchette(a[0])]));
  for (const [k] of ATT) {
    if (!(k === 'fin' && tireur && (def.video || rnd() < 0.85)) && rnd() > chanceVu(poste, k) * VID) continue;
    let fx = 0;
    for (const t of K.traits) fx += TRAITS[t].fx[k] || 0;
    if (def.gros && K.traits.includes(tt('scout.genJoueur.se_transcende'))) fx += 6;
    if (def.gros && K.traits.includes(tt('scout.genJoueur.febrile'))) fx -= 6;
    if (K.pf <= 2 && (k === 'pas' || k === 'fin')) fx -= 2.5;
    const ind = K.v[k] + moralFx() + fx + FLATTE + formeJour + gauss() * formeSd + gauss() * bruit();
    const ti = def.video && k === 'fin' ? Math.max(2, tierOf(ind)) : tierOf(ind);
    const t1 = pick(TX[k][ti]);
    notes.push({ k, ti, txt: t1, tags: [[AN[k], ti >= 2 ? 'pos' : ti === 0 ? 'neg' : '']], apply: () => { S.obs[k].push(ind); S.vuMatch.push(k); }, but: k === 'fin' && ti === 3 });
    if (ECHO.includes(k) && rnd() < (k === 'fin' ? 0.9 : def.video ? 0.3 : 0.65)) {
      const t2i = def.video && k === 'fin' ? 3 : tierOf(ind + gauss() * 5), alt = TX[k][t2i].filter(x => x !== t1);
      notes.push({ k, ti: t2i, txt: pick(alt.length ? alt : TX[k][t2i]), tags: [[AN[k], '']], apply: () => {}, but: k === 'fin' && t2i === 3 });
    }
  }
  for (const t of K.traits) {
    const T = TRAITS[t];
    if (T.gros && !def.gros) continue;
    if (def.video && !T.pos) continue; // l'agent coupe ce qui ne l'arrange pas
    if (t === tt('scout.TRAITS_Irrgulier.irregulier') && formeJour > -4) continue;
    if (rnd() < 0.5) notes.push({ trait: t, txt: pick(T.sign), tags: [[`${tt('scout.preparerMatch_tags.trait')} ` + t, 'amb']], apply: () => noterTrait(t, 'm' + def.id) });
  }
  if (rnd() < 0.15) {
    const faux = pick(Object.keys(TRAITS).filter(t => !K.traits.includes(t) && (!TRAITS[t].gros || def.gros) && t !== tt('scout.TRAITS_Irrgulier.irregulier')));
    notes.push({ trait: faux, txt: pick(TRAITS[faux].sign), tags: [[`${tt('scout.preparerMatch_tags.trait')} ` + faux, 'amb']], apply: () => noterTrait(faux, 'm' + def.id) });
  }
  const pied = K.pf <= 2 ? tt('scout.preparerMatch_pied.force_sur_pied_refuse', { fort: FS_COM.pied(K.fort), faible: FS_COM.pied(K.faible) }) : K.pf >= 4 ? tt('scout.preparerMatch_pied.utilise_pied_sans_probleme', { faible: FS_COM.pied(K.faible) }) : tt('scout.preparerMatch_pied.utilise_pied_maladroitement', { faible: FS_COM.pied(K.faible) });
  notes.push({ txt: pied, tags: [[tt('scout.preparerMatch_tags.pied'), '']], apply: () => { S.piedVu++; } });
  if (poste !== K.poste) notes.unshift({ txt: tt('scout.preparerMatch_txt.surprise_coach_aligne_soir', { x: NOMPOSTE[poste] }), tags: [[tt('scout.preparerMatch_tags.poste'), 'pos']], apply: () => { S.poste2Su = true; K.p2Su = 1; }, debut: 1 });
  if ((K.moral === 'doute' || K.moral === 'deprime') && rnd() < 0.5) notes.push({ txt: tt('scout.preparerMatch_txt.tete_basse_demande_ballon'), tags: [[tt('scout.preparerMatch_tags.moral'), 'amb']], apply: () => { S.moralSignes++; } });
  if (K.moral === 'confiance' && rnd() < 0.4) notes.push({ txt: tt('scout.preparerMatch_txt.tente_tout_sourit_reclame'), tags: [[tt('scout.preparerMatch_tags.moral'), 'amb']], apply: () => { S.moralSignes++; } });
  if (rnd() < 0.25) { const bon = K.h.ser >= 55; notes.push({ txt: bon ? tt('commun.preparerMatch_txt.fait_efforts_defensifs_jusqu') : tt('scout.preparerMatch_txt.revient_plus_defendre_fin'), tags: [[tt('scout.HORS.serieux'), bon ? 'pos' : 'neg']], apply: () => S.hobs.ser.push({ v: K.h.ser + gauss() * 12, sd: 14 }), fin: 1 }); }
  if (rnd() < 0.2) { const bon = K.h.dis >= 45; notes.push({ txt: bon ? tt('scout.preparerMatch_txt.se_fait_decouper_reste') : tt('scout.preparerMatch_txt.dispute_avec_adversaire_arbitre'), tags: [[tt('scout.HORS.discipline'), bon ? 'pos' : 'neg']], apply: () => S.hobs.dis.push({ v: K.h.dis + gauss() * 12, sd: 14 }) }); }
  if (!def.video && rnd() < 0.7) {
    const pr = genPiste(S, { lg: K.lg, poste: pick(POSTES), age: 17 + Math.floor(rnd() * 9), cible: LIGUES[K.lg].niv - 3 + gauss() * 9 });
    if (def.adv !== G.club.nom) pr.club = def.adv; pr.vuTxt = tt('scout.poste_de', { x: NOMPOSTE[pr.poste], club: pr.club, t: pick(tt.l('scout.preparerMatch_vuTxt.gros_volume_jeu')) });
    notes.push({ prosp: pr, txt: `${tt('scout.preparerMatch_txt.remarque')} ` + pr.vuTxt, tags: [[tt('scout.preparerMatch_tags.revoir'), '']], apply: () => {}, pic: 'oeil' });
  }
  const C = S.course;
  if (!def.video && C && C.u === K.uid && !C.fini && rnd() < 0.85) notes.push({ txt: tt('scout.preparerMatch_txt.scout_tribune_lache_yeux', { club: C.club, prenom: K.prenom }), tags: [[tt('scout.preparerMatch_tags.course'), 'neg']], apply: () => { C.su = 1; }, pic: 'oeil' });
  else if (def.gros) notes.push({ txt: tt('scout.preparerMatch_txt.scout_tribune_deux_rangs', { rival: S.rival }), tags: [[tt('scout.preparerMatch_tags.rival'), '']], apply: () => {} });
  // la pépite se trahit par un geste rare ; un joueur ordinaire en a parfois un aussi (faux signe)
  notes.push(...eclairs(K, def.video));
  if (def.video) for (let i = notes.length - 1; i >= 0; i--) if (notes[i].ti === 0 && rnd() < 0.7) notes.splice(i, 1);
  // assez d'actions à lire : une vidéo reçue montre 5 à 8 séquences ; un match en vrai, au moins 4 actions par mi-temps (souvent 5 à 7)
  { const cible = def.video ? 5 + Math.floor(rnd() * 4) : 8 + Math.floor(rnd() * 7), ks = shuffle(Object.keys(POIDS[poste]));
    for (let i = 0; notes.length < cible && i < 30; i++) {
      const k = ks[i % ks.length], ind = K.v[k] + moralFx() + FLATTE + formeJour + gauss() * formeSd + gauss() * bruit(), ti = def.video ? Math.max(1, tierOf(ind)) : tierOf(ind);
      notes.push({ k, ti, txt: pick(TX[k][ti]), tags: [[AN[k], ti >= 2 ? 'pos' : ti === 0 ? 'neg' : '']], apply: () => { S.obs[k].push(ind); S.vuMatch.push(k); }, but: k === 'fin' && ti === 3 }); } }
  for (const n of notes) n.pic = n.pic || pictoDe(n);
  const fix = notes.filter(n => n.debut), fins = notes.filter(n => n.fin), rest = shuffle(notes.filter(n => !n.debut && !n.fin));
  const all = [...fix, ...rest, ...fins], N = all.length;
  all.forEach((n, i) => { const base = 3 + (i + 0.2 + rnd() * 0.6) * (85 / N); n.min = R(base >= 44 && base < 47 ? 47 : base); });
  // 20/12 : le score suit la force des deux équipes (même loi que les autres matchs : écart de force + terrain, buts de Poisson),
  // au lieu de 0 à 2 buts tirés au hasard (des 0-0 à la suite)
  const evts = [], lui = all.filter(n => n.but).length;
  if (!def.video && def.adv) {
    const dom = def.dom === K.club, fa = forceClub(K.club, K.lg), fb = forceClub(def.adv, K.lg), lam = x => 3.2 * Math.tanh(1.3 * Math.exp(x / 13) / 3.2);
    const pois = l => { let k = 0, p = Math.exp(-l), c = p; const u = rnd(); while (u > c && k < 8) { k++; p *= l / k; c += p; } return k; };
    const x = fa - fb + (dom ? 1.2 : -1.2) + gauss() * 2.12, gL = Math.max(0, pois(lam(x)) - lui), gA = pois(lam(-x));
    for (let i = 0; i < gL; i++) evts.push({ min: 3 + Math.floor(rnd() * 88), eq: 'L' });
    for (let i = 0; i < gA; i++) evts.push({ min: 3 + Math.floor(rnd() * 88), eq: 'A' });
  }
  all.filter(n => n.but).forEach(n => evts.push({ min: n.min, eq: 'L', lui: 1 }));
  const tri = all.sort((a, b) => a.min - b.min);
  tri.forEach((n, i) => n.lab = def.video ? tt('commun.preparerMatch_lab.seq', { x: i + 1 }) : `${n.min}'`);
  return { def, notes: tri, evts: evts.sort((a, b) => a.min - b.min), poste, dom: def.dom === K.club };
}

/* ---------- voir une piste : en vrai ou en séquences, sans fourchette donnée ---------- */
function sequencesPiste(p, vid) {
  const tierOf = tierCtx(null, p.lg);
  const keys = shuffle([...Object.keys(POIDS[p.poste]), 'end']), N = vid ? 6 + Math.floor(rnd() * 3) : 8 + Math.floor(rnd() * 5), sd = vid ? 9 : 6;
  const notes = [];
  for (let k = 0; k < N; k++) {
    const key = keys[k % keys.length], ind = p.v[key] + gauss() * sd + (vid ? 4 : 0), ti = vid && key === 'fin' ? Math.max(2, tierOf(ind)) : tierOf(ind);
    const n = { k: key, ti, ind, txt: pick(TX[key][ti]), lab: vid ? tt('commun.preparerMatch_lab.seq', { x: k + 1 }) : `${R(4 + k * (84 / N) + rnd() * 8)}'` };
    n.w = annot(n); n.pic = pictoDe(n); n.mot = `<span class="ink ${ti >= 2 ? 'b' : ti === 0 ? 'r' : ''}">${n.w}</span>`;
    notes.push(n);
  }
  if (vid) for (let i = notes.length - 1; i >= 0 && notes.length > 5; i--) if (notes[i].ti === 0 && rnd() < 0.7) notes.splice(i, 1);
  if (rnd() < (p.pep ? 0.6 : 0.06)) { const k = cleDe(p.poste), n = { k, ti: 3, eclair: 1, txt: pick(ECLAIR) }; n.w = annot(n); n.pic = pictoDe(n); n.mot = `<span class="ink b">${n.w}</span>`; notes.splice(1 + Math.floor(rnd() * (notes.length - 1)), 0, n); notes.forEach((x, i) => { x.lab = vid ? tt('commun.preparerMatch_lab.seq', { x: i + 1 }) : `${R(4 + i * (84 / notes.length) + rnd() * 4)}'`; }); }
  if (!vid) { const car = pick([tt.l('scout.sequencesPiste_car.parle_beaucoup_partenaires_organise'), tt.l('scout.sequencesPiste_car.baisse_tete_apres_erreur'), [tt('scout.sequencesPiste_car.reste_concentre_tout_match'), ''], tt.l('scout.sequencesPiste_car.rale_sur_chaque_decision')]); notes.splice(3 + Math.floor(rnd() * 3), 0, { txt: car[0], mot: car[1] ? `<span class="ink">${car[1]}</span>` : '', pic: 'oeil', lab: '' }); notes.forEach((n, k) => { if (!n.k) n.lab = `${R(4 + k * (84 / notes.length))}'`; }); }
  return { notes };
}

/* ---------- un nom cliquable, partout : ouvre la fiche rapide ---------- */
const nmL = (J, txt) => `<a class="nmL" data-nm="${J.uid}">${esc(txt || J.nom)}</a>`;
// état propre au joueur suivi : gardé de côté quand on change de joueur principal
const ETAT = ['agSu', 'agPrix', 'obs', 'prev', 'vuMatch', 'hobs', 'tr', 'moralSu', 'moralSignes', 'exig', 'poste2Su', 'piedVu', 'trust', 'vus', 'journal', 'secrets', 'entretiens', 'potC', 'potM', 'pot', 'faitVideo', 'sens', 'humeur', 'scene', 'prefs', 'evt', 'noms', 'carnet', 'rivInfo', 'inter', 'interU', 'vusI'];
// signaler au club un joueur repéré en match, hors de la demande : une fois par semaine
const sigDe = u => G.sig.find(x => x.uid === u);

function pictoDe(n) {
  if (n.trait === tt('commun.TRAITS_Violent.violent')) return 'jaune';
  if (n.trait === tt('commun.TRAITS_Fragile.fragile')) return 'blessure';
  if (n.k === 'fin') return ['rate', 'arret', 'arret', 'but'][n.ti];
  if (n.k === 'tac' && n.ti === 0) return 'faute';
  if ((n.k === 'tac' || n.k === 'mar') && n.ti >= 2) return 'recup';
  if (['dri', 'sf', 'pas', 'vit'].includes(n.k) && n.ti === 0) return 'perte';
  if (n.k === 'pas' && n.ti === 3) return 'passe';
  return null;
}
const pastille = (bg, g) => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.5" fill="${bg}"/>${g}</svg>`;
const PICTO = {
  but: pastille('#1f9d55', '<circle cx="12" cy="12" r="6.6" fill="#fff"/><path d="M12 8.7l2.5 1.8-1 2.9h-3l-1-2.9z" fill="#1b1d20"/><path d="M12 8.7V5.6M14.5 10.5l2.9-1M13.5 13.4l1.8 2.5M10.5 13.4l-1.8 2.5M9.5 10.5l-2.9-1" stroke="#1b1d20" stroke-width=".9"/>'),
  butc: pastille('#8a9099', '<circle cx="12" cy="12" r="6.6" fill="#fff"/><path d="M12 8.7l2.5 1.8-1 2.9h-3l-1-2.9z" fill="#1b1d20"/>'),
  arret: pastille('#5b6470', '<path d="M5.5 17.5V7.5h13v10" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.2 16v-3.6c0-.8.5-1.3 1.1-1.3V9.6c0-.6.9-.6.9 0v1.2-2c0-.6.9-.6.9 0v2-1.6c0-.6.9-.6.9 0v1.9-1c0-.6.9-.6.9 0V14c0 1.2-.8 2-2 2z" fill="#fff"/>'),
  rate: pastille('#d93a2b', '<path d="M5.5 18.5V11h13v7.5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9.5l7.5-4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M12.6 4.9l3 .5-1.2 2.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
  faute: pastille('#e8890c', '<circle cx="9.8" cy="14" r="3.8" fill="none" stroke="#fff" stroke-width="2"/><path d="M12.2 10.6l6.3-2.6v3.6l-4.6 1.6z" fill="#fff"/>'),
  jaune: '<svg viewBox="0 0 24 24"><rect x="7" y="3.2" width="10" height="16" rx="2" fill="#f5c518" stroke="#c99a00" stroke-width="1" transform="rotate(12 12 12)"/></svg>',
  recup: pastille('#1f63c7', '<path d="M7.6 13.2a4.7 4.7 0 1 0 1.5-4.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M7.2 6.2v3.4h3.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  perte: pastille('#d93a2b', '<path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'),
  passe: pastille('#1f63c7', '<path d="M6 16.5c2.8-5.6 6.6-7.6 10.6-6.9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.4 2.6"/><path d="M14.3 7.4l3 2.3-2.5 2.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  blessure: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff" stroke="#d93a2b" stroke-width="1.5"/><path d="M12 6.5v11M6.5 12h11" stroke="#d93a2b" stroke-width="3.4"/></svg>',
  oeil: pastille('#7a4fd1', '<path d="M4.6 12s2.8-4.4 7.4-4.4 7.4 4.4 7.4 4.4-2.8 4.4-7.4 4.4S4.6 12 4.6 12z" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.3" fill="#fff"/>')
};
const picto = n => `<span class="pic">${n.pic ? PICTO[n.pic] : ''}</span>`;
function noterTrait(t, src) {
  S.tr[t] = S.tr[t] || { m: [], src: [] };
  if (src[0] === 'm') { if (!S.tr[t].m.includes(src)) S.tr[t].m.push(src); }
  else S.tr[t].src.push(src);
}

/* ---------- rendu ---------- */
const NS = 'http://www.w3.org/2000/svg';
const jt = a => (Math.random() - 0.5) * a;
const wob = (pts, a = 2) => {
  const p = pts.map(([x, y], i) => [x + (i ? jt(a) : 0), y + (i ? jt(a) : 0)]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i]; d += ` Q${(x0 + jt(a)).toFixed(1)} ${(y0 + jt(a)).toFixed(1)} ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`; }
  const l = p[p.length - 1];
  return d + ` L${l[0].toFixed(1)} ${l[1].toFixed(1)}`;
};
const seg = (x1, y1, x2, y2, n = 4) => Array.from({ length: n + 1 }, (_, i) => [x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]);
const curve = (x1, y1, cx, cy, x2, y2, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2]; });
const circ = (cx, cy, r, n = 14, ry = r) => Array.from({ length: n + 2 }, (_, i) => { const a = i / n * Math.PI * 2 - 0.6; return [cx + Math.cos(a) * r * (1 + jt(0.08)), cy + Math.sin(a) * ry * (1 + jt(0.08))]; });
const el = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
function encre(svg, items) {
  let t = 0.05;
  for (const it of items) {
    if (it.text) {
      const e = el('text', { x: it.x, y: it.y, 'font-size': it.size || 18, fill: it.color || 'var(--pen)', class: 'fade', 'text-anchor': it.anchor || 'start' });
      e.textContent = it.text; e.style.setProperty('--d', (t + 0.2) + 's'); svg.appendChild(e); t += 0.3; continue;
    }
    const e = el('path', { d: it.d, class: 'pen ' + (it.c || ''), 'stroke-width': it.w || 2.4 });
    svg.appendChild(e);
    if (it.dash) { e.setAttribute('stroke-dasharray', it.dash); e.classList.add('fade'); e.style.setProperty('--d', t + 's'); t += 0.15; continue; }
    const L = Math.ceil(e.getTotalLength()), dur = Math.min(1.6, 0.45 + L / 220);
    e.classList.add('draw'); e.style.setProperty('--l', L); e.style.setProperty('--t', dur + 's'); e.style.setProperty('--d', t + 's');
    t += it.lead ? dur * 0.9 : 0.15;
  }
}
const croix = (x, y, s = 6, c = 'red') => [{ d: wob(seg(x - s, y - s, x + s, y + s, 2), 0.6), w: 3, c }, { d: wob(seg(x + s, y - s, x - s, y + s, 2), 0.6), w: 3, c }];
const fleche = (x, y, ang, c = 'red', s = 10) => ({ d: wob([[x - Math.cos(ang - 0.45) * s, y - Math.sin(ang - 0.45) * s], [x, y], [x - Math.cos(ang + 0.45) * s, y - Math.sin(ang + 0.45) * s]], 0.4), c, w: 2.6 });
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);

const PW = 400, PH = 262;
function terrain(svg) {
  // le terrain de la maquette Club Mercato : pelouse rayée claire, lignes blanches nettes, points et arcs de coin
  const m = 10, cx = PW / 2, cy = PH / 2, ns = 'cmp' + (terrain.n = (terrain.n || 0) + 1);
  const defs = el('defs', {});
  defs.innerHTML = `<linearGradient id="${ns}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FAE45"/><stop offset="1" stop-color="#2F8A2E"/></linearGradient><radialGradient id="${ns}v" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>`;
  svg.appendChild(defs);
  svg.appendChild(el('rect', { width: PW, height: PH, rx: 10, fill: `url(#${ns}g)` }));
  for (let i = 0; i < 14; i += 2) svg.appendChild(el('rect', { x: i * PW / 14, y: 0, width: PW / 14, height: PH, fill: '#0b3d10', opacity: 0.16 }));
  svg.appendChild(el('rect', { width: PW, height: PH, rx: 10, fill: `url(#${ns}v)` }));
  const pl = { fill: 'none', stroke: '#ffffff', 'stroke-width': 2.6, opacity: 1 };
  svg.appendChild(el('rect', { x: m, y: m, width: PW - 2 * m, height: PH - 2 * m, rx: 2, ...pl }));
  svg.appendChild(el('line', { x1: cx, y1: m, x2: cx, y2: PH - m, ...pl }));
  svg.appendChild(el('circle', { cx, cy, r: 30, ...pl }));
  svg.appendChild(el('circle', { cx, cy, r: 2.6, fill: '#fff' }));
  for (const s of [0, 1]) {
    svg.appendChild(el('rect', { x: s ? PW - m - 56 : m, y: cy - 70, width: 56, height: 140, ...pl }));
    svg.appendChild(el('rect', { x: s ? PW - m - 20 : m, y: cy - 32, width: 20, height: 64, ...pl }));
    svg.appendChild(el('circle', { cx: s ? PW - m - 40 : m + 40, cy, r: 2.2, fill: '#fff' }));
    svg.appendChild(el('path', { d: s ? `M${PW - m - 56} ${cy - 22}A30 30 0 0 0 ${PW - m - 56} ${cy + 22}` : `M${m + 56} ${cy - 22}A30 30 0 0 1 ${m + 56} ${cy + 22}`, ...pl }));
    for (const t of [0, 1]) { const x = s ? PW - m : m, y = t ? PH - m : m; svg.appendChild(el('path', { d: `M${x + (s ? -8 : 8)} ${y}A8 8 0 0 ${(s ^ t) ? 1 : 0} ${x} ${y + (t ? -8 : 8)}`, ...pl })); }
  }
}
const GX = 70, GW = 260, GT = 26, GB = 100;
function cage(svg) {
  for (let x = GX + 13; x < GX + GW; x += 13) svg.appendChild(el('line', { x1: x, y1: GT, x2: x, y2: GB, stroke: 'var(--line)', 'stroke-width': 1 }));
  for (let y = GT + 13; y < GB; y += 13) svg.appendChild(el('line', { x1: GX, y1: y, x2: GX + GW, y2: y, stroke: 'var(--line)', 'stroke-width': 1 }));
  svg.appendChild(el('line', { x1: GX - 30, y1: GB, x2: GX + GW + 30, y2: GB, stroke: 'var(--soft)', 'stroke-width': 1.5 }));
  svg.appendChild(el('path', { d: `M${GX} ${GB}V${GT}H${GX + GW}V${GB}`, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
}
const SIGNE = ['−', '=', '+', '++'];
const annot = n => `${AN[n.k].toLowerCase()} ${SIGNE[n.ti]}`;
const couleurPitch = ti => ti >= 2 ? '#b8ffc8' : ti === 0 ? '#ffc2b8' : '#ffffff';
const couleurTier = ti => ti >= 2 ? 'var(--blue)' : ti === 0 ? 'var(--red)' : 'var(--pen)';
// Dessine l'action d'une note sur le terrain (on attaque vers la droite, on défend à gauche).
// Rouge : adversaires ; blanc : partenaires et ballon ; vert clair : la course du joueur suivi.
// Renvoie { st, fin } : où le joueur part et où il finit.
const ZONE = { DC: [60, 185], DD: [90, 235], DG: [90, 235], MC: [165, 255], MOC: [205, 285], MD: [180, 285], MG: [180, 285], AD: [215, 300], AG: [215, 300], BU: [235, 320] };
const CLE_ECLAIR = ['dri', 'vis', 'vit', 'sf', 'fin', 'tac'];
function dessiner(n, svg, gsvg, pos) {
  svg.querySelectorAll('g.act').forEach(x => x.remove());
  const g = el('g', {}); g.classList.add('act');
  svg.insertBefore(g, $('kofi'));
  const p = M.poste, cote = COTE[p] || 'c', Z = ZONE[p] || [150, 260], ti = n.ti, txt = n.txt || '';
  const k = n.eclair ? (CLE_ECLAIR[ECLAIR.indexOf(txt)] || n.k) : n.k;
  const DEF = ['DC', 'DD', 'DG', 'MC', 'MD', 'MG'].includes(p);
  const ly = cote === 'd' ? 210 + jt(10) : cote === 'g' ? 52 + jt(10) : 131 + jt(40);
  const sv = ly > 131 ? -1 : 1; // vers l'intérieur du terrain
  const cx = x => clamp(x, 16, 384), cy = y => clamp(y, 14, 248);
  const P = (x, y) => [cx(x), cy(y)];
  const it = []; let st = null, fin = null, bal = null, cpa = '';
  const run = (pts, dash) => { pts = pts.map(q => P(...q)); it.push({ d: wob(pts, 0.5), c: 'run', w: 3, lead: 1, dash }); const a = pts[pts.length - 2], b = pts[pts.length - 1]; it.push(fleche(b[0], b[1], angle(a, b), 'run', 9)); if (!st) st = pts[0]; fin = b; };
  const opp = (pts, dash) => { pts = pts.map(q => P(...q)); it.push({ d: wob(pts, 0.5), c: 'red', w: 2, dash }); const a = pts[pts.length - 2], b = pts[pts.length - 1]; it.push(fleche(b[0], b[1], angle(a, b), 'red', 7)); return b; };
  const A = (x, y) => { const q = P(x, y); it.push({ d: wob(circ(q[0], q[1], 7, 10), 0.3), c: 'red', w: 2.2 }); return q; };
  const C = (x, y) => { const q = P(x, y); it.push({ d: wob(circ(q[0], q[1], 7, 10), 0.3), w: 2.2 }); return q; };
  const B = (pts, dash = '1 7', c = '') => { pts = pts.map(q => [clamp(q[0], 2, 398), clamp(q[1], 2, 260)]); it.push({ d: wob(pts, 0.8), w: 2.4, dash, c }); bal = pts[pts.length - 1]; return bal; };
  const X = q => it.push(...croix(q[0], q[1], 5));
  const Xp = q => X([q[0] + 14, q[1] - 12]); // croix à côté du joueur (le marqueur la cacherait)
  const O = (q, r = 16) => it.push({ d: wob(circ(q[0], q[1], r), 0.6), c: 'blue', w: 2.4 });
  const touche = y => y > 131 ? 258 : 4;
  switch (k) {
    case 'vit': { // course en profondeur, un défenseur à côté
      const x = Math.min(Z[1] - 70, 240), L = ti === 0 ? 70 : ti === 1 ? 95 : 125, y = ly, o = [x + 8, y + sv * 16];
      A(...o); run(curve(x, y, x + L / 2, y - sv * 4, x + L, y, 8));
      const oe = opp(seg(o[0] + 8, o[1], x + L + [10, -4, -40, -75][ti], ti === 0 ? y + sv * 4 : o[1], 3));
      if (ti === 0) { Xp(fin); bal = oe; } else bal = [fin[0] + 12, fin[1]];
      break;
    }
    case 'end': { // contre-attaque adverse : il revient (ou pas)
      const x = Math.max(Z[1] - 10, 170), oy = 131 + jt(30), o = opp(seg(x + 10, oy, x - 140, oy, 3));
      bal = [o[0] - 10, o[1]];
      if (ti === 0) { run(seg(x, ly, x - 25, ly, 2), '3 6'); Xp(fin); }
      else if (ti === 1) run(seg(x, ly, x - 75, ly + sv * 10, 3), '5 5');
      else if (ti === 2) run(curve(x, ly, x - 60, ly + sv * 10, x - 115, ly + sv * 20, 8));
      else { run(curve(x, ly, x - 70, (ly + oy) / 2, o[0] + 4, o[1], 8)); O(fin); bal = [fin[0] + 10, fin[1]]; }
      break;
    }
    case 'pui': { // duel épaule contre épaule
      const x = cx(DEF ? (Z[0] + Z[1]) / 2 : Z[1] - 20), o = A(x + 6, ly + sv * 12);
      if (ti >= 2) { run(seg(x - 30, ly, x + 50, ly - sv * 2, 4)); opp(seg(o[0], o[1], o[0] - 6, o[1] + sv * 20, 2)); bal = [fin[0] + 12, fin[1]]; }
      else { run(seg(x - 30, ly, x, ly, 2)); run(seg(x, ly, x - 10, ly - sv * 18, 2), '3 5'); Xp(fin); bal = opp(seg(o[0], o[1], o[0] + 40, o[1] - sv * 6, 2)); }
      break;
    }
    case 'dri': { // dribble face à un ou deux défenseurs
      const x = Math.min(Z[1] - 50, 270), y = ly, z = sv * 12;
      const pts = [[x, y], [x + 22, y - z], [x + 44, y + z * 0.2], [x + 66, y - z], [x + 92, y]];
      const o1 = A(x + 34, y + z * 0.4);
      if (ti === 0) { run(pts.slice(0, 2)); X(o1); bal = opp(seg(o1[0], o1[1], o1[0] - 50, o1[1], 2)); }
      else if (ti === 1) { run(pts.slice(0, 3)); Xp(fin); B([fin, [fin[0] + 8, fin[1] + z * 2]]); }
      else if (ti === 2) { run(pts.slice(0, 4)); bal = [fin[0] + 12, fin[1]]; }
      else { A(x + 76, y + z * 0.4); run(pts); bal = [fin[0] + 12, fin[1]]; }
      break;
    }
    case 'pas': {
      if (/centre/.test(txt)) { // centre depuis le côté
        const wy = cote === 'g' ? 34 : 228, x = 322 + jt(10), sens = wy < 131 ? 1 : -1;
        run(seg(x - 30, wy, x + 18, wy, 3));
        const s = fin;
        if (ti === 0) { const e = B(curve(s[0], s[1], 360, 131, 399, 131 + sens * 60, 8)); X([e[0] - 6, e[1]]); }
        else if (ti === 1) { const e = B(curve(s[0], s[1], 375, wy + sens * 50, 382, 131 - sens * 4, 8)); C(352, 131 + jt(10)); X(e); }
        else if (ti === 2) { const t = C(368, 131 + sens * 30); B(curve(s[0], s[1], 360, wy + sens * 30, t[0], t[1], 8)); O(t); }
        else { const t = C(346, 131); A(338, 131 + sens * 14); B(curve(s[0], s[1], 350, wy + sens * 40, t[0], t[1], 8)); O(t); }
      } else {
        const x = cx((Z[0] + Z[1]) / 2 + 10);
        run(seg(x - 30, ly, x, ly, 2));
        if (ti === 0) { const e = B(curve(x, ly, x + 40, ly + (touche(ly) - ly) * 0.4, x + 70, touche(ly), 6)); X([e[0], cy(e[1])]); }
        else if (ti === 1) { const t = C(x + 50, ly + sv * 40); B(seg(x, ly, t[0], t[1], 4)); }
        else if (ti === 2) { const t = C(x + 40, ly + sv * 42); B(seg(x, ly, t[0], t[1], 4)); run(seg(x, ly, x + 85, ly, 4)); B(seg(t[0], t[1], fin[0] + 6, fin[1], 4)); }
        else { const lx = x + 70; A(lx, ly - 18); A(lx, ly + 18); const t = C(lx + 60, ly + jt(16)); B(seg(x, ly, t[0], t[1], 5)); O(t); }
      }
      break;
    }
    case 'fin': { // frappe vers le but adverse, à droite
      if (DEF) cpa = tt('scout.match.coup_franc');
      const loin = n.eclair, sy = cy(cote === 'd' ? 160 + jt(14) : cote === 'g' ? 102 + jt(14) : 131 + jt(26)), sx = loin ? 268 : 316 + jt(12);
      run(curve(sx - 40, sy + jt(20), sx - 20, sy, sx, sy, 6));
      const gk = [384, 131 + jt(6)];
      if (ti === 0) { const e = B(seg(sx, sy, 399, sy < 131 ? 96 : 166, 4)); X([e[0] - 6, e[1]]); }
      else if (ti === 1) { A(...gk); B(seg(sx, sy, gk[0] - 6, gk[1], 4)); }
      else if (ti === 2) { A(gk[0], gk[1] + (sy < 131 ? 8 : -8)); B(seg(sx, sy, 388, 131 + (sy < 131 ? 12 : -12), 4)); }
      else { const e = B(seg(sx, sy, 395, 131 + (sy < 131 ? 10 : -10), 4), '6 5'); O(e, 10); }
      tirSurCage(gsvg, n);
      break;
    }
    case 'tet': { // centre ou corner, il monte de la tête
      if (DEF) cpa = tt('scout.match.corner');
      const hx = 346 + jt(8), hy = 131 + jt(18), cnr = Math.random() < 0.5 ? [392, 8] : [392, 254], s = cnr[1] < 131 ? 1 : -1;
      run(seg(hx - 26, hy + 14 * s, hx, hy, 3));
      if (ti === 0) { A(hx + 14, hy + 14 * s); B(curve(cnr[0], cnr[1], hx + 20, hy - 30 * s, hx - 40, hy + 40 * s, 8)); Xp([hx, hy]); }
      else if (ti === 1) { B(curve(cnr[0], cnr[1], hx + 30, hy - 40 * s, hx, hy, 8)); B(seg(hx, hy, hx + 22, hy + 4, 2)); }
      else if (ti === 2) { B(curve(cnr[0], cnr[1], hx + 30, hy - 40 * s, hx, hy, 8)); B(seg(hx, hy, 390, 131 + jt(10), 3)); }
      else { A(hx - 6, hy + 18 * s); A(hx + 10, hy - 17 * s); B(curve(cnr[0], cnr[1], hx + 30, hy - 40 * s, hx, hy, 8)); O([hx, hy]); B(seg(hx, hy, 394, 124, 3), '6 5'); }
      break;
    }
    case 'mar': { // un adversaire attaque vers notre but, à gauche
      const x = cx(DEF ? Z[0] + 30 : Z[1] - 60), y = ly;
      if (ti === 0) { run(seg(x - 4, y, x + 10, y - sv * 4, 2), '3 5'); const o = opp(curve(x + 60, y - sv * 10, x + 10, y + sv * 26, x - 50, y + sv * 10, 8)); B(curve(x + 70, 131 - sv * 70, x, 131, o[0] - 4, o[1], 6)); Xp(fin); }
      else if (ti === 1) { const o = opp(seg(x + 60, y + sv * 14, x - 25, y + sv * 14, 3)); run(seg(x + 14, y - sv * 12, x - 10, y + sv * 4, 3), '5 5'); bal = [o[0] - 10, o[1]]; }
      else if (ti === 2) { opp(seg(x + 70, y + sv * 10, x + 28, y + sv * 10, 2)); run(seg(x - 10, y - sv * 20, x + 10, y + sv * 8, 3)); O(fin, 10); bal = [x + 34, y + sv * 18]; }
      else { const o = A(x + 20, y + sv * 30), s0 = [x + 130, 131 - sv * 40], ip = [o[0] + (s0[0] - o[0]) * 0.4, o[1] + (s0[1] - o[1]) * 0.4]; B(seg(s0[0], s0[1], ip[0], ip[1], 4)); run(seg(x - 10, y, ip[0], ip[1], 3)); O(fin); bal = [fin[0] + 10, fin[1]]; }
      break;
    }
    case 'tac': { // l'adversaire arrive balle au pied, il tente le tacle
      const x = cx(DEF ? Z[0] + 30 : Z[1] - 40), y = ly, o = opp(seg(x + 70, y, x + 18, y, 3));
      run(seg(x - 14, y - sv * 14, x + 10, y - sv * 2, 3));
      if (ti === 0) { bal = opp(seg(o[0], o[1] + sv * 4, x - 60, y + sv * 8, 3)); Xp(fin); }
      else if (ti === 1) B(curve(x + 12, y, x + 20, (y + touche(y)) / 2, x + 30, touche(y), 6));
      else if (ti === 2) { O(o, 11); bal = [fin[0] + 6, fin[1]]; }
      else { O(o, 11); const t = C(x + 150, 131 + jt(40)); B(seg(x + 14, y, t[0], t[1], 6)); }
      break;
    }
    case 'vis': { // ce qu'il voit avant de passer
      const x = cx((Z[0] + Z[1]) / 2 + 20), y = ly;
      run(seg(x - 30, y, x, y, 2));
      if (ti === 0) { const t = C(x + 40, y + sv * 70); B(seg(x, y, t[0], t[1], 4), '2 6', 'red'); const o = A(x + 26, y + 2); Xp(fin); bal = [o[0] - 10, o[1]]; }
      else if (ti === 1) { const t = C(x - 20, y + sv * 40); B(seg(x, y, t[0], t[1], 3)); }
      else if (ti === 2) { const t = C(x + 80, y + sv * 170); B(curve(x, y, x + 50, y + sv * 70, t[0], t[1], 8)); }
      else { A(x + 60, y - 16); A(x + 62, y + 18); const t0 = C(x + 40, y + sv * 50), m = P(x + 130, y + 4); it.push({ d: wob(seg(t0[0], t0[1], m[0], m[1], 4), 0.5), w: 2, dash: '5 4' }); B(seg(x, y, m[0], m[1], 5)); O(m, 10); }
      break;
    }
    case 'app': { // appel sans ballon, vers le but adverse
      const x = cx(Z[1] - 30), y = ly;
      if (ti === 0 && /hors-jeu/.test(txt)) { it.push({ d: wob(seg(x + 50, 30, x + 50, 232, 4), 0.6), c: 'red', w: 1.6, dash: '4 6' }); run(seg(x, y, x + 80, y + sv * 10, 4)); Xp(fin); }
      else if (ti === 0) { const o = A(x + 8, y + sv * 8); run(seg(x - 4, y, x + 6, y, 1), '3 5'); Xp(fin); B(seg(x - 90, 131, o[0] - 6, o[1], 5)); }
      else if (ti === 1) { run(seg(x, y, x + 70, y + sv * 16, 4)); opp(seg(x + 8, y + sv * 18, x + 70, y + sv * 30, 4)); bal = [fin[0] + 10, fin[1]]; }
      else if (/décroche/.test(txt)) { run(seg(x, y, x - 50, y + sv * 10, 3)); const t = C(x - 120, 131); B(seg(t[0], t[1], fin[0] - 6, fin[1], 5)); }
      else if (ti === 2) { run(curve(x, y, x + 40, y + sv * 10, x + 70, 131 + jt(16), 8)); B(seg(x - 70, 131 + sv * 40, fin[0] + 8, fin[1], 5)); }
      else { A(x + 44, y - 12); A(x + 44, y + 16); run(curve(x, y, x + 44, y + 2, 352, 131 + jt(14), 10)); B(curve(x - 60, 131, x + 40, y + sv * 50, fin[0] + 8, fin[1], 8)); O(fin); }
      break;
    }
    case 'sf': { // sous la pression de deux ou trois adversaires
      const x = cx(DEF ? Z[0] + 20 : Z[1] - 20), y = ly, q = [x, y];
      run(seg(x - 20, y, x, y, 1));
      const os = [[x + 26, y - 18], [x + 28, y + 16], [x - 4, y + sv * 28]].slice(0, ti === 3 ? 3 : 2);
      for (const o of os) opp(seg(o[0] + (o[0] - x) * 0.6, o[1] + (o[1] - y) * 0.6, o[0], o[1], 2));
      if (ti === 0) { Xp(q); bal = P(x + 20, y + 2); }
      else if (ti === 1) { B(curve(x, y, x + 60, y - sv * 60, x + 110, touche(y), 6)); }
      else if (ti === 2) { const t = C(x - 30, y - sv * 50); B(seg(x, y, t[0], t[1], 4)); }
      else { run(seg(x, y, x + 50, y - sv * 4, 3)); const t = C(x + 110, 131 + jt(20)); B(seg(fin[0], fin[1], t[0], t[1], 4)); O(t); }
      break;
    }
    default: return null;
  }
  encre(g, it);
  if (!bal && fin) bal = [fin[0] + 12, fin[1] + 4];
  if (bal) g.appendChild(el('circle', { cx: clamp(bal[0], 6, 394), cy: clamp(bal[1], 6, 256), r: 4.5, fill: '#fff', class: 'fade', style: '--d:.6s' }));
  if (cpa) { const t = el('text', { x: 300, y: 20, 'font-size': 12, 'text-anchor': 'middle', fill: '#FFD976', style: 'font-family:Inter,sans-serif;font-weight:800', class: 'fade' }); t.textContent = cpa; if (M.mt2) t.setAttribute('transform', `rotate(180 300 16)`); g.appendChild(t); }
  if (M.mt2) { g.setAttribute('transform', `rotate(180 ${PW / 2} ${PH / 2})`); const f = q => q && [PW - q[0], PH - q[1]]; return fin ? { st: f(st || fin), fin: f(fin) } : null; }
  return fin ? { st: st || fin, fin } : null;
}
function tirSurCage(gsvg, n) {
  const ti = n.ti, g = el('g', {});
  gsvg.appendChild(g);
  const p = ti === 3 ? [pick([GX + 22, GX + GW - 22]), GT + 14] : ti === 2 ? [GX + 30 + Math.random() * (GW - 60), GT + 20 + Math.random() * 50] : ti === 1 ? [GX + GW / 2 + jt(50), GB - 26 + jt(14)] : [pick([GX - 18, GX + GW + 18, GX + GW / 2 + jt(120)]), pick([GT - 12, GB - 30])];
  if (ti === 0 && p[0] > GX && p[0] < GX + GW) p[1] = GT - 12;
  const it = [...croix(p[0], p[1], 6, ti === 3 ? 'blue' : 'red')];
  if (ti === 3) it.push({ d: wob(circ(p[0], p[1], 15, 14, 12), 1), c: 'blue', w: 2.4 });
  const lab = [tt('scout.tirSurCage_lab.cote'), tt('scout.tirSurCage_lab.sur_gardien'), tt('scout.tirSurCage_lab.arret'), tt('scout.tirSurCage_lab.but')][ti];
  it.push({ text: `${n.lab} ${lab}`, x: clamp(p[0], 50, 350), y: p[1] < GT ? p[1] - 8 : p[1] + 30, size: 22, color: couleurTier(ti), anchor: 'middle' });
  encre(g, it);
}

// Un attribut non vu peut être très bas comme très haut : il compte pour 20 à 90
function famille(f) {
  const ks = ATT.filter(a => a[2] === f), fs = ks.map(a => fourchette(a[0]));
  const vus = fs.filter(Boolean).length;
  if (!vus) return null;
  const ap = aPriori(), all = fs.map(x => x || ap);
  const c = all.reduce((a, x) => a + (x.lo + x.hi) / 2, 0) / all.length, hw0 = Math.max(3, Math.sqrt(all.reduce((a, x) => a + Math.pow((x.hi - x.lo) / 2, 2), 0)) / all.length * 1.6);
  const lo = R(c - hw0), hi = R(c + hw0);
  return { lo, hi, hw: (hi - lo) / 2, vus, nv: ks.length - vus };
}
const opa = hw => hw > 15 ? 0.3 : hw > 8 ? 0.55 : hw > 5 ? 0.8 : 1;
function bande(f, prev, vrai) {
  const was = prev ? `<span class="was" style="left:${prev.lo}%;width:${Math.max(1, prev.hi - prev.lo)}%"></span>` : '';
  const b = f ? `<span class="band" style="left:${f.lo}%;width:${Math.max(1, f.hi - f.lo)}%;opacity:${opa(f.hw)}"></span>` : '';
  return `<div class="track">${was}${b}${vrai != null ? `<span class="tv" style="left:${vrai}%"></span>` : ''}</div>`;
}
function ligne(nm, f, prev, vrai) {
  const val = vrai != null ? `${etH(vrai)} <span class="${f && vrai >= f.lo && vrai <= f.hi ? 'ink b' : 'ink r'}" style="font-size:18px">${f ? (vrai >= f.lo && vrai <= f.hi ? '✓' : '✗') : ''}</span>` : f ? etH(f.lo, f.hi) : `<span class="un">${tt('scout.ligne_val.non_vu')}</span>`;
  return `<div class="rg"><span class="${f ? '' : 'un'}">${nm}</span>${bande(f, prev && f && (prev.lo !== f.lo || prev.hi !== f.hi) ? prev : null, vrai)}<b>${val}</b></div>`;
}
// Carte à 4 familles : la moyenne en grand, le détail au toucher
function carteFamilles(opts = {}) {
  return `<div class="fams">${FAM.map(([f, nm]) => {
    const x = famille(f), ks = ATT.filter(a => a[2] === f);
    const nouv = opts.apres && ks.some(a => S.vuMatch.includes(a[0]));
    const vrai = opts.verite ? R(ks.reduce((a, [k]) => a + S.k.v[k], 0) / ks.length) : null;
    const prevs = ks.map(a => S.prev[a[0]]).filter(Boolean);
    const prev = !opts.verite && prevs.length ? { lo: R(prevs.reduce((a, p) => a + p.lo, 0) / prevs.length), hi: R(prevs.reduce((a, p) => a + p.hi, 0) / prevs.length) } : null;
    const ct = x && !opts.verite ? certi(x.hw)[0] : '';
    return `<button type="button" class="fam" data-f="${f}"><div class="hd2"><span><span class="nm">${nm}${nouv ? ` <small class="fnew">${tt('scout.carteFamilles.vu_ce_match')}</small>` : ''}</span><span class="sb">${ks.map(a => a[1]).join(', ')}</span></span>
      <span class="rv ${x ? '' : 'unk'}">${x ? (opts.verite ? etH(vrai) : etH(x.lo, x.hi)) : FS_COM.etoiles(null, null, { inconnu: 1 })}</span></div>
      ${bande(x, prev && x && (prev.lo !== x.lo || prev.hi !== x.hi) ? prev : null, vrai)}
      <div class="cx"><span>${!x ? tt('scout.carteFamilles.encore_vu') : opts.verite ? tt('scout.carteFamilles.notais', { etH: etH(x.lo, x.hi) }) : x.nv ? tt('scout.carteFamilles.dont_non', { nv: x.nv }) : tt('scout.carteFamilles.tout_vu')}</span>${ct ? `<span class="tag ${{ [tt('commun.certi.flou')]: 'red', [tt('scout.certi.correct')]: 'gold' }[ct] || ''}">${ct}</span>` : ''}</div></button>`;
  }).join('')}</div><div id="det"></div>`;
}
function brancherFamilles(opts = {}) {
  let ouvert = null;
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
    const f = b.dataset.f;
    ouvert = ouvert === f ? null : f;
    document.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('open', x.dataset.f === ouvert));
    $('det').innerHTML = ouvert ? `<div class="detail">${ATT.filter(a => a[2] === f).map(([k, nm]) => ligne(nm, fourchette(k), opts.verite ? null : S.prev[k], opts.verite ? S.k.v[k] : null)).join('')}</div>` : '';
  });
}
function caractere(verite) {
  return `<div class="chars">${HORS.map(([k, nm]) => { const f = fourchetteHors(k); return `<div>${nm}<b>${verite ? etA(S.k.h[k]) + (f ? (S.k.h[k] >= f.lo && S.k.h[k] <= f.hi ? ' ✓' : ' ✗') : '') : f ? etA(f.lo, f.hi) : '?'}</b>${verite && f ? `<span>${tt('scout.caractere.notais', { etA: etA(f.lo, f.hi) })}</span>` : ''}</div>`; }).join('')}</div>`;
}


/* ---------- règles du rapport : l'attente vient de l'effectif au poste ---------- */
const RECO = [['abs', tt('scout.RECO.coup_ur'), tt('scout.RECO.prise_position_forte_club')], ['oui', tt('scout.RECO.recruter'), tt('scout.RECO.offre_prudente')], ['revoir', tt('commun.RECO.suivre'), tt('scout.RECO.possible_convaincu')], ['non', tt('scout.RECO.ecarter'), tt('scout.RECO.passe_autre_chose')]];
const RECON = Object.fromEntries(RECO.map(r => [r[0], r[1]]));
const RANG = { non: 0, revoir: 1, oui: 2, abs: 3 }, RK = ['non', 'revoir', 'oui', 'abs'];
const repere = D => D.T != null ? [D.T, D.R] : G.eff[D.k.poste];
// c ≥ T+3 : Signer absolument ; T−3 ≤ c < T+3 : Signer ; R ≤ c < T−3 : À revoir ; c < R : Ne pas signer. « Un titulaire tout de suite » relève le cran, « pour la rotation » l'abaisse.
function recoAttendue(c, D) {
  const [T, Rr] = repere(D), base = c >= T + 3 ? 3 : c >= T - 3 ? 2 : c >= Rr ? 1 : 0;
  return RK[clamp(base + TYPES[D.dem.type][2], 0, 3)];
}
// 17/12 : la confiance part de 50 et bouge doucement : un seul joueur mal estimé ne la fait plus passer de 100 à 85.
// Chaque fait compte à moitié, au plus 6 points, et l'effet s'amortit près de 0 et de 100.
const conf = (delta, lab) => { if (!delta) return; const m = delta > 0 ? Math.min(1, (100 - G.conf) / 40) : Math.min(1, G.conf / 40); let d = clamp(R(delta * 0.5 * Math.max(0.25, m)), -6, 6); if (!d) d = delta > 0 ? 1 : -1; G.conf = clamp(G.conf + d, 0, 100); G.hist.push([lab, d]); return d; };
function envoyerRapport(D, auto) {
  [D.T, D.R] = G.eff[D.k.poste];
  D.rapD = G.d; D.statut = 'rendu';
  if (G.d > D.ech) { D.retard = G.d - D.ech; conf(-3, tt('scout.envoyerRapport.rapport_sur_rendu_retard', { nom: D.k.nom })); }
  D.sig = signature(D);
  if (D.sig.cas === 'nego') { if (!auto) return; finirSignature(D, Math.min(D.sig.nego.p0 * 0.85, D.sig.plafond)); }
  planB(D, D.sig);
}
function signature(D) {
  const K = D.k, C = G.conf, abs = D.reco === 'abs', o = { val: K.val };
  const A2 = D.avis2 && D.avis2.v2 ? D.avis2.contre : null;
  if (A2 === 'refuse') { D.signe = 'rival'; o.cas = 'avis2'; return o; }
  if (!['abs', 'oui'].includes(D.reco) && A2 !== 'signe') { D.signe = 'rival'; o.cas = 'non'; return o; }
  // le scout rival a été plus rapide
  if (D.parti[K.uid] || (D.course && D.course.u === K.uid && G.d > D.course.d)) { D.signe = 'rival'; o.cas = 'course'; if (D.course) D.course.su = 1; return o; }
  // on ne signe pas un joueur que personne n'a vu jouer, ni un joueur à qui personne n'a parlé
  if (!D.vus.length) { D.signe = 'rival'; o.cas = 'pasvu'; return o; }
  // 14/12 : quota d'étrangers plein : le club ne peut pas l'inscrire
  if (estEtr(K) && quotaPlein()) { D.signe = 'rival'; o.cas = 'quota'; return o; }
  // 09/12 : ne pas avoir parlé au joueur n'empêche plus la signature ; c'est le DS qui négocie (l'entretien reste un atout)
  const mise = A2 === 'signe' ? 0.8 : C >= 70 ? (abs ? 1.1 : 0.9) : C >= 40 ? 0.8 : abs ? 0.8 : 0;
  o.mise = mise;
  if (!mise) { D.signe = 'rival'; o.cas = 'range'; return o; }
  // le club fixe un plafond ; l'agent ouvre plus haut : c'est au scout de faire baisser le prix
  // 17/12 : un joueur que je propose moi-même (repéré en match, gardé…) est jugé sur son vrai prix et sur ce qui reste au club,
  // pas sur une enveloppe de demande ; si le club dit non, il dit pourquoi (o.pourquoi)
  const resteC = D.dem.perso ? resteClub() : null, valMax = K.val * (abs ? 1.3 : 1.1) * (C >= 70 ? 1.1 : 1);
  o.plafond = D.dem.perso ? Math.min(resteC, valMax) : Math.min(envDe(D.dem), valMax);
  o.limite = D.dem.perso ? (resteC < valMax ? 'reste' : 'valeur') : envDe(D.dem) < valMax ? 'env' : 'valeur';
  const ag = D.noms.agent, cr = credDe(ag), cv = D.course && D.course.u === K.uid;
  const promA = promis(K, 'argent'), p0 = K.val * (1.18 + rnd() * 0.15) * (1 + (2.5 - cr) * 0.06) * (promA ? 1.06 : 1); // « l'argent n'est pas un problème » : l'agent s'en souvient
  o.nego = { agent: ag, p0, prix: p0, ech: [], fin: 0, rivalDit: cv || rnd() < 0.5 ? D.rival : null, rivalVrai: !!cv, promA };
  o.cas = 'nego';
  return o;
}
const credDe = ag => FS_AGENTS.rel(G, ag); // la relation avec cet agent
// une signature conclue avec un agent : à la deuxième, il entre dans le Réseau
function affaireAgent(nom, J) { FS_AGENTS.parti(G, J.mid); if (FS_AGENTS.affaire(G, nom)) G.flash.push([tt('agt.reseau', { nom }), tt('agt.reseau_txt')]); }
function finirSignature(D, prix) {
  const K = D.k, o = D.sig, mise = o.mise;
  o.prix = prix;
  if (prix > o.plafond + 1e-6) { D.signe = 'rival'; o.cas = 'cher'; return; }
  const fam = D.entretiens.includes('parents') ? D.trust.parents : 2.5;
  o.fa = { a: mise >= 1.1 ? 0.85 : mise >= 0.9 ? 0.7 : 0.6, e: D.exig ? 0.95 : 0.8, f: fam / 5, p: G.club.prestige };
  o.be = { a: 0.8, e: 0.6, f: 0.5, p: G.club.prestR };
  const sc = x => 0.3 * x.a + 0.3 * x.e + 0.25 * x.f + 0.15 * x.p, hasard = () => R((rnd() * 0.06 - 0.03) * 1000) / 1000;
  o.atouts = Object.values(D.secrets).filter(x => x.atout).length; o.at = R(o.atouts * 0.03 * 1000) / 1000;
  if (D.attire === K.uid) o.at += 0.05;
  o.hf = hasard(); o.hb = hasard(); o.sf = sc(o.fa) + o.hf + o.at; o.sb = sc(o.be) + o.hb;
  D.signe = o.sf > o.sb ? 'nous' : 'rival'; o.cas = 'offre';
  if (D.signe === 'nous') {
    D.prix = prix; affaireAgent(D.noms.agent, K); arriveeRecrue(K, D); if (window.FS_SON) FS_SON.jouer('signature');
    if (estEtr(K) && quotaS()) G.quota.n++;
    if (prix > 5) { G.rep = clamp(G.rep + 8, 0, 100); o.rep = 8; }
    if (prix <= K.val * 0.92) { o.affaire = 1; conf(2, tt('scout.finirSignature.bonne_negociation', { nom: K.nom })); }
  }
}
/* ---------- l'agent : trois échanges, des arguments tirés de ce que tu as vraiment vu ---------- */
const ARGT = { [tt('commun.TRAITS_Fragile.fragile')]: tt('scout.ARGT_Fragile.se_blesse_trop_ischios'), [tt('commun.TRAITS_Violent.violent')]: tt('scout.ARGT_Violent.cartons_betes_ca_coute'), [tt('scout.genJoueur.febrile')]: tt('scout.ARGT_Fbrile.dans_gros_matchs_disparait'), [tt('scout.TRAITS_Maladroit.maladroit')]: tt('scout.ARGT_Maladroit.rate_gestes_simples'), [tt('scout.TRAITS_Irrgulier.irregulier')]: tt('scout.ARGT_Irrgulier.bon_match_puis_trois'), [tt('commun.TRAITS_Perso.perso')]: tt('scout.ARGT_Perso.joue_pour_lui_passe') };
function argumentsNego(D) {
  const K = D.k, A = [], cv = D.course && D.course.u === K.uid;
  for (const t of Object.keys(D.tr)) if (ARGT[t]) { const st = statutTrait(t); A.push({ id: 't' + t, txt: ARGT[t], src: st === tt('scout.statutTrait.confirme') ? tt('scout.argumentsNego_src.trait_confirme', { t }) : tt('scout.argumentsNego_src.trait_soupconne', { t }), f: st === tt('scout.statutTrait.confirme') ? 3 : 2, doute: st !== tt('scout.statutTrait.confirme'), vrai: K.traits.includes(t), faux: tt('scout.argumentsNego_faux.jamais_eu_probleme_vous', { t }) }); }
  const fa = ATT.map(([k]) => [k, fourchette(k)]).filter(([k, f]) => f && w(K.poste, k) >= 2 && (f.lo + f.hi) / 2 < 62).sort((a, b) => (a[1].lo + a[1].hi) - (b[1].lo + b[1].hi)).slice(0, 2);
  for (const [k, f] of fa) A.push({ id: 'a' + k, txt: tt('scout.argumentsNego_txt.juste_ai_vu_difficulte', { x: AN[k] }), src: tt('scout.argumentsNego_src.observations', { toLowerCase: AN[k].toLowerCase(), etT: etT(f.lo, f.hi) }), f: f.hw <= 8 ? 2 : 1, vrai: K.v[k] < 64, faux: tt('scout.argumentsNego_faux.regardez_derniers_matchs_avant', { x: AN[k] }) });
  if (D.piedVu && K.pf <= 3) A.push({ id: 'pied', txt: tt('scout.argumentsNego_txt.joue_pied_ca_se', { fort: FS_COM.pied(K.fort) }), src: tt('scout.argumentsNego_src.observations_pied_faible'), f: 1, vrai: K.pf <= 2, faux: tt('scout.argumentsNego_faux.pied_faible_tire_corners') });
  if (D.moralSu && ['doute', 'deprime'].includes(K.moral)) A.push({ id: 'mor', txt: tt('scout.argumentsNego_txt.traverse_passe_difficile_ca'), src: tt('scout.argumentsNego_src.entretien_moral'), f: 2, vrai: true });
  if (Object.values(D.secrets).some(x => x.vend)) A.push({ id: 'sec', txt: tt('scout.argumentsNego_txt.doit_vendre_avant_hiver', { club: K.club }), src: tt('scout.argumentsNego_src.confidence_entraineur'), f: 3, vrai: true });
  A.push({ id: 'riv', txt: tt('scout.argumentsNego_txt.personne_autre_fait_offre'), src: D.rivInfo === 'bluff' ? tt('scout.argumentsNego_src.sais_agent_bluffe') : (D.rivInfo === 'vrai' || (cv && D.course.su)) ? tt('scout.argumentsNego_src.risque_sais_rival_sur') : tt('scout.argumentsNego_src.culot_sais_rien'), f: 3, vrai: !cv, faux: tt('scout.argumentsNego_faux.personne_envoye_offre_ferme', { rival: D.rival }), revele: 1, doute: !D.rivInfo && !(cv && D.course.su) });
  if (D.agSu) A.push({ id: 'com', txt: tt('scout.argumentsNego_txt.peut_prevoir_prime_pour'), src: D.agSu.cupide ? tt('scout.argumentsNego_src.entretien_gourmand') : tt('scout.argumentsNego_src.entretien_dit_courir_apres'), f: 3, vrai: agentDe(D.noms.agent).cupide, faux: tt('scout.argumentsNego_faux.vous_me_prenez_pour') });
  if (D.agPrix) A.push({ id: 'ancre', txt: tt('scout.argumentsNego_txt.vous_aviez_parle_tient', { mv: mv(D.agPrix) }), src: tt('scout.argumentsNego_src.annonce_entretien'), f: D.agPrix < D.sig.nego.prix ? 2 : 1, vrai: true });
  if (D.exig) A.push({ id: 'ex', txt: tt('scout.argumentsNego_txt.lui_garantit_veut_non', { x: EXIGS[K.exig][0] }), src: tt('scout.argumentsNego_src.confie'), f: 2, vrai: true });
  if (ATTQ.includes(K.poste) && K.b <= 2) A.push({ id: 'stat', txt: tt('scout.argumentsNego_txt.matchs_pour_joueur_offensif', { cap: cap(tt('commun.stats.texte', { b: K.b })), m: K.m }), src: tt('scout.argumentsNego_src.chiffres_publics'), f: 1, vrai: true });
  else if (K.m <= 21) A.push({ id: 'stat', txt: tt('scout.argumentsNego_txt.seulement_matchs_cette_saison', { m: K.m }), src: tt('scout.argumentsNego_src.chiffres_publics'), f: 1, vrai: true });
  if (momentsDe(D).some(n => n.eclair || n.ti === 3)) A.push({ id: 'trop', txt: tt('scout.argumentsNego_txt.sait_vaut_vraiment_vu'), src: tt('scout.argumentsNego_src.moments_marquants'), f: -1, vrai: true });
  return A;
}
// le directeur sportif négocie seul : il ne joue que les arguments sûrs que le scout lui a remontés
function negoDS(D) {
  const n = D.sig.nego, A = argumentsNego(D).filter(a => a.f > 0 && !a.doute).sort((x, y) => y.f - x.f).slice(0, 3);
  for (const a of A) jouerArg(D, a);
  n.fin = 1;
}
function jouerArg(D, a) {
  const n = D.sig.nego, cr = credDe(n.agent), eff = 1 + (cr - 2.5) * 0.08;
  let rep, dp;
  if (a.f < 0) { dp = 0.1; rep = tt('scout.jouerArg.ah_vous_avez_vu'); }
  else if (a.vrai) {
    dp = -[0, 0.05, 0.09, 0.13][a.f] * eff;
    rep = a.f === 3 ? pick(tt.l('scout.jouerArg.vous_etes_bien_renseigne')) : a.f === 2 ? pick(tt.l('scout.jouerArg.admettons')) : pick(tt.l('scout.jouerArg.ca_change_grand_chose'));
    if (a.f === 3) FS_AGENTS.rel(G, n.agent, 0.25);
  } else { dp = 0.06; rep = a.faux; FS_AGENTS.rel(G, n.agent, -1); if (a.revele && D.course) D.course.su = 1; }
  n.prix = Math.max(D.k.val * 0.72, n.prix + n.p0 * dp);
  n.ech.push({ id: a.id, txt: a.txt, rep, prix: n.prix, ok: a.vrai && a.f > 0, faux: !a.vrai });
  if (n.ech.length >= 3) n.fin = 1;
}
// plan B : si le joueur principal ne signe pas, le club tente le nom que le scout a choisi
function planB(D, o) {
  // 17/12 : rarement, le club prend AUSSI un deuxième joueur de la même demande : il est bon (« Coup de cœur » ou « À recruter »),
  // vu jouer, le club te fait confiance, il reste l'argent, et l'effectif a la place (pas pour un titulaire unique)
  if (D.signe === 'nous') {
    if (D.deux || !D.proposees.length || G.conf < 60 || D.dem.type === 'titulaire' || D.dem.perso) return;
    D.deux = 1;
    const u = D.proposees.find(x => x !== D.k.uid && !D.parti[x] && vuJouer(D, x) && D.rap && D.rap[x] && ['abs', 'oui'].includes(D.rap[x].reco)); if (u == null) return;
    const p = ALLP[u], prix = p.val * 0.95, bon = D.rap[u].reco === 'abs' || verite(p) >= G.eff[p.poste][1] + 3;
    if (!bon || prix > resteClub() * 0.5 || rnd() > 0.35) return;
    o.bs = [{ p, prix, cas: 'signe', deux: 1 }]; o.b = o.bs[0]; D.prix2 = prix; D.signe2 = u; arriveeRecrue(p, D);
    return;
  }
  // les autres joueurs recommandés, dans l'ordre du rapport : le club les tente l'un après l'autre
  if (!D.proposees.length) return;
  o.bs = [];
  for (const u of D.proposees) {
    const p = ALLP[u], b = { p }; o.bs.push(b); o.b = b;
    if (D.parti[u]) { b.cas = 'parti'; continue; }
    if (!vuJouer(D, u)) { b.cas = 'pasvu'; continue; }
    if (G.conf < 40) { b.cas = 'range'; continue; }
    b.prix = p.val * 0.9;
    if (b.prix > (D.dem.perso ? resteClub() : envDe(D.dem))) { b.cas = 'cher'; continue; }
    const ch = 0.5 + 0.3 * (G.club.prestige - G.club.prestR) + (vuEnVrai(D, u) ? 0.1 : 0) + (D.rap && D.rap[u] && D.rap[u].reco === 'abs' ? 0.05 : 0);
    if (rnd() < ch) { b.cas = 'signe'; D.planB = u; D.prixB = b.prix; arriveeRecrue(ALLP[u], D); return; }
    b.cas = 'refus';
  }
}
// 23/12 : ce que tu as promis en entretien (titu, tous, tribune, argent) : gardé dans la partie, relu à la négociation et six mois après la signature
const promis = (J, t) => (G.promesses || []).some(p => p.u === J.uid && p.t === t);
function bilanPromesses(D) {
  const K = D.k, L = []; if (D.signe !== 'nous') return L;
  if (promis(K, 'tribune')) L.push([tt('ent.prom.places'), -1]);
  const t = promis(K, 'tous') ? 0.85 : promis(K, 'titu') ? 0.6 : 0; if (!t) return L;
  const x = { J: K, D, s: D.saison || G.saison }, rA = (G.recA || {})[K.uid], R1 = resSaison().filter(r => !rA || r.n > rA.n); if (R1.length < 4) return L;
  const pct = Math.round(R1.reduce((n, r) => { const l = joueDans(x, r); return n + (l ? (l.mn != null ? l.mn : 90 - (l.min || 0)) : 0); }, 0) / (R1.length * 90) * 100), oui = pct >= t * 100;
  L.push([tt(oui ? 'ent.prom.oui' : 'ent.prom.non', { nom: K.nom, pct }), oui ? 1 : -2]);
  return L;
}
function sixMois(D) {
  const K = D.k, [a, b] = D.pot, v = verite(K), signer = ['abs', 'oui'].includes(D.reco), L = [];
  if (signer && D.signe === 'nous') L.push([tt('scout.sixMois.signe_chez_nous', { nom: K.nom }), 2]);
  if (signer && D.signe === 'rival' && D.sig.cas === 'offre') L.push([tt('scout.sixMois.parti_chez', { nom: K.nom, rival: D.rival }), 0]);
  const f = K.age < 22 ? 0.21 : K.age < 26 ? 0.25 : 0.17;
  const n6 = R(K.niveau + (v - K.niveau) * f + gauss() * 1.5), lo = R(K.niveau + (a - K.niveau) * f) - 1, hi = R(K.niveau + (b - K.niveau) * f) + 1;
  if (!D.sansEst) L.push([tt('scout.sixMois.forme_fourchette_laissait_attendre', { etT: etT(K.niveau), etT2: etT(n6), x: tt(n6 >= lo && n6 <= hi ? 'scout.sixMois.juste' : n6 > hi ? 'scout.sixMois.mieux' : 'scout.sixMois.moins') }), n6 >= lo && n6 <= hi ? 1 : n6 > hi ? 0 : -1]);
  if (D.planB != null) { const p = ALLP[D.planB], q = verite(p) + gauss() * 6, r = q >= D.T ? [tt('scout.sixMois_r.bonne_premiere_saison'), 2] : q >= D.R ? [tt('scout.sixMois_r.rodage'), 0] : [tt('scout.sixMois_r.peine_imposer'), -2]; L.push([tt('scout.sixMois.plan_signe_chez_nous', { nom: p.nom, x: r[0] }), r[1]]); }
  if (D.dem.impose) L.push([tt('scout.sixMois.directeur_sportif_eu_avis'), 1]);
  return L.concat(bilanPromesses(D));
}
const NEWS = [[42, tt('scout.NEWS.apres_six_semaines')], [105, tt('scout.NEWS.apres_trois_mois_demi')]];
const newsDue = D => !D.attendu && D.signe === 'nous' && D.statut === 'rendu' && (D.news || []).length < NEWS.length && G.d >= D.rapD + NEWS[(D.news || []).length][0] && G.d < D.rapD + 182;
// une recrue dans un résumé : sa carte, puis ses chiffres (ou un mot tant qu'elle vient d'arriver)
function ligneNouvelle(J, mot) {
  const x = !mot && recrueDe(J.uid);
  return `<div class="lcell">${FS_COM.carteJoueur(J)}${x ? FS_COM.depuisHtml(saisonsRecrue(x).slice(-1), { recrue: 1 }).replace(/^<h2.*?<\/h2>/, '') : mot ? `<p class="mini">${esc(mot)}</p>` : ''}</div>`;
}
const momentsDe = e => e.journal.flatMap(j => j.notes.filter(n => n.marque).map(n => ({ ...n, e: j.e })));
function jugement(D) {
  const K = D.k, [a, b] = D.pot, v = verite(K), larg = b - a, dedans = v >= a && v <= b, dessus = v > b, ecart = dessus ? v - b : a - v, tr = tranche(K.age);
  const gain = dedans ? (larg <= 10 ? 8 : larg <= 20 ? 4 : 1) : dessus ? (ecart <= 5 ? 0 : ecart <= 10 ? -5 : -10) : -10;
  const L = D.sansEst ? [] : [[tt('scout.jugement_L.estimation', { mot: tr.mot, etT: etT(v), etT2: etT(a, b), x: dedans ? (larg > 20 ? tt('scout.jugement_L.juste_mais_trop_prudente') : 'juste') : dessus ? (ecart <= 5 ? tt('scout.jugement_L.fait_peu_mieux_club') : tt('scout.jugement_L.as_sous_estime')) : tt('scout.jugement_L.as_surestime') }), gain]];
  if (D.nivE != null && D.niv0 != null && K.age < 26) { const dn = Math.abs(D.nivE - FS_COM.palier(D.niv0)); L.push([tt('scout.jugement.niveau_poste_jour_rapport', { etT: etT(D.niv0), nomPalier: FS_COM.nomPalier(D.nivE) }), dn <= 1 ? 2 : dn <= 2 ? 0 : -2]); }
  const cl = v < D.R ? 0 : v <= D.T + 3 ? 1 : 2;
  const RV = { abs: [-6, 0, 6], oui: [-3, 2, 4], revoir: [2, 1, -3], non: [0, 0, -6] }; // écarté : malus seulement s'il s'avère très bon, sinon rien
  L.push([tt('scout.jugement.avais_ecrit', { x: RECON[D.reco], x2: [tt('scout.jugement.plafonne_sous_remplacant') + etT(D.R) + ')', tt('scout.jugement.devenu_joueur_correct_pour'), tt('scout.jugement.explose_dessus_titulaire') + etT(D.T) + ')'][cl] }), RV[D.reco][cl]]);
  const att = recoAttendue((a + b) / 2, D);
  if (!D.sansEst && Math.abs(RANG[D.reco] - RANG[att]) >= 2) L.push([tt('scout.jugement.rapport_incoherent_avec_estimation', { etT: etT(a, b), etT2: etT(D.T), etT3: etT(D.R), x: RECON[att] }), -4]);
  let bonusB = 0;
  if (D.planB != null) { const p = ALLP[D.planB], vp = verite(p); L.push([tt('scout.jugement.plan_atteint', { nom: p.nom, etT: etT(vp), x: vp >= D.T + 3 ? tt('scout.jugement.vraie_trouvaille') : vp >= D.R ? tt('scout.jugement.bon_joueur_pour_poste') : tt('scout.jugement.niveau') }), vp >= D.T + 3 ? 6 : vp >= D.R ? 2 : -5]); if (vp >= D.T + 3) bonusB = 3; }
  // les autres joueurs du rapport : un avis compte aussi, un peu moins (coefficients à calibrer)
  for (const x of D.autresAvis || []) {
    if (x.u === D.planB) continue;
    const p = ALLP[x.u], vp = verite(p), c2 = vp < D.R ? 0 : vp <= D.T + 3 ? 1 : 2, RV2 = { abs: [-3, 0, 3], oui: [-2, 1, 2], revoir: [1, 0, -2], non: [0, 0, -3] };
    L.push([tt('scout.jugement.aussi_dans_rapport', { nom: p.nom, x: RECON[x.reco], x2: tt.l('scout.jugement.sous_niveau_remplacant')[c2] }), RV2[x.reco][c2]]);
  }
  if (D.avis2 && D.avis2.v2 && D.avis2.contre) {
    // le club est allé contre toi : qui avait raison ? (ton avis « recruter » est juste si le joueur tient au moins le niveau du remplaçant)
    const raison = ['abs', 'oui'].includes(D.reco) ? v >= D.R : v < D.R;
    L.push([tt(raison ? 'avis2.contre_tort' : 'avis2.contre_raison', { nom: D.avis2.nom.split(' ')[0] }), raison ? 8 : -3]);
    if (raison && !D.avis2.juge) { D.avis2.juge = 1; G.ecoute = (G.ecoute || 0) + 1; }
  } else if (D.avis2 && D.potC != null) { const moi = Math.abs(v - D.potC), lui = Math.abs(v - D.avis2.c), d = moi + 3 < lui ? 2 : lui + 3 < moi ? -2 : 0; L.push([tt(d > 0 ? 'avis2.toi' : d < 0 ? 'avis2.lui' : 'avis2.egal', { nom: D.avis2.nom, etT: etT(D.avis2.pot[0], D.avis2.pot[1]) }), d]); }
  if (D.signe === 'nous' && D.prix >= G.club.maxT * 0.3 && v < D.R) L.push([tt('scout.jugement.recrue_chere_echoue'), -15]);
  let rep = 0;
  if (K.pep) {
    const nous = D.signe === 'nous', reco = RANG[D.reco] >= 2;
    L.push([tt('scout.jugement.etait_pepite', { toLowerCase: MASQUES[K.pep.masque][0].toLowerCase(), x: nous ? tt('scout.jugement.as_fait_venir_pour') : reco ? tt('scout.jugement.avais_recommandee_club_ratee') : tt('scout.jugement.echappe') }), nous ? 6 : reco ? 2 : 0]);
    rep += nous ? 8 : reco ? 3 : 0;
  }
  const eclairMarque = momentsDe(D).find(n => n.eclair);
  if (eclairMarque && K.pep) { L.push([tt('scout.jugement.avais_marque_avais_vu', { txt: eclairMarque.txt }), 2]); rep += 2; }
  if (D.signe === 'nous' && v >= D.T + 3) rep += 3;
  if (D.signe === 'nous' && D.prix > 5 && v < D.R) rep -= 5;
  rep += bonusB;
  return { L, v, rep };
}
// le rapport part : le premier joueur que le scout conseille de recruter porte la demande, les autres recommandés suivent dans l'ordre
const valPalier = n => 45 + n * 10 / 3;
function transmettre(D) {
  const recrute = u => ['abs', 'oui'].includes(D.rap[u].reco);
  const star = D.ordre.find(recrute) != null ? D.ordre.find(recrute) : D.ordre[0];
  D.star = star; focus(D, star); S = D;
  const r = D.rap[star], K = D.k, sansEst = r.reco === 'non' && r.n == null, nf0 = sansEst ? nfDe(D, star) : null, est = K.age < 26 ? r.p : r.n, c = sansEst ? R((nf0[0] + nf0[1]) / 2) : valPalier(est);
  D.sansEst = sansEst ? 1 : 0; D.reco = r.reco; D.potC = c; D.potM = 8; D.pot = [clamp(R(c - 8), 40, 99), clamp(R(c + 8), 40, 99)];
  D.horizon = r.hor; D.nivE = r.n; D.niv0 = K.niveau;
  D.proposees = D.ordre.filter(u => u !== star && recrute(u));
  D.autresAvis = D.ordre.filter(u => u !== star).map(u => ({ u, ...D.rap[u], niv0: ALLP[u].niveau }));
  // 23/12 (Jérome) : mercato fermé, le club négocie tout de suite ; la réponse tombe en quelques jours, le joueur arrive à l'ouverture
  if (!fenetre(G.d) && !D.dem.joker) { D.statut = 'attente'; D.horsM = 1; finJour(tt('scout.VUES.rapport_3', { nom: K.nom }), 'rapport'); D.repD = recrute(star) ? G.d + 3 + Math.floor(rnd() * 6) : G.d; return suite(); }
  envoyerFin(D);
}
// la réponse du club à un rapport rendu mercato fermé est arrivée
const reponseDue = () => G.dossiers.some(D => D.statut === 'attente' && G.d >= (D.repD || 0));
// les joueurs signés avant l'ouverture : G.arrivees = [{ u, id (dossier), d (jour), s (saison) }] ; ils entrent dans l'effectif à l'ouverture du mercato
const arriveeDe = u => (G.arrivees || []).find(x => x.u === u);
const arriveeTxt = () => { const f = FENETRES[G.d < HIV() ? 1 : 0]; return tt('scout.hm.arrivee', { d: f.debut || jourLong(f.de) }); };
function promettreArrivee(J, D) {
  const ete = G.d >= HIV(); // l'ouverture qui vient : celle de l'hiver, ou l'été de la saison suivante
  (G.arrivees = G.arrivees || []).push({ u: J.uid, id: D.id, s: G.saison + (ete ? 1 : 0), txt: arriveeTxt() });
  D.attendu = 1; D.rapD = ete ? 364 : HIV(); if (ete) { D.prochaine = 1; D.saison = G.saison + 1; }
}
function arrivees() {
  const L = (G.arrivees || []).filter(x => x.s <= G.saison && ALLP[x.u]); if (!L.length) return;
  G.arrivees = G.arrivees.filter(x => !L.includes(x)); G.flash = G.flash || [];
  for (const x of L) { const J = ALLP[x.u], D = DS[x.id]; if (D) { D.attendu = 0; D.rapD = G.d; } arriveeRecrue(J, D); if (estEtr(J) && quotaS() && D && D.avance) G.quota.n = Math.min(G.quota.q, G.quota.n + 1); G.flash.push([tt('scout.hm.arrive', { nom: J.nom }), '', 'ok']); }
}
// 17/12 : le deuxième avis, nouvelle règle (l'ancien, un collègue au hasard 1 fois sur 6, est supprimé) :
// c'est le DS qui le demande, de temps en temps, sur n'importe quel avis (même un « À écarter »), un peu plus souvent s'il doute de toi,
// jamais à cause du prix. Il annonce son verdict : il suit ton avis… ou celui du collègue, même contre toi.
// Au verdict de fin de saison : contredit à tort = gros bonus, et le club t'écoute davantage (moins de deuxièmes avis) ; contredit à raison = malus.
function deuxiemeAvis(D) {
  if (D.avis2 !== undefined) return;
  D.avis2 = null;
  if (D.dem.perso || !D.k || !D.reco) return;
  if (rnd() > clamp(0.14 + (G.conf < 50 ? 0.08 : 0) - (G.ecoute || 0) * 0.03, 0.04, 0.25)) return;
  const col = proches()[1], v = verite(D.k), c = R(v + gauss() * (1 - col.fiab) * 16), [T, Rr] = G.eff[D.k.poste];
  const luiOui = c >= Math.max(Rr, T - 3), moiOui = ['abs', 'oui'].includes(D.reco);
  const contre = moiOui !== luiOui && rnd() < (G.conf < 50 ? 0.6 : 0.4) ? (luiOui ? 'signe' : 'refuse') : null;
  D.avis2 = { nom: col.nom, pot: [clamp(c - 6, 40, 99), clamp(c + 6, 40, 99)], c, luiOui, contre, v2: 1 };
}
function envoyerFin(D) {
  if (D.statut === 'attente') D.statut = 'ouvert';
  S = D; deuxiemeAvis(D);
  envoyerRapport(S);
  // la négociation se fait entre le club et l'agent, sans le scout : il n'en apprend que le résultat
  if (D.sig.cas === 'nego') { const n = D.sig.nego; if (!n.fin) negoDS(D); finirSignature(D, n.prix); planB(D, D.sig); }
  ecran('decision', D);
}
// la bulle du collègue sur l'écran de la décision : son estimation à côté de la tienne
function avis2Bulle(D) {
  const a = D.avis2, P = { id: 'ctcol', nom: a.nom, age: 40 }, moi = D.potC, ecart = a.c - moi;
  const k = Math.abs(ecart) < 5 ? 'pareil' : ecart > 0 ? 'mieux' : 'moins';
  const verdict = a.v2 ? `<p class="avis2v ${a.contre ? 'contre' : ''}">${tt(a.contre === 'signe' ? 'avis2.v_signe' : a.contre === 'refuse' ? 'avis2.v_refuse' : 'avis2.v_toi', { nom: esc(a.nom.split(' ')[0]), prenom: esc(D.k.prenom) })}</p>` : '';
  return `<div class="msg them"><span class="ava msgp">${esc(a.nom[0])}${FS_IMG(P)}</span><p><small class="dsn">${tt('avis2.titre', { nom: esc(a.nom) })}</small>${esc(pickV('avis2.' + k).replace(/\{prenom\}/g, D.k.prenom))}<span class="avis2e">${etH(a.pot[0], a.pot[1])}</span></p></div>${verdict}`;
}
// le message du directeur sportif après un rapport : le résultat, et pourquoi, en lien avec ce que le scout a rapporté
function msgDS(D) {
  const K = D.k, o = D.sig, v = { prenom: K.nom, rival: D.rival, club: D.course ? D.course.club : D.rival, prix: o.prix ? mv(o.prix) : '', plafond: mv(o.plafond || envDe(D.dem)), agent: o.nego ? o.nego.agent : D.noms.agent,
    // 20/12 : le recruteur ne fixe aucun prix : on ne cite que la cote de la carte (J.val), le prix demandé et notre limite
    cote: mv(K.val), vendeur: K.libre ? (o.nego ? o.nego.agent : D.noms.agent) : (FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(K.club) : K.club) };
  const faux = D.rivInfo === 'bluff' && D.course && D.course.u === K.uid;
  let k;
  // 20/12 : un prix refusé doit se LIRE au-dessus de la limite, même arrondi (« 100 k€ demandés, limite 100 k€ » n'a pas de sens)
  if (o.cas === 'cher') { const [a, b] = FS_COM.mvEcart(o.prix, o.plafond); v.prix = a; v.plafond = b; }
  if (o.cas === 'cher' && o.limite === 'reste') { k = 'cher_reste'; v.reste = v.plafond; }
  else if (o.cas === 'cher') k = faux ? 'faux_bluff' : D.nivE != null && valPalier(D.nivE) < verite(K) - 6 ? 'cher_mieux' : D.agPrix || D.agSu ? 'cher_info' : 'cher_agent';
  else if (o.cas === 'avis2') k = 'avis2_refuse';
  else if (['non', 'range', 'pasvu', 'inconnu', 'course', 'rupture', 'quota'].includes(o.cas)) k = o.cas === 'course' && faux ? 'faux_bluff' : o.cas;
  else if (D.signe === 'nous') k = D.agPrix || D.agSu || D.rivInfo ? 'signe_agent' : o.atouts ? 'signe_secret' : o.affaire ? 'signe_affaire' : 'signe';
  else k = !D.exig ? 'perdu_exig' : D.entretiens.includes('parents') && D.trust.parents < 2.5 ? 'perdu_famille' : 'perdu';
  return tt('dec.m.' + k, v);
}

function rapportAuto(D) {
  if (!D.actifs.length && !(D.cands || []).length) { D.statut = 'abandon'; return; } // outil de test : plus aucun candidat
  if (D.statut === 'nouveau') ouvrirDossier(D, [D.cands[0].uid], D.cands[0].uid);
  if (D.star == null) { const u = D.actifs.length ? D.actifs[0] : D.cands[0].uid; if (!D.actifs.includes(u)) D.actifs.push(u); D.ecartes = D.ecartes.filter(x => x !== u); D.star = u; }
  focus(D, D.star); S = D;
  const nf = niveauFourchette(D.k.poste), c = R((nf[0] + nf[1]) / 2 + (D.k.age < 22 ? 6 : 0));
  D.potM = 10; D.pot = [clamp(c - 10, 40, 99), clamp(c + 10, 40, 99)]; D.reco = recoAttendue(c, D);
  envoyerRapport(D, true);
}

/* ---------- rendu ---------- */
/* ---------- interface V4 : icônes, dates, en-têtes, cartes ---------- */
const IC = {
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  folder: '<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M2 19v-1a7 7 0 0 1 14 0v1M17 7a3 3 0 0 1 0 6M18 15a5 5 0 0 1 4 5"/>',
  play: '<path d="m8 5 11 7-11 7z"/>', pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  fast: '<path d="m3 5 9 7-9 7zM12 5l9 7-9 7z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 5 5"/>', check: '<path d="m4 12 5 5L20 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>', whistle: '<path d="M4 13c1-3 5-5 8-5h6v7a5 5 0 0 1-10 0M4 13H2M18 8l3-3"/>',
  car: '<path d="M3 13 5 7h14l2 6M3 13h18v6H3zM6 19v2m12-2v2M6 16h1m10 0h1"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="m12 6 4 3-1 5h-6L8 9zM8 9 4 8m5 6-3 5m9-5 3 5m-2-10 4-1"/>',
  down: '<path d="m6 9 6 6 6-6"/>', star: '<path d="m12 2 3 6 7 .9-5 5 .9 7-5.9-3-5.9 3 .9-7-5-5L9 8z"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>', flag: '<path d="M5 22V3h14l-3 5 3 5H5"/>', bed: '<path d="M3 8v12M21 13v7M3 14h18M5 10h6v4H5zM11 12h8a2 2 0 0 1 2 2"/>',
  chat: '<path d="M4 4h16v13H9l-5 4z"/>', report: '<path d="M7 2h10l4 4v15H3V6zM7 11h10M7 15h7"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v7m0-11v1"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
};
const icon = (id, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[id] || IC.info}</svg>`;
// la saison commence le lundi 6 juillet
const MOIS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(tt.mois);
const dateDe = d => new Date(2026, 6, 6 + d + 364 * ((G && G.saison || 1) - 1));
const jourLong = d => { const x = dateDe(d); return tt.dateL(JL[d % 7], x.getDate(), MOIS[x.getMonth()]); };
const jourCourt = jourLong; // 18/12 : les jours s'écrivent en entier partout (« mardi 13 juillet »)
const zoneTxt = c => c.feed.map(f => LIGUES[f[0]].nom).filter((x, i, a) => a.indexOf(x) === i).join(', ');
const BLASON = { rouen: ['FCR', '#c8102e', '#5a0a16'], grenoble: ['GF38', '#1d75ae', '#0d304b'], famalicao: ['FCF', '#2a5bb8', '#0b1f45'], lille: ['LOSC', '#d0102a', '#1a2350'], liverpool: ['LFC', '#c8102e', '#4a0610'] };
const eur = x => x.toLocaleString(tt.loc);
const titre = (t, etat, r) => `<div class="sh"><h1>${t}</h1>${etat ? `<span class="eyebrow ${r ? 'r' : ''}">${etat}</span>` : ''}</div>`;
// six segments de 40 à 100 : plein sous le bas de la fourchette, sombre jusqu'au haut
const barsNiv = (lo, hi) => `<div class="bars">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${lo >= 50 + i * 10 ? 'on' : hi > 40 + i * 10 ? 'mb' : ''}"></i>`).join('')}</div>`;
const jPlus = d => { const n = d - G.d; return n > 0 ? tt('scout.jplus', { n }) : n === 0 ? tt('scout.quand.aujourd_hui') : tt('scout.jPlus.retard'); };
const dl = v => `<span class="dl ${v > 0 ? 'p' : v < 0 ? 'm' : 'z'}">${v > 0 ? '+' : ''}${virg(v)}</span>`;
const prochainMatchDe = J => { for (let d = G.d; d < G.d + 14; d++) if (matchDe(J, d)) return d; return null; };

/* ---------- interface V6 Premium ---------- */
Object.assign(IC, {
  right: '<path d="m9 6 6 6-6 6"/>', brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>'
});
const $ = id => document.getElementById(id);
const virg = x => tt.virg(x);
const ini = J => esc(J.prenom[0] + J.nom.split(' ').pop()[0]);
const lignesHtml = L => `<div class="lines">${L.map(l => `<div class="e"><span class="x">${esc(l[0])}</span>${dl(l[1])}</div>`).join('')}</div>`;
const cap = s => s[0].toUpperCase() + s.slice(1);
const jm = d => { const n = d - G.d; return n > 0 ? tt('scout.jm.dans', { n }) : n === 0 ? tt('scout.jm.jour') : tt('scout.jm.retard'); };
const tagJ = d => `<span class="tag ${d - G.d <= 2 ? 'red' : 'gold'}">${jm(d)}</span>`;
const H1 = (k, t, s) => `<h1 class="hd">${t}</h1>`; // règle de Jérome : pas de sur-titre ni de phrase d'explication sous le titre
const SH = (t, r = '') => `<div class="sh"><h2 class="h2">${t}</h2>${r}</div>`;
const tile = (at, ic, lab, meta, right, cls = '') => `<button class="tile ${cls}" ${at}>${ic ? `<span class="ib ${/gold/.test(cls) ? 'gold' : ''}">${icon(ic, 20)}</span>` : ''}<span class="grow"><span class="lab">${lab}</span>${meta ? `<span class="meta">${meta}</span>` : ''}</span>${right != null ? right : `<span class="chev">${icon('right', 20)}</span>`}</button>`;
const on = (sel, fn) => document.querySelectorAll(sel).forEach(b => b.onclick = ev => { ev.stopPropagation(); fn(b.dataset, b); });
const pctN = v => clamp((v - 40) / 60 * 100, 0, 100);
const plur = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const posteNom = D => cap(NOMPOSTE[D.dem.poste]);
// le rôle visé, rappelé sur chaque cartouche de la demande (même code que le DS)
const roleD = D => FS_COM.roleTag(D.dem.type), posteRole = D => `${posteNom(D)} · ${FS_COM.roleTxt(D.dem.type).toLowerCase()}`;
let ECR = 'accueil', ARG = null, M = null, PILE = [];
const CARRIERE = [];
const IMMERSIF = ['barrage', 'debuts', 'accelere', 'ouverture', 'revue', 'nego', 'accueil', 'arrivees', 'avantMatch', 'match', 'visite', 'entretien', 'rapport', 'decision', 'nouvelles', 'six', 'finSaison', 'verite', 'bilan', 'pistes'];
const TABDE = { boutique: 'boutique', coupes: 'club', recrue: 'club', club: 'club', bureau: 'bureau', suivis: 'bureau', memoire: 'bureau', archive: 'bureau', carriere: 'bureau', classements: 'club', tempsForts: 'club', aujourdhui: 'aujourdhui', reperer: 'aujourdhui', actions: 'aujourdhui', contacts: 'aujourdhui', demandes: 'demandes', demande: 'demandes', comparer: 'demandes', fiche: 'demandes', vivier: 'demandes', rendus: 'demandes', mesSuivis: 'demandes', reseau: 'reseau', info: 'reseau', contactJ: 'reseau', contactG: 'reseau', appel: 'reseau' };
// barre du bas (décision de Jérome, 08/12) : Aujourd'hui (page d'arrivée, à gauche) · Rapports · Réseau · Bureau (la carrière)
const ONGLETS = [['aujourdhui', tt('scout.ONGLETS.aujourd_hui'), 'calendrier'], ['demandes', tt('scout.ONGLETS.rapports'), 'rapport'], ['club', tt('club.onglet'), 'terrain'], ['reseau', tt('scout.ONGLETS.reseau'), 'reseau'], ['bureau', tt('commun.ONGLETS.bureau'), 'bureau']];


/* ---------- sauvegarde de la carrière de scout (FS_SAVE est défini avec le rôle DS) ---------- */
const SAVE_SC = 1, POSE = ['aujourdhui', 'bureau', 'demandes', 'club', 'reseau'];
function specScout() {
  const m = new Map(), k = {};
  const ajoute = (nom, src) => { for (const [cle, v] of Object.entries(src)) if (v && typeof v === 'object') { m.set(v, nom + ':' + cle); k[nom + ':' + cle] = v; } };
  ajoute('NATS', NATS); ajoute('LIGUES', LIGUES); ajoute('CLUBS', CLUBS); ajoute('TYPES', TYPES); ajoute('TRAITS', TRAITS);
  ajoute('SCENES', SCENES); ajoute('SECRETS', SECRETS); ajoute('PERS', PERS); ajoute('PROFILS', PROFILS); ajoute('EXIGS', EXIGS);
  return { m, k };
}
function sauverScout() {
  if (!G || !window.FS_SAVE || !POSE.includes(ECR)) return;
  let txt;
  const W = G.monde;
  try { G.monde = null; G.mondeS = W ? JSON.stringify(W) : null; txt = JSON.stringify({ v: SAVE_SC, langue: tt.langue, uid: UID, seed, ecr: ECR, d: window.FS_SAVE.pack({ G, S, ALLP, DS, CARRIERE }, specScout().m) }); }
  catch (e) { console.warn('sauvegarde impossible', e); return; }
  finally { G.monde = W; delete G.mondeS; }
  window.FS_SAVE.sauver('scout', { s: txt, club: G.club.nom, carr: G.carriere ? 1 : 0, lab: tt('scout.sauverScout_lab.saison', { saison: G.saison }) });
  try { const { contacts } = reseauDonnees(); if (contacts.length) window.FS_SAVE.sauver('reseau', { s: JSON.stringify(contacts.slice(0, 12).map(c => ({ nom: c.nom, role: c.role, fiab: c.fiab }))), club: G.club.nom, lab: tt('scout.sauverScout_lab.reseau') }); } catch (e) { /* le réseau attendra */ }
}
function confirmerRecommencerScout() {
  $('ov').innerHTML = `<div class="ov" id="rzov"><div class="modal"><h2>${tt('commun.confirmerRecommencerScou.recommencer')}</h2><p>${tt('scout.confirmerRecommencerScou.carriere_avec_sera_effacee', { nom: esc(G.club.nom) })}</p><div class="row wrap" style="margin-top:12px"><button class="btn sm sec" id="rzok">${tt('commun.confirmerRecommencerScou.oui_recommencer')}</button><button class="btn sm" id="rzno">${tt('commun.confirmerRecommencerScou.annuler')}</button></div></div></div>`;
  $('rzno').onclick = () => { $('ov').innerHTML = ''; };
  $('rzov').onclick = e => { if (e.target.id === 'rzov') $('ov').innerHTML = ''; };
  $('rzok').onclick = async () => { $('ov').innerHTML = ''; if (window.FS_SAVE) await window.FS_SAVE.effacer('scout'); G = null; S = null; ecran('accueil'); };
}
function reprendreScout(pk) {
  try {
    const x = JSON.parse(pk.s); if (!x || x.v !== SAVE_SC) return false;
    const d = window.FS_SAVE.unpack(x.d, specScout().k);
    for (const c of Object.keys(ALLP)) delete ALLP[c];
    for (const c of Object.keys(DS)) delete DS[c];
    Object.assign(ALLP, d.ALLP); Object.assign(DS, d.DS);
    CARRIERE.length = 0; CARRIERE.push(...d.CARRIERE);
    G = d.G; S = d.S; UID = Math.max(UID, x.uid); seed = x.seed || seed; M = null;
    if (G.club && G.club.bl) BLASON[G.club.id] = G.club.bl;
    for (const [p, q] of [['MD', 'AD'], ['MG', 'AG']]) if (G.eff && !G.eff[p]) G.eff[p] = (G.eff[q] || G.eff.MC).slice(); // 23/12 : anciennes parties sans milieux de côté
    fixerFenetres();
    if (G.mondeS) { G.monde = JSON.parse(G.mondeS); delete G.mondeS; if (window.FS_MONDE) for (const k in LIGUES) if (FS_MONDE.LIGUES[k]) LIGUES[k].clubs = FS_MONDE.clubsDe(G.monde, k).filter(c => !c.B).map(c => c.nom); for (const k in CAL) delete CAL[k]; }
    ecran(POSE.includes(x.ecr) && x.ecr !== 'bureau' ? x.ecr : 'aujourdhui');
    return true;
  } catch (e) { console.warn('reprise impossible', e); return false; }
}

/* ---------- candidats d'une demande ---------- */
const lire = (D, u) => D.k && D.k.uid === u ? D : (D.arch && D.arch[u]) || null;
function avec(D, u, fn) { const e = lire(D, u); if (!e) return null; const S0 = S; S = e === D ? D : { ...e, k: ALLP[u], dem: D.dem, T: D.T, R: D.R }; try { return fn(); } finally { S = S0; } }
const nfDe = (D, u) => avec(D, u, () => niveauFourchette(ALLP[u].poste));
const nObs = e => e ? e.vus.length + e.entretiens.length : 0;
const vuJouer = (D, u) => { const e = lire(D, u); return !!((e && e.vus.length) || D.vu[u]); };
const vuEnVrai = (D, u) => { const e = lire(D, u); return !!((e && e.journal.some(j => !j.e.video)) || /^vu en vrai/.test(D.vu[u] || '')); };
const statutDe = (D, u) => D.actifs.includes(u) ? (D.star === u ? 'principal' : 'actif') : D.ecartes.includes(u) ? 'ecarte' : 'piste';
const peutActiver = (D, u) => D.statut === 'ouvert' && !D.parti[u] && FS_COM.joueA(ALLP[u], D.dem.poste) && !D.actifs.includes(u);
function activer(D, u) {
  if (!peutActiver(D, u)) return;
  D.actifs.push(u); D.ecartes = D.ecartes.filter(x => x !== u); D.liste = D.liste.filter(x => x !== u);
  if (!D.arch[u]) D.arch[u] = etatNeuf(D, ALLP[u]);
}
function ecarter(D, u) {
  D.actifs = D.actifs.filter(x => x !== u);
  if (!D.ecartes.includes(u)) D.ecartes.push(u);
  if (D.star === u) D.star = null;
  D.proposees = D.proposees.filter(x => x !== u);
}
// le scout rival a gagné la course : le joueur signe ailleurs
function courses() {
  for (const D of ouverts()) {
    const c = D.course; if (!c || c.fini) continue;
    // 19/12 : mercato fermé, aucun club ne fait signer (sauf un joueur libre, pour un blessé à remplacer) : la course reprend à l'ouverture
    if (!fenetre(G.d) && !D.dem.joker) { if (G.d >= c.d - 5) c.d = Math.max(c.d, prochainMercatoJ(G.d) + 6 + Math.floor(rnd() * 7)); continue; }
    if (G.d <= c.d) continue;
    c.fini = 1; c.su = 1; D.parti[c.u] = c.club;
    const J = ALLP[c.u];
    // 19/12 : on ne prévient que si je suivais ce joueur (un nom proposé que je n'ai jamais suivi part sans message)
    if (!D.actifs.includes(c.u)) continue;
    ecarter(D, c.u);
    G.flash.push([tt('scout.courses.trop_tard_pour', { nom: J.nom }), tt('scout.courses.scout_fait_signer_chez', { club: c.club, x: D.actifs.length ? tt('scout.courses.continue_avec_autres_candidats') : tt('scout.courses.te_faut_autre_candidat') })]);
  }
}
// 13/12 : quelques jours avant qu'un autre club ne le signe, le joueur suivi passe en urgence (rose-rouge)
const courseUrg = (D, u) => { const c = D.course; if (!c || c.u !== u || c.fini || D.statut !== 'ouvert' || !D.actifs.includes(u) || G.d < c.d - 4) return null; c.su = 1; return c; };
const courseTag = (D, u) => { const c = D.course; if (!c || c.u !== u || !c.su) return ''; return c.fini ? `<span class="tag red">${tt('scout.courseTag.signe_chez', { club: esc(c.club) })}</span>` : `<span class="tag red">${tt('scout.courseTag.course_veut_signature_possible', { club: esc(c.club), jourCourt: jourCourt(c.d) })}</span>`; };
function confirmer(titre, txt, oui, fn) {
  $('ov').innerHTML = `<div class="ov" id="ovb"><div class="modal"><h2>${titre}</h2><p>${txt}</p><div class="row"><button class="btn sec" id="mno">${tt('commun.confirmerRecommencerScou.annuler')}</button><button class="btn" id="myes">${oui}</button></div></div></div>`;
  $('mno').onclick = () => { $('ov').innerHTML = ''; };
  $('ovb').onclick = ev => { if (ev.target.id === 'ovb') $('ov').innerHTML = ''; };
  $('myes').onclick = () => { $('ov').innerHTML = ''; fn(); };
}

/* ---------- navigation ---------- */
function barre() {
  const top = $('top');
 top.classList.toggle('club', ECR !== 'accueil' && !!BLASON[G && G.club && G.club.id]);
  if (ECR !== 'accueil' && BLASON[G.club.id]) { top.style.setProperty('--k1', BLASON[G.club.id][1]); top.style.setProperty('--k2', BLASON[G.club.id][2]); }
  if (ECR === 'accueil') top.innerHTML = `<span class="cmmini">${window.FS_LOGO ? window.FS_LOGO('') : tt('commun.haut.club_mercato')}</span><button class="back" data-role-choice="1" style="margin-left:auto">${tt('commun.haut.retour')}</button>${FS_COM.btnCompte()}`;
  else {
    const bl = BLASON[G.club.id] || ['FS', '#2f6b55', '#183a31'], s = sem(G.d), rest = Math.max(0, G.club.budget - G.euros);
    top.innerHTML = FS_COM.haut({ back: PILE.length, saison: G.saison, });
    if ($('bk')) $('bk').onclick = retour;
  }
  const cache = IMMERSIF.includes(ECR);
  $('nav').hidden = cache; $('phone').classList.toggle('nonav', cache);
  const t = TABDE[ECR];
  $('nav').classList.toggle('n5', ONGLETS.length > 4); $('nav').classList.add('n6');
  // 20/12 (lot D) : la MÊME barre que le directeur sportif (FS_COM.navHtml) : Aujourd'hui · Rapports · Club · Réseau · Bureau
  const IDS = { jour: 'aujourdhui', mercato: 'demandes', club: 'club', reseau: 'reseau', boutique: 'boutique', bureau: 'bureau' }, act = Object.keys(IDS).find(k => IDS[k] === t);
  $('nav').innerHTML = cache ? '' : FS_COM.navHtml(act, { ids: IDS, mercato: tt('scout.ONGLETS.rapports'), pulse: { reseau: signalReseau() }, dots: { club: t !== 'club' && clubNeuf() } });
  on('[data-tab]', d => ecran(d.tab));
}
function foot(btns, cls = '') {
  $('foot').className = 'foot' + (cls ? ' ' + cls : '');
  $('foot').innerHTML = btns.map((b, i) => `<button class="btn ${b[2] || ''}" id="fb${i}" ${b[3] ? 'disabled' : ''}>${b[0]}</button>`).join('');
  btns.forEach((b, i) => $('fb' + i).onclick = b[1]);
}
// défilement : un clic qui redessine le même écran garde la position (bug du 08/12 : tout remontait en haut) ;
// un vrai changement d'écran repart en haut ; le retour revient là où on était dans la page précédente
function ecran(n, arg, garder, y0) {
  const y = n === ECR && arg === ARG && garder ? $('main').scrollTop : y0 || 0;
  // un autre écran : ses onglets repartent sur le premier (règle de Jérome)
  if (!(n === ECR && arg === ARG)) { if (VUES.suivis) VUES.suivis.o = null; window.RESO_TAB = null; }
  if (!garder) PILE = []; ECR = n; ARG = arg; $('main').scrollTop = 0; $('ov').innerHTML = ''; foot([]); barre(); if (window.FS_SON) FS_SON.ecran(n); VUES[n](arg);
  if (ECR === n && y) $('main').scrollTop = y;
  if (ECR === n) sauverScout();
}
const aller = (n, arg) => { PILE.push([ECR, ARG, $('main').scrollTop]); ecran(n, arg, true); };
const retour = () => { const p = PILE.pop(); if (p) ecran(p[0], p[1], true, p[2]); else ecran('aujourdhui'); };
const refaire = () => ecran(ECR, ARG, true);
// outils de capture d'écran (seulement avec #capture dans l'adresse) : servent aux planches et aux tests
if (/capture/.test(location.hash)) window.FS_SCOUT_DBG = { ficheSecrete, parleLangue, clubVend: () => clubVend(), get G() { return G; }, hiv: () => HIV(), fenetres: () => FENETRES, get S() { return S; }, DS, ALLP, get VUES() { return VUES; }, aller, ecran, sauter: (...a) => sauter(...a), suite: () => suite(), suivrePerso: (u, s) => suivrePerso(u, s), mesSuivis: () => mesSuivis(), rumeursScout: () => rumeursScout(), arriveeRecrue: J => arriveeRecrue(J), rapportAuto: D => rapportAuto(D), transmettre: D => transmettre(D), mesRecrues: () => mesRecrues(), forceScout: () => forceScout(), objectifSaison: () => objectifSaison(), nouvelleSaison: () => nouvelleSaison(), changerCoach: r => changerCoach(r), joueursClub: () => joueursClub(), get ECR() { return ECR; } };
// le jour suivant : nouvelles demandes, verdicts à six mois, fin de saison
function suite() {
  if (G.monde) objectifSaison();
  mondeAvance();
  // la réponse du club à un rapport rendu mercato fermé
  { const att = G.dossiers.find(D => D.statut === 'attente' && (D.repD == null || G.d >= D.repD || G.d >= FIN || fenetre(G.d))); if (att) return envoyerFin(att); }
  if (G.d >= FIN) {
    // 18/12 : la saison ne finit qu'après le barrage, s'il nous concerne : on le vit d'abord (aller, retour, verdict)
    if (G.barVu !== G.saison) { G.barVu = G.saison; const br = FS_COM.barrageDe(mondeFinScout(), G.club.nom); if (br) return ecran('barrage', br); }
    return finOuFete();
  }
  if (!fenetre(G.d) && !(G.accVu || {})[phaseSaison(G.d)]) return ecran('accelere');
  if (fenetre(G.d)) {
    const k = G.saison + ':' + (G.d < HIV() ? 1 : 2);
    if (G.ouvK !== k) { G.ouvK = k; arrivees(); const L = ouvertureGardes(); for (const D of G.dossiers.filter(x => !x.dem.perso && (x.statut === 'ouvert' || x.statut === 'nouveau'))) absorberGardes(D); if (L.length) { G.ouvL = L.map(x => ({ u: x.J.uid, parti: x.parti || null, avant: x.avant })); return ecran('ouverture'); } }
  }
  courses(); tuyauxScout();
  if (avanceDue()) demandesEte();
  hiverAssure();
  for (const dem of G.demandes) if (!DS[dem.id] && jDem(dem) <= G.d) creerDossier(dem);
  if (G.dossiers.some(D => D.statut === 'nouveau' || (D.statut === 'ouvert' && !D.vuArr))) return ecran('arrivees');
  const six = G.dossiers.find(D => D.statut === 'rendu' && !D.attendu && !D.six && G.d >= D.rapD + 182);
  if (six) return ecran('six', six);
  const nw = G.dossiers.find(newsDue);
  if (nw) return ecran('nouvelles', nw);
  const db = debutsDus();
  if (db) { for (const x of db.L) G.recA[x.J.uid].deb = db.r.n; return ecran('debuts', db); }
  ecran('aujourdhui');
}
function sauter(cible, lab) {
  while (G.d < cible && G.d < FIN) {
    const avant = fenetre(G.d);
    finJour(lab, lab);
    if (!fenetre(G.d) && (avant || !(G.accVu || {})[phaseSaison(G.d)])) break;
    if (fenetre(G.d) && !avant) break;
    if (G.demandes.some(dem => !DS[dem.id] && jDem(dem) <= G.d) || avanceDue()) break;
    if (G.dossiers.some(D => D.statut === 'rendu' && !D.attendu && !D.six && G.d >= D.rapD + 182)) break;
    if (reponseDue()) break;
    if (G.dossiers.some(newsDue)) break;
  }
  suite();
}
function debug() {
  const prochaine = Math.min(...ouverts().map(D => D.ech).filter(e => e > G.d), FIN);
  const L = [
    [tt('scout.debug_L.jour_suivant_repos'), () => sauter(G.d + 1, 'repos')],
    [tt('scout.debug_L.lundi_suivant_repos'), () => sauter(sem(G.d) * 7, 'repos')],
    [tt('scout.debug_L.prochaine_echeance', { sem: sem(prochaine) }), () => sauter(prochaine, 'repos')],
    [tt('scout.debug_L.fin_mercato_passer_accelere'), () => { const f = fenetre(G.d); if (f) sauter(f.a, 'repos'); }],
    [tt('scout.debug_L.rendre_demandes_ouvertes_rapport'), () => { ouverts().concat(G.dossiers.filter(D => D.statut === 'nouveau')).forEach(rapportAuto); suite(); }],
    [tt('scout.debug_L.fin_saison_rapports_auto'), () => { for (const dem of G.demandes) if (!DS[dem.id]) creerDossier(dem); G.dossiers.filter(D => D.statut !== 'rendu' && !D.dem.perso).forEach(D => { D.vuArr = 1; rapportAuto(D); }); G.acc = { 1: G.acc && G.acc[1] || 'saute', 2: 'saute' }; G.d = FIN; suite(); }]
  ];
  $('ov').innerHTML = `<div class="ov"><div class="modal"><h2>${tt('scout.debug_innerHTML.outils_test')}</h2><p>${tt('scout.debug_innerHTML.pour_aller_vite_montre')}</p>${L.map((x, i) => tile(`data-dbg="${i}"`, ['fast', 'calendar', 'clock', 'fast', 'report', 'flag'][i], esc(x[0]))).join('')}<div class="row"><button class="btn sec" data-dbg="x">${tt('commun.debug_innerHTML.fermer')}</button></div></div></div>`;
  on('[data-dbg]', d => { $('ov').innerHTML = ''; if (d.dbg !== 'x') L[+d.dbg][1](); });
}

/* ---------- morceaux communs ---------- */
const besoin = D => `<div class="cmh"><span class="ic">${FS_COM.picto('poste', 52)}</span><span class="bar"></span><span><h1>${posteNom(D)}</h1><i>${esc(FS_COM.roleTxt(D.dem.type))}</i><span class="sw"></span></span></div>`;
// titulaire et remplaçant : cinq étoiles chacun, sur une seule ligne, sans portrait
const reperes = (T, Rr, D) => `<div class="tr1 v3"><span class="col"><small>${tt('scout.reperes.titulaire', { etH: etH(T) })}</span><span class="col"><small>${tt('scout.reperes.budget_max', { mv: mv(D ? envDe(D.dem) : G.club.maxT) })}</span>${D ? `<span class="col"><small>${tt('scout.reperes.rapport', { tagJ: tagJ(D.ech) })}</span>` : `<span class="col"><small>${tt('scout.reperes.remplacant', { etH: etH(Rr) })}</span>`}</div>`;
// prix de transfert face au budget de recrutement du club (après négociation, souvent autour de la cote)
// la carte joueur commune lit ici, côté scout, l'estimation (étoiles min-max) et la couleur du prix
// 24/12 : toucher un joueur, où que ce soit : sa clé, et la fiche qui s'ouvre (la fiche d'observation s'il est suivi, celle du club s'il y joue)
const cleJ = J => !J ? null : J.uid != null ? 'u' + J.uid : typeof J.id === 'string' && J.id[0] === 'f' ? J.id : null;
function ouvrirJoueur(k) {
  if (!G || VUES[ECR] === VUES.match) return;
  if (k[0] === 'x' || k[0] === 'b') { const nom = nomCle(k), x = mesRecrues().find(y => y.J.nom === nom); k = x ? 'u' + x.J.uid : 'f' + nom; }
  if (k[0] === 'a') return aller('contactG', k.slice(1));
  if (k[0] === 'f') return joueurDuClub(k) && !(ECR === 'recrue' && ARG === k) && aller('recrue', k);
  const u = +k.slice(1); if (!ALLP[u]) return;
  if (recrueDe(u)) return !(ECR === 'recrue' && ARG === u) && aller('recrue', u);
  const D = G.dossiers.concat(G.anciens || []).filter(Boolean).find(y => y.actifs && y.actifs.includes(u) || y.cands && y.cands.some(c => c.uid === u) || y.k && y.k.uid === u || y.prosp && y.prosp[u]);
  if (!D) return ficheLibre(ALLP[u]);
  if (['fiche', 'archive'].includes(ECR) && ARG && ARG.u === u) return;
  aller(DS[D.id] === D || lire(D, u) ? 'fiche' : 'archive', { D, u });
}
// un joueur que tu ne suis pas encore (repérage, futur adversaire) : la même carte, ses chiffres publics, et le bouton pour le garder
function ficheLibre(J) {
  const d = document.createElement('div'); d.className = 'ov ovj';
  const draw = () => { d.innerHTML = `<div class="modal"><div class="fhead">${FS_COM.carteJoueur(J, { cl: 'l' })}</div><div class="row duo">${!fenetre(G.d) ? `<button class="btn sec" data-gl="1" type="button" ${estPerso(J.uid) ? 'disabled' : ''}>${estPerso(J.uid) ? '✓ ' : ''}${tt('scout.hm.garder')}</button>` : ''}<button class="btn" data-fl="1" type="button">${tt('commun.debug_innerHTML.fermer')}</button></div></div>`; };
  d.onclick = e => { if (e.target === d || e.target.closest('[data-fl]')) d.remove(); else if (e.target.closest('[data-gl]')) { suivrePerso(J.uid); draw(); } };
  draw(); document.body.appendChild(d);
}
FS_COM.carteJoueur.scout = {
  cle: cleJ, ouvrir: ouvrirJoueur, monde: () => G && G.monde, nats: NATS, cal: () => -CAL_F,
  est: J => { if (!G) return null; for (const D of G.dossiers.concat(G.anciens || [])) { const e = D && lire(D, J.uid); if (e && nObs(e)) return nfDe(D, J.uid); } return null; },
  prix: J => { if (!G || J.val == null) return null; const m = envJ(J), v = J.val; return { v, cls: v * 1.1 <= m ? 'ok' : v * 0.8 <= m ? 'amb' : 'neg' }; },
  ligue: J => LIGUES[J.lg] ? LIGUES[J.lg].nom : '',
  // un joueur de ton effectif : ses chiffres de la saison chez toi
  tuiles: J => G && G.squad && G.squad.includes(J) ? [['m', J.min || 0], ['b', J.buts || 0], ['pd', J.pd || 0]] : null
};
const memePosteOuvert = (D, u) => FS_COM.joueA(ALLP[u], D.dem.poste) && statutDe(D, u) !== 'actif' && statutDe(D, u) !== 'principal';
const prixTag = J => { const m = envJ(J), v = J.val; const [c, t] = v * 1.1 <= m ? ['ok', tt('scout.prixTag.dans_budget_club')] : v * 0.8 <= m ? ['amb', tt('scout.prixTag.limite_budget_club')] : ['neg', tt('scout.prixTag.trop_cher_pour_club')]; return `<span class="row wrap" style="gap:8px;margin-top:6px">${FS_COM.prix(v, c)}<span class="mini">${t}</span></span>`; };
const transfert = prixTag;
// les stats d'un candidat : même texte et mêmes lignes que les listes du DS (FS_COM)
const statsDe = J => `${J.dataStats || J.m + ' matchs'}${J.ctx ? ` ${tt('commun.lignesStats.equipe_derniere')}` : ''}`;
const nivMoi = () => { const L = G.lgC && FM().LIGUES[G.lgC]; return L ? L.niv : G.club.T0 - 4; };
const lignesStats = J => FS_COM.lignesStats(J, { faible: LIGUES[J.lg].niv < nivMoi() - 3 });
// le rapport porte sur un seul joueur : on le choisit ici, à égalité avec les autres jusque-là
function allerRapport(D, u) {
  if (!D.actifs.length) return;
  if (u == null && D.actifs.length === 1) u = D.actifs[0];
  if (u == null) return aller('comparer', D);
  aller('rapport', { D, u });
}
// clôturer la recherche, à tout moment : les rapports écrits partent au DS (dans l'ordre de la recommandation) ;
// les autres joueurs suivis sont « non retenus » (pas un « ne pas signer » : le scout n'est pas jugé sur eux)
const RANG_RECO = { abs: 0, oui: 1, revoir: 2, non: 3 };
function cloturer(D) {
  const ecrits = D.actifs.filter(u => D.rap && D.rap[u] && D.rap[u].ecrit);
  if (!ecrits.length) return;
  confirmer(tt('scout.demande.cloturer_q'), tt('scout.demande.cloturer_txt', { n: D.actifs.length - ecrits.length }), tt('scout.demande.cloturer'), () => {
    D.nonRetenus = D.actifs.filter(u => !ecrits.includes(u));
    D.ordre = ecrits.sort((a, b) => RANG_RECO[D.rap[a].reco] - RANG_RECO[D.rap[b].reco]);
    transmettre(D);
  });
}
function ligneCand(D, u, o = {}) {
  // la carte commune, avec les compteurs « supervisions · entretiens » (pour savoir à qui on a déjà parlé) et le rapport écrit
  const e = lire(D, u), r = D.rap && D.rap[u];
  const cpt = `<span class="cpt">${FS_COM.picto('jumelles', 15)}${tt('scout.cand.supervisions', { n: e ? e.vus.length : 0 })}</span><span class="cpt">${FS_COM.picto('message', 15)}${tt('scout.cand.entretiens', { n: e ? e.entretiens.length : 0 })}</span>${r && r.ecrit ? `<span class="cpt ok">${FS_COM.picto('rapport', 15)}${tt('scout.cand.rapport_ecrit')}</span>` : ''}`;
  // 13/12 : jour de match = carte dorée + repère ; joueur convoité ailleurs = carte rose-rouge
  const jm = D.statut === 'ouvert' && matchDe(ALLP[u], G.d), urg = courseUrg(D, u);
  const tag = (urg ? `<span class="cpt urgt">${tt('scout.urg.interesse', { club: esc(urg.club) })}</span>` : '') + (jm ? `<span class="cpt jmt">${FS_COM.picto('terrain', 15)}${tt('scout.aujourdhui.match_aujourdhui')}</span>` : '');
  const ec = o.ecarter ? `<span class="cpt ec1" role="button" tabindex="0" data-ec1="${u}">${icon('x', 14)}${tt('scout.demande.ecarter')}</span>` : '';
  return FS_COM.carteJoueur(ALLP[u], { ...o, cl: [o.cl, urg ? 'urg' : '', jm ? 'jm' : ''].filter(Boolean).join(' '), bas: tag + cpt + ec });
}
// une piste du vivier : repérée en match, trouvée en base, pas retenue au départ ou écartée
function cartePiste(D, u) {
  const p = ALLP[u], st = statutDe(D, u), x = sigDe(u), deja = G.sig.some(y => sem(y.d) === sem(G.d)), liste = D.liste.includes(u), ouvert = D.statut === 'ouvert';
  const memePoste = FS_COM.joueA(p, D.dem.poste);
  const btns = [];
  if (ouvert && memePoste && st !== 'actif' && st !== 'principal') btns.push(`<button class="chip" data-act="${D.id}:${u}" ${peutActiver(D, u) ? '' : 'disabled'}>${st === 'ecarte' ? tt('scout.cartePiste.reactiver') : tt('scout.cartePiste.ajouter_candidats')}</button>`);
  if (ouvert && st === 'piste') btns.push(`<button class="chip ${liste ? 'on' : 'ghost'}" data-rev="${D.id}:${u}">${liste ? tt('scout.cartePiste.revoir') : tt('scout.preparerMatch_tags.revoir')}</button>`);
  if (p.vuTxt && p.club !== G.club.nom && !x) btns.push(`<button class="chip ghost" data-sg="${D.id}:${u}" ${deja ? 'disabled' : ''}>${deja ? tt('scout.cartePiste.signalement_deja_fait_cette') : tt('scout.cartePiste.signaler_club')}</button>`);
  const info = st === 'ecarte' ? (() => { const nf = nfDe(D, u); return tt('scout.cartePiste_info.ecarte', { x: nf ? `${tt('scout.cartePiste_info.estime', { etT: etT(nf[0], nf[1]) })} ` : '', plur: tt('scout.cartePiste_info.texte', { nObs: nObs(lire(D, u)) }) }); })() : D.vu[u] ? esc(D.vu[u]) : p.vuTxt ? `${tt('scout.cartePiste_info.repere')} ` + esc(p.vuTxt) : '';
  // 08/12 nuit : la carte reste la carte commune (même hauteur partout) ; la note et les boutons viennent dessous
  return `<div class="lcell">${FS_COM.carteJoueur(p, { nom: esc(p.nom), meta: tt('commun.cartePiste_meta.ans', { age: p.age, club: esc(p.club) }), cl: st === 'ecarte' ? 'off' : '', droite: !memePoste ? FS_COM.statut(tt('scout.cartePiste_droite.autre_poste'), 'gr') : '' })}
    ${info ? `<p class="mini" style="margin:6px 0 0">${info}</p>` : ''}${x ? `<p class="hand" style="margin:4px 0 0">${x.revu ? tt('scout.cartePiste_sous.signale_revu_club_suit') : tt('scout.cartePiste_sous.signale_club_retourne_voir')}</p>` : ''}${btns.length ? `<div class="row wrap" style="margin-top:8px;gap:8px">${btns.join('')}</div>` : ''}</div>`;
}
function brancherPistes(apres) {
  const id = s => s.split(':').map(Number);
  on('[data-act]', d => { const [di, u] = id(d.act); activer(DS[di], u); apres(); });
  on('[data-rev]', d => { const [di, u] = id(d.rev), D = DS[di]; D.liste = D.liste.includes(u) ? D.liste.filter(x => x !== u) : [...D.liste, u]; apres(); });
  on('[data-sg]', d => { const [di, u] = id(d.sg), D = DS[di]; if (!sigDe(u)) G.sig.push({ uid: u, d: G.d, ds: di }); if (!D.liste.includes(u)) D.liste.push(u); apres(); });
}
function joursHtml() {
  const s = sem(G.d), d0 = (s - 1) * 7;
  return `<div class="days">${JN.map((j, i) => {
    const di = d0 + i, ev = di >= G.d ? evenementsDu(di) : [], m = ev.some(e => e.t === 'm'), r = ev.some(e => e.t === 'r');
    const adv = !m && !r && di >= G.d && !fenetre(di) && di < FIN ? matchClub(di) : null;
    return `<div class="day ${di < G.d ? 'done' : ''} ${di === G.d ? 'now' : ''} ${(m || r) && di !== G.d ? 'mark' : ''}${adv ? ' adv' : ''}"${m ? ` data-jm="${di}" role="button" style="cursor:pointer"` : adv ? ` data-adv="${di}" role="button" style="cursor:pointer"` : ''}><span>${j[0]}</span><strong>${dateDe(di).getDate()}</strong><i>${di < G.d ? icon('check', 11) : r ? icon('report', 12) : m ? icon('ball', 12) : adv ? FS_COM.picto('bouclier', 13) : ''}</i></div>`;
  }).join('')}</div>`;
}
// 14/12 : le match de mon club → trois joueurs de l'adversaire à aller voir (les garder pour le mercato)
function adversaireDu(di) {
  const m = matchClub(di); if (!m) return;
  const L = joueursAdv(m.adv);
  $('ov').innerHTML = `<div class="ov" id="ovb"><div class="modal"><h2>${tt('scout.hm.adversaire', { club: esc(m.adv) })}</h2><p class="mini" style="margin:-4px 0 8px">${esc(jourLong(di).replace(/^\w/, c => c.toUpperCase()))}</p>${L.map(u => `<div class="lcell">${FS_COM.carteJoueur(ALLP[u], {})}<div class="ctga"><button class="btn sec" data-gd="${u}" ${estPerso(u) ? 'disabled' : ''} type="button">${estPerso(u) ? tt('scout.hm.garde') : tt('scout.hm.garder')}</button></div></div>`).join('')}<button class="btn" id="ovf" type="button" style="margin-top:10px">${tt('scout.jour.fermer')}</button></div></div>`;
  const f = () => { $('ov').innerHTML = ''; };
  $('ovb').onclick = e => { if (e.target.id === 'ovb') f(); }; $('ovf').onclick = f;
  on('#ov [data-gd]', x => { suivrePerso(+x.gd, true); const y = $('main').scrollTop; refaire(); $('main').scrollTop = y; adversaireDu(di); });
}
// 14/12 : l'équipe type du club, sur un terrain (lecture seule) : nom + étoiles du titulaire à chaque poste
// le système du club (4-2-3-1, ou 4-4-2 avec ses milieux de côté) : le même terrain que côté DS ; un poste doublé porte « 2 »
const sysClub = () => G.sys || '4-2-3-1';
const rangsClub = () => FS_COM.FORM[sysClub()].map(R => { const vus = {}; return R.map(p => { vus[p] = (vus[p] || 0) + 1; return (p === 'G' ? 'GB' : p) + (vus[p] > 1 ? vus[p] : ''); }); });
const placesXI = () => rangsClub().slice().reverse().flat();
const postesClub = () => [...new Set(FS_COM.SYSTEMES[sysClub()])].filter(p => p !== 'G');
// la place d'un joueur dans ce système : un ailier y devient milieu de côté (et l'inverse), un meneur milieu central
// (24/12 : l'entraîneur peut changer de système : à trois derrière, un latéral devient milieu de côté, un ailier passe dans l'axe)
const VERS = { AD: ['MD', 'MOC', 'BU'], AG: ['MG', 'MOC', 'BU'], MD: ['AD', 'DD'], MG: ['AG', 'DG'], MOC: ['MC'], DD: ['MD'], DG: ['MG'] };
const placeClub = p => p === 'G' || p === 'GB' || postesClub().includes(p) ? p : (VERS[p] || []).find(x => postesClub().includes(x)) || p;
/* 24/12 : l'entraîneur de ton club : un nom, un style, un système. Il part parfois l'été (surtout après une saison ratée) ; le suivant peut jouer
   autrement : les joueurs gardent leur niveau et se replacent, une recherche pas commencée à un poste qui n'existe plus est remplacée. */
function coachClub() {
  if (!G.coach) G.coach = { nom: FS_COM.nomCoach(rnd), sys: sysClub(), pr: G.monde ? FM().styleClub(G.monde, G.club.nom) : 'bloc', s: G.saison };
  return G.coach;
}
// le nouveau système : les places changent, les joueurs restent (même niveau, à la place la plus proche)
function changerSysteme(sys) {
  slotsXI();
  const X0 = G.xi, av = postesClub(), vieux = placesXI().map(k => ({ k, p: k.replace(/\d/, ''), nom: X0[k] })), miens = mesRecrues();
  G.sys = sys;
  // un poste nouveau reprend le niveau de l'ancien poste le plus proche
  for (const p of postesClub()) if (!av.includes(p)) { const src = av.find(a => placeClub(a) === p); if (src) G.eff[p] = G.eff[src].slice(); }
  const X = {}, prendre = (k, ok) => { const i = X[k] ? -1 : vieux.findIndex(ok); if (i >= 0) X[k] = vieux.splice(i, 1)[0].nom; };
  const places = placesXI(), P = k => k.replace(/\d/, '');
  for (const k of places) prendre(k, v => v.k === k);
  for (const k of places) prendre(k, v => v.p === P(k));
  for (const k of places) prendre(k, v => placeClub(v.p) === P(k));
  G.xi = X;
  for (const v of vieux) if (!miens.some(x => x.J.nom === v.nom) && bancP().includes(placeClub(v.p))) (G.bancN = G.bancN || {})[placeClub(v.p)] = v.nom; // sans place dans le onze : sur le banc
  // une de tes recrues, meilleure que le titulaire de sa nouvelle place, la prend
  for (const x of miens) { const p = posteRec(x.J), nv = nivRecrue(x); if (G.eff[p] && !Object.values(X).includes(x.J.nom) && nv > G.eff[p][0] && !miens.some(y => y.J.nom === X[p])) { X[p] = x.J.nom; G.eff[p] = [nv, G.eff[p][0]]; } }
  G.fatE = null; G.obj = null; slotsXI();
}
// la raison : 'rate' (saison décevante) ou 'parti' (il rejoint un autre club)
function changerCoach(raison) {
  const C0 = coachClub(), sys0 = sysClub(), miens = mesRecrues(), fam = n => n.split(' ').slice(1).join(' ');
  let nom = C0.nom; while (fam(nom) === fam(C0.nom)) nom = FS_COM.nomCoach(rnd);
  // il regarde l'effectif : un système où tes recrues ont leur place a plus de chances
  const S0 = Object.keys(FS_COM.SYSTEMES).map(s => ({ s, w: (s === sys0 ? 1.2 : 1) + miens.filter(x => FS_COM.SYSTEMES[s].includes(x.J.posteC || x.J.poste)).length * 0.4 }));
  let t = rnd() * S0.reduce((a, x) => a + x.w, 0); const sys = (S0.find(x => (t -= x.w) <= 0) || S0[0]).s;
  G.coach = { nom, sys, pr: pick(Object.keys({ pressing: 1, possession: 1, bloc: 1, direct: 1 })), s: G.saison };
  if (sys !== sys0) changerSysteme(sys);
  (G.flash = G.flash || []).push([tt('club.coach.nouveau', { nom }), `${tt('club.coach.' + raison, { nom: C0.nom })} ${FS_COM.styleNom(G.coach.pr)}, ${sys !== sys0 ? tt('club.coach.systeme', { sys, sys0 }) : tt('club.coach.meme', { sys })}`, 'ok']);
  // les recherches pas commencées à un poste qui n'existe plus : remplacées par une autre
  for (const D of G.dossiers.filter(D => !D.dem.perso && !D.dem.impose && D.statut !== 'rendu' && D.statut !== 'attente' && !postesClub().includes(D.dem.poste) && !D.cands.some(c => c.garde) && !D.actifs.some(u => nObs(lire(D, u)) || D.vu[u]))) {
    const { raison: r0, raisonOk, nom: n0, ...dem } = D.dem;
    G.dossiers = G.dossiers.filter(x => x !== D); delete DS[D.id];
    const N = creerDossier({ ...dem, poste: placeClub(D.dem.poste) }); N.arr = D.arr;
    if (D.avance) N.avance = 1;
  }
  for (const d of G.demandes || []) if (!DS[d.id]) d.poste = placeClub(d.poste);
}
// l'été : la saison a-t-elle déçu ? (bilan du monde et objectif de la saison finie, lus avant qu'ils ne soient refaits)
function departCoach() {
  const b = G.mondeBilan, T = b && b.classements[G.lgC], rg = T ? T.findIndex(x => x[0] === G.club.nom) + 1 : 0, ob = G.obj && G.obj.o;
  if (!rg) return null;
  const chute = b.descentes.some(x => x.nom === G.club.nom), ecart = ob ? rg - ob : 0;
  const p = chute ? 0.8 : ecart >= 5 ? 0.65 : ecart >= 2 ? 0.35 : 0;
  return rnd() < p ? 'rate' : rnd() < 0.1 ? 'parti' : null;
}
// 15/12 : les onze du club (noms, niveaux) ; un joueur arrivé grâce à toi est marqué « moi » (contour doré)
function slotsXI() {
  const N = NATS[G.club.pays] || NATS.fr, X = G.xi = G.xi || {}, miens = new Set(mesRecrues().map(x => x.J.nom)), nomF = n => n.split(' ').slice(1).join(' '), famM = new Set([...miens].map(nomF));
  // un nom inventé ne reprend jamais le nom de famille d'une de tes recrues (sinon on croirait la voir titulaire)
  return placesXI().map(k => { while (!X[k] || (!miens.has(X[k]) && famM.has(nomF(X[k]))) || Object.keys(X).some(j => j !== k && X[j].split(' ').slice(1).join(' ') === X[k].split(' ').slice(1).join(' '))) { X[k] = `${pick(N.pre)} ${pick(N.nom)}`; (G.xiN = G.xiN || {})[X[k]] = (G.monde && G.monde.resN) || 0; } const nm = X[k].split(' ');
    return { k, nom: nm[0][0] + '. ' + nm.slice(1).join(' '), niv: niveauXI(k), moi: miens.has(X[k]) }; });
}
// 22/12 : un joueur du club (nom inventé) a un visage et un âge à lui, gardés avec la partie
function figurant(nom, poste) {
  const F = G.figs = G.figs || {}, [prenom, ...n] = nom.split(' '), k = G.club.pays && NATS[G.club.pays] ? G.club.pays : 'fr';
  return F[nom] = Object.assign(F[nom] || { id: 'f' + nom, prenom, nom: n.join(' '), nk: k, nat: k, age: 20 + Math.floor(FS_COM.hashF('age', nom) * 13), v: 1 }, { poste });
}
// le terrain de l'onglet Équipe : tes recrues en doré (avec leur note), le poste d'une demande ouverte en vert (jours restants)
const rechTxt = D => D.ech > G.d ? tt('club.eq.recherche', { j: jm(D.ech) }) : tt('club.eq.recherche_seule');
const demandeAu = p => ouverts().find(D => !D.dem.perso && placeClub(D.dem.poste) === p);
function rangsXI() {
  const S = Object.fromEntries(slotsXI().map(x => [x.k, x])), miens = mesRecrues(), dit = new Set();
  return rangsClub().map(R => R.map(k => { const x = S[k], p = k === 'GB' ? 'G' : k.replace(/\d/, ''), rec = x.moi && miens.find(y => y.J.nom === G.xi[k]), J = rec ? rec.J : figurant(G.xi[k], p), D = dit.has(p) ? null : demandeAu(p), moy = rec ? saisonRecrue(rec).moy : null;
    if (D) dit.add(p);
    return { p, J, nom: FS_COM.nomTerrain(J.nom.startsWith(J.prenom + ' ') ? J.nom.slice(J.prenom.length + 1) : J.nom), niv: rec ? nivRecrue(rec) : x.niv, ton: D ? 'vert' : rec ? 'or' : '', mot: D ? rechTxt(D) : rec ? tt('club.eq.recrue') + (moy != null ? ' · ' + FS_COM.noteTxt(moy) : '') : '' }; }));
}
// tout l'effectif : le onze de départ puis le banc ; tes recrues d'abord quand o.recrues
function joueursClub() {
  const S = slotsXI(), miens = mesRecrues(), xi = new Set(Object.values(G.xi || {})), BN = G.bancN || {}, L = [];
  for (const sl of S) { const p = sl.k === 'GB' ? 'G' : sl.k.replace(/\d/, ''), x = sl.moi && miens.find(y => y.J.nom === G.xi[sl.k]); L.push({ p, x, J: x ? x.J : figurant(G.xi[sl.k], p), niv: x ? nivRecrue(x) : sl.niv, tit: true, cle: 'x' + sl.k }); }
  for (const x of miens) if (!xi.has(x.J.nom) && !(G.partis || {})[x.J.uid]) L.push({ p: x.J.poste === 'GB' ? 'G' : posteRec(x.J), x, J: x.J, niv: nivRecrue(x) });
  for (const p of bancP()) if (BN[p]) L.push({ p, cle: 'b' + p, J: figurant(BN[p], p), niv: p === 'G' ? (G.club.T0 || G.eff.DC[0]) - 5 : G.eff[p][1] });
  return L;
}
const ageClub = y => y.J.age + (y.x ? G.saison - y.x.s : 0), valClub = y => Math.max(0.03, valeurNette(y.niv, ageClub(y)));
const carteClub = y => { const moy = y.x ? saisonRecrue(y.x).moy : null, st = y.x ? [tt('club.eq.recrue') + (moy != null ? ' · ' + FS_COM.noteTxt(moy) : ''), 'or'] : y.tit ? [tt('commun.VUES_innerHTML.titulaire'), 'ok'] : [tt('commun.VUES_innerHTML.remplacant'), 'gr'];
  return FS_COM.carteJoueur(y.J, { el: 'div', cl: 'eff hist', attrs: FS_COM.attrJ(cleJ(y.J)), est: [y.niv, y.niv], poste: y.p, club: '', tuiles: false, profil: null, prix: null, apresNom: FS_COM.valTag(valClub(y)), chev: 1, droite: FS_COM.statut(st[0], st[1]) }); };
// un poste du terrain : ses joueurs, et la demande ouverte s'il y en a une
function fichePosteClub(p) {
  const D = demandeAu(p), n = D ? D.actifs.length : 0;
  $('ov').innerHTML = `<div class="ov bas" id="ovb"><div class="modal">${FS_COM.posteHtml({ p, nom: p === 'G' ? tt('commun.ROLES_Gardien.gardien') : cap(NOMPOSTE[p]), sous: D ? `<span class="tag">${rechTxt(D)}</span> ${esc(FS_COM.roleTxt(D.dem.type))}` : '',
    cartes: joueursClub().filter(y => y.p === p).map(carteClub).join(''), bouton: D ? (n ? tt('club.eq.candidats', { n }) : tt('club.eq.demande')) : '' })}</div></div>`;
  const f = () => { $('ov').innerHTML = ''; };
  $('ovb').onclick = e => { if (e.target.id === 'ovb') f(); }; $('pstx').onclick = f;
  if ($('pstb')) $('pstb').onclick = () => { f(); aller('demande', D); };
}
// 13/12 : un jour de match du bandeau → qui joue ce jour-là (portrait, nom, poste, adversaire)
function joueursDuJour(di) {
  const L = evenementsDu(di).filter(e => e.t === 'm');
  $('ov').innerHTML = `<div class="ov" id="ovb"><div class="modal"><h2>${esc(jourLong(di).replace(/^\w/, c => c.toUpperCase()))}</h2>${L.map(e => { const m = matchDe(e.J, di);
    return FS_COM.carteJoueur(e.J, { nom: esc(e.J.nom), meta: `${esc(posteNom(e.D))} · ${tt('scout.jour.contre', { adv: esc(m ? m.adv : '') })}` }); }).join('')}${!fenetre(di) && matchClub(di) ? `<button class="btn sec" id="ovadv" type="button" style="margin-top:10px">${tt('scout.hm.adversaire', { club: esc(matchClub(di).adv) })}</button>` : ''}<button class="btn" id="ovf" type="button" style="margin-top:10px">${tt('scout.jour.fermer')}</button></div></div>`;
  const f = () => { $('ov').innerHTML = ''; };
  $('ovb').onclick = e => { if (e.target.id === 'ovb') f(); }; $('ovf').onclick = f;
  if ($('ovadv')) $('ovadv').onclick = () => adversaireDu(di);
}
const DIAMANT = FS_COM.SVG_DIA;
// au bout de la ligne : diamant (trait / caractéristique spéciale, geste rare), sinon un petit repère sobre
const sigNote = n => (n.eclair || (n.trait && TRAITS[n.trait] && TRAITS[n.trait].pos)) ? FS_COM.sig('dia', tt('scout.obs.special')) : n.ti != null ? (n.ti >= 2 ? FS_COM.sig('pos') : n.ti === 0 ? FS_COM.sig('neg') : FS_COM.sig('')) : n.trait ? FS_COM.sig('fele') : n.tags && n.tags[0][1] === 'amb' ? FS_COM.sig('loupe') : n.prosp ? `<span class="sign">${icon('eye', 18)}</span>` : FS_COM.sig('');
const ligneNote = n => `<div class="e"><span class="d">${n.lab || n.min + "'"}</span><span class="x">${esc(n.txt)}</span>${sigNote(n)}</div>`;
// un toucher sur une action la marque comme moment marquant : elle ira dans le rapport
const ligneMk = (n, i) => ligneNote(n); // plus d'étoiles « marquer » (décision de Jérome, 08/12)
const marquables = L => L.filter(n => !n.tags || n.tags[0][0] !== 'Score');
// « US Thionville Lusitanos » → « THI » : le code court du score, comme sur la maquette
const drapeau = nat => { const k = Object.keys(NATS).find(x => NATS[x] === nat) || ''; if (k === 'en') return '🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}'; if (k === 'sc') return '🏴\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}'; if (k === 'wa') return '🏴\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}'; return k.length === 2 ? String.fromCodePoint(...[...k.toUpperCase()].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : ''; };
const paysDe = J => J.nat && J.nat.pays ? cap(String(J.nat.pays).replace(/^(la |le |les |l')/, '')) : '';
const abrClub = FS_COM.abrClub;
function marqueur(P, num) {
  const kg = el('g', { id: 'kofi' });
  kg.appendChild(el('ellipse', { cx: 0, cy: 11, rx: 17, ry: 6, fill: 'rgba(232,245,90,.25)', stroke: '#E8F55A', 'stroke-width': 2 }));
  kg.appendChild(el('circle', { r: 13.5, fill: '#B3202A', stroke: '#fff', 'stroke-width': 2.4 }));
  kg.appendChild(el('path', { d: 'M-8.5 -4A10 10 0 0 1 8.5 -4', fill: 'none', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 2 }));
  kg.appendChild(el('circle', { cx: 15, cy: 8, r: 4.6, fill: '#fff', stroke: '#222', 'stroke-width': 1.2 }));
  kg.appendChild(el('circle', { cx: 15, cy: 8, r: 1.7, fill: '#222' }));
  const kt = el('text', { y: 4.8, 'font-size': 13.5, 'text-anchor': 'middle', fill: '#fff', style: 'font-family:Inter,sans-serif;font-weight:800' }); kt.textContent = num; kg.appendChild(kt); P.appendChild(kg);
  const sx = P.clientWidth / PW || 1, sy = P.clientHeight / PH || 1, k = sx / sy;
  // dur > 0 : le marqueur glisse jusqu'au point (il suit le tracé de sa course)
  return (p, dur = 0) => { kg.style.transition = dur ? `transform ${dur}s ease-in-out .1s` : 'none'; kg.style.transform = `translate(${p[0]}px, ${p[1]}px) scale(1.2, ${k * 1.65})`; };
}
// le terrain et le marqueur servent aussi aux matchs du stage de recruteur (js/formation.js)
window.FS_SUP = { terrain, marqueur, carteResume };
// place le joueur au départ de l'action, puis le fait courir jusqu'à son point d'arrivée
function bouger(placer, r) {
  if (!r) return null;
  placer(r.st);
  requestAnimationFrame(() => requestAnimationFrame(() => placer(r.fin, 1.1)));
  return r.fin;
}

// le résumé d'une mi-temps ou d'un match : une phrase sur son apport collectif, construite d'après ce qui s'est passé (55 phrases dans textes/fr.js)
function resumeMatch(notes, K, sd, se, fin) {
  const obs = notes.filter(n => !n.tags || n.tags[0][0] !== 'Score');
  const bons = obs.filter(n => n.ti >= 2).length, mauvais = obs.filter(n => n.ti === 0).length;
  const but = obs.find(n => n.k === 'fin' && n.ti === 3), passe = obs.find(n => n.k === 'pas' && n.ti === 3), ecl = obs.find(n => n.eclair);
  const pour = M.dom ? sd : se, contre = M.dom ? se : sd, phare = but || passe || ecl || obs.filter(n => n.ti >= 2).pop();
  const cat = but || passe ? (pour > contre ? 'decisif_gagne' : pour === contre ? 'decisif_nul' : 'decisif_perdu') : ecl ? 'eclair' : obs.length <= 1 ? 'fantome' : bons - mauvais >= 3 ? 'porte' : mauvais - bons >= 2 ? 'difficile' : bons > mauvais ? 'solide' : 'moyen';
  const p = fin ? 'fin' : 'mi', act = phare ? phare.txt.replace(/\.$/, '').replace(/^\w/, c => c.toLowerCase()) : '';
  const v = { prenom: K.prenom, action: act, score: `${pour}-${contre}`, poste: NOMPOSTE[K.poste], bons, mauvais, periode: tt('scout.resume.periode_' + p), periode2: tt('scout.resume.periode2_' + p), periode3: tt('scout.resume.periode3_' + p) };
  // jamais deux fois la même phrase de suite dans une carrière
  G.resVus = G.resVus || [];
  const L = tt.l('scout.resume.' + cat), choix = L.filter(x => !G.resVus.includes(x)), ph = pick(choix.length ? choix : L);
  G.resVus.push(ph); if (G.resVus.length > 40) G.resVus.shift();
  const remplir2 = m => m.replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : '');
  const t = remplir2(pick(tt.l('scout.resume.titre.' + cat)));
  return carteResume(t.replace(/^\w/, c => c.toUpperCase()), remplir2(ph).replace(/^\w/, c => c.toUpperCase()), bons, mauvais);
}
// la carte de ce commentaire : la même dans le stage (js/formation.js)
function carteResume(titre, txt, bons, mauvais) { return `<div class="cmc mtres"><h3>${esc(titre)}</h3><p>${esc(txt)}</p><div class="mtc"><span>${tt('scout.resume.compte', { bons, mauvais })}</span></div></div>`; }
/* ---------- les écrans ---------- */
// 21/12 : ce qu'un bonus de la boutique change tout de suite dans la partie du recruteur
// œil d'expert : un par saison ; ceux en réserve prennent la suite tout seuls à la saison d'après
const oeilOn = () => !!(G && G.oeilS === G.saison);
const oeilSaison = () => { if (!oeilOn() && window.FS_CARR && window.FS_CARR.prendreReserve('oeil')) { G.oeilS = G.saison; sauverScout(); } };
window.FS_OEIL = oeilOn;
const btqHook = () => { window.FS_BTQ_HOOK = id => { if (id === 'oeil') oeilSaison(); if (id === 'conf') { G.conf = clamp(G.conf + 10, 0, 100); sauverScout(); } }; };
const VUES = {
  // 21/12 : l'onglet Boutique (le même que le directeur sportif : FS_CARR.ongletBoutique)
  boutique() { btqHook(); window.FS_CARR.ongletBoutique('scout', refaire); },
  accueil() {
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.nouvelle_carriere'), tt('commun.VUES_innerHTML.choisis_club'), tt('scout.VUES_innerHTML.deux_saisons_pour_faire'))}
    <div id="choixClub"></div>
    <button class="ghostlink" data-role-choice="1">${tt('commun.VUES_innerHTML.changer_role')}</button>`;
    if (window.FS_CLUBS) FS_CLUBS.choix($('choixClub'), { meta: p => `<span class="meta">${tt('commun.VUES_meta.titulaires', { div: esc(p.div), etoiles: FS_COM.etoiles(p.T0, null, { taille: 'p' }) })}</span><span class="meta">${tt('scout.VUES_meta.zone', { zoneTxt: esc(zoneTxt(p)) })}</span><span class="meta">${tt('scout.VUES_meta.recrutement_jusqu_par_joueur', { mv: mv(p.maxT) })}</span>`, choisir: p => commencer(clubScout(p)) });
  },
  arrivees() {
    const L = G.dossiers.filter(D => D.statut === 'nouveau' || (D.statut === 'ouvert' && !D.vuArr)), D = L[0];
    const [T, Rr] = G.eff[D.dem.poste], k = tt('scout.VUES_k.demande_directeur_sportif', { x: L.length > 1 ? ` ${tt('scout.VUES_k.1_sur', { L: L.length })}` : '' });
    const tete = `${besoin(D)}${raisonHtml(D)}${reperes(T, Rr, D)}`;
    if (D.dem.impose) {
      const J = D.cands[0];
      $('main').innerHTML = `${tete}${SH(tt('scout.VUES_innerHTML.nom_demande_par_ds'))}${FS_COM.carteJoueur(J, { cl: 'on' })}`;
      return foot([[tt('scout.VUES.compris'), () => { D.vuArr = 1; suite(); }]]);
    }
    const sel = new Set(D.actifs.length ? D.actifs : []);
    const draw = () => {
      $('main').innerHTML = `${tete}${SH(tt('scout.draw_innerHTML.liste_cellule_data'), `<span class="tag">${tt('scout.draw_innerHTML.texte', { size: sel.size })}</span>`)}
      ${D.cands.map(J => FS_COM.carteJoueur(J, { el: 'div', cl: 'sel' + (sel.has(J.uid) ? ' on' : ''), attrs: `data-sel="${J.uid}" role="checkbox" aria-checked="${sel.has(J.uid)}" tabindex="0"`, avant: sel.has(J.uid) ? '<span class="cjck">✓</span>' : '' })).join('')}`;
      on('[data-sel]', d => { const u = +d.sel; if (sel.has(u)) sel.delete(u); else sel.add(u); draw(); });
      foot([[sel.size ? tt('scout.VUES_draw.valider', { plur: tt('scout.VUES_draw.texte', { size: sel.size }) }) : tt('scout.VUES_draw.choisis_moins_joueur'), () => { ouvrirDossier(D, D.cands.map(c => c.uid).filter(u => sel.has(u))); D.vuArr = 1; suite(); }, '', !sel.size]]);
    };
    draw();
  },
  // 14/12 : les coupes de la saison (le même affichage que le DS : FS_COM) : mon club, puis toutes les coupes du monde
  coupes(id) {
    mondeAvance();
    $('main').innerHTML = id ? FS_COM.coupeHtml(G.monde, id, G.club.nom) : `${H1('', tt('cal.coupes'))}${FS_COM.parcoursHtml(G.monde, G.club.nom)}${SH(tt('cal.toutes_coupes'))}${FS_COM.listeCoupesHtml(G.monde)}`;
    on('[data-coupe]', d => aller('coupes', d.coupe));
  },
  bureau() {
    // le bureau = la carrière vue de haut : confiance, réputation, club, historique (aucune carte joueur ici)
    const suivis = suivisListe().length;
    $('main').innerHTML = `${FS_COM.decorBureau(G.lgC)}<div class="cmh"><span class="ic">${FS_COM.picto('jumelles', 52)}</span><span class="bar"></span><span><h1>${tt('commun.VUES_innerHTML.mon_bureau')}</h1><i>${FS_COM.metierNom(G, tt('scout.VUES_innerHTML.recruteur'))}<span class="sw"></span></span></div>
    <div class="grid2"><div class="cmc cmmet sansic"><span><span>${tt('scout.VUES_innerHTML.confiance')}</span><b>${G.conf} %</b></span></div><div class="cmc cmmet sansic"><span><span>${tt('commun.VUES_innerHTML.reputation')}</span><b>${G.rep}</b></span></div></div>
    <div class="cmc cmlist" style="padding:2px 0"><div class="cmli">${FS_CLUBS.ecusson(G.club.nom, 34)}<span class="grow">${esc(G.club.court)} · <span class="muted">${rangClub() ? tt('scout.rang_de', { ord: ieme(rangClub()), div: esc(FM().LIGUES[G.lgC].nom) }) : G.monde && G.lgC && FM().LIGUES[G.lgC] ? `${esc(FM().LIGUES[G.lgC].nom)}` : tt('scout.classement_seul')}</span></span></div></div>
    <h2 class="cmsh">${tt('scout.VUES_innerHTML.mon_activite')}</h2>
    <div class="cmc cmlist" style="padding:2px 0">
      <button class="cmli" data-go="suivis"><span class="ic">${FS_COM.picto('effectif', 28)}</span><span class="grow">${tt('scout.VUES_innerHTML.joueurs_suivis', { suivis })}</span><span class="chev">›</span></button>
      <button class="cmli" data-go="memoire"><span class="ic">${FS_COM.picto('trophee', 28)}</span><span class="grow">${tt('scout.VUES_innerHTML.reussites_regrets')}</span><span class="chev">›</span></button>
      <button class="cmli" data-go="carriere"><span class="ic">${FS_COM.picto('historique', 28)}</span><span class="grow">${tt('commun.VUES_innerHTML.ma_carriere')}</span><span class="chev">›</span></button>
      ${G.monde ? `<button class="cmli" data-go="coupes"><span class="ic">${FS_COM.picto('trophee', 28)}</span><span class="grow">${tt('cal.coupes')}</span><span class="chev">›</span></button>` : ''}
    </div>
    <div class="cmc cmlist" style="padding:2px 0;margin-top:10px"><button class="cmli" id="cpts"><span class="ic">${FS_COM.picto('profil', 28)}</span><span class="grow">${tt('compte.titre')}</span><span class="chev">›</span></button></div>
    ${OUTILS ? `<button class="ghostlink" id="dbg">${tt('scout.debug_innerHTML.outils_test')}</button>` : ''}`;
    $('cpts').onclick = () => window.FS_CARR.compte();
    on('[data-go]', d => aller(d.go));
    if (OUTILS) $('dbg').onclick = debug;
  },
  aujourdhui() {
    oeilSaison();
    if ((G.deCote || []).length) G.deCote.slice().forEach(u => suivrePerso(u, true));
    // un jour qui commence passe d'abord par les nouvelles demandes et les verdicts
    if (G.d >= FIN || (!fenetre(G.d) && !(G.accVu || {})[phaseSaison(G.d)]) || G.dossiers.some(D => D.statut === 'nouveau' || (D.statut === 'ouvert' && !D.vuArr) || (D.statut === 'rendu' && !D.attendu && !D.six && G.d >= D.rapD + 182) || newsDue(D)) || reponseDue()) return suite();
    const d = G.d, ouv = ouverts(), budget = G.club.budget - G.euros, hm = !fenetre(d), F = fenetre(d) || { nom: '', a: prochainMercatoJ(d) }, prochaineDem = G.demandes.find(dem => !DS[dem.id] && jDem(dem) < F.a);
    const flash = (G.flash || []).splice(0);
    const matchs = [];
    for (const D of ouv) for (const u of D.actifs) { const m = matchDe(ALLP[u], d); if (m) matchs.push({ D, u, m }); }
    const avenir = [];
    for (let x = d + 1; x < Math.min(d + 8, FIN) && avenir.length < 5; x++) { const ev = evenementsDu(x).filter(e => e.t !== 'p'); if (ev.length) avenir.push(`<div class="e"><span class="d">${tt.dateL(JL[x % 7], dateDe(x).getDate())}</span><span class="x">${ev.map(e => e.t === 'm' ? tt('scout.VUES.joue', { nom: esc(e.nom) }) : e.t === 'r' ? `<span class="amb">${tt('scout.VUES.rapport', { toLowerCase: esc(posteNom(e.D).toLowerCase()) })}</span>` : tt('scout.VUES.nouvelles_demandes')).join(' · ')}</span></div>`); }
    const avenir2 = [];
    for (let x = d + 1; x < Math.min(d + 8, FIN) && avenir2.length < 4; x++) { const ev = evenementsDu(x).filter(e => e.t !== 'p'); if (ev.length) avenir2.push(`<div class="cmli" style="cursor:default"><span class="ic">${FS_COM.picto('calendrier', 26)}</span><span style="min-width:128px">${jourLong(x).replace(/^\w/, c => c.toUpperCase())}</span><span class="sep" style="width:1px;align-self:stretch;margin:10px 4px;background:rgba(255,255,255,.2)"></span><span class="grow" style="display:flex;align-items:center;gap:8px">${ev.map(e => e.t === 'm' ? tt('scout.VUES.joue_2', { picto: FS_COM.picto('terrain', 22), x: esc(ALLP[e.u] ? ALLP[e.u].prenom : e.nom) }) : e.t === 'r' ? `<span class="amb">${tt('scout.VUES.rapport_2', { toLowerCase: esc(posteNom(e.D).toLowerCase()) })}</span>` : tt('scout.VUES.nouvelles_demandes_2')).join(' · ')}</span></div>`); }
    // 19/12 : mes propres joueurs : une petite pastille à droite de la ligne du poste (« Repéré », ou le contact qui a donné le nom), pas de ligne en plus
    const srcTag = D => { const par = [...new Set(D.actifs.map(u => ALLP[u] && ALLP[u].par ? ALLP[u].par.replace(/ \(.*$/, '') : ''))];
      const c = par.length === 1 && par[0] && contactNom(par[0]); // 24/12 : toucher le contact ouvre SA page, pas la recherche
      return `<span class="tag gold srct"${c ? FS_COM.attrJ('a' + c.id) : ''}>${par.length === 1 && par[0] ? esc(par[0]) : FS_COM.picto('loupe', 13) + ' ' + tt('scout.perso.repere')}</span>`; };
    // 19/12 : hors mercato, une demande du club (blessé à remplacer) reste sous « Supervisions en cours » ; « Gardés pour le mercato » = seulement mes joueurs
    // « Supervisions en cours » : une ligne par poste (poste, type de demande, jours restants, joueurs suivis) ; un repère si l'un d'eux joue aujourd'hui
    const ligneSup = D => {
      // tous les joueurs suivis de la recherche ; en doré ceux qui jouent aujourd'hui (clic → la fiche, d'où l'on va au match)
      const joue = u => matchs.some(x => x.D === D && x.u === u), hot = D.actifs.some(joue);
      const urg = D.actifs.map(u => courseUrg(D, u)).find(Boolean);
      const puce = u => `<button class="spj${joue(u) ? ' or' : ''}" type="button" data-sj="${D.id}:${u}"><span class="ava mini2">${FS_COM.iniJ(ALLP[u])}${window.FS_IMG(ALLP[u])}</span><span>${FS_COM.nomCourt(ALLP[u])}</span>${joue(u) ? FS_COM.picto('terrain', 14) : ''}</button>`;
      return `<div class="cmc supl${urg ? ' urg' : ''}${hot ? ' hot jm' : ''}"><button class="supl0" type="button" data-cmp="${D.id}">
        <span class="supl1"><span class="ic">${FS_COM.picto('poste', 24)}</span><b>${posteNom(D)}</b>${D.dem.perso ? srcTag(D) : `<span class="supty">${esc(FS_COM.roleTxt(D.dem.type))}</span>`}${hot ? `<span class="supmj">${FS_COM.picto('terrain', 15)} ${tt('scout.aujourdhui.match_court')}<span class="mjl"> ${tt('scout.aujourdhui.aujourdhui_court')}</span></span>` : ''}${D.dem.perso ? '' : `<span class="tag gold">${jm(D.ech)}</span>`}</span>${urg ? `<span class="suplm urgt">${tt('scout.urg.interesse_nom', { club: esc(urg.club), nom: FS_COM.nomCourt(ALLP[urg.u]).replace(/^\S+\. /, '') })}</span>` : ''}</button>
        <div class="spjs">${D.actifs.length ? D.actifs.map(puce).join('') : `<span class="supn2">${tt('scout.VUES_prio.aucun_candidat_suivi')}</span>`}</div></div>`;
    };
    $('main').innerHTML = `${FS_COM.decor('metier-recruteur')}<div class="cmh" style="margin-bottom:6px"><span class="ic">${FS_COM.picto('calendrier', 46)}</span><span><h1>${tt('scout.ONGLETS.aujourd_hui')}</h1><span class="sw"></span></span></div>
    <div class="ajl"><span class="ajd">${jourLong(d).replace(/^\w/, c => c.toUpperCase())}</span></div>
    ${joursHtml()}
    ${hm ? `<div class="cmc cmrow ajm"><span class="ic">${FS_COM.picto('transfert', 26)}</span><b class="grow">${F.a >= FIN ? tt('scout.hm.fin_saison') : tt('scout.hm.mercato_dans')}</b><span class="amb">${tt('scout.hm.jours', { n: F.a - d })}</span><span class="ajact${actRest() ? '' : ' z'}">${actRest() >= 99 ? tt('scout.hm.par_jour') : tt('scout.hm.actions', { n: actRest() })}</span></div>
    ${tile('data-rep="1"', 'search', tt('scout.hm.reperer'), '')}` : `<div class="cmc cmrow ajm"><span class="ic">${FS_COM.picto('transfert', 26)}</span><b class="grow">${esc(F.nom)}${F.fin ? `<small class="ferme">${tt('cal.ferme_le', { d: F.fin })}</small>` : ''}</b><span class="amb">${F.a - d > 1 ? tt('scout.aujourdhui.jours', { n: F.a - d }) : tt('scout.VUES_innerHTML.dernier_jour')}</span></div>`}
    ${FS_COM.rapDus(G.rappels, moisS()).map(r => tile(`data-rapv="${r.id}"`, 'clock', tt('hist.rap.tuile', { nom: esc(r.J.nom) }), tt('hist.rap.tuile_s', { m: tt('hist.rap.il_y_a' + r.m) }))).join('')}
    ${[...G.dossiers.filter(D => D.statut === 'attente').map(D => [D.k, D.id, tt('scout.hm.negocie'), 'or']), ...(G.arrivees || []).filter(x => ALLP[x.u]).map(x => [ALLP[x.u], x.id, tt('scout.hm.a_signe') + ' · ' + x.txt, 'ok'])].map(([J, id, t, ton]) => `<button class="ctl" type="button" data-fm="${id}:${J.uid}"><span class="ava">${ini(J)}${FS_IMG(J)}</span><span class="ctln"><b>${FS_COM.nomCourt(J)}</b>${FS_COM.postesB(J)}<small class="${ton}">${t}</small></span></button>`).join('')}
    ${flash.map(x => { const J = x[3] != null && ALLP[x[3]]; // 18/12 : le message dit de quel joueur on parle (visage + nom)
      return `<div class="panel ${x[2] === 'vocal' || x[2] === 'ok' ? 'on' : 'bad'}"><b>${x[2] === 'vocal' ? FS_COM.picto('message', 18) + ' ' : ''}${esc(x[0])}</b>${J ? `<span class="flj"><span class="ava s">${ini(J)}${FS_IMG(J)}</span><span>${tt('ent.vocal_sur', { nom: esc(J.nom), poste: FS_COM.pc(J.poste) })}</span></span>` : ''}${x[1] ? `<p class="mini" style="margin:4px 0 0">${esc(x[1])}</p>` : ''}</div>`; }).join('')}
    ${[[ouv.filter(D => !hm || !D.dem.perso), tt('scout.aujourdhui.supervisions_en_cours')], [hm ? ouv.filter(D => D.dem.perso) : [], tt('scout.hm.gardes')]].map(([L, titre]) => L.length ? `<h2 class="cmsh ico"><span class="ic">${FS_COM.picto('jumelles', 28)}</span>${titre}</h2>${L.slice().sort((a, b) => a.ech - b.ech).map(ligneSup).join('')}` : '').join('')}
    ${hm ? `<div class="row duo ajs2"><button class="btn sec ajs" data-msuiv="1">${tt(prochainMatchJ(d) != null ? 'scout.hm.match_suivant' : 'scout.aujourdhui.jour_suivant')}</button><button class="btn ajs" data-wait="1">${tt('scout.hm.mois_suivant')}</button></div>` : ouv.length ? `<button class="btn ajs" data-repos="1">${tt('scout.aujourdhui.jour_suivant')}</button>` : `<button class="btn ajs" data-wait="1">${prochaineDem ? tt('scout.VUES_innerHTML.attendre_prochaine_demande') : tt('scout.VUES_innerHTML.finir_mercato')}</button>`}
    ${OUTILS ? `<button class="ghostlink" id="dbg">${tt('scout.debug_innerHTML.outils_test')}</button>` : ''}`;
    on('[data-fm]', x => { const [di, u] = x.fm.split(':').map(Number); aller('fiche', { D: DS[di], u }); });
    on('[data-sj]', x => { const [di, u] = x.sj.split(':').map(Number); aller('fiche', { D: DS[di], u }); });
    on('[data-stade]', x => { const [di, u] = x.stade.split(':').map(Number); allerStade(DS[di], u); });
    on('[data-cmp]', x => ouvrirDemande(DS[+x.cmp]));
    on('[data-jm]', x => joueursDuJour(+x.jm));
    on('[data-repos]', () => { finJour('repos', 'repos'); suite(); });
    on('[data-msuiv]', () => sauterMatch());
    on('[data-wait]', () => hm ? sauterMois() : sauter(prochaineDem ? jDem(prochaineDem) : F.a, 'repos'));
    on('[data-rep]', () => aller('reperer'));
    on('[data-rapv]', x => voirRappel(x.rapv));
    on('[data-adv]', x => adversaireDu(+x.adv));
    if (OUTILS) $('dbg').onclick = debug;
  },
  actions(o) {
    const D = o.D, d = G.d, budget = G.club.budget - G.euros;
    const u = D.actifs.includes(o.u) ? o.u : D.star != null ? D.star : D.actifs[0];
    const J = u != null ? ALLP[u] : null, e = u != null ? lire(D, u) : null;
    const opts = [];
    if (J) {
      const m = matchDe(J, d);
      if (m) opts.push(tile(`data-a="stade"`, 'ball', tt('scout.VUES.aller_stade'), `${esc(m.dom)} – ${esc(m.ext)}${m.lieu ? ' · ' + esc(m.lieu) : ''}`, null, 'mt'));
      if (!e.faitVideo) opts.push(tile('data-a="video"', 'play', tt('scout.VUES.regarder_resume'), tt('scout.VUES.montage_choisi_par_agent')));
      const reste = Object.keys(PERS).filter(p => !e.entretiens.includes(p)).length;
      if (reste) opts.push(tile('data-a="entretien"', 'chat', tt('scout.VUES.mener_entretien'), tt('scout.VUES.joueur_famille_entraineur_ou', { reste })));
    }
    const fait = D.faitBase === sem(d);
    opts.push(tile('data-a="base"', 'search', tt('scout.VUES.elargir_recherche'), fait ? tt('scout.VUES.deja_fait_cette_semaine') : tt('scout.VUES.1_journee_fois_par')).replace('<button', fait ? '<button disabled' : '<button'));
    opts.push(tile('data-a="rapport"', 'report', tt('scout.VUES.ecrire_rapport'), D.actifs.length ? tt('scout.VUES.choisis_joueur_recommandes', { jm: jm(D.ech) }) : tt('scout.VUES.faut_moins_candidat_actif')).replace('<button', D.actifs.length ? '<button' : '<button disabled'));
    const pistes = [];
    for (const v of D.liste.filter(x => !D.actifs.includes(x))) {
      const p = ALLP[v], mp = matchDe(p, d), vrai = /^vu en vrai/.test(D.vu[v] || '');
      if (mp && !vrai) pistes.push(tile(`data-vis="${v}:vrai"`, 'car', tt('scout.VUES.aller_voir', { nom: esc(p.nom) }), tt('scout.VUES.piste', { club: esc(p.club), x: mp.lieu ? ' · ' + esc(mp.lieu) : '' })));
      if (!vrai && !D.vuVid[v]) pistes.push(tile(`data-vis="${v}:video"`, 'play', tt('scout.VUES.sequences', { nom: esc(p.nom) }), tt('scout.VUES.piste_video_envoyee_par')));
    }
    const pm = J ? prochainMatchDe(J) : null;
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.seule_action_aujourd_hui'), tt('scout.VUES_innerHTML.veux_faire'), tt('scout.VUES_innerHTML.rapport', { posteRole: posteRole(D), toLowerCase: jm(D.ech).toLowerCase() }))}
    ${D.actifs.length > 1 ? `<div class="row wrap" style="gap:8px;margin-bottom:12px">${D.actifs.map(x => `<button class="chip ${x === u ? 'on' : 'ghost'}" data-u="${x}">${D.star === x ? '★ ' : ''}${esc(ALLP[x].prenom)}</button>`).join('')}</div>` : ''}
    ${J ? FS_COM.carteJoueur(J, { cl: 'hot', attrs: `data-fiche="${u}"`, nom: esc(J.nom), meta: tt('commun.cartePiste_meta.ans', { age: J.age, club: esc(J.club) }), ligne: nfDe(D, u) ? etH(nfDe(D, u)[0], nfDe(D, u)[1]) : FS_COM.etoiles(null, null, { inconnu: 1 }), chev: 1,
      sous: `${transfert(J)}${courseTag(D, u)}<span class="dt" style="display:block;margin-top:4px">${pm == null ? tt('scout.innerHTML_sous.match_avant_deux_semaines') : pm === d ? tt('scout.innerHTML_sous.joue_aujourd_hui') : `${tt('scout.innerHTML_sous.prochain_match')} ` + jourLong(pm)}</span>` }) + SH(tt('scout.VUES_innerHTML.actions')) : `<div class="panel warn">${tt('scout.VUES_innerHTML.aucun_candidat_actif_reactive')}</div>${tile('data-viv="1"', 'users', tt('scout.VUES_innerHTML.pistes_ecartes'), tt('scout.VUES_innerHTML.gratuit_sans_perdre_journee'))}`}
    ${opts.join('')}${pistes.length ? SH(tt('scout.VUES_innerHTML.pistes_revoir')) + pistes.join('') : ''}
    `;
    on('[data-u]', x => ecran('actions', { D, u: +x.u }, true));
    on('[data-fiche]', x => aller('fiche', { D, u: +x.fiche }));
    on('[data-ec1]', x => { ecarter(D, +x.ec1); D.annul = +x.ec1; refaire(); });
    on('[data-annul]', () => { activer(D, D.annul); D.annul = null; refaire(); });
    on('[data-viv]', () => aller('vivier', D));
    on('[data-vis]', x => { const [v, mode] = x.vis.split(':'); S = D; ecran('visite', { u: +v, mode, m: matchDe(ALLP[+v], d) }); });
    on('[data-a]', x => {
      if (x.a === 'stade') return allerStade(D, u);
      if (x.a === 'video') { S = D; focus(D, u); S.cur = { id: d, video: 1, dom: J.club, ext: '', comp: tt('scout.cur_comp.resume_envoye_par_agent'), lieu: tt('scout.cur_lieu.bureau'), cout: 0 }; M = preparerMatch(S.cur); S.faitVideo = 1; return ecran('match'); }
      if (x.a === 'entretien') return aller('contacts', { D, u });
      if (x.a === 'base') return confirmer(tt('scout.VUES.elargir_recherche_2'), tt('scout.VUES.ca_prend_journee_trouveras'), tt('scout.VUES.lancer_recherche'), () => { S = D; ecran('pistes'); });
      if (x.a === 'rapport') return allerRapport(D);
    });
  },
  contacts(o) {
    const D = o.D, J = ALLP[o.u]; focus(D, o.u); S = D;
    // 20/12 : le joueur toujours en 1er, son agent en 2e, chacun avec sa couleur ; puis les autres
    const RG = { joueur: 0, agent: 1 }, L = interDe(S, J).slice().sort((a, b) => (RG[a.id] ?? 2) - (RG[b.id] ?? 2)), vus = S.vusI || [];
    $('main').innerHTML = `<div class="supt"><span><h1>${tt('ent.titre')}</h1><span class="sw"></span></span></div>
    ${FS_COM.carteJoueur(J, { cl: 'nu' })}
    <div class="intl">${L.map(I => { const fait = vus.includes(I.id); return `<button class="cmc inti ${fait ? 'fait' : ''} ${I.id === 'joueur' || I.id === 'agent' ? 'k-' + I.id : ''}" data-p="${I.id}" ${fait ? 'disabled' : ''} type="button">${avaI(I, J, 'intp')}<span class="intn"><b>${esc(I.nom)}</b><small>${esc(roleI(I))}</small></span>${fait ? `<span class="intv">${icon('check', 14)} ${tt('ent.deja')}</span>` : '<span class="cjc">›</span>'}</button>`; }).join('')}</div>`;
    on('[data-p]', x => { S = D; focus(D, o.u); ecran('entretien', x.p); });
  },
  demandes() {
    // onglet Rapports : une ligne par recherche en cours (comme « Supervisions en cours »), mes suivis perso, les rapports rendus
    if ((G.suivisPerso || []).length) { G.suivisPerso.filter(u => ALLP[u]).forEach(u => suivrePerso(u, true)); G.suivisPerso = []; }
    const ouv = ouverts().filter(D => !D.dem.perso), rendus = G.dossiers.filter(D => D.statut === 'rendu'), perso = mesSuivis();
    const mini = u => `<span class="ava mini2">${FS_COM.iniJ(ALLP[u])}${FS_IMG(ALLP[u])}</span>`;
    $('main').innerHTML = `${FS_COM.decor('scene-rapports')}<div class="cmh" style="margin-bottom:10px"><span class="ic">${FS_COM.picto('rapport', 44)}</span><span><h1>${tt('scout.ONGLETS.rapports')}</h1><span class="sw"></span></span></div>
    ${ouv.map(D => `<button class="cmc supl" data-dm="${D.id}" type="button"><span class="supl1"><span class="ic">${FS_COM.picto('poste', 24)}</span><b>${posteNom(D)}</b><span class="supty">${esc(FS_COM.roleTxt(D.dem.type))}</span>${D.dem.perso ? '' : `<span class="tag gold">${jm(D.ech)}</span>`}</span>
      <span class="supl2">${D.actifs.slice(0, 5).map(mini).join('')}<span class="supn2">${D.actifs.length ? tt('scout.aujourdhui.suivis', { n: D.actifs.length }) : tt('scout.VUES_prio.aucun_candidat_suivi')}</span><span class="grow"></span><span class="cjc">›</span></span></button>`).join('')}
    ${tile('data-mes="1"', 'users', tt('scout.mes_joueurs_suivis'), '', `<span class="tag">${perso.length}</span>`)}
    ${tile('data-rendus="1"', 'report', tt('scout.VUES_innerHTML.rapports_rendus'), '', `<span class="tag gray">${rendus.length}</span>`)}`;
    on('[data-dm]', x => aller('demande', DS[+x.dm]));
    on('[data-rendus]', () => aller('rendus'));
    on('[data-mes]', () => aller('mesSuivis'));
  },
  // mes joueurs suivis (repérés par moi) : une carte par joueur, clic → fiche, « Retirer »
  mesSuivis() {
    const L = mesSuivis();
    $('main').innerHTML = `${H1(tt('scout.ONGLETS.rapports'), tt('scout.mes_joueurs_suivis'))}
    ${L.length ? L.map(u => { const D = persoDe(u); return `<div class="lcell">${FS_COM.carteJoueur(ALLP[u], { attrs: D ? `data-fp="${u}"` : '' })}<div class="lcb">${D ? '' : `<span class="tag gray">${tt('scout.perso.mis_de_cote')}</span>`}<span class="grow"></span><button class="cmbtn sec" data-ret="${u}">${tt('scout.perso.retirer')}</button></div></div>`; }).join('') : `<p class="mini">${tt('scout.perso.aucun')}</p>`}`;
    on('[data-fp]', x => { const u = +x.fp; aller('fiche', { D: persoDe(u), u }); });
    on('[data-ret]', x => { retirerPerso(+x.ret); refaire(); });
  },
  demande(D) {
    const [T, Rr] = G.eff[D.dem.poste], A = D.actifs, nViv = Object.keys(D.prosp).length - A.length, fait = D.faitBase === sem(G.d);
    const ecrits = A.filter(u => D.rap && D.rap[u] && D.rap[u].ecrit);
    $('main').innerHTML = `${besoin(D)}${reperes(T, Rr, D)}${D.dem.joker || quotaS() ? `<div class="row wrap pastl">${D.dem.joker ? `<span class="tag red">${tt('cal.joker')}</span>` : ''}${quotaTag()}</div>` : ''}
    ${SH(tt('scout.VUES_innerHTML.candidats_suivis', { picto: FS_COM.picto('jumelles', 22) }), `<span class="tag">${A.length}</span>`)}
    ${D.annul != null && ALLP[D.annul] && !A.includes(D.annul) ? `<div class="cmc cmrow ecan"><span class="grow">${tt('scout.demande.ecarte_ok', { nom: FS_COM.nomCourt(ALLP[D.annul]) })}</span><button class="chip" type="button" data-annul="1">${tt('scout.demande.annuler')}</button></div>` : ''}
    ${A.length ? `<div class="cjlist">${A.map(u => ligneCand(D, u, { attrs: `data-fiche="${u}"`, ecarter: D.statut === 'ouvert' && A.length > 1 })).join('')}</div>` : ''}
    ${tile('data-viv="1"', 'users', tt('scout.VUES_innerHTML.pistes_ecartes'), '', `<span class="tag gray">${nViv}</span>`)}
    ${D.statut === 'ouvert' ? tile(`data-base="1" ${fait ? 'disabled' : ''}`, 'search', tt('scout.VUES.elargir_recherche'), fait ? tt('scout.VUES.deja_fait_cette_semaine') : '') : ''}`;
    on('[data-fiche]', x => aller('fiche', { D, u: +x.fiche }));
    on('[data-ec1]', x => { ecarter(D, +x.ec1); D.annul = +x.ec1; refaire(); });
    on('[data-annul]', () => { activer(D, D.annul); D.annul = null; refaire(); });
    on('[data-viv]', () => aller('vivier', D));
    on('[data-base]', () => { S = D; ecran('pistes'); });
    if (D.statut === 'ouvert') foot([A.length === 1 ? [D.rap && D.rap[A[0]] && D.rap[A[0]].ecrit ? tt('scout.compare.revoir_rapport') : tt('scout.VUES.ecrire_rapport'), () => allerRapport(D), 'sec'] : [tt('scout.demande.comparer'), () => aller('comparer', D), 'sec', !A.length], [tt('scout.demande.cloturer'), () => cloturer(D), '', !ecrits.length]]);
  },
  // comparer les joueurs suivis d'une demande : une colonne par joueur, un rapport par joueur
  comparer(D) {
    const A = D.actifs.slice();
    const col = u => {
      const J = ALLP[u], nf = vuJouer(D, u) || nObs(lire(D, u)) ? nfDe(D, u) : null, g = J.age < 19 ? 12 : J.age < 22 ? 8 : J.age < 26 ? 3 : 0, r = D.rap && D.rap[u];
      const px = FS_COM.carteJoueur.scout.prix(J);
      return `<div class="cpc">
        <button class="cpt0" data-fiche="${u}" type="button"><span class="ava cpp">${FS_COM.iniJ(J)}${FS_IMG(J)}</span><b>${FS_COM.nomCourt(J)}</b><span class="cpf">${FS_COM.drapeau(J.nk)} ${tt('commun.carte.age', { age: J.age })}</span></button>
        <!-- 13/12 : bouton en haut de la colonne, toujours visible sans défiler -->
        <button class="btn ${r && r.ecrit ? 'sec' : ''} cpb" data-ecr="${u}" type="button">${r && r.ecrit ? tt('scout.compare.revoir_rapport') : tt('scout.VUES.ecrire_rapport')}</button>
        <div class="cpr"><span class="cpl">${tt('scout.fiche.niveau_actuel')}</span>${nf ? FS_COM.etoiles(nf[0], nf[1], { taille: 'p', deux: 1 }) : FS_COM.etoiles(null, null, { inconnu: 1, taille: 'p' })}</div>
        <div class="cpr"><span class="cpl">${tt('scout.compare.potentiel_max')}</span>${nf ? FS_COM.etoiles(Math.min(99, nf[1] + g), null, { taille: 'p' }) : FS_COM.etoiles(null, null, { inconnu: 1, taille: 'p' })}</div>
        <div class="cpr"><span class="cpl">${tt('scout.compare.prix')}</span><span class="prix ${px.cls}">${mv(J.val)}</span></div>
        <div class="cpr"><span class="cpl">${tt('scout.compare.profil')}</span><b class="cpv">${esc(J.dataProf || '–')}</b></div>
        <div class="cpr"><span class="cpl">${tt('scout.compare.club')}</span><span class="cps"><b class="cpv">${esc(FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(J.club) : J.club)}</b>${LIGUES[J.lg] ? ' · ' + esc(LIGUES[J.lg].nom) : ''}</span></div>
        <div class="cpr"><span class="cpl">${tt('scout.compare.suivi')}</span><span class="cps">${tt('scout.cand.supervisions', { n: (lire(D, u) || { vus: [] }).vus.length })} · ${tt('scout.cand.entretiens', { n: (lire(D, u) || { entretiens: [] }).entretiens.length })}</span></div>
        ${D.statut === 'ouvert' ? `<button class="chip ghost cpx" data-ecx="${u}" type="button">${icon('x', 14)} ${tt('scout.compare.ecarter')}</button>` : ''}
      </div>`;
    };
    // 20/12 : écarter un joueur depuis la comparaison (annulable) ; s'il n'en reste qu'un, retour à la demande
    $('main').innerHTML = `${besoin(D)}${D.annul != null && ALLP[D.annul] && !A.includes(D.annul) ? `<div class="cmc cmrow ecan"><span class="grow">${tt('scout.demande.ecarte_ok', { nom: FS_COM.nomCourt(ALLP[D.annul]) })}</span><button class="chip" type="button" data-annul="1">${tt('scout.demande.annuler')}</button></div>` : ''}<div class="cpw"><div class="cpg" style="--n:${A.length}">${A.map(col).join('')}</div></div>`;
    on('[data-fiche]', x => aller('fiche', { D, u: +x.fiche }));
    on('[data-ecr]', x => allerRapport(D, +x.ecr));
    on('[data-ecx]', x => { ecarter(D, +x.ecx); D.annul = +x.ecx; if (D.actifs.length <= 1) retour(); else refaire(); });
    on('[data-annul]', () => { activer(D, D.annul); D.annul = null; refaire(); });
    const ecrits = A.filter(u => D.rap && D.rap[u] && D.rap[u].ecrit);
    foot([[tt('scout.demande.cloturer'), () => cloturer(D), '', !ecrits.length]]);
  },
  vivier(D) {
    const draw = () => {
      const tous = Object.keys(D.prosp).map(Number).filter(u => !D.actifs.includes(u));
      const ec = tous.filter(u => D.ecartes.includes(u)), pi = tous.filter(u => !D.ecartes.includes(u));
      $('main').innerHTML = `${H1(posteRole(D), tt('scout.VUES_innerHTML.pistes_ecartes'), tt('scout.draw_innerHTML.ajouter_ou_reactiver_candidat'))}
      ${SH(tt('scout.draw_innerHTML.candidats_ecartes'), `<span class="tag gray">${ec.length}</span>`)}${ec.map(u => cartePiste(D, u)).join('') || `<p class="mini">${tt('scout.draw_innerHTML.aucun_candidat_ecarte')}</p>`}
      ${SH(tt('scout.draw_innerHTML.pistes'), `<span class="tag gray">${pi.length}</span>`)}${pi.map(u => cartePiste(D, u)).join('') || `<p class="mini">${tt('scout.draw_innerHTML.aucune_piste_pour_instant')}</p>`}
      `;
      brancherPistes(draw);
    };
    draw();
    foot([[tt('scout.VUES.revenir_candidats'), retour]]);
  },
  rendus() {
    const L = G.dossiers.filter(D => D.statut === 'rendu');
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.demandes_club'), tt('scout.VUES_innerHTML.rapports_rendus'))}${L.map(D => FS_COM.carteJoueur(D.k, { attrs: `data-fi="${D.id}"`, nom: esc(D.k.nom), meta: tt('scout.innerHTML_meta.ans', { age: D.k.age, toLowerCase: esc(posteNom(D).toLowerCase()) }), chev: 1,
      sous: `<span class="dt">${RECON[D.reco]} · ${D.signe === 'nous' ? tt('scout.innerHTML_sous.signe_chez_nous') : D.planB != null ? tt('scout.innerHTML_sous.plan_signe') : D.sig.cas === 'offre' ? `${tt('scout.innerHTML_sous.parti_chez')} ` + esc(D.rival) : tt('scout.innerHTML_sous.signe')}</span>`,
      ligne: `${D.sansEst ? '' : etH(D.pot[0], D.pot[1])}${D.six ? dl(D.six.tot) : ''}` })).join('') || `<p class="mini">${tt('scout.VUES_innerHTML.aucun_rapport_rendu_pour')}</p>`}`;
    on('[data-fi]', x => { const D = DS[+x.fi]; aller('fiche', { D, u: D.k.uid }); });
  },
  pistes() {
    S.faitBase = sem(G.d);
    const trouves = [genPiste(S), genPiste(S, { age: 17 + Math.floor(rnd() * 4) })];
    if (rnd() < 0.5) trouves.push(genPiste(S, { poste: pick(POSTE2[S.dem.poste]) }));
    if (rnd() < 0.5) trouves.push(genPiste(S));
    const D = S;
    const draw = () => {
      $('main').innerHTML = `${H1(tt('scout.draw_innerHTML.1_journee_consacree_recherche'), tt('scout.draw_innerHTML.nouvelles_pistes'), tt('scout.draw_innerHTML.postes_voisins_temps_jeu', { cap: cap(NOMPOSTE[D.dem.poste]) }))}
      ${SH(tt('scout.draw_innerHTML.resultats'), `<span class="tag">${tt('scout.draw_innerHTML.texte_2', { actifs: D.actifs.length })}</span>`)}${trouves.map(p => cartePiste(D, p.uid)).join('')}
      `;
      brancherPistes(draw);
    };
    draw();
    foot([[tt('scout.VUES.terminer_journee'), () => { finJour(tt('scout.VUES.recherche_pistes', { toLowerCase: posteNom(D).toLowerCase() }), 'base'); suite(); }]]);
  },
  fiche(o) {
    const D = o.D, u = o.u, J = ALLP[u], st = statutDe(D, u), plein = !!lire(D, u);
    if (!plein) return ficheLegere(D, u);
    if (D.statut === 'ouvert') { focus(D, u); S = D; }
    else if (D.k.uid === u) S = D;
    else S = { ...D.arch[u], k: J, dem: D.dem };
    const K = J, nf = niveauFourchette(K.poste), [T] = repere(D.statut === 'rendu' ? D : { k: K }), lastJ = S.journal[S.journal.length - 1];
    const vusF = FAM.filter(([f]) => famille(f)).length;
    const hw = (nf[1] - nf[0]) / 2, etat = !S.vus.length ? [tt('scout.carteFamilles.encore_vu'), 'gray'] : hw > 15 ? [tt('scout.VUES_etat.observation'), ''] : hw > 9 ? [tt('scout.VUES_etat.se_precise'), ''] : [tt('scout.VUES_etat.bien_cerne'), ''];
    const traits = Object.keys(S.tr).map(t => { const ok = statutTrait(t) === tt('scout.statutTrait.confirme'); return `<span class="trt">${FS_COM.sig(!TRAITS[t].pos ? 'fele' : ok ? 'dia' : 'loupe', t)}${esc(t)}</span>`; }).join(' ') || `<span class="mini">${tt('scout.VUES_traits.aucun_trait_repere')}</span>`;
    const pfr = S.piedVu ? (() => { const e = Math.max(0, 3 - S.piedVu); return e ? tt('commun.a', { a: clamp(K.pf - e + 1, 1, 5), b: clamp(K.pf + e - 1, 1, 5) }) : `${K.pf}`; })() : '?';
    const mor = S.moralSu ? MORAL[K.moral][0] : S.moralSignes ? tt('scout.VUES_mor.signes') : '?';
    const statTag = st === 'principal' ? `<span class="tag gold">${D.statut === 'rendu' ? tt('scout.VUES_statTag.recommande') : tt('scout.VUES_statTag.suivi')}</span>` : st === 'ecarte' ? `<span class="tag red">${tt('commun.VUES_statTag.ecarte')}</span>` : st === 'actif' ? `<span class="tag">${tt('scout.VUES_statTag.candidat')}</span>` : '';
    const nivH = D.statut === 'rendu' && D.k.uid === u && !D.sansEst ? etH(D.pot[0], D.pot[1]) : S.vus.length || S.entretiens.length ? etH(nf[0], nf[1]) : FS_COM.etoiles(null, null, { inconnu: 1 });
    const ctag = courseTag(D, u);
    // jauges à 9 cases : pleines = au moins, claires = possible, vides = hors estimation
    const forts = Object.keys(S.tr).filter(t => TRAITS[t].pos && statutTrait(t) === tt('scout.statutTrait.confirme'));
    const aConf = Object.keys(S.tr).filter(t => !(TRAITS[t].pos && statutTrait(t) === tt('scout.statutTrait.confirme')));
    const gab = FS_COM.gabarit(K), r = K.val / Math.max(0.05, envDe(D.dem));
    const marge = r <= 0.5 ? [tt('scout.VUES_marge.elevee'), 'pos'] : r <= 0.85 ? [tt('commun.VUES_marge.correcte'), ''] : r <= 1 ? [tt('scout.VUES_marge.faible'), 'amb'] : [tt('scout.VUES_marge.hors_budget'), 'neg'];
    const pays = String(K.nat.pays).replace(/^(la |le |les |l')/, '');
    const tile4 = (ic, lab, val, cl = '') => `<div class="ft4"><span class="lab">${FS_COM.picto(ic, 18)} ${lab}</span><b class="${cl}">${val}</b></div>`;
    // jauges sur la MÊME échelle que les étoiles (15 paliers bronze / argent / or) : pleine = sûr, hachurée = possible
    const jauge = FS_COM.jauge15;
    const vu = S.vus.length || S.entretiens.length;
    const tr = tranche(K.age), g = K.age < 19 ? 12 : K.age < 22 ? 8 : K.age < 26 ? 3 : 0;
    const pot = vu && g ? [nf[0] + g * 0.4, nf[1] + g] : null;
    const est = D.statut === 'rendu' && D.k.uid === u && D.pot && !D.sansEst ? D.pot : vu ? nf : null;
    $('main').innerHTML = `${o.apres && lastJ ? `<p class="apr">${lastJ.e.video ? tt('scout.VUES_innerHTML.apres_resume') : `${tt('scout.VUES_innerHTML.apres_match')} · ${lastJ.sc}`}</p>` : ''}
    <div class="fhead">${FS_COM.carteJoueur(K, { cl: 'l' + (courseUrg(D, u) ? ' urg' : '') + (D.statut === 'ouvert' && matchDe(K, G.d) ? ' jm' : ''), est: est || null, bas: ctag || '' })}</div>${connaissent(D, u).map(c => `<button class="conn" data-kn="${esc(c.id)}" type="button"><span class="ava msgp">${esc(c.nom[0])}${c.ph ? `<img class="ph" src="portraits/${c.ph}" alt="">` : ''}</span>${tt('res.le_connait', { nom: esc(c.nom) })}<i class="rdot pulse"></i></button>`).join('')}
    <div class="ftabs" role="tablist"><button class="on a" data-ftab="pr">${tt('scout.VUES_innerHTML.profil', { picto: FS_COM.picto('classement', 18) })}</button><button data-ftab="ra">${tt('scout.VUES_innerHTML.rapport_2', { picto2: FS_COM.picto('rapport', 18) })}</button><button data-ftab="ev">${tt('scout.VUES_innerHTML.evolution', { picto3: FS_COM.picto('historique', 18) })}</button></div>
    <div class="fpane" data-fp="pr">
      <div class="cmc fniv"><div class="fnl"><span>${tt('scout.fiche.niveau_actuel')}</span>${est ? FS_COM.etoiles(est[0], est[1], { deux: 1 }) : FS_COM.etoiles(null, null, { inconnu: 1 })}</div>${pot ? `<div class="fnl"><span>${tt('scout.fiche.potentiel')}</span>${FS_COM.etoiles(pot[0], pot[1], { deux: 1 })}<small>${esc(tr.quand)}</small></div>` : ''}<p class="mini fcpt">${tt('scout.cand.supervisions', { n: S.vus.length })} · ${tt('scout.cand.entretiens', { n: S.entretiens.length })}</p></div>
      <div class="cmc fq"><b class="fqt">${FS_COM.picto('classement', 20)} ${tt('scout.fiche.qualites')}</b>${FAM.map(([f, nm]) => { const x = famille(f); return `<div class="fql"><span>${nm}</span>${jauge(x)}</div>`; }).join('')}</div>
      <div class="ftr">${forts.map(t => `<span class="trt">${FS_COM.sig('dia', t)}${esc(t)}</span>`).join('') || ''}${aConf.map(t => `<span class="trt">${FS_COM.sig(TRAITS[t].pos ? 'loupe' : 'fele', t)}${esc(t)}</span>`).join('')}${!forts.length && !aConf.length ? `<span class="muted">${tt('scout.VUES_innerHTML.rien_pour_instant')}</span>` : ''}</div>
      <div class="f4">${tile4('terrain', tt('scout.VUES_innerHTML.pied_fort'), S.piedVu ? cap(FS_COM.pied(K.fort)) : '?')}${tile4('classement', tt('scout.VUES_innerHTML.taille'), gab.t)}${tile4('effectif', tt('scout.VUES_innerHTML.poids'), gab.p)}${tile4('transfert', tt('scout.VUES_innerHTML.marge'), marge[0], marge[1])}</div>
    </div>
    <div class="fpane" data-fp="ra" hidden>
      ${SH(tt('scout.VUES_innerHTML.sais'), `<span class="tag">${vusF}/4</span>`)}${carteFamilles(o)}${indicesHtml(K)}
      <div style="height:14px"></div>
    <details class="more"><summary>${tt('scout.VUES_innerHTML.traits_caractere')}</summary><div class="in"><div class="row wrap" style="gap:6px;margin-bottom:10px">${traits}</div>
      <div class="chars" style="margin-bottom:8px"><div>${tt('scout.VUES_innerHTML.pied_faible_5', { pfr })}</div><div>${tt('scout.VUES_innerHTML.moral', { mor: esc(mor) })}</div><div>${tt('scout.VUES_innerHTML.exigence', { x3: S.exig ? EXIGS[K.exig][0] : '?' })}</div><div>${tt('scout.VUES_innerHTML.entretiens_2', { entretiens: (S.vusI || []).length, n: interDe(S, K).length })}</div></div>${caractere(false)}</div></details>
    </div>
    <div class="fpane" data-fp="ev" hidden>
    <details class="more" open><summary>${tt('scout.VUES_innerHTML.carnet_observation')}</summary><div class="in">${S.journal.length || S.carnet.length ? [...S.journal.map(j => `<p style="margin:10px 0 4px"><b>${esc(j.e.video ? tt('scout.VUES_innerHTML.resume_video') : j.e.dom + ' – ' + j.e.ext)}</b> <span class="muted">${j.sc}</span></p><div class="lines feed">${j.notes.map(n => `<div class="e"><span class="d">${n.min}</span><span class="x">${esc(n.txt)}</span></div>`).join('')}</div>`), ...S.carnet.map(c => `<p style="margin:10px 0 4px"><b>${tt('scout.VUES_innerHTML.entretien', { qui: esc(c.qui) })}</p>${c.infos.map(i => `<p class="mini" style="margin:0 0 4px">${esc(i)}</p>`).join('')}${c.prom ? `<p class="mini" style="margin:0 0 4px">${esc(tt('ent.prom.fait', { x: tt('ent.prom.' + c.prom) }))}</p>` : ''}`)].join('') : `<p class="mini">${tt('scout.VUES_innerHTML.rien_encore_match_resume')}</p>`}</div></details>
    </div>`;
    document.querySelectorAll('[data-ftab]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-ftab]').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('[data-ftab]').forEach(x => x.classList.toggle('a', x === b)); document.querySelectorAll('[data-fp]').forEach(x => x.hidden = x.dataset.fp !== b.dataset.ftab); });
    brancherFamilles(o);
    on('[data-re]', () => { activer(D, u); refaire(); });
    // les actions se lancent depuis la fiche (plus de page « Que veux-tu faire ? ») : Entretien · Vidéo/Match, puis le rapport
    if (o.apres) foot([[tt('commun.VUES.continuer'), () => suite()]]);
    else if (D.statut === 'ouvert' && D.actifs.includes(u)) {
      const m = matchDe(K, G.d), reste = interDe(S, K).filter(I => !(S.vusI || []).includes(I.id)).length;
      const vm = m ? [tt('scout.fiche.match'), () => allerStade(D, u)] : !S.faitVideo ? [tt('scout.fiche.video'), () => { S = D; focus(D, u); S.cur = { id: G.d, video: 1, dom: K.club, ext: '', comp: tt('scout.cur_comp.resume_envoye_par_agent'), lieu: tt('scout.cur_lieu.bureau'), cout: 0 }; M = preparerMatch(S.cur); S.faitVideo = 1; ecran('match'); }] : [tt('scout.fiche.match'), () => {}, '', true];
      const z = !actRest();
      foot([[tt('scout.fiche.entretien'), () => aller('contacts', { D, u }), 'sec', !reste || z], [vm[0], vm[1], 'sec' + (m ? ' mt' : ''), vm[3] || z], [tt('scout.VUES.ecrire_rapport'), () => allerRapport(D), 'big']], 'f3');
      if (z) $('main').insertAdjacentHTML('beforeend', `<p class="mini amb" style="text-align:center;margin:12px 0 0">${tt('scout.hm.plus_action')}</p>`);
    } else if (D.statut === 'ouvert' && memePosteOuvert(D, u)) foot([[tt('scout.fiche.suivre'), () => { activer(D, u); refaire(); }, '', !peutActiver(D, u)], [tt('scout.perso.suivre_moi'), () => suivrePerso(u), 'sec', estPerso(u)]]);
    else foot([[estPerso(u) ? tt('scout.perso.deja') : tt('scout.perso.suivre_moi'), () => suivrePerso(u), 'sec', estPerso(u)]]);
  },
  avantMatch() {
    const e = S.cur, K = S.k, D = S;
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.stade'), tt('scout.VUES_innerHTML.pret_pour_match'), `${esc(K.nom)}${e.lieu ? ' · ' + esc(e.lieu) : ''}`)}
    <div class="panel on"><div class="score" style="border:0;margin:0;padding:0"><span>${esc(e.dom)}</span><strong>${tt('scout.VUES_innerHTML.vs')}<span>${esc(e.ext)}</span></div><p class="mini" style="margin:8px 0 0">${cap(jourLong(G.d))} · ${tt('scout.heure_match')} · ${esc(e.comp)}</p></div>
    ${FS_COM.carteJoueur(K, { nom: esc(K.nom), meta: tt('scout.innerHTML_meta.joueur_observe', { num: K.num }) })}
    ${e.gros ? `<div class="panel warn">${tt('scout.VUES_innerHTML.gros_match_soir_certains')}</div>` : ''}
    `;
    foot([[tt('scout.VUES.coup_envoi'), () => { S = D; M = preparerMatch(e); ecran('match'); }]]);
  },
  match() {
    const e = M.def, K = S.k, D = S;
    const pays = paysDe(K);
    $('main').innerHTML = `${FS_COM.decor('scene-supervision')}<div class="supt"><span><h1>${tt('scout.VUES_innerHTML.supervision')}</h1><span class="sw"></span></span><span class="chipm" id="kk">${e.video ? tt('scout.VUES_innerHTML.video') : `${tt('scout.VUES_innerHTML.match')} ` + (S.vus.length + 1)}</span></div>
    ${FS_COM.enteteJoueur(K, { posteNom: NOMPOSTE[K.poste], pays, flag: drapeau(K.nat) })}
    <div class="pitch"><div class="pbar">${e.video ? `<span class="pt">${tt('scout.VUES_innerHTML.montage_video')}</span>` : `${FS_CLUBS.ecusson(e.dom, 28)}<span class="pt" title="${esc(e.dom)}">${abrClub(e.dom)}</span><strong id="sc" class="psc">0 – 0</strong><span class="pt" title="${esc(e.ext)}">${abrClub(e.ext)}</span>${FS_CLUBS.ecusson(e.ext, 28)}`}<span class="ptm" id="mn">${e.video ? tt('scout.VUES_innerHTML.sequence_1') : "0'"}</span></div>${e.video ? '' : `<div class="pcomp">${LIGUES[K.lg] ? FS_COM.drapeau(LIGUES[K.lg].pays) : ''} ${esc(e.comp || '')}</div>`}<svg id="pitch" viewBox="0 0 ${PW} ${PH}" role="img" aria-label="${tt('commun.VUES_innerHTML.terrain_seul_joueur_observe')}"></svg>${e.video ? '' : (() => { const [a, b, c] = probasMatch(e.dom, e.ext, K.lg); return `<div class="pprob"><span>${abrClub(e.dom)} <b>${a} %</b></span><span>${tt('scout.match.nul')} <b>${b} %</b></span><span>${abrClub(e.ext)} <b>${c} %</b></span></div>`; })()}
      <div class="pctl"><button class="pbtn" id="mpause">${FS_COM.picto('pause', 16)} <span id="mpl">${tt('scout.VUES_innerHTML.pause')}</span></button><button class="pbtn sm" id="mvite" title="${tt('commun.VUES_innerHTML.accelerer')}">»</button><span class="pprog"><i id="mprog"></i></span><button class="pbtn" id="mtout">${tt('scout.VUES_innerHTML.tout')}</button></div></div>
    <div id="rep"></div><div id="inc"></div>
    <div class="cmc obsm"><h2 class="obst">${FS_COM.picto('rapport', 26)} ${e.video ? tt('scout.VUES_innerHTML.sequences') : tt('scout.VUES_innerHTML.observations_match')}<span class="tag" id="nobs">${tt('scout.VUES_innerHTML.0_observation')}</span></h2><div class="lines feed" id="nt"><div class="e"><span class="d">…</span><span class="x muted">${tt('scout.VUES_innerHTML.attente_premiere_action')}</span></div></div></div>
    <svg id="goal" viewBox="0 0 400 118"></svg>`;
    const P = $('pitch'), Gs = $('goal');
    terrain(P); cage(Gs);
    // sens d'attaque : l'équipe du joueur attaque vers la droite en 1re mi-temps, vers la gauche en 2de (on change de côté)
    M.mt2 = false;
    const advN = e.video ? '' : (e.dom === K.club ? e.ext : e.dom), sensG = el('g', { class: 'sens' }); P.appendChild(sensG);
    const sens = () => { const g2 = M.mt2; sensG.innerHTML = '';
      const ax = PW / 2, y = 13, dx = g2 ? -1 : 1;
      sensG.appendChild(el('path', { d: `M${ax - 34 * dx} ${y}H${ax + 30 * dx}M${ax + 22 * dx} ${y - 6}L${ax + 32 * dx} ${y}L${ax + 22 * dx} ${y + 6}`, fill: 'none', stroke: '#FFD976', 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      if (!e.video) for (const [x, nm] of [[24, g2 ? advN : K.club], [PW - 24, g2 ? K.club : advN]]) { const t = el('text', { x, y: PH - 16, 'font-size': 11, 'text-anchor': x < PW / 2 ? 'start' : 'end', fill: '#fff', opacity: 0.8, style: 'font-family:Inter,sans-serif;font-weight:800' }); t.textContent = abrClub(nm).replace(/&amp;/g, '&'); sensG.appendChild(t); } };
    sens();
    const placer0 = marqueur(P, K.num);
    let pos = COTE[M.poste] === 'd' ? [150, 214] : COTE[M.poste] === 'g' ? [150, 48] : [190, 131];
    const tourne = p => [PW - p[0], PH - p[1]];
    const placer = p => { pos = p; placer0(p); };
    placer(pos);
    // le temps file vite entre les actions (90 minutes ≈ 6 s) ; seule pause : 3 s de lecture après chaque action
    let t = 0, last = performance.now(), paused = false, ni = 0, ei = 0, mt = false, sd = 0, se = 0, tout = false, attente = 0, vit = VN;
    const LIRE = 3, MPS = 15;
    const shown = [];
    const draw = () => {
      const obs = shown.filter(n => n.tags[0][0] !== 'Score'), n = shown[shown.length - 1];
      $('nobs').textContent = tt('scout.draw_textContent.texte', { obs: obs.length });
      const mkOk = n && n.tags && n.tags[0][0] !== 'Score';
      $('inc').innerHTML = '';
      $('nt').innerHTML = shown.map((x, i) => [x, i]).reverse().map(([x, i]) => x.tags && x.tags[0][0] === 'Score' ? ligneNote(x) : ligneMk(x, i)).join('') || `<div class="e"><span class="x muted">${e.video ? tt('scout.draw_innerHTML.sequences_affichent_ici') : tt('scout.draw_innerHTML.fil_se_remplit_fil')}</span></div>`;
      if ($('mk')) $('mk').onclick = () => marquer(n);
      on('#nt [data-mk]', x => marquer(shown[+x.mk]));
    };
    const marquer = n => { n.marque = !n.marque; if (n.jn) n.jn.marque = n.marque; draw(); };
    const setPause = p => { paused = p; last = performance.now(); foot([]); if ($('mpl')) { $('mpl').textContent = p ? tt('scout.setPause_textContent.reprendre') : tt('scout.VUES_innerHTML.pause'); $('mvite').classList.toggle('on', vit > VN); } };
    $('mpause').onclick = () => setPause(!paused);
    $('mvite').onclick = () => { vit = vit > VN ? VN : VA; setPause(paused); };
    $('mtout').onclick = () => { tout = true; setPause(false); };
    setPause(false);
    const tick = now => {
      if (ECR !== 'match') return;
      const dt = (now - last) / 1000 * FAST * vit;
      if (tout) t = 90 / MPS; else if (!paused && !$('cpte')) { if (attente > 0) attente -= dt; else t += dt; }
      last = now;
      const min = Math.min(90, t * MPS);
      if (!mt && min >= 45) { mt = true; if (!e.video) { M.mt2 = true; sens(); placer(tourne(pos)); P.querySelectorAll('g.act').forEach(x => x.remove()); if (!tout) { t = 45 / MPS; paused = true; mitemps(); } } }
      const cur = mt || min < 45 ? min : 45;
      $('mn').textContent = e.video ? tt('scout.tick_textContent.sequence', { max: Math.max(1, Math.min(ni, M.notes.length)), notes: M.notes.length }) : `${R(cur)}'`;
      if ($('mprog')) $('mprog').style.width = (e.video ? Math.min(ni, M.notes.length) / Math.max(1, M.notes.length) * 100 : cur / 90 * 100) + '%';
      while (ni < M.notes.length && M.notes[ni].min <= cur && (tout || attente <= 0)) {
        const n = M.notes[ni++]; n.apply(); if (n.ti != null) n.w = annot(n); shown.push(n);
        if (n.k) { const r = bouger(placer0, dessiner(n, P, Gs, pos)); if (r) pos = r; }
        draw(); attente = LIRE;
      }
      while (ei < M.evts.length && M.evts[ei].min <= cur) {
        const ev = M.evts[ei++];
        if ((ev.eq === 'L') === M.dom) sd++; else se++;
        if (!e.video) $('sc').textContent = sd + ' – ' + se;
        if (!ev.lui) { shown.push({ min: ev.min, txt: ev.eq === 'L' ? tt('scout.tick_txt.but_dans_action', { club: K.club, prenom: K.prenom }) : tt('scout.tick_txt.but_adverse'), tags: [['Score', '']] }); draw(); }
      }
      if (min >= 90 && (tout || (ni >= M.notes.length && attente <= 0))) { finMatch(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    function mitemps() {
      foot([]);
      const obs = shown.filter(n => n.tags[0][0] !== 'Score').slice().reverse();
      $('ov').innerHTML = `<div class="ov"><div class="modal"><h2>${tt('scout.resume.bilan_mi', { score: sd + ' – ' + se })}</h2>${resumeMatch(shown, K, sd, se, false)}<div class="lines feed">${obs.map(ligneNote).join('') || `<div class="e"><span class="x muted">${tt('scout.mitemps_innerHTML.rien_marquant_pour_instant')}</span></div>`}</div><div class="row stick"><button class="btn" id="rep2">${tt('scout.resume.seconde')}</button></div></div></div>`;
      $('rep2').onclick = () => { $('ov').innerHTML = ''; setPause(false); };
    }
    function finMatch() {
      S = D;
      S.vus.push(e.id);
      // 20/12 : un match vu compte dans ses stats (matchs, buts) : la carte bouge d'un match à l'autre
      if (!e.video && !(K.statD || []).includes(e.id)) { K.statD = [...(K.statD || []), e.id]; const bj = M.evts.filter(x => x.lui).length; K.m = (K.m || 0) + 1; K.b = (K.b || 0) + bj;
        if (K.dataT) K.dataT = K.dataT.map(([k, v]) => [k, k === 'm' ? K.m : k === 'b' ? K.b : v]); }
      S.journal.push({ e, sc: e.video ? tt('scout.finMatch_sc.resume') : sd + ' – ' + se, notes: shown.filter(n => n.tags[0][0] !== 'Score').map(n => (n.jn = { min: n.lab || n.min + "'", txt: n.txt, pic: n.pic, k: n.k, ti: n.ti, eclair: n.eclair, marque: n.marque })) });
      if (S.moralSignes >= 2 && !S.moralSu) S.moralSu = 'signes';
      $('mn').textContent = e.video ? tt('sup.fin_min') : tt('scout.finMatch_textContent.termine');
      $('kk').textContent = tt('scout.finMatch_textContent.termine_2');
      if ($('mprog')) $('mprog').style.width = '100%';
      document.querySelectorAll('.pctl .pbtn').forEach(b => b.disabled = true);
      const rep = shown.filter(n => n.prosp).map(n => n.prosp);
      const bilan = e.video ? '' : `<h2 class="cmsh">${tt('scout.resume.bilan_fin', { score: sd + ' – ' + se })}</h2>${resumeMatch(shown, K, sd, se, true)}`;
      const dessin = () => { $('rep').innerHTML = bilan + (rep.length ? `${SH(tt('scout.dessin_innerHTML.joueur_repere'))}${rep.map(p => { const deja = estPerso(p.uid) || D.actifs.includes(p.uid); return FS_COM.carteJoueur(ALLP[p.uid], { bas: `<span class="rpq">${esc(tt('scout.resume.repere', { txt: p.vuTxt || D.vu[p.uid] || '' }))}</span><button class="cmbtn${deja ? ' sec' : ''} rpb" data-suivre="${p.uid}" ${deja ? 'disabled' : ''}>${deja ? tt('scout.resume.suivi') : tt('scout.resume.suivre')}</button>` }); }).join('')}` : '');
        on('[data-suivre]', x => { suivrePerso(+x.suivre, true); dessin(); }); };
      dessin();
      foot([[tt('scout.VUES_finMatch.voir_fiche'), () => { finJour(e.video ? tt('scout.VUES_finMatch.resume_video', { nom: K.nom }) : `${e.dom} – ${e.ext} (${K.prenom})`, e.video ? tt('scout.VUES_finMatch.video') : 'match'); ecran('fiche', { D, u: K.uid, apres: 1 }); }]]);
      if (!e.video || rep.length) $('rep').scrollIntoView({ block: 'start' });
    }
  },
  visite(o) {
    const D = S, p = ALLP[o.u], vid = o.mode === 'video', r = sequencesPiste(p, vid);
    if (vid) D.vuVid[p.uid] = 1;
    barre();
    $('main').innerHTML = `${FS_COM.decor('scene-supervision')}<p class="kick" id="kk">${vid ? tt('scout.VUES_innerHTML.sequences_piste') : tt('scout.VUES_innerHTML.voir_jouer_piste')}</p><h1 class="hd">${esc(p.nom)}</h1>
    <div class="row between"><span class="mini">${tt('commun.ans', { age: p.age })} · ${FS_COM.pc(p.poste)} · ${esc(p.club)}</span><span class="tag" id="mn">${vid ? tt('scout.VUES_innerHTML.sequence_1') : "0'"}</span></div>
    <div class="pitch"><svg id="pitch" viewBox="0 0 ${PW} ${PH}" role="img" aria-label="${tt('commun.VUES_innerHTML.terrain_seul_joueur_observe')}"></svg></div>
    <div id="res"></div>${SH(tt('scout.VUES_innerHTML.notes'))}<div class="lines feed" id="nt"><div class="e"><span class="x muted">${vid ? tt('scout.VUES_innerHTML.video_se_charge') : tt('scout.VUES_innerHTML.coup_envoi')}</span></div></div><svg id="goal" viewBox="0 0 400 118"></svg>`;
    const P = $('pitch'), Gs = $('goal');
    M = { poste: p.poste }; terrain(P); cage(Gs);
    const placer0 = marqueur(P, p.num);
    let pos = [150, 131]; const placer = q => { pos = q; placer0(q); }; placer(pos);
    const shown = []; let k = 0, tout = false;
    const dessinerNotes = () => {
      $('nt').innerHTML = shown.map((x, i) => ligneMk(x, i)).join('');
      on('#nt [data-mk]', x => { const n = shown[+x.mk]; n.marque = !n.marque; D.mq[p.uid] = shown.filter(y => y.marque).map(y => ({ txt: y.txt, eclair: y.eclair })); dessinerNotes(); });
    };
    const fin = () => {
      $('mn').textContent = tt('scout.finMatch_textContent.termine'); $('kk').textContent = vid ? tt('scout.fin_textContent.sequences_terminees') : tt('scout.fin_textContent.match_termine');
      const AV = [['rare', tt('scout.fin_AV.quelque_chose_rare')], ['suivre', tt('scout.fin_AV.bon_joueur_suivre')], ['moyen', tt('scout.fin_AV.correct_sans_plus')], ['non', tt('scout.fin_AV.pour_nous')]];
      $('res').innerHTML = `${SH(tt('scout.fin_innerHTML.avis'))}<p class="mini">${tt('scout.fin_innerHTML.toi_juger', { x: vid ? tt('scout.fin_innerHTML.sequences_choisies_par_club') : tt('scout.fin_innerHTML.seul_match_impression') })}</p><div class="seg c2" id="avis">${AV.map(([k2, t2]) => `<button data-av="${k2}">${t2}</button>`).join('')}</div>`;
      $('res').scrollIntoView({ block: 'start' });
      foot([[tt('scout.VUES.terminer_journee'), () => {}, '', true]]);
      on('[data-av]', (x, b) => {
        document.querySelectorAll('[data-av]').forEach(y => y.classList.toggle('on', y === b));
        D.vu[p.uid] = tt('scout.VUES_fin.avis', { x: vid ? tt('scout.VUES_fin.vu_video') : tt('scout.VUES_fin.vu_vrai'), toLowerCase: b.textContent.toLowerCase() });
        { const s = sigDe(p.uid); if (s && G.d > s.d && !s.revu) s.revu = G.d; }
        foot([[tt('scout.VUES.terminer_journee'), () => { finJour(tt('scout.VUES_fin.piste', { x: vid ? tt('scout.VUES_fin.video') : 'vu', nom: p.nom }), 'piste'); suite(); }]]);
      });
    };
    const step = () => {
      if (ECR !== 'visite') return;
      if (k >= r.notes.length) return fin();
      const n = r.notes[k++]; shown.unshift(n);
      if (n.k) { const r = bouger(placer0, dessiner(n, P, Gs, pos)); if (r) pos = r; }
      $('mn').textContent = vid ? tt('scout.step_textContent.sequence', { k, notes: r.notes.length }) : n.lab;
      dessinerNotes();
      setTimeout(step, tout ? 30 : 2600 / FAST / vit);
    };
    let vit = VN;
    const boutons = () => foot([[vit > VN ? tt('commun.VUES_boutons.ralentir') : tt('commun.VUES_innerHTML.accelerer'), () => { vit = vit > VN ? VN : VA; boutons(); }, 'sec'], [tt('commun.VUES_boutons.tout'), () => { tout = true; }]]);
    boutons();
    setTimeout(step, 300 / FAST);
  },
  entretien(arg) {
    const iid = arg && arg.iid || arg, tel = !!(arg && arg.tel), K = S.k, D = S, L = interDe(S, K), I = L.find(x => x.id === iid) || L.find(x => x.base === iid) || L[0];
    const pid = I.base, P = PERS[pid], Z = PERSO_I[I.perso], prof = PROFILS[K.profil] || PROFILS.normal, cat = ROLES_I[I.id].cat;
    S.entretiens.push(pid); S.vusI = S.vusI || []; if (!tel) S.vusI.push(I.id); S.iCur = I.id;
    const note = { qui: `${I.nom} (${roleI(I).toLowerCase()})`, pid, iid: I.id, d: G.d, infos: [], secret: null }; S.carnet.push(note);
    DITS = new Set();
    // 23/12 : ce que j'ai déjà demandé à cette personne (toutes les sortes de questions) : on lui propose d'abord ce que je ne lui ai jamais demandé
    const vuQ = G.vuQ || (G.vuQ = []), pers = x => `${K.uid}:${I.id}|${x}`, rang = x => vuQ.lastIndexOf(pers(x)), suj = q => SUJET_DE[q[2]] || (q[2] === 'cache' && (K.moral === 'deprime' || K.moral === 'doute') ? 'moral' : q[2]);
    const lieu = 'ent-' + lieuDe(I, K);
    tt.voix = I.id; // la voix de cet interlocuteur : ses questions, ses réponses
    const accs = shuffle(['foot', 'perso', 'direct']).map(k => { const x = pickV(`ent.acc.${cat}.${k}`); return [remplir(x), k, tt.l(`ent.acc.${cat}.${k}`).indexOf(x)]; });
    // les questions : [type, texte, sujet, détail, niveau, rôle.n, identité] : ton dossier, la situation du joueur, ce que ce rôle sait, puis des questions générales
    const dq = questionsDossier(pid, x => rang(x) >= 0), pq = (I.id === 'joueur' && !tel) || I.id === 'coach' || cat === 'famille' ? (prof.q[pid] || []).map(q => [q[0], q[1], q[2], null, null, null, 'sit:' + q[2]]) : [];
    // 22/12 : quatre questions propres à ce rôle par entretien, celles qu'on n'a pas posées depuis longtemps d'abord
    const rqT = shuffle((QROLE[I.id] || []).map((q, i) => [q[0], tt.l('ent.q.' + I.id)[i], q[1], null, null, `${I.id}.${i}`, `${I.id}.${i}`])).sort((x, y) => rang(x[6]) - rang(y[6]) || vuQ.lastIndexOf(x[6]) - vuQ.lastIndexOf(y[6]));
    // « Il peut jouer à un autre poste ? » : seulement si on ne lui connaît que le sien
    const gen = shuffle(P.q.filter(q => q[2] !== 'poste' || !FS_COM.carteJoueur.scout.postes2(K).length)).map(q => [q[0], tt(q[1]), q[2], null, null, null, q[1]]);
    const prets = L0 => { const vus = new Set(accs.map(x => x[0])), sj = new Set(), out = [];
      for (const q of L0) { q[1] = remplir(q[1]); if (vus.has(q[1]) || sj.has(suj(q))) continue; vus.add(q[1]); sj.add(suj(q)); out.push(q); } return out; };
    const file = [...dq, ...pq, ...rqT.slice(0, 4), ...gen, ...rqT.slice(4)], neuves = file.filter(q => rang(q[6]) < 0), six = prets([...neuves, ...file.filter(q => rang(q[6]) >= 0).sort((x, y) => rang(x[6]) - rang(y[6]))]).slice(0, 6);
    const qs = [...shuffle(six.filter(q => rang(q[6]) < 0)), ...six.filter(q => rang(q[6]) >= 0)]; // les anciennes à la fin
    // la clé de son enjeu est toujours trouvable : au moins une question proposée l'ouvre
    if (I.enjeu && !qs.some(q => enjeuQ(I, q)[0] === 'cle')) { const c = rqT.find(q => enjeuQ(I, q)[0] === 'cle' && !qs.includes(q) && rang(q[6]) < 0 && !accs.some(x => x[0] === remplir(q[1]))); if (c) { c[1] = remplir(c[1]); const i = qs.findIndex(q => suj(q) === suj(c)); qs.splice(i >= 0 ? i : Math.floor(rnd() * Math.min(3, qs.length)), 1, c); } }
    G.entrI = G.entrI || {}; G.entrI[I.nom] = (G.entrI[I.nom] || 0) + 1; // combien de fois je lui ai parlé (pour « Garder le contact »)
    const maxQ = Z.max || 3, fil = [];
    let etat = 'acc', poses = 0, relance = null, secret = null, humeur = 'm';
    // 22/12 : une fois sur deux, c'est la personne qui te pose une question (ent.tour.<catégorie>.<n>) : franc, promettre ou esquiver
    let tour = null, tourA = rnd() < 0.55 ? 1 + Math.floor(rnd() * (maxQ - 1)) : 0;
    const appris = [];
    const choix = () => {
      if (etat === 'acc') return accs.map(([t2], i) => `<button class="chq" data-ac="${i}" type="button">${esc(t2)}</button>`).join('');
      if (etat === 'tour') return tour.ordre.map(i => `<button class="chq" data-to="${i}" type="button">${esc(tour.rep[i])}</button>`).join('');
      if (etat !== 'q') return '';
      const libres = qs.map((q, i) => [q, i]).filter(([q]) => !q.used).slice(0, relance ? 2 : 3);
      return (relance ? `<button class="chq hot" data-q="r" type="button">${esc(relance[1])}</button>` : '') + libres.map(([q, i]) => `<button class="chq" data-q="${i}" type="button">${esc(q[1])}</button>`).join('');
    };
    const draw = () => {
      S = D;
      const tr = S.trust[pid];
      const bulle = m => m.t === 'c' ? m.L.map(([d, u]) => cartePiste(DS[d], u)).join('') : m.t === 'me' ? `<div class="msg me"><p>${esc(m.x)}</p></div>` : `<div class="msg them">${avaI(I, K, 'msgp')}<p>${esc(m.x)}</p></div>`;
      const fin = etat === 'fin', garde = (G.gardes || []).some(c => c.iid === I.id && c.uid === K.uid);
      $('main').innerHTML = `${tel ? '' : FS_COM.decor(lieu, { cl: 'ent' })}<div class="enth ${tel ? 'tel' : ''}">${avaI(I, K, 'entp h' + humeur)}<span class="entn">${tel ? `<small class="telc">${FS_COM.picto('message', 16)} ${tt('res.appel_cours')}</small>` : ''}<b>${esc(I.nom)}</b><small>${esc(roleI(I))}${I.id === 'joueur' ? '' : ` · ${esc(K.nom)}`}</small><small class="entc">${esc(tt('ent.perso.' + I.perso))}</small><span class="entg" role="meter" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${tr}" aria-label="${tt('scout.VUES_innerHTML.confiance')}"><i style="width:${tr * 20}%"></i></span></span></div>
      <div class="fil">${fil.map(bulle).join('')}</div>
      ${fin ? `<div class="cmc appr"><h2 class="obst">${tt('ent.appris')}</h2>${appris.length ? appris.map((x, i) => `<div class="apl"><span class="api ${['g', 'o', 'g'][i % 3]}">${FS_COM.picto(['loupe', 'fusee', 'transfert'][i % 3], 20)}</span><span>${esc(x)}</span></div>`).join('') : `<p class="mini" style="margin:0">${tt('ent.rien')}</p>`}
        <div class="apl"><span class="api o">${FS_COM.picto('message', 20)}</span><span>${tt('ent.caractere', { x: tt('ent.perso.' + I.perso) })}</span></div>
        ${I.enjeu ? `<div class="apl"><span class="api g">${FS_COM.picto('loupe', 20)}</span><span>${tt('ent.enjeu.fin', { x: tt(`ent.enjeu.${I.enjeu}.nom`) })}</span></div>` : ''}
        ${note.prom ? `<div class="apl"><span class="api o">${FS_COM.picto('message', 20)}</span><span>${tt('ent.prom.fait', { x: tt('ent.prom.' + note.prom) })}</span></div>` : ''}
        ${secret ? `<div class="apl conf"><span class="api g">${FS_COM.picto('trophee', 20)}</span><span><b>${tt('ent.confie')}</b> <em>${esc(secret.info)}</em></span></div>` : ''}</div>` : ''}`;
      brancherPistes(draw);
      const m = $('main'); m.scrollTop = m.scrollHeight;
      if (fin) {
        // 19/12 : garder le contact seulement avec ceux qui auront un rôle ensuite (agent, entraîneur, formateur), jamais un proche,
        // et seulement si l'échange s'est très bien passé, ou bien passé après un premier entretien avec lui
        const deja = ((G.entrI || {})[I.nom] || 0) > 1, peut = (I.id === 'coach' || I.id === 'formateur') && (tr >= 4 || (tr >= 3.5 && deja));
        foot([...(peut && !garde ? [[tt('ent.garder'), () => { garderContact(I, K, tr); draw(); }, 'sec']] : []), [tel ? tt('res.fin_appel') : tt('scout.VUES_draw.terminer_entretien'), () => { S.iCur = null; finJour(tt('scout.VUES_draw.entretien', { toLowerCase: roleI(I).toLowerCase() }), 'entr.'); suite(); }]]);
      } else foot([]), $('foot').innerHTML = `<div class="chqs">${choix()}</div>`, on('#foot [data-ac]', x => accroche(+x.ac)), on('#foot [data-to]', x => repondreTour(+x.to)), on('#foot [data-q]', x => poser(x.q));
    };
    // 23/12 : plus de phrase qui décrit sa tête : son visage et la jauge suffisent, et ses mots disent pourquoi
    const reagir = d => { humeur = d > 0.2 ? 'g' : d < -0.2 ? 'b' : 'm'; };
    const bouge = d => { S.trust[pid] = clamp(R((S.trust[pid] + d) * 4) / 4, 0, 5); };
    const accroche = i => { tt.voix = I.id; try { accroche0(i); } finally { tt.voix = null; } };
    const accroche0 = i => {
      const [t2, k, ix] = accs[i], d = k === Z.aime ? 0.6 : k === Z.deteste ? -0.5 : 0;
      bouge(d); reagir(d);
      // 19/12 : la personne répond d'abord à CE qu'on lui a demandé (réponse écrite pour chaque phrase d'accroche), chaleureuse ou froide selon l'accueil
      fil.push({ t: 'me', x: t2 });
      const rep = tt.l(`ent.${humeur === 'b' ? 'acc_ans_froid' : 'acc_ans'}.${cat}.${k}`)[ix] || dire(`ent.acc_rep.${I.perso}.${humeur}`);
      if (rep) fil.push({ t: 'them', x: remplir(rep) });
      etat = 'q'; draw();
    };
    const ouvrirTour = () => {
      const U = G.vuTour || (G.vuTour = []), c = `ent.tour.${cat}.`, env = TOUR_ENVIE[cat] || {}, L = [0, 1, 2, 3, 4, 5].filter(i => tt.l(c + i).length && (i < 4 || env[i] === K.exig)), libres = L.filter(i => !U.includes(cat + i)), sien = libres.filter(i => env[i] === K.exig), i = pick(sien.length && rnd() < 0.7 ? sien : libres.length ? libres : L); // elle demande d'abord ce qui compte pour lui
      if (!libres.length) G.vuTour = U.filter(x => !x.startsWith(cat));
      G.vuTour.push(cat + i);
      tour = { rep: tt.l(`ent.tour_rep.${cat}.${i}`), ans: tt.l(`ent.tour_ans.${cat}.${i}`), k: `${cat}.${i}`, ordre: shuffle([0, 1, 2]) };
      fil.push({ t: 'them', x: remplir(tt(c + i)) }); etat = 'tour';
    };
    // franc : presque toujours bien pris ; une belle promesse plaît aux gens ouverts mais braque les méfiants (et ceux à qui on a déjà menti) ; esquiver déçoit
    const repondreTour = i => {
      const naif = ['bavard', 'chaleureux', 'fier', 'blagueur'].includes(I.perso) && I.enjeu !== 'decu';
      const d = i === 0 ? (I.perso === 'cash' || I.perso === 'mefiant' || I.enjeu === 'decu' ? 0.6 : I.perso === 'fier' ? 0.1 : 0.35) : i === 1 ? (naif ? 0.4 : -0.5) : I.perso === 'reserve' || I.perso === 'presse' ? -0.1 : -0.4;
      bouge(d); reagir(d);
      // 23/12 : une belle promesse a deux réponses : la personne y croit, ou elle dit pourquoi elle n'y croit pas
      fil.push({ t: 'me', x: tour.rep[i] }, { t: 'them', x: i === 1 && naif ? tt('ent.tour_oui.' + tour.k) : tour.ans[i] });
      const pr = i === 1 && PROMESSES[tour.k];
      if (pr) { note.prom = pr; (G.promesses = G.promesses || []).push({ u: K.uid, t: pr, nom: I.nom, s: G.saison }); }
      // l'agent propose un autre de ses joueurs : le voilà, avec sa carte, à suivre ou non
      if (tour.k === 'agent.2' && i < 2) { const J = genPiste(D, { qui: FS_AGENTS.propose(G, I.nom, { p: D.dem.poste, vise: G.eff[D.dem.poste][0] - 2, cal: -CAL_F, nats: NATS, ok: j => !quotaPlein() || !estEtr({ nk: j[5] }) }) }); J.agent = I.nom; D.arch[J.uid] = etatNeuf(D, J); J.vuTxt = tt('scout.VUES_vuTxt.propose_par', { nom: I.nom }); J.par = `${I.nom} (${roleI(I)})`; J.val *= FS_AGENTS.marge(G, I.nom); fil.push({ t: 'c', L: [[D.id, J.uid]] }); }
      tour = null; etat = 'q'; draw();
    };
    const poser = id => { tt.voix = I.id; try { poser0(id); } finally { tt.voix = null; } };
    const poser0 = id => {
      const q = id === 'r' ? relance : qs[+id];
      if (id !== 'r') q.used = 1;
      if (q[6]) { vuQ.push(pers(q[6])); if (q[5]) vuQ.push(q[5]); if (vuQ.length > 240) vuQ.splice(0, vuQ.length - 240); }
      poses++;
      const tr0 = S.trust[pid], sensible = S.sens[pid].includes(q[2]), faible = FAIBLESSES.includes(q[2]) || (q[2] === 'note' && q[4] === 0) || (q[2] === 'trait' && NEGT.includes(q[3]));
      let d = QT[q[0]][3] + (Z.q[q[0]] || 0) + (rnd() - 0.5) * 0.2 + (sensible ? -0.8 : 0.15) + (q[2] === 'note' || q[2] === 'trait' ? 0.3 : 0);
      if (I.perso === 'fier') d += faible ? -0.45 : ['tpos', 'amb', 'pitch'].includes(q[2]) ? 0.3 : 0;
      const gene = I.perso === 'protecteur' && ARGENT.includes(q[2]); if (gene) d -= 0.35;
      if (q[0] === 'R' && tr0 >= 3.5 && !sensible) d = 0.1;
      // 14/12 : l'enjeu de la personne : le piège la braque (ou elle esquive), la clé l'ouvre et la rend franche sur ce sujet
      const [ejK, ejX] = enjeuQ(I, q), EJ = I.enjeu ? ENJEUX[I.enjeu] : null, cle = ejK === 'cle', dit = I.ejDit || (I.ejDit = {});
      if (ejX) d += ejX.d;
      if (cle) d = Math.max(d, 0.25); // elle dit « enfin une bonne question » : la confiance ne peut pas baisser
      const esquive = ejK === 'piege' && ejX.bloque;
      // une question à laquelle elle a une réponse à elle, ou qui touche ce qui compte pour elle : elle répond toujours
      const bloque = esquive || (sensible && !cle && !q[5] && q[0] !== 'R' && tr0 < 2.5 && rnd() < Z.bloque);
      // ce qu'elle dit du joueur, faussé par son enjeu (sauf sur la clé, où elle est franche)
      const o = { net: !!ejK || !!q[5], vrai: cle && ejX.exact, biais: EJ && EJ.biais && !cle ? EJ.biais : 0 };
      const r = bloque ? { a: esquive && !dit.piege && dire(`ent.enjeu.${I.enjeu}.piege`) || dire('scout.r_a.prefere_parler_ca'), rien: 1 } : reponse(pid, q, o);
      if (esquive) dit.piege = 1;
      // elle ne répond pas : la confiance ne monte jamais
      if (r.rien) d = Math.min(d, 0);
      let avant = null; // la phrase qui vient avant sa réponse : son enjeu (une seule fois par personne), ou pourquoi elle le prend mal
      if (cle && ejX.medical && !dit.cle) { const f = K.traits.includes(tt('commun.TRAITS_Fragile.fragile')); if (f) noterTrait(tt('commun.TRAITS_Fragile.fragile'), 0.9); r.a = dire(`ent.enjeu.medical.${f ? 'cle_oui' : 'cle_non'}`) || r.a; r.info = tt(f ? 'ent.enjeu.info_fragile' : 'ent.enjeu.info_solide'); dit.cle = 1; }
      else if (cle && ejX.rival) { const C = S.course && S.course.u === K.uid && !S.course.fini ? S.course : null;
        if (C) C.su = 1; S.rivInfo = C ? 'vrai' : 'bluff';
        if (!dit.cle) { const inf = C ? tt('scout.reponse_info.course_veut_aussi_rapport', { club: C.club }) : tt('ent.enjeu.info_libre');
          avant = (dire(`ent.enjeu.rival.${C ? 'cle_oui' : 'cle_non'}`) || '').replace('{club}', C ? C.club : ''); note.infos.push(inf); if (!appris.includes(inf)) appris.push(inf); dit.cle = 1; } }
      else if (ejK && !bloque && !dit[ejK] && tt.l(`ent.enjeu.${I.enjeu}.${ejK}`).length) { avant = dire(`ent.enjeu.${I.enjeu}.${ejK}`); dit[ejK] = 1; }
      if (cle && ejX.exact && q[2] === 'moral') S.moralSu = true;
      bouge(d); reagir(d);
      if (!avant && !r.rien && S.trust[pid] - tr0 <= -0.5) avant = dire('ent.mal.' + (sensible ? 'sens' : ejK === 'piege' ? 'piege' : gene ? 'argent' : I.perso === 'fier' && faible ? 'defaut' : q[0] === 'R' ? 'encore' : q[0] === 'A' ? 'doux' : 'direct'));
      fil.push({ t: 'me', x: q[1] });
      if (avant) fil.push({ t: 'them', x: avant });
      if (r.a) { DITS.add(r.a); fil.push({ t: 'them', x: r.a }); }
      if (r.info && !r.rien) { note.infos.push(r.info); if (!appris.includes(r.info)) appris.push(r.info); }
      // « dis-m'en plus » : la suite de ce qu'elle vient de dire (ent.plus.*), une seule fois
      relance = r.niv != null && q[0] !== 'R' ? ['R', P.moi ? tt('scout.VUES_poser.peux_dire_peu_plus') : tt('scout.VUES_poser.vous_pouvez_dire_peu'), q[2], r.niv] : null;
      if (S.trust[pid] <= 1.5) { fil.push({ t: 'them', x: dire('ent.fin.froid') }); etat = 'fin'; }
      else if (poses >= maxQ) { if (I.perso === 'presse') fil.push({ t: 'them', x: dire('ent.fin.presse') }); etat = 'fin'; }
      if (etat === 'fin' && pid === 'agent') { FS_AGENTS.rel(G, S.noms.agent, S.trust[pid] >= 3.5 ? 0.25 : S.trust[pid] <= 1.5 ? -0.25 : 0); }
      // 13/12 : confidences variées, jamais deux fois la même dans une partie ; elles arrivent dans la discussion,
      // ou parfois après l'entretien, en message vocal (le lendemain, sur Aujourd'hui)
      const vocal = etat === 'fin' && S.trust[pid] >= 2.75 && S.trust[pid] < 3.5 && rnd() < 0.35;
      if (etat === 'fin' && (S.trust[pid] >= 3.5 || vocal) && SECRETS[pid]) {
        const U = G.vuSec24 || (G.vuSec24 = []), libres = SECRETS[pid].map((f, i) => [i, f()]).filter(([i, x]) => x && !U.includes(pid + i));
        if (libres.length) { const [i, s] = pick(libres); U.push(pid + i);
          secret = { ...s, txt: remplir(s.txt), info: remplir(s.info) }; S.secrets[pid] = secret; if (secret.fx) secret.fx(); note.secret = tt('ent.cite', { x: secret.txt }) + ' ' + secret.info;
          if (vocal) { (G.flash = G.flash || []).push([tt('ent.vocal', { nom: I.nom }), note.secret, 'vocal', S.k.uid]); secret = null; }
          else fil.push({ t: 'them', x: secret.txt }); }
      }
      if (etat === 'q' && tourA && poses >= tourA) { tourA = 0; relance = null; ouvrirTour(); }
      draw();
    };
    tt.voix = null;
    draw();
  },
  rapport(arg) {
    // le rapport de supervision : UN rapport par joueur (écran Comparer → « Écrire le rapport »), avec son estimation en étoiles, sa recommandation et l'horizon
    const D = arg && arg.D ? arg.D : arg, uF = arg && arg.D ? arg.u : null;
    const [T, Rr] = G.eff[D.dem.poste], ty = TYPES[D.dem.type];
    D.rap = D.rap || {};
    if (!D.ordre) D.ordre = D.actifs.slice();
    D.ordre = D.ordre.filter(u => D.actifs.includes(u));
    for (const u of D.actifs) if (!D.rap[u]) D.rap[u] = { n: null, p: null, reco: null, hor: null };
    if (uF != null && !D.ordre.includes(uF)) D.ordre.push(uF);
    const RECO4 = [['abs', 'coeur'], ['oui', 'etoile'], ['revoir', 'jumelles'], ['non', 'ecarter']];
    const HOR = [['renfort', tt('commun.VUES_HOR.renfort_immediat'), 'fusee'], ['pari', tt('scout.VUES_HOR.pari_sur_avenir'), 'pousse']];
    const jeune = u => ALLP[u].age < 26;
    const complet = u => { const r = D.rap[u]; if (r.reco === 'non') return true; return r.n != null && r.reco != null && (!jeune(u) || r.p != null) && (r.reco === 'non' || r.reco === 'revoir' || r.hor != null); };
    // le choix en étoiles : le métal, puis le nombre d'étoiles (jamais prérempli)
    const choixEt = (u, k, lab, sous) => {
      const n = D.rap[u][k], d = n == null ? null : FS_COM.decoupe(n), m = d ? d.m : null;
      return `<div class="pk"><div class="pkh"><b>${lab}</b>${sous ? `<span class="mini">${sous}</span>` : ''}</div>
        <div class="pkm" role="radiogroup" aria-label="${tt('scout.VUES_choixEt.metal', { lab })}">${FS_COM.METAUX.map(([c, nm], i) => `<button class="${c} ${m === i ? 'on' : ''}" data-met="${u}:${k}:${i}" role="radio" aria-checked="${m === i}">${nm}</button>`).join('')}</div>
        <div class="pks st ${m == null ? 'n' : FS_COM.METAUX[m][0]}" role="radiogroup" aria-label="${tt('scout.VUES_choixEt.etoiles', { lab2: lab })}">${[1, 2, 3, 4, 5].map(i => `<button data-ep="${u}:${k}:${i}" role="radio" aria-checked="${d && d.k === i}" aria-label="${tt('scout.VUES_choixEt.texte', { i })}"><svg class="s ${d && i <= d.k ? 'f' : 'g'}" viewBox="0 0 24 24"><use href="#cm-st"/></svg></button>`).join('')}</div></div>`;
    };
    // 20/12 : en repère au-dessus des étoiles à choisir, ce que la fiche montre (niveau actuel et potentiel, min–max)
    const proj = u => { const J = ALLP[u], nf = nfDe(D, u); if (!nf || !(vuJouer(D, u) || nObs(lire(D, u)))) return '';
      const g = J.age < 19 ? 12 : J.age < 22 ? 8 : J.age < 26 ? 3 : 0;
      return `<div class="rproj ${g && jeune(u) ? 'deux' : ''}"><span><small>${tt('scout.fiche.niveau_actuel')}</small>${FS_COM.etoiles(nf[0], nf[1], { taille: 'p', deux: 1 })}</span>${g && jeune(u) ? `<span><small>${tt('scout.fiche.potentiel')}</small>${FS_COM.etoiles(nf[0] + g * 0.4, nf[1] + g, { taille: 'p', deux: 1 })}</span>` : ''}</div>`; };
    const carte = (u, rang) => {
      const J = ALLP[u], r = D.rap[u], nf = nfDe(D, u), e = lire(D, u), tr = tranche(J.age), mks = avec(D, u, () => momentsDe(S)) || [];
      const hs = r.reco === 'non' || r.reco === 'revoir';
      return `<div class="rcard ${complet(u) ? 'ok' : ''}">
        <div class="rtop">${uF != null ? '' : `<div class="rbar">${D.ordre.length > 1 ? `<span class="rang">${rang + 1}</span>` : ''}<span class="rbt">${rang ? `<button class="chip ghost xs" data-up="${u}" aria-label="${tt('scout.VUES_carte.monter_dans_rapport', { nom: esc(J.nom) })}">↑</button>` : ''}<button class="chip ghost xs" data-out="${u}" aria-label="${tt('scout.VUES_carte.retirer_rapport', { nom: esc(J.nom) })}">${icon('x', 16)}</button></span></div>`}${FS_COM.carteJoueur(J, { cl: 'nu', est: nf && e && (e.vus.length || e.entretiens.length) ? nf : null })}</div>
        ${!vuJouer(D, u) ? `<p class="mini neg" style="margin:6px 0 0">${tt('scout.VUES_carte.jamais_vu_jouer_club')}</p>` : !avec(D, u, () => aParle(S)) ? `<p class="mini neg" style="margin:6px 0 0">${tt('scout.VUES_carte.personne_lui_parle_signera')}</p>` : ''}
        <div class="rsec"><h3>${tt('scout.VUES_carte.ma_recommandation', { picto2: FS_COM.picto('rapport', 26) })}</h3>
        <div class="rec4">${RECO4.map(([k, ic]) => `<button data-rc="${u}:${k}" class="${k} ${r.reco === k ? 'on' : ''}" aria-pressed="${r.reco === k}">${FS_COM.picto(ic, 22)}<span>${RECON[k]}</span></button>`).join('')}</div>${r.reco === 'revoir' ? FS_COM.rapSeg((FS_COM.rapDe(G.rappels, 'u' + u) || {}).m, 'data-rapl', u + ':') : ''}</div>
${r.reco === 'non' ? '' : `        <div class="rsec"><h3>${tt('scout.VUES_carte.mon_estimation', { picto: FS_COM.picto('jumelles', 26) })}</h3>
        ${proj(u)}<div class="pk2 ${jeune(u) ? 'deux' : ''}">${choixEt(u, 'n', tt('scout.VUES_carte.niveau_poste'), jeune(u) ? tt('scout.quand.aujourd_hui') : tr.quand)}${jeune(u) ? choixEt(u, 'p', tt('scout.VUES_carte.potentiel'), tr.mot.toLowerCase().replace('niveau ', '')) : ''}</div></div>`}
        ${hs ? '' : `<div class="rsec"><h3>${tt('scout.VUES_carte.horizon_recrutement', { picto3: FS_COM.picto('poste', 26) })}</h3><div class="hor2">${HOR.map(([k, nm, ic]) => `<button data-hr="${u}:${k}" class="${r.hor === k ? 'on' : ''}" aria-pressed="${r.hor === k}">${FS_COM.picto(ic, 24)}<span>${nm}</span></button>`).join('')}</div></div>`}
        ${mks.length ? `<p class="mini" style="margin:10px 0 0"><b class="amb">${tt('scout.VUES_carte.partent_avec_rapport', { plur: tt('scout.VUES_carte.texte', { mks: mks.length }) })}</p>` : ''}
      </div>`;
    };
    const draw = () => {
      if (uF != null) {
        $('main').innerHTML = `<div class="supt"><span><h1 style="font-size:30px">${tt('scout.draw_innerHTML.rapport_supervision')}</h1><span class="sw"></span></span></div>${carte(uF, 0)}`;
        brancher();
        // 17/12 : après l'envoi, on revient sur la page de la demande (en retirant de la pile ce qui était au-dessus d'elle)
        return foot([[tt('scout.rapport.enregistrer'), () => { D.rap[uF].ecrit = true; // 18/12 : retour direct sur l'écran Comparer de la demande (s'il y a plusieurs joueurs), sinon sur la demande
          const ic = PILE.map(p => p[0] === 'comparer' && p[1] === D).lastIndexOf(true), i = PILE.map(p => p[0] === 'demande' && p[1] === D).lastIndexOf(true);
          if (ic >= 0) { PILE.length = ic + 1; retour(); } else if (D.actifs.length > 1) { if (i >= 0) PILE.length = i + 1; aller('comparer', D); } else if (i >= 0) { PILE.length = i + 1; retour(); } else ecran('demande', D, true); }, '', !complet(uF)]]);
      }
      const hors = D.actifs.filter(u => !D.ordre.includes(u));
      const pret = D.ordre.length && D.ordre.every(complet);
      $('main').innerHTML = `<div class="supt"><span><h1 style="font-size:30px">${tt('scout.draw_innerHTML.rapport_supervision')}</h1><span class="sw"></span></span></div>
      ${reperes(T, Rr, D)}${G.d > D.ech ? `<p class="mini neg" style="margin:-6px 2px 10px">${tt('scout.draw_innerHTML.retard_3_confiance')}</p>` : ''}
      ${D.ordre.length > 1 ? `` : ''}
      ${D.ordre.map(carte).join('') || `<div class="panel warn">${tt('scout.draw_innerHTML.aucun_joueur_dans_rapport')}</div>`}
      ${hors.length ? `${SH(tt('scout.draw_innerHTML.suivis_hors_rapport'))}${hors.map(u => FS_COM.carteJoueur(ALLP[u], { cl: 's', attrs: `data-in="${u}"`, nom: esc(ALLP[u].nom), meta: tt('commun.cartePiste_meta.ans', { age: ALLP[u].age, club: esc(ALLP[u].club) }), droite: FS_COM.statut(tt('scout.ajouter'), 'ok') })).join('')}` : ''}`;
      brancher();
      foot([[pret ? tt('scout.VUES_draw.transmettre_rapport') : tt('scout.VUES_draw.complete_chaque_joueur_rapport'), () => transmettre(D), '', !pret]]);
    };
    const brancher = () => {
      const sp = x => x.split(':');
      // 13/12 : le potentiel ne descend jamais sous le niveau estimé
      const potOk = (r, k) => { if (r.n == null || r.p == null) return; if (k === 'n' && r.p < r.n) r.p = r.n; if (k === 'p' && r.p < r.n) r.p = r.n; };
      on('[data-met]', x => { const [u, k, i] = sp(x.met), r = D.rap[u], d = r[k] == null ? null : FS_COM.decoupe(r[k]); r[k] = 5 * +i + (d ? d.k : 0); if (!d) r[k] = null, r['m' + k] = +i; potOk(r, k); draw(); });
      on('[data-ep]', x => { const [u, k, i] = sp(x.ep), r = D.rap[u], m = r[k] != null ? FS_COM.decoupe(r[k]).m : r['m' + k] != null ? r['m' + k] : 0; r[k] = 5 * m + +i; potOk(r, k); draw(); });
      on('[data-rc]', x => { const [u, k] = sp(x.rc); D.rap[u].reco = k; if (k !== 'revoir') G.rappels = FS_COM.rapPoser(G.rappels, 'u' + u, null, 0); draw(); });
      on('[data-rapl]', x => { const [u, m] = sp(x.rapl); G.rappels = FS_COM.rapPoser(G.rappels, 'u' + u, ALLP[u], +m, moisS()); draw(); });
      on('[data-hr]', x => { const [u, k] = sp(x.hr); D.rap[u].hor = k; draw(); });
      on('[data-up]', x => { const u = +x.up, i = D.ordre.indexOf(u); if (i > 0) { D.ordre.splice(i, 1); D.ordre.splice(i - 1, 0, u); } draw(); });
      on('[data-out]', x => { D.ordre = D.ordre.filter(u => u !== +x.out); draw(); });
      on('[data-in]', x => { D.ordre.push(+x.in); draw(); });
      // le métal choisi avant les étoiles reste affiché
      document.querySelectorAll('.pk').forEach(pk => { const b = pk.querySelector('[data-met]'); if (!b) return; const [u, k] = sp(b.dataset.met), r = D.rap[u]; if (r[k] == null && r['m' + k] != null) { pk.querySelectorAll('[data-met]').forEach((x, i) => x.classList.toggle('on', i === r['m' + k])); pk.querySelector('.pks').className = 'pks st ' + FS_COM.METAUX[r['m' + k]][0]; } });
    };
    draw();
  },
  nego(D) {
    S = D;
    const K = D.k, o = D.sig, n = o.nego;
    if (!n.fin) negoDS(D);
    const info = [D.agPrix ? tt('scout.VUES_info.prix_annonce_entretien', { mv: mv(D.agPrix) }) : tt('scout.VUES_info.lui_as_demande_prix'), D.rivInfo === 'bluff' ? tt('scout.VUES_info.autres_clubs_sais_bluffe') : D.rivInfo === 'vrai' ? tt('scout.VUES_info.autres_clubs_rival_vraiment') : tt('scout.VUES_info.autres_clubs_sais'), D.agSu ? (D.agSu.cupide ? tt('scout.VUES_info.gourmand_prime_pour_lui') : tt('scout.VUES_info.dit_courir_apres_argent')) : tt('scout.VUES_info.motivations_sais')];
    $('main').innerHTML = `${FS_COM.decor('scene-negociation')}${H1(tt('scout.VUES_innerHTML.club_suit_rapport'), tt('scout.VUES_innerHTML.directeur_sportif_negocie'))}
    ${SH(tt('scout.VUES_innerHTML.lui_as_remonte_sur'))}<div class="panel lines">${info.map(t => `<div class="e"><span class="x" style="font-size:15px">${esc(t)}</span></div>`).join('')}</div>
    <div class="chat"><div class="bubble them"><small>${esc(n.agent)}</small>«&nbsp;${esc(tt('scout.VUES_innerHTML.veut', { mv: mv(n.p0), x: EXIGS[K.exig][0], x2: n.rivalDit ? ` ${tt('scout.VUES_innerHTML.sur_coup', { rivalDit: n.rivalDit })}` : '' }) + (n.promA ? ' ' + tt('ent.prom.argent_dit') : ''))}&nbsp;»</div>
    ${n.ech.map(x => `<div class="bubble me"><small>${tt('scout.VUES_innerHTML.directeur_sportif_2', { txt: esc(x.txt) })}</div><div class="bubble them">${esc(x.rep)}<span class="hand ${x.ok ? 'pos' : ''}">${tt('scout.VUES_innerHTML.demande', { x: x.faux ? `${tt('scout.VUES_innerHTML.argument_faux_credibilite_aupres')} ` : '', mv: mv(x.prix) })}</span></div>`).join('') || `<div class="bubble me"><small>${tt('scout.VUES_innerHTML.directeur_sportif_fait_offre')}</div>`}
    <div class="bubble them">${tt('scout.VUES_innerHTML.mon_dernier_mot', { mv: mv(n.prix) })}</div></div>
    <div class="grid2"><div class="metric" ${n.prix > o.plafond + 1e-6 ? 'style="border-color:var(--coral)"' : ''}><b>${mv(n.prix)}</b><span>${tt('scout.VUES_innerHTML.prix_final')}</span></div><div class="metric"><b>${mv(o.plafond)}</b><span>${tt('scout.VUES_innerHTML.club_peut_payer')}</span></div></div>
    `;
    foot([[tt('scout.VUES.voir_decision'), () => { finirSignature(D, n.prix); planB(D, o); ecran('decision', D); }]]);
  },
  decision(D) {
    // le scout n'assiste pas à la négociation : il reçoit un court message du directeur sportif, qui dit pourquoi, en lien avec son rapport
    S = D;
    const K = D.k, o = D.sig, bien = D.signe === 'nous', ds = proches()[0], P = { id: 'ctds', nom: ds.nom, age: 47 };
    D.msgDS = D.msgDS || msgDS(D);
    const titre = bien ? tt('dec.signe', { prenom: K.nom }) : o.cas === 'non' ? tt('dec.non', { prenom: K.nom }) : tt('dec.perdu', { prenom: K.nom, club: o.cas === 'course' && D.course ? D.course.club : D.rival });
    let html = `<div class="supt"><span><h1>${tt('scout.VUES_html.decision')}</h1><span class="sw"></span></span></div>
    ${FS_COM.carteJoueur(K, { cl: bien ? 'on' : 'nu' })}
    <div class="endcard ${bien ? '' : 'bad'}"><div class="ic">${bien ? '✓' : '✕'}</div><h2>${esc(titre)}</h2>${bien && o.prix ? `<p>${tt('dec.signe_prix', { prix: mv(o.prix) })}</p>` : ''}${bien && arriveeDe(K.uid) ? `<p class="darr">${arriveeDe(K.uid).txt}</p>` : ''}</div>
    <div class="fil" style="margin-top:12px"><div class="msg them"><span class="ava msgp">${esc(ds.nom[0])}${FS_IMG(P)}</span><p><small class="dsn">${esc(ds.nom)}</small>${esc(D.msgDS)}</p></div>${D.avis2 ? avis2Bulle(D) : ''}</div>`;
    if (o.b) { const L = o.bs || [o.b]; html += `${SH(L[0].deux ? tt('scout.VUES.aussi_signe') : L.length > 1 ? tt('scout.VUES.autres_recommandations') : tt('scout.VUES.autre_recommandation'))}${L.map(b => { const p = b.p; return `<div class="panel ${b.cas === 'signe' ? 'on' : 'bad'}"><b>${b.cas === 'signe' ? tt('scout.VUES.signe_2', { nom: esc(p.nom), court: esc(G.club.court) }) : b.cas === 'refus' ? tt('scout.VUES.refuse', { nom: esc(p.nom) }) : b.cas === 'parti' ? tt('scout.VUES.deja_signe_ailleurs', { nom: esc(p.nom) }) : tt('scout.VUES.club_tente', { nom: esc(p.nom) })}</b><p class="mini" style="margin:4px 0 0">${b.deux ? tt('scout.VUES.aussi_signe_txt', { mv: mv(b.prix) }) : b.cas === 'signe' ? tt('scout.VUES.offre_90_cote', { mv: mv(b.prix) }) : b.cas === 'refus' ? tt('scout.VUES.prefere_rester_ou') : b.cas === 'parti' ? tt('scout.VUES.trop_tard') : b.cas === 'pasvu' ? tt('scout.VUES.as_jamais_vu_jouer') : b.cas === 'cher' ? tt('scout.VUES.trop_cher', { mv: mv(b.prix) }) : tt('scout.VUES.confiance_trop_basse_sous')}</p></div>`; }).join('')}`; }
    if (D.nonRetenus && D.nonRetenus.length) html += `<p class="mini" style="margin:10px 2px 0">${tt('dec.non_retenus', { n: D.nonRetenus.length })}</p>`;
    $('main').innerHTML = html;
    foot([[tt('commun.VUES.continuer'), () => { if (D.horsM) D.horsM = 0; else finJour(tt('scout.VUES.rapport_3', { nom: K.nom }), 'rapport'); suite(); }]]);
  },
  nouvelles(D) {
    S = D; D.news = D.news || [];
    if (D.nvJ !== G.d) { D.nvJ = G.d; D.news.push({ d: G.d }); } // on peut ouvrir sa fiche et revenir : ce n'est pas une nouvelle de plus
    const K = D.k, x = recrueDe(K.uid);
    $('main').innerHTML = `${H1(NEWS[Math.min(D.news.length, NEWS.length) - 1][1], tt('scout.VUES_innerHTML.nouvelles', { x: /^[AEIOUYÉÈÊÂH]/i.test(K.prenom) ? 'd\'' : 'de ', prenom: esc(K.prenom) }), '')}
    ${carteDe(x)}${depuisRecrue(x)}`;
    foot([[tt('commun.VUES.continuer'), () => suite()]]);
  },
  six(D) {
    S = D; const avant = G.conf;
    if (!D.six) { const L0 = sixMois(D); D.six = { L: L0, tot: L0.reduce((x, l) => x + l[1], 0), avant }; conf(D.six.tot, tt('scout.VUES.six_mois', { nom: D.k.nom })); }
    const rec = D.signe === 'nous' || D.planB != null;
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.epilogue'), tt('scout.VUES_innerHTML.six_mois_apres'))}
    ${FS_COM.carteJoueur(D.k, { attrs: recrueDe(D.k.uid) ? `data-rec="${D.k.uid}"` : '', el: recrueDe(D.k.uid) ? 'button' : 'div', chev: recrueDe(D.k.uid) ? 1 : 0, profil: null, sous: `<span class="mini">«&nbsp;${RECON[D.reco]}&nbsp;»</span>` })}
    <div class="lines">${D.six.L.map(l => `<div class="e"><span class="x">${esc(l[0])}</span>${dl(l[1])}</div>`).join('')}</div>
    <div class="endcard ${D.six.tot >= 0 ? '' : 'bad'}" style="margin-top:14px"><h2>${tt('scout.VUES_innerHTML.confiance_2', { avant: D.six.avant, conf: G.conf })}</h2><p>${tt('scout.VUES_innerHTML.six_mois_tot_vrai')}</p></div>`;
    on('[data-rec]', d => aller('recrue', +d.rec));
    foot([[tt('commun.VUES.continuer'), () => suite()]]);
  },
  barrage(br) {
    $('main').innerHTML = FS_COM.barrageHtml(br, G.club.nom, n => FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(n) : n);
    foot([[tt('commun.VUES.continuer'), () => finOuFete()]]);
  },
  fete(L) {
    $('main').innerHTML = FS_COM.feteHtml(L, FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(G.club.nom) : G.club.nom);
    if (window.FS_SON) FS_SON.jouer('bilan');
    foot([[tt('commun.VUES.continuer'), () => ecran('finSaison')]]);
  },
  finSaison() {
    const L = [];
    for (const D of G.dossiers) if (D.statut !== 'rendu') { if (D.dem.perso || D.prochaine) continue; D.statut = 'abandon'; L.push([tt('scout.VUES.demande_sans_rapport', { toLowerCase: posteNom(D).toLowerCase() }), -5]); conf(-5, tt('scout.VUES.demande_sans_rapport_2')); }
    const sixL = [];
    for (const D of G.dossiers.filter(D => D.statut === 'rendu' && !D.attendu && !D.six)) { S = D; const l = sixMois(D), tot = l.reduce((x, y) => x + y[1], 0); D.six = { L: l, tot }; conf(tot, tt('scout.VUES.six_mois', { nom: D.k.nom })); sixL.push([`${D.k.nom} : ${l.map(x => x[0]).join(' ; ')}`, tot]); }
    if (!G.sigFait) { G.sigFait = 1; G.sigL = []; for (const x of G.sig) { const p = ALLP[x.uid], vp = verite(p), [T, Rr] = G.eff[p.poste], top = vp >= T + 3, bon = vp >= Rr;
      const pts = top ? (x.revu ? 6 : 3) : bon ? (x.revu ? 2 : 1) : -2;
      G.sigL.push([tt('scout.VUES.atteint', { nom: p.nom, poste: FS_COM.pc(p.poste), etT: etT(vp), x: p.pep ? tt('scout.VUES.pepite_avais_flairee') : top ? tt('scout.jugement.vraie_trouvaille') : bon ? tt('scout.jugement.bon_joueur_pour_poste') : tt('scout.jugement.niveau'), x2: x.revu ? '' : ` ${tt('scout.VUES.jamais_revu')}` }), pts]); if (p.pep) G.rep = clamp(G.rep + 3, 0, 100);
      conf(pts, tt('scout.VUES.signalement', { nom: p.nom })); if (top) G.rep = clamp(G.rep + (x.revu ? 3 : 1), 0, 100); } }
    G.c6 = G.conf;
    // 09/12 : plus de page par joueur : les verdicts sont calculés ici, le bilan tient sur un écran (détail au clic)
    for (const D of G.dossiers.filter(D => D.statut === 'rendu' && !D.verdict)) { S = D; const j = jugement(D), tot = j.L.reduce((x, l) => x + l[1], 0); D.verdict = { ...j, tot }; conf(tot, tt('scout.VUES.verite', { nom: D.k.nom })); G.rep = clamp(G.rep + j.rep, 0, 100); }
    G.finL = { L, sixL, sigL: G.sigL || [] };
    return ecran('bilan');
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.mi_mai_saison', { saison: G.saison }), tt('scout.VUES_innerHTML.fin_saison'), tt('scout.VUES_innerHTML.club_fait_bilan_rapports'))}
    ${L.length ? SH(tt('scout.VUES_innerHTML.sans_reponse')) + lignesHtml(L) : ''}${sixL.length ? SH(tt('scout.VUES_innerHTML.six_mois_apres_accelere')) + lignesHtml(sixL) : ''}${(G.sigL || []).length ? SH(tt('scout.VUES_innerHTML.signalements')) + lignesHtml(G.sigL) : ''}
    <div class="endcard" style="margin-top:14px"><h2>${tt('scout.VUES_innerHTML.confiance_club', { conf: G.conf })}</h2><p>${tt('scout.VUES_innerHTML.voici_chaque_joueur_devenu')}</p></div>`;
    const rendus = G.dossiers.filter(D => D.statut === 'rendu' && !D.attendu);
    foot([[rendus.length ? tt('scout.VUES.annees_passent') : tt('scout.VUES.bilan'), () => rendus.length ? ecran('verite', rendus[0]) : ecran('bilan')]]);
  },
  verite(D) {
    S = D;
    const K = D.k, [a, b] = D.pot, j = jugement(D), tot = j.L.reduce((x, l) => x + l[1], 0);
    if (!D.verdict) { D.verdict = { ...j, tot }; conf(tot, tt('scout.VUES.verite', { nom: K.nom })); G.rep = clamp(G.rep + j.rep, 0, 100); }
    const ok = ATT.filter(([k]) => { const f = fourchette(k); return f && K.v[k] >= f.lo && K.v[k] <= f.hi; }).length, vus = ATT.filter(([k]) => fourchette(k)).length;
    const rendus = G.dossiers.filter(x => x.statut === 'rendu' && !x.attendu), i = rendus.indexOf(D), tr = tranche(K.age), juste = j.v >= a && j.v <= b;
    $('main').innerHTML = `${H1(`${tr.ans} · ${i + 1}/${rendus.length}`, tt('scout.VUES_innerHTML.verite_sur', { prenom: esc(K.prenom) }))}
    <div class="endcard ${juste || D.sansEst ? '' : 'bad'}"><p class="mini">${tr.mot}</p><div class="big">${FS_COM.etoiles(j.v, null, { taille: 'g' })}</div><p>${tt('scout.VUES_innerHTML.estimation_2', { etH: D.sansEst ? '—' : etH(a, b), x: D.rap && D.rap[K.uid] ? ` · «&nbsp;${RECON[D.reco]}&nbsp;»${D.horizon ? ' · ' + (D.horizon === 'pari' ? tt('scout.VUES_innerHTML.pari_sur_avenir') : tt('scout.VUES_innerHTML.renfort_immediat')) : ''}` : '' })}</p></div>
    <div class="grid2"><div class="metric"><b class="${D.verdict.tot >= 0 ? 'pos' : 'neg'}">${D.verdict.tot >= 0 ? '+' : ''}${D.verdict.tot}</b><span>${tt('scout.VUES_innerHTML.confiance')}</span></div><div class="metric"><b>${ok}/${vus}</b><span>${tt('scout.VUES_innerHTML.attributs_dans_fourchette')}</span></div></div>
    ${K.pep ? `<div class="panel on" style="margin-top:12px"><p class="kick">${tt('scout.VUES_innerHTML.pepite')}</p><b style="font-size:19px">${MASQUES[K.pep.masque][0]}</b><p class="mini" style="margin:4px 0 0">${tt('scout.VUES_innerHTML.cote_epoque_aujourd_hui', { x: MASQUES[K.pep.masque][1], mv: mv(K.val), mv2: mv(coteApres(K, j.v, 3)) })}</p></div>` : ''}
    ${D.sansEst ? '' : `<p class="note">«&nbsp;${juste ? tt('scout.VUES_innerHTML.avais_vu_juste') : j.v > b ? tt('scout.VUES_innerHTML.as_sous_estime') : tt('scout.VUES_innerHTML.as_surestime')}&nbsp;»</p>`}
    ${momentsDe(D).length ? SH(tt('scout.argumentsNego_src.moments_marquants')) + `<div class="lines">${momentsDe(D).map(n => `<div class="e"><span class="d">${esc(n.min)}</span><span class="x"><b class="amb">★</b> ${esc(n.txt)}</span></div>`).join('')}</div>` : ''}
    ${SH(tt('scout.VUES_innerHTML.club_juge_travail'))}${lignesHtml(D.verdict.L)}${j.rep ? `<p class="mini">${tt('scout.VUES_innerHTML.reputation', { x: j.rep > 0 ? '+' : '', rep: j.rep })}</p>` : ''}
    <details class="more" style="margin-top:12px"><summary>${tt('scout.VUES_innerHTML.fourchettes_face_vrai')}</summary><div class="in">${carteFamilles({ verite: 1 })}</div></details>
    <details class="more"><summary>${tt('scout.VUES_innerHTML.voyais')}</summary><div class="in"><div class="chars" style="margin-bottom:8px"><div>${tt('scout.VUES_innerHTML.traits', { x2: K.traits.join(', ') || 'aucun' })}</div><div>${tt('scout.VUES_innerHTML.moral_2', { x3: MORAL[K.moral][0] })}</div><div>${tt('scout.VUES_innerHTML.pied_faible_5_2', { pf: K.pf })}</div><div>${tt('scout.VUES_innerHTML.exigence_2', { x4: EXIGS[K.exig][0] })}</div></div>${caractere(true)}</div></details>`;
    brancherFamilles({ verite: 1 });
    foot([[tt('commun.bilanHaut.bilan_saison'), () => ecran('bilan')]]);
  },
  bilan() {
    const rendus = G.dossiers.filter(D => D.statut === 'rendu' && !D.attendu), C = G.conf, Rp = G.rep;
    const justes = rendus.filter(D => D.verdict && D.verdict.L[0][1] > 0).length;
    // 13/12 : joueurs réellement signés par le club sur mes rapports (G.sig = signalements, pas des signatures)
    const signes = rendus.filter(D => D.signe === 'nous').length;
    // 20/12 : après une très mauvaise saison (confiance sous 25), le club se sépare du recruteur : il ne peut pas rester
    const vire = C < 25;
    const poste = C >= 75 && Rp >= 30 ? tt('scout.VUES_poste.club_te_propose_poste') : vire ? tt('scout.VUES_poste.club_renouvelle_contrat') : C < 35 ? tt('scout.VUES_poste.sous_surveillance') : C >= 65 ? tt('scout.VUES_poste.club_augmente_budget_25') : tt('scout.VUES_poste.club_te_garde_saison');
    if (!G.carr) { G.carr = 1; CARRIERE.unshift({ club: G.club.nom, conf: C, rep: Rp, n: rendus.length, justes, poste }); }
    $('main').innerHTML = `${FS_COM.bilanHaut(G.saison, [['rapport', rendus.length, tt('scout.VUES_innerHTML.rapports')], ['etoile', justes, tt('scout.VUES_innerHTML.justes')], ['president', `${C} %`, tt('scout.VUES_innerHTML.confiance')]])}
    ${vire ? `<div class="panel bad vire"><b>${tt('scout.bilan.vire')}</b><span class="mini" style="display:block">${tt('scout.bilan.vire_sous')}</span></div>` : ''}
    ${FS_COM.faits([...(vire ? [] : [[C >= 35, esc(poste)]]), [C >= G.c0, tt('scout.VUES_innerHTML.confiance_club_2', { c0: G.c0, C })], [signes > 0, tt('scout.VUES_innerHTML.sur_rapports', { plur: tt('scout.VUES_innerHTML.texte_7', { sig: signes }), sig: signes })]])}
    ${(() => { const sc = D => (D.six ? D.six.tot : 0) + (D.verdict ? D.verdict.tot : 0), T = rendus.slice().sort((a, b) => sc(b) - sc(a));
      const carte = D => FS_COM.carteJoueur(D.k, { attrs: `data-ver="${rendus.indexOf(D)}"`, chev: 1, est: D.verdict ? [D.verdict.v, D.verdict.v] : null, droite: dl(sc(D)), profil: null });
      const bons = T.filter(D => sc(D) >= 0).slice(0, 3), mauvais = T.filter(D => sc(D) < 0).reverse().slice(0, 3);
      return `${bons.length ? SH(tt('scout.bilan.meilleurs')) + bons.map(carte).join('') : ''}${mauvais.length ? SH(tt('scout.bilan.erreurs')) + mauvais.map(carte).join('') : ''}`; })()}
    <details class="more" style="margin-top:12px"><summary>${tt('scout.bilan.detail')}</summary><div class="in">${G.finL ? lignesHtml([...G.finL.L, ...G.finL.sixL, ...G.finL.sigL]) : ''}${SH(tt('scout.VUES_innerHTML.classement_scouts'))}<div class="lines">${classement(justes, rendus.length).map((x, i) => `<div class="e"><span class="d">${ieme(i + 1)}</span><span class="x">${x.moi ? `<b>${tt('scout.VUES_innerHTML.toi')}` : esc(x.nom)}<small>${esc(x.det)}</small></span><b>${x.pts}</b></div>`).join('')}</div>${lignesHtml(G.hist)}</div></details>
    ${FS_COM.tropheesBilan({ vie: FS_COM.vieClub(resSaison(), G.club.nom + G.saison), W: G.monde, lg: G.lgC, T: G.monde && G.lgC && G.monde.saisons[G.lgC] ? FM().classement(G.monde, G.lgC) : [], butO: butO(), nomJ: k => nomCle(k) || '?', divNom: G.club.div })}
    ${blocMondeScout()}
    ${G.saison < NB_SAISONS && C < 35 ? `` : ''}`;
    on('[data-clas]', () => ficheClassement());
    on('[data-ver]', d => ecran('verite', rendus[+d.ver]));
    const suiteS = G.saison < NB_SAISONS ? [tt('scout.VUES.saison_sont_ils_devenus', { x: G.saison + 1 }), nouvelleSaison] : [tt('scout.VUES.deux_ans_apres'), () => ecran('revue', 'final')];
    // mode carrière : la fin de saison ouvre les offres (rester, ou partir : recruteur ou directeur sportif selon la réputation)
    if (G.carriere && window.FS_CARR) foot([[tt('carr.mes_offres'), () => { const p = FS_CLUBS.profil(G.club.nom); FS_CARR.finSaison({ role: 'scout', monde: G.monde, club: G.club.nom, div: G.club.div, lg: (c => c && !c.lg.startsWith('res-') ? c.lg : p ? p.lg : null)(G.monde && FM().club(G.monde, G.club.nom)), gain: Rp - (G.repB != null ? G.repB : 5), bilanMonde: mondeFinScout(), bilan: FS_COM.bilanCarriere(C), continuer: G.saison < NB_SAISONS && !vire ? () => { document.body.classList.remove('ds'); repCarriere(); nouvelleSaison(); } : null }); }]]);
    else { foot([vire ? [tt('ds.bilan_foot.rejouer'), () => confirmerRecommencerScout()] : suiteS]); if (vire) $('fb0').id = 're'; } // id « re » : fin de partie, comme le DS renvoyé
  },
  accelere() {
    const ph = G.d < HIV() ? 1 : 2, fin = ph === 1 ? HIV() : FIN;
    if (!G.acc[ph] || G.acc[ph] === 'saute') G.acc[ph] = resumeAccelere(ph, fin);
    const A = G.acc[ph];
    $('main').innerHTML = `${H1('', tt('scout.hm.fin_mercato'))}
    ${(() => { const L = G.dossiers.filter(D => !D.dem.perso && !D.prochaine && (ph === 1 ? D.arr < HIV() : D.arr >= HIV())), rd = L.filter(D => D.statut === 'rendu'), sg = rd.filter(D => D.signe === 'nous').length + rd.filter(D => D.planB != null).length;
      return `<div class="grid3 fmm"><div class="metric"><b>${L.length}</b><span>${tt('scout.hm.m_demandes')}</span></div><div class="metric"><b>${rd.length}</b><span>${tt('scout.hm.m_rapports')}</span></div><div class="metric"><b class="${sg ? 'pos' : ''}">${sg}</b><span>${tt('scout.hm.m_signes')}</span></div></div>`; })()}
    ${A.club ? `<div class="panel on"><b style="font-size:18px">${esc(A.club)}</b></div>` : ''}
    ${A.abandons.length ? SH(tt('scout.VUES_innerHTML.sans_reponse')) + lignesHtml(A.abandons) : ''}
    ${A.recrues.length ? SH(tt('commun.VUES_innerHTML.recrues')) + A.recrues.map(r => ligneNouvelle(r.J, r.mot)).join('') : ''}
    ${A.ailleurs.length ? SH(tt('scout.VUES_innerHTML.ailleurs')) + `<div class="lines">${A.ailleurs.map(t => `<div class="e"><span class="x">${esc(t)}</span></div>`).join('')}</div>` : ''}
`;
    foot([[tt('commun.VUES.continuer'), () => { G.accVu = G.accVu || {}; G.accVu[ph] = 1; suite(); }]]);
  },
  // 14/12 : repérer librement dans ma zone (même écran que le DS : FS_COM.reperage)
  reperer() {
    const st = VUES.reperer.st = VUES.reperer.st || {}, LZ = liguesZone();
    const lg = LZ.includes(st.lg) ? st.lg : LZ[0], po = st.po || 'BU', L = joueursRep(lg, po);
    $('main').innerHTML = FS_COM.reperage({ ligues: LZ.map(k => [k, LIGUES[k].nom]), lg, postes: POSTES.map(p => [p, cap(NOMPOSTE[p])]), po, classement: !!(G.monde && FM().LIGUES[lg] && G.monde.saisons[lg]),
      cellules: L.map(u => FS_COM.celluleGarde(FS_COM.carteJoueur(ALLP[u], estPerso(u) ? { attrs: `data-fg="${u}"`, chev: 1 } : {}), `data-gd="${u}"`, estPerso(u), tt('scout.hm.garder'), tt('scout.hm.garde'))) });
    on('[data-rlg]', x => { st.lg = x.rlg; refaire(); });
    on('[data-rpo]', x => { st.po = x.rpo; refaire(); });
    on('[data-rcl]', () => ficheClassement(lg));
    on('[data-gd]', x => { suivrePerso(+x.gd, true); refaire(); });
    on('[data-fg]', x => { const D = persoDe(+x.fg); if (D) aller('fiche', { D, u: +x.fg }); });
  },
  // 14/12 : l'ouverture du mercato : ce que sont devenus mes joueurs gardés
  ouverture() {
    const L = (G.ouvL || []).filter(x => ALLP[x.u]);
    $('main').innerHTML = FS_COM.ouvertureHtml(L.map(x => ({ J: ALLP[x.u], parti: x.parti, avant: x.avant, apres: ALLP[x.u].val })));
    foot([[tt('commun.VUES.continuer'), () => { G.ouvL = null; suite(); }]]);
  },
  revue(k) {
    if (k === 'final' && !G.revues.final) G.revues.final = { out: revueCalc(G.saison - 1, 2, false), maj: [], ans: 2, final: 1 };
    const Rv = G.revues[k], O = Rv.out;
    // 18/12 (maquette validée) : une ligne par joueur, d'un coup d'œil : visage, nom, cote ↑/↓, pastille bien vu / mal vu ; le détail au toucher
    const TOUS = [];
    const ligne = x => { const k = TOUS.push(x) - 1, ju = x.ju || (x.pts > 0 ? 'ok' : x.pts < 0 ? 'ko' : 'nt'), up = x.cote >= x.J.val;
      return `<button class="rl" type="button" data-rl="${k}"><span class="ava s">${ini(x.J)}${FS_IMG(x.J)}</span><span class="nm">${esc(x.J.nom)}${x.J.pep ? ' <span class="tag gold">★</span>' : ''}<small>${tt('scout.revue.sous', { poste: FS_COM.pc(x.J.poste), age: x.J.age + x.ans, x: esc(x.role || x.club || '') })}</small></span><span class="ct ${up ? 'up' : 'dn'}">${up ? '↑' : '↓'} ${mv(x.cote)}</span><span class="ju ${ju}" aria-label="${tt('scout.revue.' + ju)}">${ju === 'ok' ? '✓' : ju === 'ko' ? '✗' : '–'}</span></button>`; };
    const detail = x => { $('ov').innerHTML = `<div class="ov" id="rlov"><div class="modal"><h2>${esc(x.J.nom)}</h2><p>${esc(x.txt || '')}</p><p class="mini">${esc(x.ta || '')}</p><p class="mini">${tt('scout.revue.cote', { mv: mv(x.J.val), mv2: mv(x.cote) })}</p>${x.pts && !Rv.final ? `<p>${dl(x.pts)}</p>` : ''}<div class="row"><button class="btn" id="rlok">${tt('commun.VUES.continuer')}</button></div></div></div>`;
      $('rlok').onclick = () => { $('ov').innerHTML = ''; }; $('rlov').onclick = ev => { if (ev.target.id === 'rlov') $('ov').innerHTML = ''; }; };
    const bloc = (t, L) => L.length ? SH(t, `<span class="tag gray">${L.length}</span>`) + `<div class="rls">${L.map(ligne).join('')}</div>` : '';
    const vide = !Object.values(O).some(L => L.length);
    $('main').innerHTML = `${H1(Rv.final ? tt('scout.VUES_innerHTML.deux_ans_apres_premiere') : tt('scout.VUES_innerHTML.debut_saison_an_apres', { k }), tt('scout.VUES_innerHTML.sont_ils_devenus'), Rv.final ? tt('scout.VUES_innerHTML.joueurs_premiere_saison_deux') : tt('scout.VUES_innerHTML.joueurs_saison_passee_ceux'))}
    <div class="leg"><span><i class="ju ok">✓</i>${tt('scout.revue.ok')}</span><span><i class="ju ko">✗</i>${tt('scout.revue.ko')}</span><span>${tt('scout.revue.cote_leg')}</span></div>
    ${bloc(tt('commun.VUES_innerHTML.recrues'), O.recrues)}${bloc(tt('scout.VUES_innerHTML.recommandes_signes'), O.recos)}${bloc(tt('scout.VUES_innerHTML.ceux_as_deconseilles'), O.refus)}${bloc(tt('scout.VUES_innerHTML.vus_puis_laisses'), O.laisses)}${bloc(tt('scout.VUES_innerHTML.signalements'), O.sig)}
    ${vide ? `<p class="mini">${tt('scout.VUES_innerHTML.aucun_joueur_suivre_saison')}</p>` : ''}
    ${Rv.maj.length ? SH(tt('scout.VUES_innerHTML.effectif_change')) + `<div class="lines">${Rv.maj.map(t => `<div class="e"><span class="x">${esc(t)}</span></div>`).join('')}</div>` : ''}
    ${!Rv.final ? `<div class="endcard ${Rv.apres >= Rv.avant ? '' : 'bad'}" style="margin-top:14px"><h2>${tt('scout.VUES_innerHTML.confiance_club_3', { avant: Rv.avant, apres: Rv.apres })}</h2><p>${tt('scout.VUES_innerHTML.nouvelle_saison_memes_regles')}</p></div>` : `<div class="endcard" style="margin-top:14px"><h2>${tt('scout.VUES_innerHTML.fin_prototype')}</h2><p>${tt('scout.VUES_innerHTML.deux_saisons_jouees_confiance', { conf: G.conf, rep: G.rep })}</p></div>`}`;
    on('[data-rl]', d => detail(TOUS[+d.rl]));
    foot(Rv.final ? [[tt('scout.VUES_innerHTML.nouvelle_carriere'), () => ecran('accueil')]] : [[tt('scout.VUES.commencer_mercato_ete'), () => suite()]]);
  },
  /* ---------- Bureau : joueurs suivis, carrière, offres ---------- */
  suivis() {
    // maquette 12 : trois onglets (Mes joueurs, Suivis, Anciens), une ligne par joueur avec ses étoiles et son statut
    const L = suivisListe();
    const groupe = x => [tt('scout.VUES_groupe.recrute'), tt('scout.VUES_statTag.recommande')].includes(x.st) ? 'm' : estPerso(x.J.uid) || (['ouvert', 'nouveau'].includes(x.D.statut) && ![tt('commun.VUES_statTag.ecarte'), tt('scout.VUES_groupe.deconseille')].includes(x.st)) ? 's' : 'a';
    const TONS = { [tt('scout.VUES_groupe.recrute')]: 'ok', [tt('scout.VUES_statTag.recommande')]: 'or', [tt('commun.VUES_statTag.ecarte')]: 'rg', [tt('scout.VUES_groupe.deconseille')]: 'rg', [tt('scout.VUES_statTag.suivi')]: 'bl', [tt('scout.ligneCand_pas.supervise')]: 'bl' };
    const N = { m: 0, s: 0, a: 0 }; L.forEach(x => N[groupe(x)]++);
    const ON = VUES.suivis.o || 'm';
    const R2 = L.filter(x => groupe(x) === ON).sort((a, b) => a.J.nom.localeCompare(b.J.nom));
    $('main').innerHTML = `<div class="supt"><span><h1>${tt('scout.VUES_innerHTML.historique_joueurs')}</h1><span class="sw"></span></span></div>
    <div class="ftabs t2 t3" role="tablist">${[['m', tt('scout.VUES_innerHTML.mes_joueurs')], ['s', tt('scout.VUES_innerHTML.suivis')], ['a', tt('scout.VUES_innerHTML.anciens')]].map(([k, t]) => `<button class="${ON === k ? 'on' : ''}" data-ho="${k}" role="tab" aria-selected="${ON === k}">${t}${N[k] ? ` <small>${N[k]}</small>` : ''}</button>`).join('')}</div>
    ${R2.map(x => FS_COM.carteJoueur(x.J, { cl: 'hist', profil: null, attrs: `data-ar="${x.D.id}:${x.J.uid}"`, nom: FS_COM.nomCourt(x.J), meta: tt('scout.innerHTML_meta.saison', { join: x.saisons.join(', ') }), chev: 1,
      est: x.est ? [x.est[0], x.est[1]] : null, droite: FS_COM.statut(esc(x.st), TONS[x.st] || 'gr') })).join('') || `<p class="mini" style="margin:8px 2px">${ON === 'm' ? tt('scout.VUES_innerHTML.aucun_joueur_recommande_ou') : ON === 's' ? tt('scout.VUES_innerHTML.aucun_joueur_suivi_cette') : tt('scout.VUES_innerHTML.personne_ici_pour_instant')}</p>`}`;
    on('[data-ho]', d => { VUES.suivis.o = d.ho; VUES.suivis(); });
    on('[data-ar]', d => { const [di, u] = d.ar.split(':').map(Number); aller('archive', { D: DS[di], u }); });
  },
  archive(o) {
    const D = o.D, u = o.u, J = ALLP[u], x = suivisListe().find(y => y.J.uid === u) || { st: '', est: null }, e = lire(D, u), revele = D.verdict && D.k.uid === u;
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.archive_scouting'), esc(J.nom))}
    <div class="panel on">${FS_COM.carteJoueur(J, { cl: 'l nu', nom: esc(J.nom), meta: tt('scout.innerHTML_meta.ans_2', { age: J.age, club: esc(J.club), nom: LIGUES[J.lg].nom }), sous: `<span style="margin-top:6px">${FS_COM.statut(esc(x.st), 'or')}</span>` })}
      <div style="border-top:1px solid #3A5151;margin:12px 0 8px"></div><div class="row between"><span class="mini">${x.est ? tt('scout.VUES_innerHTML.derniere_estimation_saison', { saisonEst: x.saisonEst }) : tt('scout.VUES_innerHTML.jamais_estime_encore_supervise')}</span><span class="big">${x.est ? etH(x.est[0], x.est[1]) : FS_COM.etoiles(null, null, { inconnu: 1 })}</span></div>
      ${x.reco ? `<p class="mini" style="margin:6px 0 0">${tt('scout.VUES_innerHTML.avis', { x: RECON[x.reco] })}</p>` : ''}
      <p class="mini" style="margin:6px 0 0">${revele ? tt('scout.VUES_innerHTML.verdict_club_plus_tard', { etH: etH(D.verdict.v), toLowerCase: tranche(J.age).mot.toLowerCase() }) : tt('scout.VUES_innerHTML.vrai_niveau_reste_inconnu')}</p></div>
    ${SH(tt('scout.VUES_innerHTML.saison_actuelle'))}<div class="grid2"><div class="metric"><b>${J.m}</b><span>${tt('scout.VUES_innerHTML.matchs_2')}</span></div><div class="metric"><b>${J.b}</b><span>${tt('scout.VUES_innerHTML.buts_2')}</span></div><div class="metric"><b>${J.pd}</b><span>${tt('scout.VUES_innerHTML.passes_decisives')}</span></div><div class="metric"><b>${mv(J.val)}</b><span>${tt('scout.VUES_innerHTML.cote_actuelle')}</span></div></div>${FS_COM.panelStats(J)}
    ${SH(tt('scout.VUES_innerHTML.parcours'))}<div class="timeline"><div><b>${tt('scout.VUES_innerHTML.matchs_3', { x: 2025 + G.saison, String: String(26 + G.saison), club: esc(J.club), nom: LIGUES[J.lg].nom, m: J.m, plur: tt('commun.stats.texte', { b: J.b }) })}</div></div>
    
    ${SH(tt('scout.VUES_innerHTML.suivi'))}<div class="lines"><div class="e"><span class="x">${tt('scout.VUES_innerHTML.demande_2', { toLowerCase: posteNom(D).toLowerCase(), x2: D.statut === 'rendu' ? tt('scout.VUES_innerHTML.rapport_rendu') : D.statut === 'ouvert' ? tt('commun.VUES_innerHTML.cours') : tt('commun.VUES_innerHTML.sans_rapport') })}</span></div>
      ${e ? `<div class="e"><span class="x">${tt('scout.VUES_innerHTML.texte_10', { plur: tt('scout.VUES_innerHTML.texte_8', { vus: e.vus.length }), vus: e.vus.length, plur2: tt('scout.VUES_innerHTML.texte_9', { entretiens: e.entretiens.length }) })}</span></div>` : ''}${D.vu[u] ? `<div class="e"><span class="x">${esc(D.vu[u])}</span></div>` : ''}${sigDe(u) ? `<div class="e"><span class="x">${tt('scout.VUES_innerHTML.signale_club')}</span></div>` : ''}</div>`;
    if (D.statut === 'ouvert' && FS_COM.joueA(J, D.dem.poste) && !D.actifs.includes(u)) foot([[tt('scout.VUES.reprendre_suivi'), () => { activer(D, u); aller('fiche', { D, u }); }, '', !peutActiver(D, u)]]);
    else foot([...(e || D.prosp[u] ? [[tt('scout.VUES.ouvrir_fiche'), () => aller('fiche', { D, u }), 'sec']] : []), [estPerso(u) ? tt('scout.perso.deja') : tt('scout.perso.remettre'), () => suivrePerso(u), '', estPerso(u)]]);
  },
  carriere() {
    const rendus = G.dossiers.filter(D => D.statut === 'rendu').length;
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.bureau_carriere'), tt('scout.VUES_innerHTML.mon_parcours'))}
    <div class="panel on"><p class="kick">${tt('scout.VUES_innerHTML.saison_cours', { x: 2025 + G.saison, String: String(26 + G.saison) })}</p><b style="font-size:19px">${esc(G.club.nom)}</b><div class="grid2" style="margin-top:10px"><div class="metric"><b>${G.conf} %</b><span>${tt('scout.VUES_innerHTML.confiance')}</span></div><div class="metric"><b>${G.rep}</b><span>${tt('commun.VUES_innerHTML.reputation')}</span></div></div><p class="mini" style="margin:10px 0 0">${tt('scout.VUES_innerHTML.texte_13', { plur: tt('scout.VUES_innerHTML.texte_11', { rendus }), rendus, plur2: tt('scout.VUES_innerHTML.texte_12', { sig: G.sig.length }) })}</p></div>
    ${SH(tt('scout.VUES_innerHTML.saisons_precedentes'))}${CARRIERE.length ? `<div class="timeline">${CARRIERE.map(c => `<div><b>${tt('scout.VUES_innerHTML.confiance_reputation_estimations_justes', { club: esc(c.club), bilan: FS_COM.bilanCarriere(c.conf), rep: c.rep, poste: esc(c.poste) })}</div>`).join('')}</div>` : `<p class="mini">${tt('scout.VUES_innerHTML.premiere_saison_comme_scout')}</p>`}
    `;
  },
  memoire() {
    // « grandes réussites et grands regrets » : des histoires courtes, tirées des verdicts et de ce qui s'est vu ensuite
    const H = { reussites: [], regrets: [] };
    for (const D of (G.anciens || []).concat(G.dossiers)) {
      if (D.statut !== 'rendu') continue;
      const K = D.k, sn = D.saison || G.saison;
      if (D.verdict) {
        if (K.pep && (D.signe === 'nous' || RANG[D.reco] >= 2)) H.reussites.push([tt('scout.VUES.pepite_decouverte', { nom: K.nom }), tt('scout.VUES.saison', { sn, x: D.signe === 'nous' ? tt('scout.VUES.as_fait_venir') : tt('scout.VUES.avais_recommande_club_ratee') }), 'etoile', K.uid]);
        else if (K.pep) H.regrets.push([tt('scout.VUES.pepite_echappe', { nom: K.nom }), tt('scout.VUES.saison_avais_ecrit', { sn, x: RECON[D.reco] }), 'ecarter']);
        if (D.verdict.tot >= 6) H.reussites.push([tt('scout.VUES.vu_juste_sur', { nom: K.nom }), tt('scout.VUES.saison_club_donne_raison', { sn, x: RECON[D.reco] }), 'etoile', K.uid]);
        else if (D.verdict.tot <= -8) H.regrets.push([tt('scout.VUES.erreur_jugement_sur', { nom: K.nom }), tt('scout.VUES.saison_temps_donne_tort', { sn, x: RECON[D.reco] }), 'ecarter', K.uid]);
      }
      if (D.signe === 'nous' && D.prix && K.val > 0) { const r = Object.values(G.revues || {}).flatMap(v => v.out.recrues).find(x => x.J === K); if (r && r.cote >= D.prix * 1.8) H.reussites.push([tt('scout.VUES.belle_plus_value', { nom: K.nom }), tt('scout.VUES.achete_vaut_aujourd_hui', { mv: mv(D.prix), mv2: mv(r.cote) }), 'budget', K.uid]); }
    }
    for (const v of Object.values(G.revues || {})) {
      for (const x of v.out.refus.filter(x => /explosé/.test(x.txt))) H.regrets.push([tt('scout.VUES.talent_laisse_filer', { nom: x.J.nom }), `${x.txt}. ${x.ta}.`, 'ecarter']);
      for (const x of v.out.laisses) H.regrets.push([tt('scout.VUES.vu_puis_laisse', { nom: x.J.nom }), `${x.txt}.`, 'jumelles']);
      for (const x of v.out.sig.filter(x => /avant tout le monde/.test(x.txt))) H.reussites.push([tt('scout.VUES.flair', { nom: x.J.nom }), `${x.txt}.`, 'loupe']);
    }
    // 09/12 : vue compacte qui tient avec beaucoup de joueurs : trois onglets (Historique · Réussites · Regrets), une ligne courte par joueur
    const Hi = [];
    for (const D of (G.anciens || []).concat(G.dossiers)) if (D.statut === 'rendu' && D.k) {
      const r = D.signe === 'nous' ? [tt('scout.histo.signe'), 'ok'] : RANG[D.reco] >= 2 ? [D.signe === 'rival' && D.sig && D.sig.cas === 'offre' ? tt('scout.histo.parti', { club: D.rival }) : tt('scout.histo.pas_signe'), 'gr'] : D.reco === 'non' ? [tt('scout.histo.ecarte'), 'rg'] : [tt('scout.histo.a_revoir'), 'bl'];
      Hi.push([D.saison || G.saison, D.k, r]);
      if (D.planB != null) Hi.push([D.saison || G.saison, ALLP[D.planB], [tt('scout.histo.signe'), 'ok']]);
    }
    const ON = VUES.memoire.o || 'h', N = { h: Hi.length, r: H.reussites.length, g: H.regrets.length };
    const ligneH = ([sn, J, r]) => `<div class="e"${recrueDe(J.uid) ? ` role="button" tabindex="0" data-rec="${J.uid}"` : ''}><span class="ava s">${FS_COM.iniJ(J)}${FS_IMG(J)}</span><span class="x"><b>${FS_COM.nomCourt(J)}</b> <small>${tt('scout.histo.ligne', { sn, poste: FS_COM.pc(J.poste) })}</small></span>${FS_COM.statut(esc(r[0]), r[1])}</div>`;
    const ligneS = ([a, b, ic, u]) => `<div class="e"${u != null && recrueDe(u) ? ` role="button" tabindex="0" data-rec="${u}"` : ''}><span class="ic">${FS_COM.picto(ic, 20)}</span><span class="x"><b>${esc(a)}</b><small>${esc(b)}</small></span></div>`;
    const L = ON === 'h' ? Hi.slice().reverse().map(ligneH) : (ON === 'r' ? H.reussites : H.regrets).map(ligneS);
    $('main').innerHTML = `<div class="supt"><span><h1>${tt('scout.VUES_innerHTML.bureau_memoire_carriere')}</h1><span class="sw"></span></span></div>
    <div class="ftabs t2 t3" role="tablist">${[['h', tt('scout.histo.onglet')], ['r', tt('scout.VUES_innerHTML.grandes_reussites')], ['g', tt('scout.VUES_innerHTML.grands_regrets')]].map(([k, t]) => `<button class="${ON === k ? 'on' : ''}" data-mo="${k}" role="tab">${t}${N[k] ? ` <small>${N[k]}</small>` : ''}</button>`).join('')}</div>
    ${L.length ? `<div class="lines memo">${L.join('')}</div>` : `<p class="mini">${tt('scout.VUES_bloc.rien_encore_verdicts_arrivent')}</p>`}`;
    on('[data-mo]', d => { VUES.memoire.o = d.mo; VUES.memoire(); });
    on('[data-rec]', d => aller('recrue', +d.rec));
  },
  /* ---------- 15/12 : l'onglet Club (22/12 : un seul terrain, une seule rangée d'onglets) ---------- */
  club() {
    // 20/12 (lot D) : l'onglet Club COMMUN (FS_COM.clubHtml) : Match · Compétitions · Équipe · Supporters, le même que le DS
    const ob = objectifSaison(), rg = rangClub(), res = resSaison(), der = res[res.length - 1];
    if (der) G.vuRes = Math.max(G.vuRes || 0, der.n);
    const W = G.monde, T = W && G.lgC && W.saisons[G.lgC] ? FM().classement(W, G.lgC) : [], vie = FS_COM.vieClub(res, G.club.nom + G.saison), fin = G.d >= FIN;
    const match = `${der ? matchCarte(der) : `<div class="cmc"><p class="mini" style="margin:0">${tt('club.pas_de_match')}</p></div>`}${der && tempsForts(der).length ? `<button class="btn cltf" data-tf="1">▶ ${tt('club.tf.voir')}</button>` : ''}`;
    const J = joueursClub(), eqS = noteEquipeSaison();
    const equipe = FS_COM.equipeHtml({ titre: FS_COM.titreCoach(coachClub()) + (eqS != null ? ` · ${tt('club.eq.note', { n: FS_COM.noteTxt(eqS) })}` : ''), rangs: rangsXI(), nb: J.length,
      liste: `${FS_COM.listeTri('equipe', J.filter(y => y.x).concat(J.filter(y => !y.x)).map(y => ({ h: carteClub(y), p: y.p, e: y.niv, v: valClub(y), a: ageClub(y) })))}${(G.departs || []).length ? `<h2 class="cmsh">${tt('club.departs')}</h2><div class="cmc lines">${G.departs.slice(0, 4).map(d => `<div class="e"><span class="x">${esc(departTxt(d))}</span></div>`).join('')}</div>` : ''}` });
    $('main').innerHTML = FS_COM.clubHtml({ tete: FS_COM.clubTete({ nom: G.club.nom, court: G.club.court, div: G.club.div, rang: rg, obj: ob.o, objTxt: objTexte(ob), lg: G.lgC }),
      match, equipe, mr: 1, nous: G.club.nom, W, lg: G.lgC, T, divNom: G.club.div, butO: butO(), ray: ob.ray, vie, fin, matchs: res,
      humeur: FS_COM.humeur(res, rg, ob.o, G.club.nom), nomJ: k => nomCle(k) || '?',
      lienCls: `<button class="ghostlink clall" data-cls="1">${tt('club.cls.toutes')} ›</button>`, lienCoupes: `<button class="ghostlink clall" data-go="coupes">${tt('club.coupes.toutes')} ›</button>` });
    on('[data-pst]', d => fichePosteClub(d.pst));
    on('[data-mr]', d => aller('tempsForts', res.find(r => r.n === +d.mr)));
    on('[data-go]', d => aller(d.go));
    on('[data-tf]', () => aller('tempsForts', der));
    on('[data-cls]', () => { if (VUES.classements.st) VUES.classements.st = {}; aller('classements'); });
    on('[data-rec]', d => aller('recrue', +d.rec));
    on('[data-coupe]', d => aller('coupes', d.coupe));
  },
  // 17/12, refaite le 24/12 : la fiche d'un joueur du club, la même pour tous : tes recrues (depuis leur arrivée, avec un bilan) et les autres (cette saison)
  recrue(k) {
    const x = joueurDuClub(k); if (!x) return retour();
    const J = x.J, parti = x.D && (G.partis || {})[J.uid], court = n => window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(n) : n;
    const R = resSaison().map(r => [r, matchDuJoueur(x, r)]).filter(([, l]) => l).reverse();
    $('main').innerHTML = `<div class="supt"><span><h1>${tt('rec.titre')}</h1><span class="sw"></span></span></div>
    ${carteDe(x, 1)}${depuisRecrue(x)}
    ${x.D ? `<div class="cmc lines" style="margin-top:12px"><div class="e"><span class="x">${tt('rec.arrive', { sn: x.s, prix: x.prix ? mv(x.prix) : '–' })}</span></div>${parti ? `<div class="e"><span class="x muted">${tt('rec.parti')}</span></div>` : ''}</div>` : ''}
    ${R.length ? `<h2 class="cmsh">${tt('rec.ses_matchs')}</h2><div class="cmc lines">${R.map(([r, l]) => `<div class="e"><span class="d">${tt('rec.j', { j: r.j })}</span><span class="x">${esc(court(r.adv))} <small>${r.bp}-${r.bc}${l.entre ? ' · ' + tt('rec.entre', { min: l.min }) : ''}${l.buts ? ' · ' + tt('rec.n_buts', { n: l.buts }) : ''}${l.pd ? ' · ' + tt('rec.n_passes', { n: l.pd }) : ''}</small></span><span class="mnote ${FS_COM.noteCls(l.note)}">${FS_COM.noteTxt(l.note)}</span></div>`).join('')}</div>` : ''}`;
  },
  // les temps forts du dernier match, recrue par recrue (portrait et nom bien visibles)
  tempsForts(a) {
    const r = a.r || a, M = tempsForts(r, a.u);
    $('main').innerHTML = `${H1(tt('club.tf.kick'), tt('club.tf.titre'))}${matchCarte(r)}${M.map(m => `<div class="cmc tf ${m.k}"><span class="tfm">${m.min}'</span><span class="ava mini2">${FS_COM.iniJ(m.J)}${window.FS_IMG(m.J)}</span><span class="grow"><b>${FS_COM.nomCourt(m.J)} ${FS_COM.postesB(m.J)}</b><span>${esc(m.t)}</span></span></div>`).join('')}`;
  },
  // les débuts d'une recrue : son premier match, à part, une seule fois
  debuts(db) {
    const { L, r } = db, un = L.length === 1, J = L[0].J;
    const mot = x => { const l = joueDans(x, r) || { note: 6 }, tier = l.note >= 7 ? 'bon' : l.note >= 5.5 ? 'moyen' : 'dur';
      const imp = [l.entre ? tt('club.entre_min', { m: l.min }) : '', l.buts ? tt('club.deb.buts', { n: l.buts }) : '', l.pd ? tt('club.deb.pd', { n: l.pd }) : '', tt('club.deb.note', { n: FS_COM.noteTxt(l.note) })].filter(Boolean).join(' · ');
      return `<div class="cmc deb1">${un ? '' : `<b>${FS_COM.nomCourt(x.J)}</b>`}<p class="mini debimp">${imp}</p><p class="hand">«&nbsp;${esc(pickV('club.deb.' + tier))}&nbsp;»</p><span class="mini">${tt('club.deb.coach')}</span></div>`; };
    $('main').innerHTML = `${H1(tt('club.debuts_kick'), un ? tt('club.debuts_titre', { nom: esc(J.prenom || FS_COM.nomCourt(J)) }) : tt('club.debuts_titre_n', { n: L.length }))}
    ${un ? FS_COM.carteJoueur(J, { club: G.club.nom, div: G.club.div || '' }) : ''}
    ${matchCarte(r)}
    ${tempsForts(r, L.map(x => x.J.uid)).length ? `<button class="btn cltf" data-tf="1">▶ ${tt('club.tf.voir')}</button>` : ''}
    ${L.map(mot).join('')}`;
    on('[data-tf]', () => aller('tempsForts', { r, u: L.map(x => x.J.uid) }));
    foot([[tt('commun.VUES.continuer'), () => suite()]]);
  },
  // 20/12 : les classements : sa division par défaut, et toutes les autres (pays, puis division)
  classements(o) {
    const W = G.monde; if (!W) return retour();
    const st = VUES.classements.st = VUES.classements.st || {}; if (!st.lg || !FM().LIGUES[st.lg]) st.lg = G.lgC;
    const L0 = FM().LIGUES[st.lg], pays = st.py || L0.pays, divs = FM().ORDRE.filter(k => FM().LIGUES[k].pays === pays && !k.startsWith('res-') && W.saisons[k]);
    const T = W.saisons[st.lg] ? FM().classement(W, st.lg) : [];
    $('main').innerHTML = `${H1(tt('club.cls.kick'), tt('club.cls.titre'))}
    <div class="row wrap clpays">${FM().PAYS.filter(([k]) => FM().ORDRE.some(l => FM().LIGUES[l].pays === k && W.saisons[l])).map(([k, n]) => `<button class="chip ${k === pays ? 'on' : ''}" data-py="${k}" aria-label="${esc(n)}">${FS_COM.drapeau(k)}</button>`).join('')}</div>
    <div class="row wrap cldiv">${divs.map(k => `<button class="chip ${k === st.lg ? 'on' : ''}" data-lg="${k}">${esc(FM().LIGUES[k].nom)}${k === G.lgC ? ' ★' : ''}</button>`).join('')}</div>
    ${T.length ? `<div class="cmc">${FS_COM.classementCourt(T, G.club.nom, true, st.lg)}</div>${FS_COM.buteursHtml(W, st.lg, butO())}` : ''}`;
    on('[data-py]', d => { st.py = d.py; const l = FM().ORDRE.find(k => FM().LIGUES[k].pays === d.py && W.saisons[k] && !k.startsWith('res-')); if (l) st.lg = l; refaire(); });
    on('[data-lg]', d => { st.lg = d.lg; st.py = FM().LIGUES[d.lg].pays; refaire(); });
  },
  /* ---------- Réseau : un carnet de contacts ----------
     une fiche par joueur déjà rencontré (avec ce que tu as décidé), et les gens qui peuvent te proposer des noms */
  reseau() {
    const { joueurs, gens } = carnet();
    const ligneJ = (x, i) => FS_COM.carteJoueur(x.J, { attrs: `data-cj="${i}"`, nom: esc(x.J.nom), meta: tt('commun.cartePiste_meta.ans', { age: x.J.age, club: esc(x.J.club) }), sous: `<span class="dt">${esc(x.st)}${x.n ? ` · ${tt('scout.ligneJ_sous.texte', { n: x.n })}` : ''}</span>`, ligne: x.est ? etH(x.est[0], x.est[1]) : FS_COM.etoiles(null, null, { inconnu: 1 }), chev: 1 });
    const ligneG = c => { const kn = connusDe(c).filter(J => !dejaAppele(c, J.uid)); return FS_COM.carteContact(c, { attrs: `data-cg="${esc(c.id)}"`, tuy: (G.tuy || {})[c.id], connait: kn.length ? FS_COM.nomCourt(kn[0]) : '' }); };
    const onglet = window.RESO_TAB === 'j' ? 'j' : 'c';
    gens.sort((a, b) => ((G.tuy || {})[b.id] ? 1 : 0) - ((G.tuy || {})[a.id] ? 1 : 0));
    $('main').innerHTML = `${FS_COM.decor('scene-reseau', { pos: 'center 65%' })}<div class="supt"><span><h1>${tt('scout.ONGLETS.reseau')}</h1><span class="sw"></span></span></div>
    <div class="ftabs t2" role="tablist"><button class="${onglet === 'c' ? 'on' : ''}" data-rt="c">${tt('scout.VUES_innerHTML.mes_contacts')}${signalReseau() ? ' <i class="rdot pulse"></i>' : ''}</button><button class="${onglet === 'j' ? 'on' : ''}" data-rt="j">${tt('commun.VUES_innerHTML.joueurs')}</button></div>
    <div data-rp="c" ${onglet === 'c' ? '' : 'hidden'}>${gens.map(ligneG).join('') || `<p class="mini">${tt('scout.VUES_innerHTML.personne_encore')}</p>`}</div>
    <div data-rp="j" ${onglet === 'j' ? '' : 'hidden'}>${joueurs.map(ligneJ).join('') || `<p class="mini">${tt('scout.VUES_innerHTML.personne_encore')}</p>`}</div>`;
    document.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { window.RESO_TAB = b.dataset.rt; document.querySelectorAll('[data-rt]').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('[data-rp]').forEach(x => x.hidden = x.dataset.rp !== b.dataset.rt); });
    on('[data-cj]', d => aller('contactJ', joueurs[+d.cj]));
    on('[data-cg]', d => aller('contactG', d.cg));
  },
  // la fiche d'un joueur rencontré : ce que tu as décidé, où il joue, les gens autour de lui, ce qu'on t'a dit
  contactJ(x) {
    const J = x.J, e = lire(x.D, J.uid), autour = e ? e.entretiens.filter(p => p !== 'joueur').map(pid => pid === 'agent' ? tt('scout.VUES_autour.agent', { agent: e.noms.agent }) : pid === 'parents' ? tt('scout.titrePers.famille') : tt('scout.VUES_autour.entraineur', { coach: e.noms.coach })) : [];
    const infos = carnet().infos.filter(y => y.J === J);
    $('main').innerHTML = `${H1(tt('scout.VUES_innerHTML.mon_reseau'), esc(J.nom))}
    ${FS_COM.carteJoueur(J, { cl: 'l', nom: esc(J.nom), est: x.est ? [x.est[0], x.est[1]] : null, droite: FS_COM.statut(esc(x.st), 'or') })}
    ${SH(tt('scout.VUES_innerHTML.as_decide'))}<div class="lines"><div class="e"><span class="x">${tt('scout.VUES_innerHTML.demande_3', { decisionDe: esc(decisionDe(x)), toLowerCase: esc(posteRole(x.D).toLowerCase()) })}</span></div></div>
    ${SH(tt('scout.VUES_innerHTML.vos_echanges'))}<div class="lines">${e ? `<div class="e"><span class="x">${tt('scout.VUES_innerHTML.texte_14', { plur: tt('scout.VUES_innerHTML.texte_8', { vus: e.vus.length }), vus: e.vus.length, x: e.entretiens.includes('joueur') ? ` ${tt('scout.VUES_innerHTML.lui_as_parle')}` : '' })}</span></div>` : ''}${autour.map(t => `<div class="e"><span class="x">${tt('scout.VUES_innerHTML.rencontre', { t: esc(t) })}</span></div>`).join('')}${x.D.vu[J.uid] ? `<div class="e"><span class="x">${esc(x.D.vu[J.uid])}</span></div>` : ''}${J.par ? `<div class="e"><span class="x">${tt('scout.VUES_innerHTML.nom_propose_par', { par: esc(J.par) })}</span></div>` : ''}</div>
    ${infos.length ? SH(tt('scout.VUES_innerHTML.dit')) + infos.map(y => `<div class="panel"><div class="row between"><b>${esc(y.src)}</b><span class="tag ${y.conf ? '' : 'gold'}">${y.conf ? 'confidence' : tt('scout.VUES_innerHTML.non_confirme')}</span></div><p class="mini" style="margin:6px 0 0">«&nbsp;${esc(y.txt)}&nbsp;»</p></div>`).join('') + `` : ''}`;
    foot([[tt('scout.VUES.ouvrir_fiche_2'), () => aller(lire(x.D, J.uid) ? 'fiche' : 'archive', { D: x.D, u: J.uid }), 'sec']]);
  },
  // la fiche d'un contact : qui il est, ses deux notes, les joueurs qu'il connaît (bouton Appeler), les noms de la saison
  contactG(id) {
    const c = contactDe(id); if (!c) return aller('reseau');
    const appel = G.appelSem === sem(G.d), kn = connusDe(c).filter(J => !dejaAppele(c, J.uid));
    const props = (c.props || []).filter(u => ALLP[u] && (G.propS || {})[u] === G.saison).map(u => ALLP[u]);
    const tu = (G.tuy || {})[c.id];
    $('main').innerHTML = FS_COM.pageContact(c, { tuyau: tu, occupe: appel, suivis: kn, cle: J => J.uid, props, carte: J => `data-lj="${J.uid}"`, agent: c.type === 'agent' ? FS_AGENTS.pageHtml(G, c.nom, { nats: NATS, cal: -CAL_F, val: (n, a) => Math.max(0.05, valeurNette(n, a)), suivis: clientsDe(c.nom) }) : '' });
    on('[data-tel]', d => appeler(c, +d.tel));
    if (tu) $('tuyok').onclick = () => aller('tuyau', { id });
    on('[data-lj]', d => { const x = carnet().joueurs.find(y => y.J.uid === +d.lj) || suivisListe().find(y => y.J.uid === +d.lj); if (x) aller(lire(x.D, x.J.uid) ? 'fiche' : 'archive', { D: x.D, u: x.J.uid }); });
    if ($('ctdem')) $('ctdem').onclick = () => aller('demJoueurs', { id });
    foot([]);
  },
  // « Lui demander des joueurs » : je choisis le ou les postes, il propose un nom par poste
  demJoueurs(o) {
    const c = carnet().gens.find(y => y.id === o.id); if (!c) return aller('reseau');
    const choisis = o.ch = o.ch || ouverts().map(D => D.dem.poste).filter((p, i, a) => a.indexOf(p) === i).slice(0, 1);
    $('main').innerHTML = FS_COM.choixPostes({ postes: POSTES, noms: NOMPOSTE, choisis, tactique: slotsXI().map(x => x.k.replace(/\d/, '')), cherche: Object.fromEntries(ouverts().filter(D => !D.dem.perso).map(D => [D.dem.poste, D.ech > G.d ? jm(D.ech) : tt('club.eq.recherche_seule')])) });
    on('[data-pp]', d => { FS_COM.basculerPoste(choisis, d.pp); refaire(); });
    foot([[tt('res.lancer', { n: choisis.length }), () => aller('appel', { id: o.id, postes: choisis.slice() }), '', !choisis.length || G.appelSem === sem(G.d)]]);
  },
  // le coup de fil : un nom par poste ; meilleur contact, meilleur nom (mais un agent pousse d'abord son joueur)
  appel(o) {
    const c = carnet().gens.find(y => y.id === o.id);
    if (!c || G.appelSem === sem(G.d) && !o.res) return aller('reseau');
    if (!o.res) {
      G.appelSem = sem(G.d); G.propS = G.propS || {};
      o.res = (o.postes || []).map(p => {
        const D = ouverts().find(x => x.dem.poste === p), [T] = G.eff[p], cible = T - 3 + (c.fiab - 0.65) * 16 + gauss() * (c.type === 'agent' ? 10 : 7);
        const q = c.type === 'agent' ? FS_AGENTS.propose(G, c.nom, { p, vise: cible, cal: -CAL_F, nats: NATS, ok: j => !quotaPlein() || !estEtr({ nk: j[5] }) }) : null; // un agent propose un de SES joueurs
        const J = D ? genPiste(D, { cible, qui: q }) : genJoueur({ lg: feeder(), poste: p, voisin: 1, age: 17 + Math.floor(rnd() * 10), cible, qui: q });
        if (c.type === 'agent') J.agent = c.nom;
        J.vuTxt = tt('scout.VUES_vuTxt.propose_par', { nom: c.nom }); J.par = `${c.nom} (${c.role})`;
        if (c.type === 'agent') J.val *= FS_AGENTS.marge(G, c.nom); // l'agent annonce son joueur plus cher
        (G.props[c.id] = G.props[c.id] || []).push(J.uid); G.propS[J.uid] = G.saison;
        if (!D) suivrePerso(J.uid, true);
        return [D ? D.id : null, J.uid];
      });
      o.dit = pick(tt.l('res.dit_postes'));
    }
    const P = { id: 'ct' + c.id, nom: c.nom, age: 47, ph: c.ph || undefined };
    const draw = () => {
      $('main').innerHTML = `${FS_COM.decor('scene-appel', { pos: 'center 80%' })}${FS_COM.telHaut(c)}
      <div class="fil">${FS_COM.bulle(c, o.dit)}</div>
      ${o.res.map(([did, u]) => did != null && DS[did] ? cartePiste(DS[did], u) : `<div class="lcell">${FS_COM.carteJoueur(ALLP[u])}<p class="mini" style="color:#8fe3b8;margin:6px 0 0">${tt('res.ajoute_suivis')}</p></div>`).join('')}`;
      brancherPistes(draw);
    };
    draw();
    foot([[tt('scout.VUES.retour_reseau'), () => ecran('reseau'), 'sec']]);
  },
  // 14/12 : le bruit de couloir, au téléphone ; le joueur dont il parle juste dessous (clic → sa fiche)
  tuyau(o) {
    const c = carnet().gens.find(y => y.id === o.id);
    if (!o.res) { const t = (G.tuy || {})[o.id]; if (!c || !t) return aller('reseau'); delete G.tuy[o.id]; o.res = donnerTuyau(c, t); }
    const { did, u, fil } = o.res, D = did != null ? DS[did] : null;
    const draw = () => {
      $('main').innerHTML = `${FS_COM.tuyAppel(c, fil)}${D && D.statut === 'ouvert' && D.prosp[u] && !D.actifs.includes(u) && !D.ecartes.includes(u) ? cartePiste(D, u) : FS_COM.carteJoueur(ALLP[u], { attrs: `data-tj="${u}"`, chev: 1 })}`;
      if (D) brancherPistes(draw);
      on('[data-tj]', () => { const x = suivisListe().find(y => y.J.uid === u); if (x) aller(lire(x.D, u) ? 'fiche' : 'archive', { D: x.D, u }); });
    };
    draw();
    foot([[tt('scout.VUES.retour_reseau'), () => ecran('reseau'), 'sec']]);
  },
  info(x) {
    aller('contactJ', carnet().joueurs.find(y => y.J === x.J) || suivisListe().find(y => y.J === x.J));
  }
};
function ficheLegere(D, u) {
  const p = ALLP[u];
  $('main').innerHTML = `${H1(tt('scout.ficheLegere_innerHTML.piste'), esc(p.nom))}
  <div class="panel">${FS_COM.carteJoueur(p, { cl: 'l nu', nom: esc(p.nom) })}
  <div style="border-top:1px solid #3A5151;margin:12px 0 8px"></div><div class="row between"><span class="mini">${tt('scout.ficheLegere_innerHTML.niveau')}</span><span class="big" style="font-size:34px">?</span></div></div>
  ${D.vu[u] ? `<p class="note">${esc(D.vu[u])}</p>` : ''}
  <div class="grid2"><div class="metric"><b>${p.m}</b><span>${tt('scout.VUES_innerHTML.matchs_2')}</span></div><div class="metric"><b>${mv(p.val)}</b><span>${tt('scout.ficheLegere_innerHTML.cote')}</span></div></div>
  <div style="height:12px"></div>${cartePiste(D, u)}`;
  brancherPistes(refaire);
}
function ouvrirDemande(D) {
  // 13/12 : la ligne du poste ouvre toujours la recherche (on y voit ton titulaire, le budget, le délai)
  aller('demande', D);
}
function allerStade(D, u) {
  const m = matchDe(ALLP[u], G.d); if (!m) return;
  S = D; focus(D, u); S.cur = m; M = preparerMatch(m); ecran('match');
}
// tous les joueurs croisés, toutes saisons : un par joueur (son dernier dossier), avec le vocabulaire du métier
function suivisListe() {
  const M0 = new Map();
  for (const D of (G.anciens || []).concat(G.dossiers)) for (const p of Object.values(D.prosp)) {
    const u = p.uid, st = statutDe(D, u), e = lire(D, u), rap = D.rap && D.rap[u], principal = D.statut === 'rendu' && D.k.uid === u;
    const reco = principal ? D.reco : rap && D.statut === 'rendu' && D.ordre && D.ordre.includes(u) ? rap.reco : null;
    const s = D.planB === u || (principal && D.signe === 'nous') ? tt('scout.VUES_groupe.recrute') : reco && RANG[reco] >= 2 ? tt('scout.VUES_statTag.recommande') : reco === 'non' ? tt('scout.VUES_groupe.deconseille') : st === 'ecarte' ? tt('commun.VUES_statTag.ecarte') : st === 'actif' || st === 'principal' ? (e && e.vus.length ? tt('scout.ligneCand_pas.supervise') : tt('scout.VUES_statTag.suivi')) : e && e.vus.length ? tt('scout.ligneCand_pas.supervise') : sigDe(u) ? tt('scout.suivisListe_s.signale') : D.vu[u] ? tt('scout.suivisListe_s.repere') : D.cands.includes(p) ? tt('scout.suivisListe_s.propose') : tt('scout.suivisListe_s.repere');
    const est = principal && !D.sansEst ? D.pot : e && e.vus.length ? nfDe(D, u) : null;
    const prev = M0.get(u);
    M0.set(u, { D, J: p, st: s, est: est || (prev && prev.est), saisonEst: est ? (D.saison || G.saison) : prev && prev.saisonEst, reco: reco || (prev && prev.reco), saisons: [...new Set([...(prev ? prev.saisons : []), D.saison || G.saison])] });
  }
  return [...M0.values()];
}
function reseauDonnees() {
  const infos = [], contacts = [];
  const REL = t => t >= 4 ? tt('scout.reseauDonnees_REL.tres_forte') : t >= 3 ? 'bonne' : t >= 2 ? 'neutre' : 'fragile';
  for (const D of G.dossiers) for (const u of Object.keys(D.prosp).map(Number)) {
    const e = lire(D, u); if (!e) continue;
    const J = ALLP[u];
    for (const n of e.carnet || []) {
      const fiab = PERS[n.pid].fiab;
      if (n.secret) infos.push({ D, J, titre: tt('scout.reseauDonnees_titre.confie', { prenom: J.prenom }), txt: n.secret, src: n.qui, fiab, conf: 1 });
    }
    for (const pid of e.entretiens) if (pid === 'agent') contacts.push({ J, ini: e.noms.agent[0], nom: e.noms.agent, role: tt('scout.reseauDonnees_role.agent', { prenom: J.prenom }), rel: REL(e.trust.agent), fiab: PERS.agent.fiab }); else contacts.push({ J, ini: pid === 'joueur' ? ini(J) : pid === 'parents' ? 'F' : e.noms.coach[0], nom: pid === 'joueur' ? J.nom : pid === 'parents' ? tt('scout.reseauDonnees_nom.famille', { prenom: J.prenom }) : tt('scout.reseauDonnees_nom.entraineur', { coach: e.noms.coach }), role: pid === 'joueur' ? tt('scout.reseauDonnees_role.joueur') : pid === 'parents' ? tt('scout.HORS.entourage') : tt('scout.reseauDonnees_role.club', { prenom: J.prenom }), rel: REL(e.trust[pid]), fiab: PERS[pid].fiab });
    if (e.faitVideo && !e.entretiens.includes('agent')) contacts.push({ J, ini: e.noms.agent[0], nom: e.noms.agent, role: tt('scout.reseauDonnees_role.agent', { prenom: J.prenom }), rel: tt('scout.reseauDonnees_rel.interessee'), fiab: 0.5 });
  }
  return { infos: infos.reverse(), contacts };
}

// le carnet : un joueur = une fiche (même s'il revient dans deux demandes) ; les autres = les gens qui proposent des noms
const decisionDe = x => ({ [tt('scout.VUES_groupe.recrute')]: tt('scout.decisionDe_Recrut.recrute', { court: G.club.court }), [tt('commun.decisionDe_Rapportrendu.rapport_rendu')]: tt('scout.decisionDe_Rapportrendu.as_rendu_rapport_sur'), [tt('scout.decisionDe_Principal.principal')]: tt('scout.decisionDe_Principal.candidat_principal'), [tt('scout.VUES_statTag.suivi')]: tt('scout.decisionDe_Suivi.toujours_suivi'), [tt('commun.VUES_statTag.ecarte')]: tt('scout.decisionDe_cart.as_ecarte'), [tt('scout.suivisListe_s.signale')]: tt('scout.VUES_innerHTML.signale_club'), [tt('scout.decisionDe_Observ.observe')]: tt('scout.decisionDe_Observ.observe_encore_tranche'), [tt('scout.suivisListe_s.propose')]: tt('scout.decisionDe_Propos.propose_par_cellule_data'), [tt('scout.suivisListe_s.repere')]: tt('scout.decisionDe_Repr.repere_match'), [tt('scout.ficheLegere_innerHTML.piste')]: tt('scout.decisionDe_Piste.piste') })[x.st] || x.st;
function proches() {
  if (G.proches) return G.proches;
  const N = NATS[G.club.pays] || NATS.fr, nm = () => `${pick(N.pre)} ${pick(N.nom)}`;
  return (G.proches = [
    { id: 'ds', nom: nm(), role: tt('scout.proches_role.directeur_sportif', { court: G.club.court }), qui: tt('scout.proches_qui.patron_suivi_joueurs_avant'), fiab: 0.85, type: 'ds' },
    { id: 'col', nom: nm(), role: tt('scout.proches_role.collegue_scout_dans_autre'), qui: tt('scout.proches_qui.vous_vous_croisez_dans'), fiab: 0.7, type: 'col' },
    { id: 'ami', nom: nm(), role: tt('scout.proches_role.ami_ancien_joueur'), qui: tt('scout.proches_qui.connait_monde_dans_petits'), fiab: 0.55, type: 'ami' }
  ]);
}
// 14/12 : bruits de couloir. Chaque semaine, parfois, un contact a quelque chose pour moi (au plus 2 en attente, 2 semaines max).
// Vrai (selon sa fiabilité) : un rival qui va signer un de mes joueurs, un joueur qui rêve de notre club, un bon nom.
// Faux : un rival inventé, un « il rêve de venir » qui ne change rien, un nom surcoté. Rien dans le texte ne le trahit.
function tuyauxScout() {
  const s0 = sem(G.d); if (G.tuyS === s0) return; G.tuyS = s0;
  G.tuy = G.tuy || {};
  for (const id of Object.keys(G.tuy)) if (G.d - G.tuy[id].d > 14) delete G.tuy[id];
  if (Object.keys(G.tuy).length >= 2 || rnd() > 0.35) return;
  const gens = carnet().gens.filter(c => !G.tuy[c.id]); if (!gens.length) return;
  const c = pick(gens), vrai = rnd() < c.fiab, V = [], A = [];
  for (const D of ouverts()) {
    const C = D.course;
    if (C && !C.su && !C.fini && D.actifs.includes(C.u)) V.push({ k: 'course', did: D.id, u: C.u, club: C.club, j: C.d });
    if (D.attire != null && D.actifs.includes(D.attire) && !D.attSu) V.push({ k: 'attire', did: D.id, u: D.attire });
    for (const u of D.actifs) if (!(C && C.u === u) && D.attire !== u) A.push({ D, u });
  }
  let t = { k: 'nom' };
  if (vrai && V.length && rnd() < 0.65) t = pick(V);
  else if (!vrai && A.length && rnd() < 0.6) { const { D, u } = pick(A); t = rnd() < 0.55 ? { k: 'course', did: D.id, u, club: D.rival, j: G.d + 5 + Math.floor(rnd() * 6) } : { k: 'attire', did: D.id, u }; }
  G.tuy[c.id] = { ...t, vrai, d: G.d };
}
// j'appelle : il me le dit, et ce qui est vrai prend effet (le rival devient visible, le joueur entre dans mes suivis…)
function donnerTuyau(c, t) {
  const v = { club: G.club.court };
  let u = t.u, did = t.did;
  if (t.k === 'nom') {
    const D = ouverts().filter(x => !x.dem.perso).length ? pick(ouverts().filter(x => !x.dem.perso)) : null, poste = D ? D.dem.poste : pick(postesClub()), [T] = G.eff[poste];
    const cible = t.vrai ? T + 1 + rnd() * 4 : T - 6 + gauss() * 2;
    const J = D ? genPiste(D, { cible }) : genJoueur({ lg: feeder(), poste, age: 17 + Math.floor(rnd() * 8), cible });
    J.vuTxt = tt('scout.VUES_vuTxt.propose_par', { nom: c.nom }); J.par = `${c.nom} (${c.role})`;
    G.props = G.props || {}; G.propS = G.propS || {}; (G.props[c.id] = G.props[c.id] || []).push(J.uid); G.propS[J.uid] = G.saison;
    if (!D) suivrePerso(J.uid, true);
    u = J.uid; did = D ? D.id : null;
    Object.assign(v, { prenom: J.prenom, nom: J.nom, poste: NOMPOSTE[J.poste].toLowerCase(), club: J.club });
  } else {
    const D = DS[did], J = ALLP[u]; v.prenom = J.prenom; v.rival = t.club; v.jour = t.j != null ? jourCourt(t.j) : '';
    if (t.vrai && t.k === 'course' && D && D.course && D.course.u === u) D.course.su = 1;
    if (t.vrai && t.k === 'attire' && D) D.attSu = 1;
  }
  const txt = FS_COM.tuyTxt(t.k === 'nom' ? 'nom_txt' : t.k, v);
  (G.tuyR = G.tuyR || []).push({ uid: u, txt, de: `${c.nom} · ${c.role}`, fiab: c.fiab, k: t.k, s: G.saison });
  if (G.tuyR.length > 60) G.tuyR.shift();
  return { did, u, fil: FS_COM.tuyFil(c, txt) };
}
// Réseau > Rumeurs : seulement ce qui change quelque chose (un rival dans la course, un joueur attiré par notre club)
function rumeursScout() {
  const L = [];
  for (const D of ouverts()) {
    const c = D.course;
    if (c && c.su && !c.fini && ALLP[c.u]) L.push({ D, J: ALLP[c.u], txt: tt('scout.rum.course', { club: c.club, jour: jourCourt(c.d) }), tag: tt('scout.rum.tag_course'), cl: 'rg' });
    if (D.attire != null && ALLP[D.attire] && lire(D, D.attire)) L.push({ D, J: ALLP[D.attire], txt: tt('scout.rum.attire', { club: G.club.court }), tag: tt('scout.rum.tag_attire'), cl: 'ok' });
  }
  return L.map((y, i) => ({ ...y, i }));
}
// les indices d'entretien (« Tu as remarqué… », confidences) : sur la fiche du joueur, plus dans les rumeurs
function indicesHtml(J) {
  const L = reseauDonnees().infos.filter(y => y.J === J).concat((G.tuyR || []).filter(y => y.uid === J.uid && y.k !== 'nom').map(y => ({ txt: y.txt, src: y.de, conf: y.fiab >= 0.75 ? 1 : 0 })));
  if (!L.length) return '';
  return `<h2 class="cmsh">${tt('scout.fiche.indices')}</h2><div class="cmc cmlist">${L.map(y => `<div class="cmli ind"><span class="grow"><span>${esc(y.txt)}</span><small class="mini"> · ${esc(y.src)}</small></span>${FS_COM.statut(y.conf ? tt('scout.VUES_ligneR.confidence') : tt('scout.VUES_ligneR.verifier'), y.conf ? 'ok' : 'or')}</div>`).join('')}</div>`;
}
// un contact du Réseau, ou un agent que je connais sans l'avoir encore dans mon Réseau
const contactNom = nom => carnet().gens.find(y => y.nom === nom) || (FS_AGENTS.TOUS.some(a => a.nom === nom) ? FS_AGENTS.contact(G, nom) : null);
const contactDe = id => carnet().gens.find(y => y.id === id) || (String(id).startsWith('ag:') ? carnet().gens.find(y => y.type === 'agent' && y.nom === id.slice(3)) || FS_AGENTS.contact(G, id.slice(3)) : null);
// les joueurs d'un agent que j'ai déjà rencontrés : ce que j'en sais (mes étoiles), pas la vérité
const clientsDe = nom => { const vu = new Set(), L = []; for (const D of G.dossiers.concat(G.anciens || [])) for (const u of (D && D.actifs) || []) { const J = ALLP[u], e = J && lire(D, u); if (!e || vu.has(u) || recrueDe(u) || e.noms.agent !== nom) continue; vu.add(u); const f = FS_COM.carteJoueur.scout.est(J); L.push({ J, cle: 'u' + u, p: J.poste === 'GB' ? 'G' : J.poste, e: f ? (f[0] + f[1]) / 2 : J.mid != null ? J.niveau : null, v: J.val, a: J.age }); } return L; };
function carnet() {
  G.props = G.props || {};
  const vu = new Map();
  for (const x of suivisListe()) {
    const e = lire(x.D, x.J.uid), n = e ? e.vus.length + e.entretiens.length : 0;
    if (!n && ![tt('scout.VUES_groupe.recrute'), tt('commun.decisionDe_Rapportrendu.rapport_rendu'), tt('commun.VUES_statTag.ecarte')].includes(x.st)) continue;
    const y = vu.get(x.J.uid); if (!y || n > y.n) vu.set(x.J.uid, { ...x, n });
  }
  // Mes contacts : les proches du métier, puis seulement les gens gardés après un bon entretien (une vraie relation)
  const { infos } = reseauDonnees();
  const gens = [...proches().map(c => ({ ...c, props: G.props[c.id] || [] })),
    ...FS_AGENTS.dansReseau(G).filter(a => !(G.gardes || []).some(c => c.nom === a.nom)).map(a => ({ ...a, props: G.props[a.id] || [] })),
    ...(G.gardes || []).filter(c => ALLP[c.uid]).map(c => ({ ...c, ...(c.type === 'agent' ? { rel: FS_AGENTS.rel(G, c.nom) } : {}), role: c.type === 'agent' ? FS_AGENTS.role(c.nom) : tt('res.role_de', { role: tt('ent.nom.' + c.roleI), prenom: ALLP[c.uid].prenom }), props: G.props[c.id] || [] }))];
  return { joueurs: [...vu.values()].sort((a, b) => b.n - a.n), gens, infos };
}

/* ---------- plusieurs saisons : ce que deviennent les joueurs ---------- */
function niveauApres(J, ans) {
  const bruit = (H(J.uid, R(ans * 10)) % 5) - 2;
  if (J.age < 22) { const nb = J.age < 19 ? 5 : 3.5; return R(J.niveau + (J.pot - J.niveau) * Math.min(1, ans / nb) + bruit); }
  if (J.age < 26) return R(J.niveau + (verite(J) - J.niveau) * Math.min(1, ans / 2) + bruit);
  let n = J.niveau; for (let i = 1; i <= Math.ceil(ans); i++) n -= 1.5 * Math.max(0, J.age + i - 29); return R(n + bruit);
}
const coteApres = (J, nv, ans) => { const a = J.age + ans, N = nv + (a < 22 ? 5 : 0); return Math.max(0.05, 0.091 * Math.exp((N - 50) / 6) * (a < 22 ? 1.3 : a >= 30 ? 0.5 : a >= 27 ? 0.8 : 1)); };
const ieme = n => tt.ord(n);
function ouEst(J, nv, nous, chez) {
  if (nous) return G.club.court;
  const L = LIGUES[J.lg];
  if (nv >= L.niv + 8) { // il est parti plus haut
    const lg = Object.keys(LIGUES).filter(k => LIGUES[k].niv > L.niv).sort((a, b) => Math.abs(LIGUES[a].niv - nv) - Math.abs(LIGUES[b].niv - nv))[0];
    if (lg) { const cl = LIGUES[lg].clubs.filter(c => c !== G.club.nom); return cl[H(J.uid, 3) % cl.length]; }
  }
  return chez || J.club;
}
function majEffectif(p, nv, J) {
  const [T, Rr] = G.eff[p];
  if (nv > T) { (G.xi = G.xi || {})[p] = J.nom; G.eff[p] = [nv, T]; G.majEff.push(tt('scout.majEffectif.devient_titulaire', { cap: cap(NOMPOSTE[p]), nom: J.nom, etT: etT(T), etT2: etT(nv) })); }
  else if (nv > Rr) { G.eff[p] = [T, nv]; G.majEff.push(tt('scout.majEffectif.devient_remplacant', { cap: cap(NOMPOSTE[p]), nom: J.nom, etT: etT(Rr), etT2: etT(nv) })); }
}
// la revue : recrues, recommandés, refusés, joueurs vus puis laissés, signalements
function revueCalc(sn, ans, appliquer) {
  const out = { recrues: [], recos: [], refus: [], laisses: [], sig: [] }, role = (nv, D) => nv >= D.T ? 'titulaire' : nv >= D.R ? tt('scout.revueCalc_role.remplacant') : tt('scout.revueCalc_role.peu_utilise');
  const pts = (x, lab) => { if (appliquer && x.pts) conf(x.pts, lab); };
  // 14/12 : des points CHAQUE saison pour une recrue recommandée, tant qu'elle compte au club :
  // un « pari sur l'avenir » rapporte s'il progresse, jusqu'à 24 ans ; un « renfort immédiat » s'il joue bien, ses 2 premières saisons
  for (const D of G.anciens.filter(D => D.saison < sn && D.statut === 'rendu')) {
    const a = sn - D.saison + 1;
    for (const p of [D.signe === 'nous' ? D.k : null, D.planB != null ? ALLP[D.planB] : null]) {
      if (!p || (G.partis || {})[p.uid]) continue;
      const x = recrueSaison(D, p, a, p === D.k ? D.horizon : 'renfort', role); if (!x) continue;
      out.recrues.push(x); if (appliquer) majEffectif(posteRec(p), x.nv, p); pts(x, tt('scout.revueCalc.saison_n', { nom: p.nom, n: tt.ord(a, 1) }));
    }
  }
  for (const D of G.anciens.filter(D => D.saison === sn)) {
    const vus = new Set();
    if (D.statut === 'rendu') {
      const K = D.k, nv = niveauApres(K, ans), nous = D.signe === 'nous', club = ouEst(K, nv, nous, D.rival); vus.add(K.uid);
      const x = { J: K, nv, ans, club, cote: coteApres(K, nv, ans), ta: tt('scout.x_ta.rapport', { x: RECON[D.reco], etT: D.sansEst ? '' : etT(D.pot[0], D.pot[1]), x2: D.prix ? ` ${tt('scout.x_ta.achete', { mv: mv(D.prix) })}` : '' }) };
      if (nous && (G.partis || {})[K.uid]) { x.txt = departTxt(G.partis[K.uid]); x.ta = tt('club.parti'); out.recrues.push(x); }
      else if (nous) { Object.assign(x, recrueSaison(D, K, ans, D.horizon, role)); out.recrues.push(x); if (appliquer) majEffectif(posteRec(K), nv, K); pts(x, tt('scout.revueCalc.an_apres', { nom: K.nom })); }
      else if (RANG[D.reco] >= 2) { x.txt = tt('scout.txt_a_club', { t: nv >= D.T + 3 ? tt('scout.revueCalc_txt.brille') : nv >= D.R ? tt('scout.revueCalc_txt.joue') : tt('scout.revueCalc_txt.peine'), club }) + (D.sig.cas === 'course' ? ` ${tt('scout.revueCalc_txt.rival_ete_plus_rapide')}` : ''); x.pts = 0; x.ju = nv >= D.R ? 'ok' : 'ko'; out.recos.push(x); }
      else { const ex = nv >= D.T + 3; x.txt = ex ? tt('scout.revueCalc_txt.explose', { club }) : nv < D.R ? tt('scout.revueCalc_txt.plafonne_avais_raison', { club }) : tt('scout.revueCalc_txt.correct', { club }); x.pts = ex ? -2 : nv < D.R ? 1 : 0; x.ju = ex ? 'ko' : nv < D.R ? 'ok' : 'nt'; out.refus.push(x); pts(x, tt('scout.revueCalc.an_apres', { nom: K.nom })); }
      if (D.planB != null) { const p = ALLP[D.planB], n2 = niveauApres(p, ans); vus.add(p.uid); const y = { ...recrueSaison(D, p, ans, 'renfort', role), ta: tt('scout.y_ta.plan') }; out.recrues.push(y); if (appliquer) majEffectif(posteRec(p), n2, p); pts(y, tt('scout.revueCalc.an_apres', { nom: p.nom })); }
    }
    // les autres joueurs vus : seulement ceux qui ont percé (ou une pépite)
    for (const p of Object.values(D.prosp)) {
      if (vus.has(p.uid)) continue;
      const e = lire(D, p.uid); if (!((e && e.vus.length) || D.vu[p.uid])) continue;
      const nv = niveauApres(p, ans), T = G.eff[p.poste][0];
      if (nv < T + 2 && !p.pep) continue;
      const nf = e && e.vus.length ? nfDe(D, p.uid) : null;
      out.laisses.push({ J: p, nv, ans, club: D.parti[p.uid] || ouEst(p, nv, false), cote: coteApres(p, nv, ans), txt: D.parti[p.uid] ? tt('scout.revueCalc_txt.perce_rival_gagne_course', { x: D.parti[p.uid] }) : tt('scout.revueCalc_txt.perce', { ouEst: ouEst(p, nv, false) }), ta: D.vu[p.uid] ? cap(D.vu[p.uid]) : nf ? tt('scout.revueCalc_ta.estimais_puis_as_laisse', { etT: etT(nf[0], nf[1]) }) : tt('scout.revueCalc_ta.vu_puis_laisse') });
    }
  }
  for (const x of G.sigAnciens.filter(x => x.saison === sn)) {
    const p = ALLP[x.uid], nv = niveauApres(p, ans), T = G.eff[p.poste][0];
    out.sig.push({ J: p, nv, ans, club: ouEst(p, nv, false), cote: coteApres(p, nv, ans), txt: nv >= T + 2 ? tt('scout.revueCalc_txt.perce_avais_vu_avant', { ouEst: ouEst(p, nv, false) }) : tt('scout.revueCalc_txt.toujours', { ouEst: ouEst(p, nv, false) }), ta: tt('scout.revueCalc_ta.avais_signale_club'), pts: 0, ju: nv >= T + 2 ? 'ok' : 'nt' });
  }
  return out;
}
// une recrue, « a » saisons après son arrivée : null quand elle ne rapporte plus rien (pari : après 24 ans ; renfort : après 2 saisons)
// 19/12 (lot C) : la saison de chaque recrue, gardée avant que le monde ne passe à la suivante :
// [matchs joués, minutes, note moyenne, moyenne de l'équipe sur ces matchs, joueur du mois (fois), buts, passes, matchs du club]
function statsRecrues() {
  const R0 = resSaison().filter(r => r.L), out = {}, mois = FS_MATCH.joueursDuMois(R0.map(r => ({ j: r.j, L: r.L.map(z => ({ k: z[0], n: z[1], min: z[5] - z[4] })) })));
  for (const x of mesRecrues()) {
    const rA = (G.recA || {})[x.J.uid], R = R0.filter(r => !rA || r.n > rA.n); // arrivé en cours de saison : seulement les matchs depuis
    let m = 0, mn = 0, nt = 0, eq = 0, b = 0, pd = 0;
    for (const r of R) { const l = joueDans(x, r); if (!l) continue; m++; mn += l.mn || 0; nt += l.note; eq += noteEquipe(r) || 0; b += l.buts; pd += l.pd; }
    out[x.J.uid] = [m, mn, m ? Math.round(nt / m * 10) / 10 : null, m ? Math.round(eq / m * 10) / 10 : null, mois['u' + x.J.uid] || 0, b, pd, R.length];
  }
  (G.statsRec = G.statsRec || {})[G.saison] = out;
  for (const k of Object.keys(G.statsRec)) if (+k < G.saison - 4) delete G.statsRec[k];
}
function recrueSaison(D, J, a, hor, role) {
  const pari = hor === 'pari', age = J.age + a;
  if (a > 1 && (pari ? age > 24 : a > 2)) return null;
  const nv = niveauApres(J, a), n0 = a > 1 ? niveauApres(J, a - 1) : J.niveau, prog = nv - n0;
  const x = { J, nv, ans: a, club: G.club.court, cote: coteApres(J, nv, a), role: role(nv, D) };
  if (a > 1) x.ta = tt('scout.revueCalc_ta.saison_n_chez_nous', { n: a, x: pari ? tt('scout.VUES_HOR.pari_sur_avenir') : tt('commun.VUES_HOR.renfort_immediat') });
  // 19/12 (lot C) : ses points viennent de SA saison (temps de jeu, note face à l'équipe, joueur du mois, progression pour un pari),
  // jamais des résultats de l'équipe
  const st = (G.statsRec || {})[(D.saison || G.saison) + a - 1], v = st && st[J.uid];
  if (v && v[7]) {
    const [m, mn, moy, eq, mois, b, pd, nM] = v, part = mn / (nM * 90);
    let pts = part >= 0.6 ? 1 : part < (pari ? 0.1 : 0.2) ? -1 : 0;
    if (m >= 5 && moy != null && eq != null) pts += moy - eq >= 0.3 ? 1 : moy - eq <= -0.4 ? -1 : 0;
    if (mois) pts += 1;
    if (pari) pts += prog >= 2 ? 1 : prog <= -2 ? -1 : 0;
    x.pts = clamp(pts, -2, 3); x.st = { m, pct: Math.round(part * 100), moy, eq, mois, b, pd };
    x.txt = tt('scout.recrue_saison', { m, pct: x.st.pct, moy: m ? FS_COM.noteTxt(moy) : '–', eq: eq != null ? FS_COM.noteTxt(eq) : '–' }) + (mois ? ' · ' + tt('scout.recrue_mois', { n: mois }) : '');
    return x;
  }
  if (pari) { x.pts = prog >= 3 ? 2 : prog >= 1 ? 1 : prog <= -2 ? -1 : 0; x.txt = tt(prog >= 3 ? 'scout.revueCalc_txt.pari_explose' : prog >= 1 ? 'scout.revueCalc_txt.pari_progresse' : prog <= -2 ? 'scout.revueCalc_txt.pari_recule' : 'scout.revueCalc_txt.pari_stagne', { cap: cap(role(nv, D)) }); }
  else { x.pts = nv >= D.T ? 2 : nv >= D.R ? 0 : a > 1 ? -1 : -2; x.txt = tt('scout.revueCalc_txt.chez_nous', { cap: cap(role(nv, D)) }); }
  return x;
}
function nouvelleSaison() {
  // 14/12 : les joueurs gardés (et les rapports prêts) passent l'été avec moi
  const gardes = G.dossiers.filter(D => (D.dem.perso || D.prochaine) && (D.statut === 'ouvert' || D.statut === 'attente' || D.statut === 'nouveau' || D.attendu));
  G.anciens.push(...G.dossiers.filter(D => !gardes.includes(D))); G.sigAnciens.push(...G.sig.map(x => ({ ...x, saison: G.saison })));
  const depart = departCoach();
  appliquerMonde();
  G.saison++; G.d = 0; G.euros = 0; G.dossiers = gardes; G.fait = {}; G.sig = []; G.carr = 0; G.sigFait = 0; G.sigL = []; G.acc = {}; G.accVu = {}; G.flash = []; G.majEff = [];
  for (const D of gardes) for (const u of D.actifs) ALLP[u].age++;
  // l'effectif bouge un peu ; un titulaire s'en va
  for (const p of POSTES) { const [T, Rr] = G.eff[p]; G.eff[p] = [R(T + gauss() * 1.2), R(Rr + gauss() * 1.2)]; if (G.eff[p][1] >= G.eff[p][0]) G.eff[p][1] = G.eff[p][0] - 2; }
  const p0 = pick(postesClub().filter(p => !Object.entries(G.xi || {}).some(([k, v]) => k.replace(/\d/, '') === p && mesRecrues().some(x => x.J.nom === v)))) || pick(POSTES); G.eff[p0][0] = Math.max(G.eff[p0][1] + 2, G.eff[p0][0] - 6); G.majEff.push(tt('scout.nouvelleSaison.titulaire_parti_poste_pourvoir', { cap: cap(NOMPOSTE[p0]), etT: etT(G.eff[p0][0]) }));
  for (const k of Object.keys(G.xi || {})) if (k.replace(/\d/, '') === p0 && !mesRecrues().some(x => x.J.nom === G.xi[k])) delete G.xi[k];
  // 15/12 : des recrues partent (vendues, poussées dehors, fin de carrière) ; l'objectif de la saison est refait
  G.majEff.push(...departsRecrues()); G.obj = null;
  const avant = G.conf;
  const out = revueCalc(G.saison - 1, 1, true);
  G.revues[G.saison] = { out, maj: G.majEff, avant, apres: G.conf, ans: 1 };
  G.c0 = G.conf;
  // 18/12 : les demandes d'été reçues en fin de saison passent dans la nouvelle saison
  for (const D of gardes) if (D.prochaine) { D.prochaine = 0; D.avance = 1; D.arr = 0; D.ech -= 364; D.dem.ech = D.ech; if (D.attendu) D.rapD = 0; if (D.course && !D.course.fini) D.course.d = 6 + Math.floor(rnd() * 7); }
  G.demandes = G.demEte || []; if (depart) changerCoach(depart);
  G.demandes = [...G.demandes, ...genDemandes(G.demEte ? { part: 'reste' } : {})]; G.demEte = null;
  ecran('revue', G.saison);
}
/* ---------- le monde du scout : la vraie division de ton club ---------- */
// un club choisi dans le monde entier : il devient le club de la carrière
function clubScout(p) { BLASON[p.id] = p.bl; return { ...p, prestR: Math.min(0.95, p.prestige + 0.05) }; }
const FM = () => window.FS_MONDE;
function mondeAvance(jour) { if (G.monde && G.lgC && !G.mondeBilan) forcerClub(); if (G.monde && G.lgC && !G.mondeBilan) FM().jouer(G.monde, Math.min(1, (jour == null ? G.d : jour) / FIN), null); }
function rangClub() { if (!G.monde || !G.lgC || G.lgC.startsWith('res-') || !(G.monde.saisons[G.lgC] && G.monde.saisons[G.lgC].j)) return 0; /* pas de classement avant la première journée */ return FM().classement(G.monde, G.lgC).findIndex(x => x.nom === G.club.nom) + 1; }
function ficheClassement(lg0) {
  if (!G.monde) return;
  const W = G.monde, lg = lg0 || (G.lgC && !G.lgC.startsWith('res-') ? G.lgC : 'L1'), L = FM().LIGUES[lg];
  const fin = G.mondeBilan && G.mondeBilan.classements[lg];
  const T = fin ? fin.map(([nom, pts, d]) => ({ nom, pts, j: (fin.length - 1) * 2, bp: d, bc: 0 })) : FM().classement(W, lg), n = T.length;
  const Z = FS_COM.zonesDe(lg, n), zone = i => Z[i] ? 'z-' + Z[i] : '';
  $('ov').innerHTML = `<div class="ov" id="clov"><div class="modal"><p class="kick" style="margin:0">${tt('scout.ficheClassement_innerHTM.saison', { x: esc(G.mondeBilan ? G.mondeBilan.lab : FM().annee(W)) })}</p><h2 style="margin-top:2px">${esc(L.nom)}</h2>
    <div class="row wrap" style="gap:6px;margin:6px 0 6px">${FM().PAYS.map(([p, nm]) => `<button class="chip" data-lgc="${FM().ORDRE.find(k => FM().LIGUES[k].pays === p)}" style="min-height:34px;padding:4px 10px;font-size:13px;${p === L.pays ? 'background:var(--green);color:#102a1f' : ''}">${esc(nm)}</button>`).join('')}</div>
    <div class="row wrap" style="gap:6px;margin:0 0 10px">${FM().ORDRE.filter(k => FM().LIGUES[k].pays === L.pays).map(k => `<button class="chip" data-lgc="${k}" style="min-height:34px;padding:4px 10px;font-size:13px;${k === lg ? 'background:var(--amber,#e9b44c);color:#102a1f' : ''}">${esc(FM().LIGUES[k].nom)}</button>`).join('')}</div>
    <div class="panel scroll"><table><tr><th>#</th><th>${tt('commun.th_club')}</th><th class="n">${tt('commun.th_j')}</th><th class="n">${tt('commun.ficheClassement_innerHTM.diff')}</th><th class="n">${tt('commun.ficheClassement_innerHTM.pts')}</th></tr>
    ${(fin || W.saisons[lg].j ? T : T.slice().sort((a, b) => a.nom.localeCompare(b.nom))).map((t, i) => `<tr class="${fin || W.saisons[lg].j ? zone(i) : ''}" style="${t.nom === G.club.nom ? 'color:var(--green);font-weight:800' : ''}"><td>${fin || W.saisons[lg].j ? i + 1 : '–'}</td><td>${esc(t.nom)}</td><td class="n">${t.j}</td><td class="n">${t.bp - t.bc > 0 ? '+' : ''}${t.bp - t.bc}</td><td class="n">${t.pts}</td></tr>`).join('')}</table>
    ${FS_COM.legendeZones(Z)}</div>
    ${fin ? '' : `<h2 class="cmsh">${tt('club.buteurs_titre')}</h2>${FS_COM.buteursHtml(W, lg, butO())}`}
    <button class="btn" id="clok" style="margin-top:10px">${tt('commun.debug_innerHTML.fermer')}</button></div></div>`;
  $('clok').onclick = () => { $('ov').innerHTML = ''; };
  $('clov').onclick = e => { if (e.target.id === 'clov') $('ov').innerHTML = ''; };
  document.querySelectorAll('#ov [data-lgc]').forEach(b => { b.onclick = () => ficheClassement(b.dataset.lgc); });
}
// la fin de saison du monde, une seule fois : montées, descentes, champions
// 19/12 : avant le bilan, la fête (titre, coupe, montée) ou le coup dur (descente), une fois par saison
function finOuFete() { if (G.feteVu !== G.saison) { G.feteVu = G.saison; const L = FS_COM.fete(mondeFinScout(), G.club.nom); if (L.length) return ecran('fete', L); } return ecran('finSaison'); }
function mondeFinScout() {
  if (!G.monde || G.mondeBilan) return G.mondeBilan || null;
  forcerClub(); statsRecrues(); G.mondeBilan = FM().finSaison(G.monde);
  for (const k in LIGUES) if (FM().LIGUES[k]) LIGUES[k].clubs = FM().clubsDe(G.monde, k).filter(c => !c.B).map(c => c.nom); for (const k in CAL) delete CAL[k];
  return G.mondeBilan;
}
function blocMondeScout() {
  const b = mondeFinScout(); if (!b || !G.lgC) return '';
  const nom = G.club.nom, m = b.montees.find(x => x.nom === nom), d = b.descentes.find(x => x.nom === nom), br = b.barrages.find(x => x.haut === nom || x.bas === nom);
  const rg = b.classements[G.lgC] ? b.classements[G.lgC].findIndex(x => x[0] === nom) + 1 : 0;
  return `${SH(tt('scout.blocMondeScout.club'))}<div class="panel ${m ? 'on' : ''}"><b>${m ? tt('scout.blocMondeScout.monte', { court: esc(G.club.court), vers: esc(m.vers) }) : d ? tt('scout.blocMondeScout.descend', { court: esc(G.club.court), vers: esc(d.vers) }) : tt('scout.blocMondeScout.reste', { court: esc(G.club.court), nomDiv: esc(FM().nomDiv(G.lgC)) })}</b>
    <p class="mini" style="margin:4px 0 0">${rg ? `${tt('scout.blocMondeScout.championnat', { ieme: ieme(rg) })} ` : ''}${m ? tt('scout.blocMondeScout.club_grandit_plus_argent') : d ? tt('scout.blocMondeScout.moins_argent_pour_recruter') : ''}${br ? ` ${tt('commun.blocMondeScout.barrage_emporte', { haut: esc(br.haut), bas: esc(br.bas), score: esc(br.score), gagnant: esc(br.gagnant) })}` : ''}</p>
    ${G.obj && G.obj.o && rg ? `<p class="mini" style="margin:4px 0 0">${tt(rg <= G.obj.o ? 'club.obj_atteint' : 'club.obj_manque', { obj: objTexte(G.obj) })}</p>` : ''}
    <button class="link" data-clas="1">${tt('scout.blocMondeScout.classements')}</button></div>`;
}
// la saison suivante : le club change de division s'il est monté ou descendu
// 17/12 (lot B) : le rappel « À suivre » (code commun FS_COM) : le temps en mois depuis le début au club, et la fiche du rappel venu
const moisS = () => ((G.saison || 1) - 1) * 12 + Math.floor((G.d || 0) / 30.4);
function voirRappel(id) {
  const r = FS_COM.rapDe(G.rappels, id); if (!r) return;
  FS_COM.rapEvol(r, rnd, gauss, G.monde && G.lgC && !G.lgC.startsWith('res-') ? FM().clubsDe(G.monde, G.lgC).map(c => c.nom) : []);
  $('ov').innerHTML = `<div class="ov" id="ovb"><div class="modal">${FS_COM.rapHtml(r, mv)}<div class="row duo" style="margin-top:12px"><button class="btn sec" id="rpe">${tt('hist.rap.encore')}</button><button class="btn" id="rpo">${tt('hist.rap.ok')}</button></div></div></div>`;
  $('rpo').onclick = () => { r.fait = true; $('ov').innerHTML = ''; refaire(); };
  $('rpe').onclick = () => { Object.assign(r.J, { club: r.ev.club, val: r.ev.val, age: r.ev.age }); r.du = moisS(); r.m = 6; r.ev = null; $('ov').innerHTML = ''; refaire(); };
}
function appliquerMonde() {
  const b = G.mondeBilan; if (!b) return;
  const nom = G.club.nom, m = b.montees.find(x => x.nom === nom), d = b.descentes.find(x => x.nom === nom), c = FM().club(G.monde, nom);
  G.mondeBilan = null;
  // 17/12 (lot B) : le budget suit chaque été les revenus du club (rayonnement au mérite, parachute en cas de descente)
  if (c && c.rev) G.club = { ...G.club, maxT: Math.max(0.2, Math.round(c.rev * 2) / 10) };
  if (!c || (!m && !d)) return;
  G.lgC = c.lg;
  const feed = G.club.feed.map(f => f.slice());
  if (m && !c.lg.startsWith('res-') && !feed.some(f => f[0] === c.lg)) feed.push([c.lg, 0.35]);
  if (d && feed.length > 1) { const i = feed.findIndex(f => FM().ORDRE.indexOf(f[0]) < FM().ORDRE.indexOf(c.lg) && FM().LIGUES[f[0]].pays === FM().LIGUES[c.lg.replace('res-', '')].pays); if (i >= 0 && feed.length > 2) feed.splice(i, 1); }
  G.club = { ...G.club, div: FM().nomDiv(c.lg), T0: G.club.T0 + (m ? 4 : -4), feed };
}
/* ---------- 15/12 : ton club (onglet Club) ----------
   Tes recrues entrent vraiment dans l'équipe : la force du club dans le monde vient de son effectif (G.eff), qui change quand
   le club signe un joueur sur ton rapport. L'objectif est fixé chaque été selon cette force, dans la vraie division.
   La forme (commune avec le DS), le dernier match avec tes recrues en avant, leurs débuts, leurs départs (plus-value ou non). */
const CAL_F = 2.3; // calage : un effectif « normal » vaut à peu près la force que le monde donne au club
const niveauXI = k => { const p = k.replace(/\d/, ''); if (p === 'GB') return G.club.T0 || G.eff.DC[0]; const [T, Rr] = G.eff[p]; return /\d$/.test(k) ? R((T + Rr) / 2) : T; };
const forceScout = () => Math.round((placesXI().reduce((a, k) => a + niveauXI(k), 0) / 11 + CAL_F) * 10) / 10;
function forcerClub() {
  if (!G || !G.monde) return;
  G.monde.suivi = G.club.nom;
  FM().hooks[G.club.nom] = equipeScout;
  const c = FM().club(G.monde, G.club.nom); if (c && c.E) c.f = forceScout();
}
// la place attendue : combien de clubs de la division sont plus forts que le nôtre
function placeAttendue() {
  const W = G.monde, c = W && FM().club(W, G.club.nom); if (!c || c.lg.startsWith('res-') || !FM().LIGUES[c.lg]) return null;
  const f = forceScout(), L = FM().clubsDe(W, c.lg).filter(x => x.nom !== G.club.nom);
  return { place: 1 + L.filter(x => x.f > f).length, n: L.length + 1, desc: FM().LIGUES[c.lg].desc, lg: c.lg };
}
function objectifSaison() {
  if (!G.obj || G.obj.s !== G.saison) { const p = placeAttendue(); G.obj = p ? { s: G.saison, n: p.n, desc: p.desc, o: FS_COM.objectifClub(p.place, p.n, p.desc, G.club.nom), ray: FS_COM.rayonDe(G.monde, G.club.nom) } : { s: G.saison }; }
  return G.obj;
}
const objTexte = ob => ob && ob.o ? FS_COM.objectifDe(ob.o, ob.n, ob.desc) : '—';
// mes recrues encore au club : les joueurs signés sur mes rapports, et les plans B
function mesRecrues() {
  if (!G) return [];
  const L = [], vus = new Set();
  for (const D of (G.anciens || []).concat(G.dossiers || [])) {
    if (D.statut !== 'rendu') continue;
    if (D.signe === 'nous' && !vus.has(D.k.uid)) { vus.add(D.k.uid); L.push({ J: D.k, D, prix: D.prix || 0, s: D.saison || G.saison }); }
    if (D.planB != null && ALLP[D.planB] && !vus.has(D.planB)) { vus.add(D.planB); L.push({ J: ALLP[D.planB], D, prix: D.prixB || 0, s: D.saison || G.saison }); }
    if (D.signe2 != null && ALLP[D.signe2] && !vus.has(D.signe2)) { vus.add(D.signe2); L.push({ J: ALLP[D.signe2], D, prix: D.prix2 || 0, s: D.saison || G.saison }); }
  }
  return L.filter(x => !(G.partis || {})[x.J.uid] && !arriveeDe(x.J.uid)); // un joueur signé en avance n'est pas encore là
}
// 17/12 : une recrue (même partie du club depuis) retrouvée par son numéro, pour sa fiche
function recrueDe(u) {
  for (const D of (G.anciens || []).concat(G.dossiers || [])) {
    if (D.statut !== 'rendu') continue;
    if (D.signe === 'nous' && D.k.uid === u) return { J: D.k, D, prix: D.prix || (D.sig && D.sig.prix) || 0, s: D.saison || G.saison };
    if (D.planB === u && ALLP[u]) return { J: ALLP[u], D, prix: D.prixB || 0, s: D.saison || G.saison };
    if (D.signe2 === u && ALLP[u]) return { J: ALLP[u], D, prix: D.prix2 || 0, s: D.saison || G.saison };
  }
  return null;
}
const nivRecrue = x => G.saison > x.s ? niveauApres(x.J, G.saison - x.s) : x.J.niveau;
// un joueur que le club vient de signer : il entre dans l'effectif tout de suite (titulaire ou remplaçant selon son niveau)
// 23/12 : recruté pour un de ses autres postes, il joue là où le club l'attend (J.posteC)
const posteRec = J => placeClub(J.posteC || J.poste);
function arriveeRecrue(J, D) {
  if (!G || !J) return;
  if (D && !D.attendu && !D.dem.joker && !fenetre(G.d)) return promettreArrivee(J, D);
  if (D && D.attendu) return void (G.arrivees.some(x => x.u === J.uid) || G.arrivees.push({ ...G.arrivees.find(x => x.id === D.id), u: J.uid }));
  if (D && D.dem.poste !== J.poste && FS_COM.joueA(J, D.dem.poste)) J.posteC = D.dem.poste;
  G.majEff = G.majEff || [];
  majEffectif(posteRec(J), J.niveau, J);
  (G.recA = G.recA || {})[J.uid] = { n: (G.monde && G.monde.resN) || 0, s: G.saison };
}
// les matchs de la saison en cours (championnat)
const resSaison = () => G.monde ? (G.monde.res || []).filter(r => r.an === G.monde.annee && r.lg === G.lgC) : [];
const semRes = r => G.saison * 60 + Math.floor(r.j * (FIN / 7) / Math.max(1, (G.monde.saisons[r.lg] || {}).nbJ || 34));
const semF = () => G.saison * 60 + sem(G.d);
// 23/12 : les autres postes sont publics (anciennes parties : le seul qu'on avait tiré) ; celui d'une pépite mal placée reste caché tant qu'on ne l'a pas appris
FS_COM.carteJoueur.scout.postes2 = J => {
  if (!J || !J.poste || J.poste === 'G' || J.poste === 'GB') return [];
  if (!J.postes2) { const cache = J.pep && J.pep.masque === 'poste'; J.postes2 = J.poste2 && !cache ? [J.poste2] : []; if (cache) J.p2Cache = J.poste2; }
  return J.p2Su && J.p2Cache && !J.postes2.includes(J.p2Cache) ? [J.p2Cache, ...J.postes2] : J.postes2;
};
FS_COM.carteJoueur.scout.forme = J => G && J && J.uid != null && J.niveau != null ? FS_COM.forme('s' + J.uid, semF()) : null;
/* 19/12 (lot C) : ton club joue chaque match avec le moteur commun (js/moteur.js) et une vraie équipe : le onze type (G.xi), un banc
   (un remplaçant par poste, G.bancN) et tes recrues, à leur vraie place. L'entraîneur fait tourner et fait ses 5 changements.
   Chaque joueur qui a joué est noté : la moyenne de l'équipe est la vraie moyenne, comme pour le DS. */
const bancP = () => [...new Set(FS_COM.SYSTEMES[sysClub()].concat('MOC'))];
// après un match de ton club : la fatigue de chacun (par sa clé de match)
equipeScout.apres = (W, L, jour) => {
  if (!G || W !== G.monde || !L || jour == null) return;
  const F = G.fatE && G.fatE.s === G.saison ? G.fatE : { s: G.saison, j: 0, f: {} }, n = Math.max(2.5, jour - F.j), f = {};
  for (const k in F.f) { const v = R(FS_MATCH.fatRepos(F.f[k], n)); if (v > 2) f[k] = v; }
  for (const x of L) f[x.k] = R(FS_MATCH.fatMatch(FS_MATCH.fatRepos(F.f[x.k], n), x.min, x.p));
  G.fatE = { s: G.saison, j: Math.max(jour, F.j), f };
};
function equipeScout(W, o = {}) {
  if (!G || !G.monde || W !== G.monde || !G.eff || !G.eff.DC) return null;
  const slots = slotsXI(), miens = mesRecrues(), parNom = new Map(miens.map(x => [x.J.nom, x])), n = (G.monde.resN || 0) + 1;
  const N = NATS[G.club.pays] || NATS.fr, BN = G.bancN = G.bancN || {};
  const rec = (x, p) => ({ k: 'u' + x.J.uid, p, p2: (x.J.poste2 && x.J.p2Cache ? [x.J.poste2] : []).concat(FS_COM.carteJoueur.scout.postes2(x.J)), niv: nivRecrue(x) + CAL_F, fin: x.J.v && x.J.v.fin, pas: x.J.v && x.J.v.pas, end: x.J.v && x.J.v.end, irr: x.J.traits.includes(tt('scout.TRAITS_Irrgulier.irregulier')), forme: FS_COM.forme('s' + x.J.uid, semF()) });
  const absent = x => x.J.traits.includes(tt('commun.TRAITS_Fragile.fragile')) && FS_COM.hashF('m', x.J.uid, n) < 0.1;
  const J = slots.map(sl => { const p = sl.k === 'GB' ? 'G' : sl.k.replace(/\d/, ''), x = parNom.get(G.xi[sl.k]); return x && !absent(x) ? rec(x, x.J.poste === 'GB' ? 'G' : p) : { k: 'x' + sl.k, p, p2: FS_MATCH.postes2(G.xi[sl.k], p), niv: sl.niv + CAL_F, abs: x || absentXI(G.xi[sl.k]) ? 1 : 0 }; });
  const dans = new Set(J.map(x => x.k)), B = [];
  for (const p of bancP()) { while (!BN[p] || Object.values(G.xi || {}).includes(BN[p])) BN[p] = `${pick(N.pre)} ${pick(N.nom)}`; B.push({ k: 'b' + p, p, p2: FS_MATCH.postes2(BN[p], p), niv: (p === 'G' ? (G.club.T0 || G.eff.DC[0]) - 5 : G.eff[p][1]) + CAL_F }); }
  for (const x of miens) {
    if (dans.has('u' + x.J.uid) || absent(x) || x.J.uid == null) continue;
    const p = x.J.poste === 'GB' ? 'G' : posteRec(x.J), r = rec(x, p), i = B.findIndex(y => y.k === 'b' + p);
    // ta recrue EST le remplaçant de son poste quand elle vaut à peu près le remplaçant
    if (i >= 0 && r.niv >= B[i].niv - 0.5) B[i] = r; else B.push(r);
  }
  // la fatigue et la rotation : la même règle pour tous, DS compris (js/moteur.js)
  const F = o.jour != null && G.fatE && G.fatE.s === G.saison ? G.fatE : null;
  for (const x of J.concat(B)) x.fat = F ? FS_MATCH.fatRepos(F.f[x.k], Math.max(2.5, o.jour - F.j)) : 0;
  for (const [i, y] of FS_MATCH.tourner(J, B, rnd)) { const t = J[i]; B.splice(B.findIndex(z => z.k === y.k), 1); if (!t.abs) B.push({ ...t, p: t.p0 || t.p }); J[i] = FS_MATCH.placer(y, t.p); }
  B.sort((a, b) => (b.k[0] === 'u') - (a.k[0] === 'u') || b.niv - a.niv);
  return { nom: G.club.nom, style: coachClub().pr, J, B: B.slice(0, 9), ch: 5 };
}
// pour la liste des buteurs : le nom d'un joueur (de ton club ou du monde) et son club
const butO = () => ({ nous: G.club.nom, nom: (k, j) => nomCle(k) || (j ? FS_COM.nomMonde(j[0], j[5], NATS) : null), club: k => nomCle(k) ? G.club.nom : null });
// le nom d'un joueur de ton club par sa clé de match (u = recrue, x = onze type, b = banc)
function nomCle(k) {
  k = String(k);
  if (k[0] === 'u') { const x = recrueDe(+k.slice(1)); return x ? x.J.nom : '?'; }
  if (k[0] === 'x') return (G.xi || {})[k.slice(1)] || '?';
  if (k[0] === 'b') return (G.bancN || {})[k.slice(1)] || '?';
  return null;
}
const WBUT = { BU: 5, AD: 2.5, AG: 2.5, MOC: 2.5, MD: 1.6, MG: 1.6, MC: 1, DC: 0.5, DD: 0.4, DG: 0.4 }, WPD = { MOC: 4, AD: 3, AG: 3, MD: 2.6, MG: 2.6, MC: 2, BU: 1.5, DD: 1.2, DG: 1.2, DC: 0.3 };
// une recrue dans un match : a-t-elle joué (titulaire, entrée en jeu, blessée), ses buts, ses passes, sa note
function joueDans(x, r) {
  const J = x.J, rA = (G.recA || {})[J.uid];
  if (rA && r.n <= rA.n) return null;
  if (!rA && x.s === G.saison) return null;
  // 19/12 (lot C) : le match a été joué par le moteur avec ta recrue dedans : on lit ce qu'elle a vraiment fait
  if (r.L) { const z = r.L.find(y => y[0] === 'u' + J.uid); if (!z || z[1] == null) return null; return { J, note: z[1], buts: z[2], pd: z[3], entre: z[4] > 0, min: z[4], mn: z[5] - z[4], forme: FS_COM.forme('s' + J.uid, semRes(r)) }; }
  const p = posteRec(J), tit = Object.entries(G.xi || {}).some(([k, v]) => k.replace(/\d/, '') === p && v === J.nom), niv = nivRecrue(x), h = FS_COM.hashF('m', J.uid, r.n);
  if (J.traits.includes(tt('commun.TRAITS_Fragile.fragile')) && h < 0.1) return null;
  if (!tit && (niv < G.eff[p][1] - 0.5 || h > 0.45)) return null;
  const k = tit ? 1 : 0.35, ref = forceScout() - CAL_F, fac = clamp(niv / Math.max(40, ref), 0.8, 1.25);
  let buts = 0, pd = 0;
  for (let i = 0; i < r.bp; i++) { if (FS_COM.hashF('b', J.uid, r.n, i) < WBUT[p] / 16 * k * fac) buts++; else if (FS_COM.hashF('p', J.uid, r.n, i) < WPD[p] / 18 * k * fac) pd++; }
  const forme = FS_COM.forme('s' + J.uid, semRes(r));
  const note = FS_COM.noteMatch({ niv, ref, diff: r.bp - r.bc, forme, irr: J.traits.includes(tt('scout.TRAITS_Irrgulier.irregulier')), h: FS_COM.hashF('n', J.uid, r.n), buts, pd });
  return { J, note, buts, pd, entre: !tit, min: tit ? 0 : 46 + Math.floor(FS_COM.hashF('min', J.uid, r.n) * 40), forme };
}
// la note moyenne de toute l'équipe sur un match (repère pour juger l'apport d'une recrue)
const noteEquipe = r => r.L ? FS_MATCH.moyEquipe(r.L.map(z => ({ n: z[1] }))) : Math.round(clamp(6 + (r.bp - r.bc) * 0.35 + (FS_COM.hashF('eq', r.n) - 0.5) * 0.5, 4.5, 8) * 10) / 10;
const noteEquipeSaison = () => { const R = resSaison(); return R.length ? Math.round(R.reduce((t, r) => t + noteEquipe(r), 0) / R.length * 10) / 10 : null; };
// la carte d'un match pour l'onglet Club : le score, tes recrues qui ont joué (et leurs débuts)
function matchCarte(r) {
  const L = mesRecrues().map(x => { const l = joueDans(x, r); if (l) { const a = (G.recA || {})[x.J.uid]; l.premier = !!(a && a.deb === r.n); } return l; }).filter(Boolean).sort((a, b) => b.note - a.note);
  return FS_COM.carteMatch({ nousNom: G.club.nom, advNom: r.adv, nous: G.club.court, adv: window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(r.adv) : r.adv, dom: r.dom, bp: r.bp, bc: r.bc, lab: tt('club.journee', { j: r.j, lieu: tt(r.dom ? 'club.dom' : 'club.ext') }), derby: FS_COM.estDerby(G.club.nom, r.adv), lignes: L, eq: noteEquipe(r), pos: r.pos, ti: r.ti, vide: mesRecrues().length ? tt('club.aucune_recrue_match') : tt('club.pas_encore_recrue') });
}
// les temps forts du dernier match : 4 au plus, seulement tes recrues qui ont compté (but, passe, grand match, soirée ratée)
function tempsForts(r, U) {
  const M = [], pk = (k, ...h) => { const L = tt.l('club.tf.' + k); return L[Math.floor(FS_COM.hashF(...h) * L.length)]; };
  for (const x of mesRecrues()) { if (U && !U.includes(x.J.uid)) continue; const l = joueDans(x, r); if (!l) continue; const u = x.J.uid, mn = h => l.entre ? l.min + 1 + Math.floor(h * (89 - l.min)) : 3 + Math.floor(h * 88);
    for (let i = 0; i < l.buts; i++) M.push({ J: x.J, k: 'but', p: 3, min: mn(FS_COM.hashF('mb', u, r.n, i)) });
    for (let i = 0; i < l.pd; i++) M.push({ J: x.J, k: 'pd', p: 2, min: mn(FS_COM.hashF('mp', u, r.n, i)) });
    if (!l.buts && !l.pd) M.push({ J: x.J, k: l.note >= 7 ? 'top' : l.note <= 5 ? 'rate' : 'moyen', p: l.note >= 7 || l.note <= 5 ? 1 : 0, min: mn(FS_COM.hashF('mt', u, r.n)) }); }
  return M.sort((a, b) => b.p - a.p).slice(0, 4).sort((a, b) => a.min - b.min).map(m => ({ ...m, t: pk(m.k, m.k, m.J.uid, r.n, m.min) }));
}
// les débuts d'une recrue : son premier match, vécu à part (une seule fois)
function debutsDus() {
  if (!G.recA) return null;
  const res = resSaison(), L = [];
  let r0 = null;
  for (const x of mesRecrues()) {
    const a = G.recA[x.J.uid]; if (!a || a.deb) continue;
    const r = res.find(r => r.n > a.n && joueDans(x, r)); if (!r) continue;
    if (!r0 || r.n < r0.n) { r0 = r; L.length = 0; }
    if (r.n === r0.n) L.push(x);
  }
  return r0 ? { L, r: r0 } : null;
}
// le bilan d'une recrue sur la saison : matchs, buts, passes, note moyenne
// un joueur du club par sa clé : une recrue (u12) ou un joueur de l'équipe type ou du banc (son nom)
function joueurDuClub(k) {
  const u = typeof k === 'number' ? k : /^u\d+$/.test(k) ? +k.slice(1) : null;
  if (u != null) return recrueDe(u);
  const nom = String(k).replace(/^f/, ''), y = joueursClub().find(z => !z.x && z.J.id === 'f' + nom);
  return y ? { J: y.J, p: y.p, niv: y.niv, cle: y.cle } : null;
}
// ce qu'un joueur du club a fait dans un match (recrue ou non)
function matchDuJoueur(x, r) {
  if (x.D) return joueDans(x, r);
  if (!r.L || r.n <= ((G.xiN || {})[x.J.prenom + ' ' + x.J.nom] || 0)) return null;
  const z = r.L.find(y => y[0] === x.cle); if (!z || z[1] == null) return null;
  return { J: x.J, note: z[1], buts: z[2], pd: z[3], entre: z[4] > 0, min: z[4], mn: z[5] - z[4] };
}
// ses saisons au club, l'une après l'autre : [{ s, m, mn, n (matchs du club), b, pd, note, eq (note moyenne de l'équipe) }]
function saisonsRecrue(x) {
  const V = [], parti = x.D && (G.partis || {})[x.J.uid];
  if (x.D) for (let sn = x.s; sn < G.saison; sn++) { const v = ((G.statsRec || {})[sn] || {})[x.J.uid]; if (v) V.push({ s: sn, m: v[0], mn: v[1], note: v[2], eq: v[3], b: v[5], pd: v[6], n: v[7] }); }
  if (parti) return V;
  const rA = x.D && (G.recA || {})[x.J.uid], R = resSaison().filter(r => !rA || r.n > rA.n), c = { s: G.saison, m: 0, mn: 0, n: R.length, b: 0, pd: 0, note: null, eq: null };
  let nt = 0, eq = 0;
  for (const r of R) { eq += noteEquipe(r); const l = matchDuJoueur(x, r); if (l) { c.m++; c.mn += l.mn != null ? l.mn : l.entre ? 90 - l.min : 90; c.b += l.buts; c.pd += l.pd; nt += l.note; } }
  if (c.m) c.note = Math.round(nt / c.m * 10) / 10; if (c.n) c.eq = Math.round(eq / c.n * 10) / 10;
  return V.concat(c);
}
const carteDe = (x, fiche) => { const niv = x.D ? nivRecrue(x) : x.niv, parti = x.D && (G.partis || {})[x.J.uid];
  return FS_COM.carteJoueur(x.J, { cl: fiche ? 'l on' : 'on', est: [niv, niv], poste: x.p, profil: null, club: parti ? x.J.club : G.club.nom, div: '', tuiles: false, prix: { v: valClub(x.D ? { J: x.J, x, niv } : x) } }); };
const depuisRecrue = x => FS_COM.depuisHtml(saisonsRecrue(x), { recrue: !!x.D, arr: x.D ? [x.J.niveau, nivRecrue(x)] : null });
function saisonRecrue(x) {
  let m = 0, b = 0, pd = 0, nt = 0;
  for (const r of resSaison()) { const l = joueDans(x, r); if (l) { m++; b += l.buts; pd += l.pd; nt += l.note; } }
  return { m, b, pd, moy: m ? Math.round(nt / m * 10) / 10 : null };
}
// l'été : certaines recrues s'en vont (vendues plus haut, poussées dehors, ou fin de carrière) ; le club fait une plus-value ou non
function departsRecrues() {
  const out = [];
  G.partis = G.partis || {}; G.departs = G.departs || [];
  for (const x of mesRecrues()) {
    const J = x.J, a = G.saison - x.s; if (a < 1) continue;
    const nv = niveauApres(J, a), age = J.age + a, [T, Rr] = G.eff[posteRec(J)] || [70, 60], h = rnd();
    let cas = null;
    if (age >= 34 && h < 0.6) cas = 'retraite';
    else if (nv >= T + 3 && h < 0.25 + 0.1 * a) cas = 'haut';
    else if (nv < Rr && h < 0.35) cas = 'bas';
    if (!cas) continue;
    const Lc = LIGUES[G.lgC] || null;
    const vers = cas === 'retraite' ? null : (() => { const ks = Object.keys(LIGUES).filter(k => LIGUES[k].clubs.length && (cas === 'haut' ? LIGUES[k].niv > (Lc ? Lc.niv : 60) : LIGUES[k].niv <= (Lc ? Lc.niv : 60))); const k = ks.length ? ks[H(J.uid, a) % ks.length] : null; const cl = k ? LIGUES[k].clubs.filter(c => c !== G.club.nom) : []; return cl.length ? cl[H(J.uid, 7) % cl.length] : null; })();
    const prix = cas === 'retraite' ? 0 : Math.round(FM().valeur(nv, age, Math.max(J.pot, nv)) * (cas === 'haut' ? 1.1 + rnd() * 0.6 : 0.5 + rnd() * 0.3) * 20) / 20;
    const dep = { u: J.uid, nom: J.nom, poste: J.poste, saison: G.saison, cas, vers, prix, achat: x.prix || 0 };
    G.partis[J.uid] = dep; G.departs.unshift(dep); if (G.departs.length > 30) G.departs.pop();
    for (const k of Object.keys(G.xi || {})) if (k.replace(/\d/, '') === posteRec(J) && G.xi[k] === J.nom) { delete G.xi[k]; G.eff[posteRec(J)] = [Rr, R(Rr - 3)]; }
    const pv = Math.round((prix - dep.achat) * 100) / 100;
    if (cas !== 'retraite' && pv > Math.max(0.1, dep.achat * 0.2)) conf(2, tt('club.conf_plus_value', { nom: J.nom }));
    out.push(departTxt(dep));
  }
  return out;
}
const clubNeuf = () => { const r = G && G.monde && G.lgC ? resSaison().slice(-1)[0] : null; return !!(r && r.n > (G.vuRes || 0)); };
const departTxt = d => d.cas === 'retraite' ? tt('club.dep.retraite', { nom: d.nom }) : tt(d.prix - d.achat >= 0 ? 'club.dep.plus' : 'club.dep.moins', { nom: d.nom, vers: d.vers || '?', prix: mv(d.prix), achat: d.achat ? mv(d.achat) : tt('club.libre'), pv: mv(Math.abs(Math.round((d.prix - d.achat) * 100) / 100)) });
// le résumé de ce qui se passe pendant qu'on ne joue pas
function resumeAccelere(ph, fin) {
  const A = { abandons: [], recrues: [], ailleurs: [] };
  for (const D of G.dossiers) if ((D.statut === 'ouvert' || D.statut === 'nouveau') && !D.dem.perso && !D.prochaine) { D.statut = 'abandon'; A.abandons.push([tt('scout.VUES.demande_sans_rapport', { toLowerCase: posteNom(D).toLowerCase() }), -5]); conf(-5, tt('scout.VUES.demande_sans_rapport_2')); }
  for (const D of G.dossiers) {
    if (D.course && D.course.fini && !D.course.acc) { D.course.acc = 1; A.ailleurs.push(tt('scout.resumeAccelere.signe_chez_leur_scout', { nom: ALLP[D.course.u].nom, club: D.course.club })); }
    if (D.statut !== 'rendu') continue;
    if (D.signe === 'nous') {
      D.news = D.news || []; S = D;
      while (D.news.length < NEWS.length && G.d >= D.rapD + NEWS[D.news.length][0]) D.news.push({ d: D.rapD + NEWS[D.news.length][0] });
      A.recrues.push({ J: D.k, mot: D.news.length ? '' : tt('scout.hm.signe_club') });
    } else if (!D.accVu) { D.accVu = 1; if (D.sig && D.sig.cas === 'offre' && D.signe === 'rival') A.ailleurs.push(tt('scout.hm.signe_rival', { nom: D.k.nom, x: RECON[D.reco], rival: D.rival })); }
    if (D.planB != null && !D.accB) { D.accB = 1; A.recrues.push({ J: ALLP[D.planB], mot: tt('scout.hm.plan_b') }); }
  }
  mondeAvance();
  const pos = rangClub();
  A.club = pos ? tt('scout.hm.rang', { court: G.club.court, ieme: ieme(pos) }) : '';
  return A;
}
function remplirD(D, t) { const s = S; S = D; const r = remplir(t); S = s; return r; }
function commencer(club, monde, apercu) {
  seed = ((Date.now() ^ (Math.random() * 1e9)) >>> 0) % 2147483646 + 1;
  // une nouvelle partie (ex. carrière : nouveau club) repart de zéro : sinon les dossiers de l'ancienne partie (mêmes numéros) bloquent les nouvelles demandes
  for (const c of Object.keys(ALLP)) delete ALLP[c];
  for (const c of Object.keys(DS)) delete DS[c];
  CARRIERE.length = 0; M = null; PILE.length = 0;
  // 19/12 : carrière, nouveau club : on garde le monde de la partie (et donc la saison en cours : 2029-30 = saison 4)
  G = { club, moi: FS_COM.monNom(), saison: monde && monde.annee > 2026 ? monde.annee - 2025 : 1, d: 0, euros: 0, conf: 50, c0: 50, rep: 5, dossiers: [], anciens: [], fait: {}, hist: [], eff: {}, sig: [], sigAnciens: [], cred: {}, flash: [], acc: {}, revues: {}, calV: 1 };
  if (!club.pays && window.FS_CLUBS) { const pr = FS_CLUBS.profil(club.nom); if (pr) club.pays = pr.pays; }
  fixerFenetres();
  // le même monde que le directeur sportif : ton club joue sa vraie division, avec montées et descentes
  G.monde = monde || (window.FS_MONDE ? window.FS_MONDE.creer(1 + seed % 2147483640) : null);
  G.lgC = G.monde && window.FS_MONDE.club(G.monde, club.nom) ? window.FS_MONDE.club(G.monde, club.nom).lg : null;
  if (monde) { for (const k in LIGUES) if (FM().LIGUES[k]) LIGUES[k].clubs = FM().clubsDe(G.monde, k).filter(c => !c.B).map(c => c.nom); for (const k in CAL) delete CAL[k]; }
  G.sys = FS_MATCH.sysDe(club.nom); coachClub();
  for (const p of POSTES) { const T = R(club.T0 + gauss() * 3), Rr = R(T - 4 - rnd() * 7); G.eff[p] = [T, Rr]; }
  for (const p of shuffle(postesClub()).slice(0, 2)) G.eff[p][0] = Math.max(G.eff[p][1] + 2, G.eff[p][0] - 6); // titulaire en fin de contrat : poste à pourvoir
  G.demandes = genDemandes();
  S = null;
  if (G.monde) equipeScout(G.monde); // le banc aussi, dès le premier jour
  if (!apercu) suite();
}

const pc = v => (v - 40) / 59 * 100;
// le classement des scouts de la division : toi et les scouts des clubs rivaux
function classement(justes, n) {
  const moi = { moi: 1, pts: R(G.conf * 0.6 + (G.rep - (G.repB != null ? G.repB : 5) + 5) * 0.8 + justes * 4), det: tt('scout.justes', { a: justes, n, r: G.rep }) };
  const autres = G.club.rivaux.slice(0, 3).map((c, i) => ({ nom: tt('scout.autres_nom.scout', { c }), pts: R(48 + ((H(hs(c), G.saison) % 21) - 10) + G.saison * 2), det: tt.l('scout.autres_det.rapide_se_trompe_souvent')[i] }));
  return [moi, ...autres].sort((a, b) => b.pts - a.pts);
}

// ce que tu promets à la personne quand elle te pose une question (réponse 2) : gardé, et relu plus tard
// les questions de la personne qui touchent à son envie (temps de jeu, siens, projet, salaire)
const TOUR_ENVIE = { joueur: { 0: 0, 1: 0, 4: 1, 5: 3 }, famille: { 1: 0, 3: 1 }, foot: { 0: 0, 2: 2 } };
const PROMESSES = { 'joueur.0': 'titu', 'joueur.5': 'argent', 'foot.0': 'titu', 'famille.1': 'tous', 'famille.3': 'tribune', 'agent.0': 'argent' };
// la réponse écrite pour cette question-là (ent.r.<rôle>.<n>), selon la vérité du joueur : niv 0 / 1 / 2
const motMoral = moi => ({ deprime: () => moi ? tt('scout.t_deprime.honnetement_dors_plus_ma') : tt('scout.t_deprime.tres_mal_grand_mere'), doute: () => moi ? tt('scout.t_doute.mois_ci_dur_doute') : tt('scout.t_doute.doute_moment_joue_comme'), ok: () => moi ? tt('scout.t_ok.me_sens_bien_vraiment') : tt('scout.t_ok.va_bien_heureux_ici'), confiance: () => moi ? tt('scout.t_confiance.ai_jamais_ete_aussi') : tt('scout.t_confiance.sur_nuage_moment') })[S.k.moral]();
const repRole = (cle, niv) => { const L = tt.l('ent.r.' + cle); return L.length === 3 ? remplir(L[niv]) : null; };
// o.net : elle répond sans esquiver ; o.vrai : elle dit la vérité ; o.biais : son enjeu fausse ce qu'elle dit. rien = elle n'a pas répondu
function reponse(pid, q, o = {}) {
  const P = PERS[pid], K = S.k, [ty, , topic] = q, tr = S.trust[pid], franc = tr >= 3.5;
  const sd = (25 * (1 - P.fiab) + 4) * QT[ty][2];
  const lui = P.moi ? 0 : 1;
  const D = S, C = D.course && D.course.u === K.uid ? D.course : null;
  const AG = pid === 'agent' ? agentDe(S.noms.agent) : null, ouvert = AG && AG.franc && tr >= 3;
  if (topic === 'agint') {
    if (tr < 2) return { a: tt('scout.reponse_a.meilleur_pour_mon_joueur'), rien: 1 };
    S.agSu = { cupide: AG.cupide };
    return AG.cupide ? { a: tt('scout.reponse_a.meilleur_contrat_possible_pour'), info: tt('scout.reponse_info.parle_argent_abord_poussera') }
      : { a: tt('scout.reponse_a.joue_joueur_joue_prend'), info: tt('scout.reponse_info.pense_carriere_bon_projet') };
  }
  if (topic === 'autres') {
    if (C && !C.fini) { C.su = 1; S.rivInfo = 'vrai'; return { a: tt('scout.reponse_a.oui_fait_offre_ferme', { club: C.club }), info: tt('scout.reponse_info.course_veut_aussi_rapport', { club: C.club }) }; }
    if (ouvert || (franc && rnd() < 0.5)) { S.rivInfo = 'bluff'; return { a: tt('scout.reponse_a.pour_etre_honnete_coups'), info: tt('scout.reponse_info.autre_offre_ferme_reconnu') }; }
    return { a: tt('scout.reponse_a.trois_clubs_dont_anglais'), info: tt('scout.reponse_info.parle_autres_offres_vrai') };
  }
  if (topic === 'prix') {
    const ancre = K.val * (AG.cupide ? 1.22 : 1.1) * (ouvert ? 0.95 : 1);
    S.agPrix = ancre;
    return { a: tt('scout.reponse_a.autour_peut_discuter_mais', { mv: mv(ancre) }), info: tt('scout.reponse_info.annonce_directeur_sportif_pourra', { mv: mv(ancre) }) };
  }
  if (topic === 'commission') {
    S.agSu = { cupide: AG.cupide };
    return AG.cupide ? { a: tt('scout.reponse_a.dix_pour_cent_prime'), info: tt('scout.reponse_info.agent_gourmand_prime_pour') }
      : { a: tt('scout.reponse_a.ma_commission_regarde_mon'), info: tt('scout.reponse_info.court_apres_argent_lui') };
  }
  if (topic === 'agcache') {
    const neg = K.traits.filter(t => NEGT.includes(t));
    if (ouvert) {
      if (neg.length) { const t = pick(neg); noterTrait(t, 0.9); return { a: tt('scout.reponse_a.prefere_vous_appreniez_par', { x: ARGT[t].charAt(0).toLowerCase() + ARGT[t].slice(1) }), info: tt('scout.reponse_info.trait_confirme_cet_agent', { t }) }; }
      return { a: tt('scout.reponse_a.rien_ai_habitude_mentir'), info: tt('scout.reponse_info.rien_signaler_apres_agent') };
    }
    return { a: tt('scout.reponse_a.rien_tout_garcon_or'), info: tt('scout.reponse_info.jure_tout_va_bien') };
  }
  if (topic === 'pitch') {
    const ks = Object.keys(POIDS[K.poste]).sort((a, b) => K.v[b] - K.v[a]), k = ks[0];
    S.obs[k].push(K.v[k] + 8 + gauss() * 4);
    let a = tt('scout.reponse_a.meilleur_championnat', { x: AN[k] }), info = tt('scout.reponse_info.vante_sans_doute_vrai', { x: AN[k] });
    if (!AG.franc && rnd() < 0.6) { const k2 = ks[ks.length - 1]; S.obs[k2].push(K.v[k2] + 16 + gauss() * 4); a += ` ${tt('scout.reponse.enormement_progresse_cette_annee', { toLowerCase: AN[k2].toLowerCase() })}`; info += ` ${tt('scout.reponse.ajoute_verifier_match', { toLowerCase: AN[k2].toLowerCase() })}`; }
    return { a, info };
  }
  if (topic === 'agexig') {
    if (ouvert) { S.exig = true; return { a: tt('ent.rep.entre_nous', { x: tt.l('ent.agexig')[K.exig] }), info: tt('scout.reponse_info.exigence_connue', { x: EXIGS[K.exig][0] }) }; }
    return { a: tt('scout.reponse_a.gros_salaire_merite_etre'), info: tt('scout.reponse_info.agent_parle_salaire_vraiment') };
  }
  if (topic === 'note') {
    // une action précise : la réponse en dit plus qu'un match entier sur ce point
    const k = q[3], neg = q[4] === 0, v = K.v[k] + (pid === 'joueur' && !franc ? 5 : 0) + (AG && !ouvert ? 6 : 0), t = tierOf(v + gauss() * 3);
    S.obs[k].push(v + gauss() * 5); S.obs[k].push(v + gauss() * 5);
    const A = P.moi ? (neg ? tt.l('scout.reponse_A.oui_mon_point_faible') : tt.l('scout.reponse_A.coup_chance_honnetement'))
      : (neg ? tt.l('scout.reponse_A.oui_vraie_limite_sait') : tt.l('scout.reponse_A.eclair_vous_emballez'));
    return { a: A[t], info: tt('scout.reponse_info.question_precise_vaut_plus', { x: AN[k] }) };
  }
  if (topic === 'trait') {
    const t = q[3], vrai = K.traits.includes(t), avoue = vrai && (pid === 'coach' ? rnd() < 0.8 : AG ? ouvert : franc || rnd() < 0.35);
    if (avoue) { noterTrait(t, 0.9); return { a: P.moi ? tt('scout.reponse_a.bon_oui_vous_avez') : tt('scout.reponse_a.vous_avez_bien_vu'), info: tt('scout.reponse_info.trait_confirme', { t }) }; }
    if (!vrai && pid === 'coach' && rnd() < 0.8) { delete S.tr[t]; return { a: tt('scout.reponse_a.lui_non_jour_etait'), info: tt('scout.reponse_info.fausse_piste_apres_entraineur', { t }) }; }
    return { a: P.moi ? tt('scout.reponse_a.fait_jeu_rien_plus') : tt('scout.reponse_a.ai_remarque'), info: vrai ? tt('scout.reponse_info.dement_toi_voir') : tt('scout.reponse_info.dement_toi_voir') };
  }
  if (topic === 'voix') {
    if (tr < 2.5 && ty !== 'A') return { a: tt('ent.rep.sais_pas'), rien: 1 };
    S.hobs.amb.push({ v: K.h.amb + gauss() * 6, sd: 7 });
    return { a: tt.l('scout.reponse_a.moi_veux_juste_jouer')[htier(K.h.amb)], info: tt('scout.reponse_info.ambition_parle_pour_lui') };
  }
  if (topic === 'pere') {
    S.exig = true; S.hobs.ent.push({ v: K.h.ent + gauss() * 6, sd: 8 });
    // la prime intéresse la famille ; lui, il veut ce que dit sa fiche
    return { a: K.h.ent < 50 ? (K.exig === ENVIE.argent ? tt('scout.reponse_a.prime_signature_pour_famille') : tt('scout.reponse_a.pere_prime_et', { x: EXIGS[K.exig][0] })) : K.h.ent >= 70 && K.exig === ENVIE.banc && K.age <= 20 ? tt('scout.reponse_a.joue_finisse_etudes_reste') : tt('scout.reponse_a.ait_soit_tenus_courant', { x: EXIGS[K.exig][0] }), info: tt('scout.reponse_info.exigence_connue_2', { x: EXIGS[K.exig][0], x2: K.h.ent < 50 ? tt('scout.reponse_info.pere_pense_abord_argent') : tt('scout.reponse_info.famille_protege') }) };
  }
  if (topic === 'agent') {
    if (C && !C.fini) { C.su = 1; S.rivInfo = 'vrai'; return { a: tt('ent.rep.autre_oui', { club: C.club }), info: tt('scout.reponse_info.course_veut_aussi_air', { club: C.club, prenom: K.prenom }) }; }
    S.rivInfo = 'bluff';
    return { a: tt('ent.rep.autre_non'), info: tt('scout.reponse_info.agent_parle_autres_offres') };
  }
  if (topic === 'vraiexig') {
    if (tr < 2) return { a: tt('scout.reponse_a.mon_agent_gere_ca'), rien: 1 };
    S.exig = true;
    return { a: tt('ent.rep.entre_nous', { x: EXIGS[K.exig][1] }), info: tt('scout.reponse_info.exigence_connue_celle_agent', { x: EXIGS[K.exig][0] }) };
  }
  if (topic === 'caprice') {
    S.hobs.hum.push({ v: K.h.hum + gauss() * 8, sd: 9 });
    return { a: tt.l('scout.reponse_a.arrive_retard_boude_quand')[htier(K.h.hum)], info: tt('scout.reponse_info.humilite_indice_note') };
  }
  if (topic === 'boite') {
    const f = K.traits.includes(tt('commun.TRAITS_Fragile.fragile'));
    if (!f) return { a: tt('scout.reponse_a.coup_recu_samedi_regarde'), info: tt('scout.reponse_info.simple_coup_apparemment') };
    if (franc) { noterTrait(tt('commun.TRAITS_Fragile.fragile'), 0.9); return { a: tt('scout.reponse_a.dechirure_club_annoncee_repete'), info: tt('scout.reponse_info.trait_confirme_fragile_club') }; }
    noterTrait(tt('commun.TRAITS_Fragile.fragile'), 0.4); return { a: tt('scout.reponse_a.coup_rien_tout_parle'), info: tt('scout.reponse_info.minimise_verifier_aupres_entraineur') };
  }
  if (topic === 'infirmerie') {
    const f = K.traits.includes(tt('commun.TRAITS_Fragile.fragile'));
    if (f && rnd() < 0.7) { noterTrait(tt('commun.TRAITS_Fragile.fragile'), 0.9); return { a: tt('scout.reponse_a.trois_fois_cette_saison'), info: tt('scout.SECRETS_info.trait_confirme_fragile') }; }
    return { a: f ? tt('scout.reponse_a.non_non_va_bien') : tt('scout.reponse_a.jamais_solide_comme_roc'), info: f ? tt('scout.reponse_info.entraineur_protege_peut_etre') : tt('scout.reponse_info.blessure_apres_lui') };
  }
  if (topic === 'malpays') {
    S.moralSu = true; S.hobs.ada.push({ v: K.h.ada + gauss() * 7, sd: 8 });
    const m = K.moral === 'deprime' || K.moral === 'doute';
    return { a: P.moi ? (m ? tt('scout.reponse_a.tout_dors_plus_tres') : tt('scout.reponse_a.ma_mere_cuisine_mais')) : (m ? tt('scout.reponse_a.voit_presque_plus_telephone') : tt('scout.reponse_a.tous_mois_heureux_bas')), info: tt('scout.reponse_info.moral_adaptation_indice_note', { x: MORAL[K.moral][0] }) };
  }
  if (topic === 'age') {
    S.obs.end.push(K.v.end + gauss() * 4);
    return { a: K.v.end < 62 ? (P.moi ? tt('scout.reponse_a.honnetement_gere_mes_efforts') : tt('scout.reponse_a.gere_sors_souvent_heure')) : (P.moi ? tt('scout.reponse_a.fais_encore_meilleurs_chiffres') : tt('scout.reponse_a.plus_jeunes_court_comme')), info: tt('scout.reponse_info.endurance_precisee') };
  }
  if (topic === 'cache') {
    if (tr < 2.5) return { a: tt('scout.reponse_a.rien_special'), rien: 1 };
    const bas = K.moral === 'deprime' || K.moral === 'doute', m = K.pep ? K.pep.masque : K.ctx ? 'contexte' : null;
    if (!m && bas) { S.moralSu = true; return { a: motMoral(false), info: tt('scout.reponse_info.moral', { x: MORAL[K.moral][0], x2: '' }) }; } // il ne va pas bien : on ne répond pas « rien de spécial »
    if (!m || (m === 'moral' && !bas)) return { a: pid === 'coach' ? pick(tt.l('scout.reponse_a.rien_special_vous_voyez')) : tt('scout.reponse_a.non_comme_avant'), info: '' };
    const T = pid === 'coach' ? { poste: tt('scout.T_poste.chez_nous_depanne_lui'), contexte: tt('scout.T_contexte.personne_vient_jamais_nous'), moral: tt('scout.T_moral.etait_meilleur_mes_jeunes'), corps: tt('scout.T_corps.encore_tout_petit_attendez') }
      : { poste: tt('scout.T_poste.petit_jouait_devant_ici'), contexte: tt('scout.T_contexte.equipe_perd_tout_temps'), moral: tt('scout.T_moral.depuis_depart_grand_pere'), corps: tt('scout.T_corps.pris_huit_centimetres_cette') };
    return { a: T[m], info: tt('scout.reponse_info.piste_recouper_peut_etre') };
  }
  if (HN[topic]) {
    if (ty === 'R') { S.hobs[topic].push({ v: K.h[topic] + (o.biais || 0) + gauss() * sd, sd }); return { a: tt.l(`ent.plus.${P.moi ? 'k' : 'a'}.${topic}`)[q[3]], info: tt('scout.reponse_info.indice_note', { x: HN[topic] }) }; }
    if (!o.net && !franc && rnd() < 0.15) return { a: dire(ESQUIVE[PK[pid]]) || dire('scout.r_a.prefere_parler_ca'), rien: 1 };
    // chacun colore la vérité à sa façon (l'agent vend, le joueur s'arrange, un proche a son enjeu), mais personne ne dit le contraire de ce qu'il est
    const penche = (AG && !ouvert ? 8 : 0) + (pid === 'joueur' && !franc && K.h[topic] < 50 ? 10 : 0) + (o.biais || 0);
    const ind = o.vrai ? K.h[topic] + clamp(gauss() * 3, -4, 4) : K.h[topic] + penche + clamp(gauss() * (pid === 'coach' && rnd() < 0.3 ? 14 : sd), -8, 8), niv = htier(ind);
    S.hobs[topic].push({ v: ind, sd: o.vrai ? 4 : sd });
    return { a: q[5] && repRole(q[5], niv) || remplir(dire(REP2[topic][niv][PK[pid]]) || pick(lignesDe(REP2[topic][niv][PK[pid]]))), niv, info: o.vrai ? tt('ent.enjeu.info_vrai') : tt('scout.reponse_info.indice_note', { x: HN[topic] }) };
  }
  if (topic === 'moral') {
    const m = K.moral;
    const ouvre = o.net || ty === 'A' || franc;
    if (!ouvre) return { a: P.moi ? tt('scout.reponse_a.ca_va_ca_va') : tt('scout.reponse_a.va_bien_merci'), rien: 1 };
    S.moralSu = true;
    const t = motMoral(P.moi);
    const ad = K.h.ada + gauss() * sd;
    S.hobs.ada.push({ v: ad, sd: sd * 1.3 });
    return { a: q[5] && repRole(q[5], m === 'deprime' ? 0 : m === 'doute' ? 1 : 2) || t, info: tt('scout.reponse_info.moral', { x: MORAL[m][0], x2: moralFx() ? ` ${tt('scout.reponse_info.tablette_corrige_fourchettes', { x: -moralFx() > 0 ? '+' : '', x2: -moralFx() })}` : '' }) };
  }
  if (topic === 'exig') {
    S.exig = true;
    return { a: P.moi ? EXIGS[K.exig][1] : tt.l(EXK[K.exig])[2], info: tt('scout.reponse_info.exigence_connue_club_pourra', { x: EXIGS[K.exig][0] }) };
  }
  if (topic === 'fragile') {
    const f = K.traits.includes(tt('commun.TRAITS_Fragile.fragile'));
    const sain = tt('scout.reponse_info.blessure_apres_lui'), par = (n, a) => q[5] && repRole(q[5], n) || a;
    if (!f) return { a: par(2, P.moi ? tt('scout.reponse_a.jamais_blesse_touche_bois') : tt('scout.reponse_a.non_solide')), info: sain };
    const cache = o.net ? false : pid === 'parents' ? rnd() < 0.5 && !franc : !franc;
    if (cache) return { a: P.moi ? tt('scout.reponse_a.rien_grave_quelques_petits') : tt('scout.reponse_a.non_solide'), info: sain };
    noterTrait(tt('commun.TRAITS_Fragile.fragile'), P.fiab);
    return { a: par(0, P.moi ? tt('scout.reponse_a.ischios_trois_fois_cette') : tt('scout.reponse_a.fait_mal_cuisse_plusieurs')), info: tt('scout.reponse_info.trait_signale_par_source') };
  }
  if (topic === 'poste') {
    if (K.poste2) { S.poste2Su = true; K.p2Su = 1; return { a: tt('scout.reponse_a.aise_ai_deja_fait', { x: NOMPOSTE[K.poste2][0].toUpperCase() + NOMPOSTE[K.poste2].slice(1) }), info: tt('scout.reponse_info.poste_secondaire_aise', { poste2: K.poste2 }) }; }
    return { a: tt('scout.reponse_a.non_poste_tout'), info: tt('scout.reponse_info.poste_secondaire') };
  }
  if (topic === 'tneg' || topic === 'tpos') {
    const pos = topic === 'tpos';
    const t = K.traits.find(x => !!TRAITS[x].pos === pos);
    const fiable = rnd() < P.fiab + (ty === 'D' ? 0.1 : ty === 'A' ? -0.1 : 0);
    if (t && fiable) {
      noterTrait(t, P.fiab);
      const T = { [tt('commun.genJoueur.costaud')]: tt('scout.T_Costaud.physiquement_personne_bouge_1'), [tt('commun.genJoueur.magicien')]: tt('scout.T_Magicien.tente_gestes_personne_ose'), [tt('commun.genJoueur.renard_surfaces')]: tt('scout.T_Renarddessurfaces.dans_surface_toujours_ou'), [tt('commun.genJoueur.pied_magique')]: tt('scout.T_Piedmagique.frappe_loin_coups_francs'), [tt('commun.genJoueur.guerrier')]: tt('scout.T_Guerrier.lache_jamais_rien_harcele'), [tt('commun.genJoueur.maitre_airs')]: tt('scout.T_Matredesairs.jeu_tete_incroyable'), [tt('commun.genJoueur.capitaine')]: tt('scout.T_Capitaine.leader_autres_ecoutent'), [tt('scout.genJoueur.se_transcende')]: tt('scout.T_Setranscende.plus_match_gros_meilleur'), [tt('commun.TRAITS_Fragile.fragile')]: tt('scout.T_Fragile.corps_se_blesse_trop'), [tt('commun.TRAITS_Violent.violent')]: tt('scout.T_Violent.nerfs_prend_cartons_betes'), [tt('scout.genJoueur.febrile')]: tt('scout.ARGT_Fbrile.dans_gros_matchs_disparait'), [tt('scout.TRAITS_Maladroit.maladroit')]: tt('scout.T_Maladroit.rate_choses_faciles_ca'), [tt('scout.TRAITS_Irrgulier.irregulier')]: tt('scout.T_Irrgulier.grand_match_puis_trois'), [tt('commun.TRAITS_Perso.perso')]: tt('scout.T_Perso.joue_pour_lui_passe') }[t];
      return { a: T, info: tt('scout.reponse_info.trait_signale_par_source_2', { t }) };
    }
    return { a: pos ? tt('scout.reponse_a.vitesse_surtout_va_vite') : tt('scout.reponse_a.jeu_sans_ballon_doit'), info: '' };
  }
  return { a: '…', info: '' };
}

// le moteur des séquences, partagé avec le directeur sportif : mêmes textes, même terrain, mêmes tracés
window.FS_MOTEUR = {
  TX, ECLAIR, TRAITS, AN, annot, pictoDe, cleDe, ligneNote, cap,
  // prépare le terrain (#pitch, #goal déjà dans la page) et renvoie de quoi jouer une note
  scene(poste, num) {
    const old = M; M = { poste };
    const P = $('pitch'), Gs = $('goal'); terrain(P); cage(Gs);
    const placer0 = marqueur(P, num);
    let pos = COTE[poste] === 'd' ? [150, 214] : COTE[poste] === 'g' ? [150, 48] : [150, 131]; placer0(pos);
    M = old;
    return n => { if (!n.k || !document.contains(P)) return; const o = M; M = { poste }; try { const r = bouger(placer0, dessiner(n, P, Gs, pos)); if (r) pos = r; } finally { M = o; } };
  }
};
window.FS_SCOUT_REPRENDRE = pk => { document.body.classList.remove('ds'); return reprendreScout(pk); };
window.FS_SCOUT = () => { document.body.classList.remove('ds'); ecran('accueil'); };
// 20/12 : en carrière, UNE seule réputation : celle de la carrière (G.repB = sa valeur au début de la saison ici)
function repCarriere() { const C = G.carriere && window.FS_CARR && FS_CARR.carr(); if (C && C.rep != null) G.rep = G.repB = Math.round(C.rep); }
window.FS_SCOUT_CLUB = (nom, o = {}) => { document.body.classList.remove('ds');
  if (o.partie) { poserPartie(o.partie); suite(); } else commencer(clubScout((o.monde && FS_CLUBS.profilMonde(nom, o.monde)) || FS_CLUBS.profil(nom)), o.monde);
  G.carriere = !!o.carriere; repCarriere(); sauverScout(); }; // 20/12 : sauvé tout de suite (l'ancien emplacement vient d'être effacé)
// 24/12 : le club vu avant de signer. La partie est créée tout de suite mais mise de côté : si on signe, c'est exactement celle-là (o.partie).
const rangerPartie = () => ({ G, S, M, PILE: PILE.slice(), P: { ...ALLP }, D: { ...DS }, C: CARRIERE.slice() });
function poserPartie(x) {
  for (const k of Object.keys(ALLP)) delete ALLP[k]; for (const k of Object.keys(DS)) delete DS[k];
  Object.assign(ALLP, x.P); Object.assign(DS, x.D); CARRIERE.splice(0, CARRIERE.length, ...x.C); PILE = x.PILE.slice(); G = x.G; S = x.S; M = x.M;
  if (!G) return;
  fixerFenetres(); for (const k in CAL) delete CAL[k];
  if (G.monde) for (const k in LIGUES) if (FM().LIGUES[k]) LIGUES[k].clubs = FM().clubsDe(G.monde, k).filter(c => !c.B).map(c => c.nom);
}
const effOffre = () => joueursClub().map(y => ({ J: y.J, p: y.p, e: y.niv, v: valClub(y), a: ageClub(y) })).sort((a, b) => b.e - a.e);
window.FS_SCOUT_CLUB.apercu = (nom, monde) => {
  const avant = rangerPartie();
  try { commencer(clubScout((monde && FS_CLUBS.profilMonde(nom, monde)) || FS_CLUBS.profil(nom)), monde, true); const L = effOffre(); return { partie: rangerPartie(), L, chiffres: [[tt('carr.of.systeme'), sysClub()]] }; }
  finally { poserPartie(avant); }
};
window.FS_SCOUT_CLUB.ici = () => ({ L: effOffre(), chiffres: [[tt('carr.of.systeme'), sysClub()]] });
}
