/* ================= Foot Scout : le monde du foot, qui vit d'une saison à l'autre =================
   Les vrais championnats de la saison 2026-27 (clubs réels, nombre réel de clubs), des revenus
   réalistes (ordres de grandeur en M€ par an, estimés), et un moteur qui fait vivre tout ça :
   matchs, classements, montées et descentes (avec barrages), argent qui suit les résultats,
   joueurs qui progressent, vieillissent, partent à la retraite, jeunes qui sortent du centre,
   et un marché des transferts entre clubs.
   Pas de DOM ici : le même fichier tourne dans la page (window.FS_MONDE) et dans Node (robots).
   Les clubs des divisions qu'on ne joue pas (Championship, 2. Bundesliga…) forment un « réservoir » :
   ils montent quand les derniers descendent. */
(function (racine) {
  'use strict';

  /* ---------- les championnats 2026-27 : [nom, revenus en M€ par an] ---------- */
  // haut : la division au-dessus, bas : celle du dessous, desc : descentes directes,
  // barrage : le N-ième en partant du bas joue un barrage contre le 3e du dessous, B : équipes réserves (ne montent pas)
  const LIGUES = {
    L1: { nom: 'Ligue 1', pays: 'fr', niv: 75, bas: 'L2', desc: 2, barrage: true, nats: ['fr', 'fr', 'sn', 'ci', 'ma', 'br', 'be'], clubs: [
      ['Paris Saint-Germain', 800], ['Olympique de Marseille', 300], ['Olympique Lyonnais', 250], ['AS Monaco', 200], ['LOSC Lille', 140], ['RC Lens', 140],
      ['Stade Rennais', 130], ['OGC Nice', 120], ['RC Strasbourg', 90], ['Paris FC', 80], ['Toulouse FC', 75], ['Stade Brestois', 65], ['FC Lorient', 50],
      ['Le Havre AC', 45], ['AJ Auxerre', 45], ['Angers SCO', 40], ['ESTAC Troyes', 40], ['Le Mans FC', 30]] },
    L2: { nom: 'Ligue 2', pays: 'fr', niv: 64, haut: 'L1', bas: 'N', desc: 2, barrage: true, nats: ['fr', 'fr', 'fr', 'sn', 'ci', 'ma', 'gh'], clubs: [
      ['FC Nantes', 60], ['AS Saint-Étienne', 55], ['FC Metz', 40], ['Stade de Reims', 45], ['Montpellier HSC', 40], ['Clermont Foot', 18], ['Red Star FC', 18],
      ['Grenoble Foot 38', 16], ['EA Guingamp', 16], ['FC Annecy', 14], ['Pau FC', 14], ['AS Nancy Lorraine', 14], ['Stade Lavallois', 13], ['USL Dunkerque', 13],
      ['Rodez AF', 12], ['FC Sochaux-Montbéliard', 12], ['Dijon FCO', 12], ['US Boulogne', 10]] },
    N: { nom: 'Ligue 3', pays: 'fr', niv: 58, haut: 'L2', desc: 3, nats: ['fr', 'fr', 'fr', 'sn', 'ci', 'ma'], clubs: [
      ['Amiens SC', 12], ['SC Bastia', 12], ['SM Caen', 10], ['Valenciennes FC', 7], ['FC Rouen 1899', 6], ['FC Versailles', 6], ['US Orléans', 6],
      ['Quevilly Rouen Métropole', 6], ['US Concarneau', 5], ['Bourg-en-Bresse 01', 4.5], ['FC Fleury 91', 4], ['Le Puy Foot 43', 4], ['FC Villefranche Beaujolais', 4],
      ['Paris 13 Atletico', 4], ['AS Cannes', 4], ['SC Aubagne Air-Bel', 3.5], ['La Roche-sur-Yon VF', 3], ['US Thionville Lusitanos', 3]],
      reservoir: ['CS Sedan Ardennes', 'Nîmes Olympique', 'LB Châteauroux', 'SO Cholet', 'Stade Briochin', 'SAS Épinal', 'FC Sète 34', 'FC Martigues'] },
    // Angleterre
    PL: { nom: 'Premier League', pays: 'en', niv: 82, bas: 'E2', desc: 3, nats: ['en', 'en', 'fr', 'es', 'br', 'pt', 'gh', 'nl'], clubs: [
      ['Manchester City', 830], ['Liverpool FC', 700], ['Arsenal', 700], ['Manchester United', 660], ['Tottenham Hotspur', 600], ['Chelsea', 560],
      ['Newcastle United', 380], ['Aston Villa', 330], ['Brighton', 270], ['Crystal Palace', 230], ['Everton', 220], ['Fulham', 210], ['Brentford', 200],
      ['Nottingham Forest', 200], ['Bournemouth', 190], ['Leeds United', 180], ['Sunderland', 160], ['Ipswich Town', 140], ['Coventry City', 130], ['Hull City', 120]] },
    E2: { nom: 'Championship', pays: 'en', niv: 70, haut: 'PL', bas: 'E3', desc: 3, nats: ['en', 'en', 'en', 'fr', 'gh', 'nl'], clubs: [
      ['West Ham United', 140], ['Wolverhampton', 120], ['Burnley', 110], ['Southampton', 90], ['Sheffield United', 60], ['Norwich City', 50], ['West Bromwich Albion', 50],
      ['Middlesbrough', 45], ['Watford', 45], ['Birmingham City', 45], ['Stoke City', 40], ['Swansea City', 35], ['Wrexham', 35], ['Derby County', 35],
      ['Bristol City', 32], ['Blackburn Rovers', 30], ['Millwall', 30], ['Queens Park Rangers', 30], ['Preston North End', 28], ['Portsmouth', 28],
      ['Cardiff City', 28], ['Charlton Athletic', 25], ['Bolton Wanderers', 20], ['Lincoln City', 15]] },
    E3: { nom: 'League One', pays: 'en', niv: 62, haut: 'E2', desc: 4, nats: ['en', 'en', 'en', 'gh'], clubs: [
      ['Leicester City', 60], ['Luton Town', 30], ['Sheffield Wednesday', 25], ['Oxford United', 15], ['Huddersfield Town', 15], ['Plymouth Argyle', 14],
      ['Wigan Athletic', 12], ['Reading', 12], ['Blackpool', 12], ['Bradford City', 12], ['Barnsley', 10], ['Stockport County', 10], ['Peterborough United', 9],
      ['Wycombe Wanderers', 9], ['MK Dons', 9], ['Doncaster Rovers', 8], ['Mansfield Town', 8], ['Leyton Orient', 8], ['Notts County', 8], ['Stevenage', 7],
      ['Burton Albion', 7], ['AFC Wimbledon', 7], ['Cambridge United', 7], ['Bromley', 6]],
      reservoir: ['Port Vale', 'Exeter City', 'Rotherham United', 'Northampton Town', 'Swindon Town', 'Gillingham', 'Grimsby Town', 'Chesterfield', 'Walsall', 'Salford City'] },
    // Espagne
    LL: { nom: 'Liga', pays: 'es', niv: 80, bas: 'LL2', desc: 3, nats: ['es', 'es', 'br', 'fr', 'ma', 'pt'], clubs: [
      ['Real Madrid', 1050], ['FC Barcelone', 900], ['Atlético de Madrid', 450], ['Athletic Club', 150], ['Real Sociedad', 150], ['Villarreal', 150], ['Sevilla FC', 150],
      ['Real Betis', 140], ['Valencia CF', 110], ['Celta de Vigo', 90], ['RCD Espanyol', 80], ['CA Osasuna', 75], ['Getafe CF', 75], ['Rayo Vallecano', 75],
      ['Deportivo Alavés', 70], ['Elche CF', 60], ['Levante UD', 60], ['Deportivo La Corogne', 55], ['Málaga CF', 55], ['Racing Santander', 50]] },
    LL2: { nom: 'Segunda División', pays: 'es', niv: 69, haut: 'LL', bas: ['PF1', 'PF2'], desc: 4, nats: ['es', 'es', 'es', 'ar', 'ma', 'fr'], clubs: [
      ['RCD Majorque', 75], ['Girona FC', 70], ['Real Oviedo', 50], ['UD Las Palmas', 40], ['Real Valladolid', 40], ['Cádiz CF', 35], ['Granada CF', 35],
      ['UD Almería', 35], ['CD Leganés', 35], ['Sporting Gijón', 28], ['SD Eibar', 22], ['CD Castellón', 18], ['Córdoba CF', 18], ['CD Tenerife', 18],
      ['Albacete Balompié', 15], ['Burgos CF', 15], ['FC Andorra', 15], ['AD Ceuta', 12], ['CD Eldense', 10], ['CE Sabadell', 9],
      ['Celta Fortuna', 5, 'B'], ['Real Sociedad B', 5, 'B']] },
    PF1: { nom: 'Primera Federación · groupe 1', pays: 'es', niv: 61, haut: 'LL2', desc: 5, nats: ['es', 'es', 'es', 'ar', 'ma'], clubs: [
      ['CD Mirandés', 0], ['Cultural Leonesa', 0], ['SD Ponferradina', 0], ['CD Lugo', 0], ['Racing Ferrol', 0], ['Unionistas de Salamanca', 0],
      ['Zamora CF', 0], ['UD Logroñés', 0], ['Pontevedra CF', 0], ['Real Avilés', 0], ['Barakaldo CF', 0], ['Real Unión', 0], ['AD Mérida', 0], ['CD Extremadura', 0],
      ['CP Cacereño', 0], ['UD Ourense', 0], ['Arenas Club', 0], ['CD Coria', 0], ['Athletic Club B', 0, 'B'], ['Deportivo Fabril', 0, 'B']],
      reservoir: ['SD Compostela', 'CD Numancia', 'SD Amorebieta', 'CD Guijuelo', 'Gernika Club', 'SD Logroñés', 'Real Valladolid Promesas'] },
    PF2: { nom: 'Primera Federación · groupe 2', pays: 'es', niv: 61, haut: 'LL2', desc: 5, nats: ['es', 'es', 'es', 'ar', 'ma'], clubs: [
      ['Real Saragosse', 0], ['SD Huesca', 0], ['FC Cartagena', 0], ['Hércules CF', 0], ['Real Murcia', 0], ['Gimnàstic de Tarragona', 0], ['AD Alcorcón', 0], ['Algeciras CF', 0],
      ['Antequera CF', 0], ['UD Ibiza', 0], ['CD Teruel', 0], ['Real Jaén', 0], ['CE Europa', 0], ['UE Sant Andreu', 0], ['Rayo Majadahonda', 0], ['Águilas FC', 0],
      ['Juventud Torremolinos', 0], ['Atlético Madrileño', 0, 'B'], ['Real Madrid Castilla', 0, 'B'], ['Villarreal B', 0, 'B']],
      reservoir: ['CD Alcoyano', 'Atlético Baleares', 'Recreativo Huelva', 'CD Badajoz', 'Linares Deportivo', 'CF Intercity', 'UD San Sebastián de los Reyes'] },
    // Allemagne
    BL: { nom: 'Bundesliga', pays: 'de', niv: 79, bas: 'BL2', desc: 2, barrage: true, nats: ['de', 'de', 'fr', 'nl', 'ci', 'be'], clubs: [
      ['Bayern Munich', 950], ['Borussia Dortmund', 520], ['RB Leipzig', 300], ['Bayer Leverkusen', 300], ['Eintracht Francfort', 290], ['VfB Stuttgart', 270],
      ['Borussia Mönchengladbach', 170], ['TSG Hoffenheim', 170], ['SC Fribourg', 160], ['Union Berlin', 150], ['Werder Brême', 150], ['Schalke 04', 150],
      ['Hambourg SV', 140], ['1. FC Cologne', 140], ['Mayence 05', 130], ['FC Augsbourg', 120], ['SC Paderborn 07', 55], ['SV Elversberg', 50]] },
    BL2: { nom: '2. Bundesliga', pays: 'de', niv: 69, haut: 'BL', bas: 'BL3', desc: 2, barrage: true, nats: ['de', 'de', 'de', 'fr'], clubs: [
      ['VfL Wolfsburg', 150], ['FC St. Pauli', 70], ['1. FC Heidenheim', 60], ['Hertha Berlin', 60], ['VfL Bochum', 50], ['Hanovre 96', 45], ['1. FC Kaiserslautern', 45],
      ['1. FC Nuremberg', 45], ['SV Darmstadt 98', 40], ['Holstein Kiel', 40], ['Karlsruher SC', 35], ['Dynamo Dresde', 30], ['Arminia Bielefeld', 30],
      ['1. FC Magdebourg', 30], ['Eintracht Brunswick', 28], ['Greuther Fürth', 25], ['VfL Osnabrück', 20], ['Energie Cottbus', 18]] },
    BL3: { nom: '3. Liga', pays: 'de', niv: 62, haut: 'BL2', desc: 4, nats: ['de', 'de', 'de', 'fr', 'gh'], clubs: [
      ['Fortuna Düsseldorf', 30], ['Preußen Münster', 15], ['Hansa Rostock', 14], ['MSV Duisbourg', 12], ['Rot-Weiss Essen', 12], ['Alemannia Aix-la-Chapelle', 11],
      ['Waldhof Mannheim', 10], ['1. FC Sarrebruck', 10], ['FC Ingolstadt 04', 10], ['Jahn Ratisbonne', 9], ['SV Wehen Wiesbaden', 9], ['Viktoria Cologne', 6],
      ['SC Verl', 6], ['TSV Havelse', 4], ['Fortuna Cologne', 5], ['SV Meppen', 6], ['Würzburger Kickers', 6], ['Sonnenhof Großaspach', 4],
      ['TSG Hoffenheim II', 3, 'B'], ['VfB Stuttgart II', 3, 'B']],
      reservoir: ['Erzgebirge Aue', 'SSV Ulm 1846', '1. FC Schweinfurt 05', 'TSV 1860 Munich', 'Kickers Offenbach', 'Rot-Weiß Oberhausen', 'Lok Leipzig'] },
    // Italie
    SA: { nom: 'Serie A', pays: 'it', niv: 79, bas: 'SB', desc: 3, nats: ['it', 'it', 'it', 'fr', 'br', 'ar', 'es', 'nl'], clubs: [
      ['Inter Milan', 500], ['Juventus', 450], ['AC Milan', 400], ['SSC Naples', 300], ['AS Roma', 280], ['Atalanta', 250], ['Lazio Rome', 160], ['Fiorentina', 150],
      ['Bologne FC', 130], ['Torino FC', 110], ['Côme 1907', 100], ['Genoa CFC', 80], ['Udinese', 75], ['Parme', 70], ['Cagliari', 65], ['US Sassuolo', 65],
      ['US Lecce', 55], ['AC Monza', 55], ['Venise FC', 50], ['Frosinone', 45]] },
    SB: { nom: 'Serie B', pays: 'it', niv: 68, haut: 'SA', bas: ['SC1', 'SC2', 'SC3'], desc: 4, nats: ['it', 'it', 'it', 'it', 'ar', 'fr'], clubs: [
      ['Hellas Vérone', 40], ['Palerme FC', 30], ['US Cremonese', 30], ['Pise SC', 30], ['Empoli FC', 30], ['Sampdoria', 25], ['Modène FC', 12], ['Cesena FC', 10],
      ['US Catanzaro', 10], ['Benevento', 10], ['Calcio Padoue', 9], ['LR Vicence', 9], ['US Avellino', 8], ['Ascoli', 8], ['Mantoue', 8], ['FC Südtirol', 8],
      ['Carrarese', 6], ['Juve Stabia', 6], ['SS Arezzo', 6], ['Virtus Entella', 5]] },
    SC1: { nom: 'Serie C · girone A', pays: 'it', niv: 60, haut: 'SB', desc: 4, nats: ['it', 'it', 'it', 'it', 'sn'], clubs: [
      ['Union Brescia', 0], ['AS Cittadella', 0], ['Novara FC', 0], ['Calcio Lecco', 0], ['Trento', 0], ['Pro Vercelli', 0], ['Carpi', 0], ['Albinoleffe', 0],
      ['Giana Erminio', 0], ['Renate', 0], ['Lumezzane', 0], ['Arzignano', 0], ['Pergolettese', 0], ['Alcione Milano', 0], ['Dolomiti Bellunesi', 0], ['Treviso', 0],
      ['Desenzano', 0], ['Folgore Caratese', 0], ['Ospitaletto', 0], ['Juventus Next Gen', 0, 'B']],
      reservoir: ['Varese', 'Pro Patria', 'Sangiuliano City', 'Pro Sesto', 'Virtus Verona', 'Legnago Salus'] },
    SC2: { nom: 'Serie C · girone B', pays: 'it', niv: 60, haut: 'SB', desc: 4, nats: ['it', 'it', 'it', 'it', 'sn'], clubs: [
      ['Spezia Calcio', 0], ['Pescara', 0], ['AC Pérouse', 0], ['Reggiana', 0], ['Livourne', 0], ['Ravenna', 0], ['Sambenedettese', 0], ['Vis Pesaro', 0], ['Torres', 0],
      ['Gubbio', 0], ['Campobasso', 0], ['Forlì', 0], ['Grosseto', 0], ['Latina', 0], ['Pineto', 0], ['Pianese', 0], ['Guidonia', 0], ['Ostiamare', 0], ['Vado', 0],
      ['Atalanta U23', 0, 'B']],
      reservoir: ['Ancona', 'Siena', 'Fano', 'Rimini', 'Lucchese', 'Ternana'] },
    SC3: { nom: 'Serie C · girone C', pays: 'it', niv: 60, haut: 'SB', desc: 4, nats: ['it', 'it', 'it', 'it', 'sn'], clubs: [
      ['SSC Bari', 0], ['Salernitana', 0], ['Catania FC', 0], ['Cosenza', 0], ['FC Crotone', 0], ['Foggia', 0], ['Audace Cerignola', 0], ['Monopoli', 0], ['Potenza', 0],
      ['Casertana', 0], ['Picerno', 0], ['Giugliano', 0], ['Cavese', 0], ['Sorrento', 0], ['Altamura', 0], ['Casarano', 0], ['Barletta', 0], ['Savoia', 0], ['Scafatese', 0],
      ['Inter U23', 0, 'B']],
      reservoir: ['Messina', 'Trapani', 'Nocerina', 'Turris', 'Taranto', 'Fidelis Andria'] },
    // Pays-Bas
    NL: { nom: 'Eredivisie', pays: 'nl', niv: 73, bas: 'NL2', desc: 1, barrage: true, nats: ['nl', 'nl', 'be', 'ma', 'br', 'gh'], clubs: [
      ['PSV', 170], ['Ajax', 160], ['Feyenoord', 140], ['AZ Alkmaar', 80], ['FC Twente', 60], ['FC Utrecht', 50], ['NEC Nimègue', 30], ['sc Heerenveen', 30],
      ['FC Groningen', 30], ['Sparta Rotterdam', 25], ['Go Ahead Eagles', 25], ['Fortuna Sittard', 22], ['PEC Zwolle', 22], ['Willem II', 20], ['ADO La Haye', 18],
      ['Excelsior', 15], ['SC Cambuur', 15], ['Telstar', 12]] },
    NL2: { nom: 'Eerste Divisie', pays: 'nl', niv: 63, haut: 'NL', bas: 'NL3', desc: 1, nats: ['nl', 'nl', 'nl', 'be', 'ma', 'ma'], clubs: [
      ['Vitesse', 14], ['NAC Breda', 14], ['Heracles Almelo', 14], ['FC Volendam', 11], ['RKC Waalwijk', 9], ['De Graafschap', 8], ['Roda JC', 8], ['Almere City', 8],
      ['FC Emmen', 6], ['VVV-Venlo', 5], ['MVV Maastricht', 4], ['FC Den Bosch', 4], ['FC Eindhoven', 4], ['Helmond Sport', 4], ['TOP Oss', 4], ['FC Dordrecht', 4],
      ['Jong Ajax', 2, 'B'], ['Jong PSV', 2, 'B'], ['Jong AZ', 2, 'B'], ['Jong FC Utrecht', 2, 'B']] },
    NL3: { nom: 'Tweede Divisie', pays: 'nl', niv: 55, haut: 'NL2', desc: 2, nats: ['nl', 'nl', 'nl', 'be', 'ma', 'ma'], clubs: [
      ['Koninklijke HFC', 0], ['Quick Boys', 0], ['Kozakken Boys', 0], ['SV Spakenburg', 0], ['IJsselmeervogels', 0], ['Rijnsburgse Boys', 0], ['VV Katwijk', 0],
      ['AFC', 0], ['De Treffers', 0], ['GVVV', 0], ['HHC Hardenberg', 0], ['HSV Hoek', 0], ['BVV Barendrecht', 0], ['RKAV Volendam', 0], ['ROHDA Raalte', 0],
      ['VV Kloetinge', 0], ['Jong Almere City', 0, 'B'], ['Jong Sparta', 0, 'B']],
      reservoir: ['ASWH', 'Excelsior Maassluis', 'DVS \'33', 'Sparta Nijkerk', 'ACV Assen', 'OFC Oostzaan'] },
    // Belgique
    BE: { nom: 'Pro League', pays: 'be', niv: 70, bas: 'BE2', desc: 2, nats: ['be', 'be', 'nl', 'fr', 'ci', 'gh', 'ma'], clubs: [
      ['Club Brugge', 150], ['RSC Anderlecht', 100], ['KRC Genk', 90], ['Union Saint-Gilloise', 80], ['Royal Antwerp', 80], ['KAA Gent', 70], ['Standard de Liège', 50],
      ['KV Malines', 35], ['Sporting Charleroi', 35], ['Cercle Brugge', 30], ['KVC Westerlo', 30], ['OH Louvain', 25], ['Saint-Trond VV', 25], ['KV Courtrai', 20],
      ['SV Zulte Waregem', 20], ['RAAL La Louvière', 15], ['SK Beveren', 15], ['Lommel SK', 15]] },
    BE2: { nom: 'Challenger Pro League', pays: 'be', niv: 61, haut: 'BE', bas: ['BE3V', 'BE3F'], desc: 2, nats: ['be', 'be', 'be', 'nl', 'fr', 'ci', 'ma'], clubs: [
      ['K. Beerschot VA', 10], ['FCV Dender', 8], ['KAS Eupen', 8], ['RFC Liège', 6], ['RFC Seraing', 5], ['KSC Lokeren', 5], ['Lierse SK', 5], ['Patro Eisden', 4],
      ['Francs Borains', 4], ['Sporting Hasselt', 3], ['Excelsior Virton', 3], ['Club NXT', 2, 'B'], ['Jong Genk', 2, 'B'], ['Jong Gent', 2, 'B'], ['RSCA Futures', 2, 'B']] },
    BE3V: { nom: 'Nationale 1 · Flandre', pays: 'be', niv: 54, haut: 'BE2', desc: 3, nats: ['be', 'be', 'be', 'nl', 'ma'], clubs: [
      ['SK Roeselare', 0], ['RFC Mandel United', 0], ['KSK Heist', 0], ['Lyra-Lierse', 0], ['Royal Knokke', 0], ['KVK Tienen', 0], ['KFC Dessel', 0], ['KRC Harelbeke', 0],
      ['Hoogstraten VV', 0], ['Merelbeke', 0], ['Tessenderlo', 0], ['KVV Zelzate', 0], ['Houtvenne', 0], ['Belisia Bilzen', 0], ['OH Louvain U23', 0, 'B'], ['Cercle Brugge B', 0, 'B']],
      reservoir: ['KFC Diest', 'Sint-Eloois-Winkel', 'Ninove', 'KFC Duffel', 'KSV Oudenaarde', 'Racing Mechelen'] },
    BE3F: { nom: 'Nationale 1 · Wallonie-Bruxelles', pays: 'be', niv: 54, haut: 'BE2', desc: 2, nats: ['be', 'be', 'be', 'fr', 'ci', 'ma'], clubs: [
      ['RWD Molenbeek', 0], ['RAEC Mons', 0], ['Olympic Charleroi', 0], ['Tubize-Braine', 0], ['RFC Meux', 0], ['RCS Onhaye', 0], ['FC Flénu', 0], ['RSC Habay-la-Neuve', 0],
      ['Union Rochefortoise', 0], ['Sporting Charleroi U23', 0, 'B'], ['Standard U23', 0, 'B'], ['Union SG U23', 0, 'B']],
      reservoir: ['RFC Tournai', 'Rebecq', 'UR Namur', 'Stockay', 'Couvin-Mariembourg', 'RUS Binche'] },
    // Portugal
    LP: { nom: 'Liga Portugal', pays: 'pt', niv: 71, bas: 'LP2', desc: 2, barrage: true, nats: ['pt', 'pt', 'br', 'br', 'sn', 'gh', 'es'], clubs: [
      ['Benfica', 280], ['Sporting CP', 250], ['FC Porto', 230], ['SC Braga', 90], ['Vitória SC', 40], ['FC Famalicão', 24], ['Rio Ave FC', 20], ['Estoril Praia', 20],
      ['Gil Vicente', 18], ['Santa Clara', 18], ['Moreirense FC', 15], ['Casa Pia AC', 15], ['FC Arouca', 15], ['CS Marítimo', 15], ['FC Alverca', 14],
      ['CD Nacional', 12], ['CF Estrela da Amadora', 12], ['Académico de Viseu', 8]] },
    LP2: { nom: 'Liga 2', pays: 'pt', niv: 62, haut: 'LP', bas: ['LP3A', 'LP3B'], desc: 2, nats: ['pt', 'pt', 'br', 'gh', 'sn'], clubs: [
      ['CD Tondela', 9], ['AVS Futebol', 9], ['FC Vizela', 7], ['GD Chaves', 7], ['União de Leiria', 7], ['Portimonense', 7], ['SC Farense', 6], ['Leixões SC', 5],
      ['CD Feirense', 5], ['SCU Torreense', 5], ['Académica de Coimbra', 5], ['FC Felgueiras', 4], ['FC Penafiel', 4], ['Benfica B', 4, 'B'], ['FC Porto B', 4, 'B'],
      ['Sporting CP B', 4, 'B'], ['Amarante FC', 3], ['Lusitânia Lourosa', 3]] },
    LP3A: { nom: 'Liga 3 · série A', pays: 'pt', niv: 55, haut: 'LP2', desc: 2, nats: ['pt', 'pt', 'pt', 'br', 'gh'], clubs: [
      ['FC Paços de Ferreira', 0], ['Varzim SC', 0], ['AD Fafe', 0], ['CD Trofense', 0], ['Leça FC', 0], ['SC Vianense', 0], ['AD Marco 09', 0], ['SC São João de Ver', 0],
      ['Vitória SC B', 0, 'B'], ['SC Braga B', 0, 'B']],
      reservoir: ['SC Salgueiros', 'Gondomar SC', 'FC Tirsense', 'SC Espinho'] },
    LP3B: { nom: 'Liga 3 · série B', pays: 'pt', niv: 55, haut: 'LP2', desc: 2, nats: ['pt', 'pt', 'pt', 'br', 'br'], clubs: [
      ['CF Os Belenenses', 0], ['UD Oliveirense', 0], ['Atlético CP', 0], ['Caldas SC', 0], ['CD Mafra', 0], ['Louletano DC', 0], ['Lusitano GC', 0], ['SC Covilhã', 0],
      ['União de Santarém', 0], ['Vitória de Sernache', 0]],
      reservoir: ['Benfica Castelo Branco', 'SU Sintrense', 'Real SC', 'Oriental Lisboa'] },
    // Brésil (saison sur l'année civile en vrai ; ici calée sur le calendrier du jeu)
    BR: { nom: 'Brasileirão', pays: 'br', niv: 74, bas: 'BR2', desc: 4, nats: ['br', 'br', 'br', 'br', 'br', 'ar'], clubs: [
      ['Flamengo', 220], ['Palmeiras', 190], ['Corinthians', 120], ['São Paulo', 110], ['Atlético Mineiro', 100], ['Botafogo', 90], ['Cruzeiro', 75],
      ['Fluminense', 70], ['Grêmio', 70], ['Internacional', 70], ['Bahia', 60], ['Vasco da Gama', 60], ['Santos', 55], ['Red Bull Bragantino', 50],
      ['Athletico Paranaense', 50], ['Coritiba', 30], ['Vitória', 30], ['Mirassol', 20], ['Remo', 18], ['Chapecoense', 15]] },
    BR2: { nom: 'Série B', pays: 'br', niv: 65, haut: 'BR', bas: 'BR3', desc: 4, nats: ['br', 'br', 'br', 'br', 'br', 'ar'], clubs: [
      ['Fortaleza', 35], ['Ceará', 25], ['Sport Recife', 25], ['Juventude', 18], ['Goiás', 10], ['América Mineiro', 9], ['Criciúma', 9], ['Cuiabá', 8],
      ['Atlético Goianiense', 8], ['Avaí', 7], ['Novorizontino', 6], ['CRB', 6], ['Ponte Preta', 6], ['Operário Ferroviário', 5], ['Vila Nova', 5],
      ['Náutico', 5], ['Londrina', 4], ['Athletic Club (MG)', 4], ['Botafogo-SP', 4], ['São Bernardo', 3]] },
    BR3: { nom: 'Série C', pays: 'br', niv: 58, haut: 'BR2', desc: 2, nats: ['br', 'br', 'br', 'br', 'br'], clubs: [
      ['Paysandu', 0], ['Guarani', 0], ['Santa Cruz', 0], ['Figueirense', 0], ['Amazonas', 0], ['Volta Redonda', 0], ['Ferroviária', 0], ['Ituano', 0],
      ['Botafogo-PB', 0], ['Caxias', 0], ['Brusque', 0], ['Ypiranga-RS', 0], ['Confiança', 0], ['Maringá', 0], ['Floresta', 0], ['Anápolis', 0],
      ['Itabaiana', 0], ['Inter de Limeira', 0], ['Maranhão', 0], ['Barra-SC', 0]],
      reservoir: ['ABC', 'Sampaio Corrêa', 'Treze', 'América-RN', 'Tombense', 'São José-RS', 'Manaus', 'CSA'] },
    // Argentine : Liga Profesional (30 clubs), Primera Nacional en deux zones, Primera B Metropolitana (reconstituée)
    AR: { nom: 'Liga Profesional', pays: 'ar', niv: 71, bas: ['AR2A', 'AR2B'], desc: 2, nats: ['ar', 'ar', 'ar', 'ar', 'ar', 'br'], clubs: [
      ['River Plate', 90], ['Boca Juniors', 85], ['Racing Club', 35], ['Independiente', 30], ['San Lorenzo', 22], ['Estudiantes de La Plata', 22],
      ['Vélez Sarsfield', 20], ['Talleres de Córdoba', 20], ['Rosario Central', 18], ["Newell's Old Boys", 15], ['Lanús', 15], ['Huracán', 12],
      ['Argentinos Juniors', 12], ['Belgrano', 12], ['Defensa y Justicia', 10], ['Gimnasia y Esgrima La Plata', 10], ['Tigre', 9], ['Banfield', 9],
      ['Unión de Santa Fe', 8], ['Platense', 8], ['Instituto', 8], ['Independiente Rivadavia', 7], ['Atlético Tucumán', 7], ['Barracas Central', 6],
      ['Central Córdoba', 6], ['Sarmiento', 6], ['Aldosivi', 6], ['Deportivo Riestra', 5], ['Gimnasia de Mendoza', 5], ['Estudiantes de Río Cuarto', 5]] },
    AR2A: { nom: 'Primera Nacional · zona A', pays: 'ar', niv: 61, haut: 'AR', bas: 'AR3', desc: 2, nats: ['ar', 'ar', 'ar', 'ar', 'br'], clubs: [
      ['Godoy Cruz', 0], ['Colón', 0], ['Ferro Carril Oeste', 0], ['All Boys', 0], ['Estudiantes de Buenos Aires', 0], ['Almirante Brown', 0],
      ['Los Andes', 0], ['Deportivo Morón', 0], ['Chaco For Ever', 0], ['Deportivo Madryn', 0], ['Racing de Córdoba', 0], ['Mitre', 0],
      ['Ciudad de Bolívar', 0], ['Central Norte', 0], ['San Telmo', 0], ['San Miguel', 0], ['Defensores de Belgrano', 0], ['Acassuso', 0]] },
    AR2B: { nom: 'Primera Nacional · zona B', pays: 'ar', niv: 61, haut: 'AR', desc: 2, nats: ['ar', 'ar', 'ar', 'ar', 'br'], clubs: [
      ['San Martín de San Juan', 0], ['San Martín de Tucumán', 0], ['Quilmes', 0], ['Chacarita Juniors', 0], ['Atlanta', 0], ['Nueva Chicago', 0],
      ['Gimnasia de Jujuy', 0], ['Almagro', 0], ['Temperley', 0], ['Patronato', 0], ['Atlético de Rafaela', 0], ['Agropecuario', 0],
      ['Güemes', 0], ['Gimnasia y Tiro', 0], ['Tristán Suárez', 0], ['Deportivo Maipú', 0], ['Colegiales', 0], ['Midland', 0]],
      reservoir: ['Olimpo', 'Sportivo Belgrano', 'Crucero del Norte', 'Douglas Haig', 'Defensores de Pronunciamiento', 'Sarmiento de La Banda'] },
    AR3: { nom: 'Primera B Metropolitana', pays: 'ar', niv: 54, haut: 'AR2A', desc: 2, nats: ['ar', 'ar', 'ar', 'ar'], clubs: [
      ['Brown de Adrogué', 0], ['Talleres de Remedios de Escalada', 0], ['Villa Dálmine', 0], ['Flandria', 0], ['Deportivo Armenio', 0], ['Argentino de Quilmes', 0],
      ['Comunicaciones', 0], ['Dock Sud', 0], ['Excursionistas', 0], ['Fénix', 0], ['J. J. Urquiza', 0], ['UAI Urquiza', 0], ['Sacachispas', 0],
      ['Villa San Carlos', 0], ['Deportivo Merlo', 0], ['Real Pilar', 0], ['Liniers', 0], ['Ituzaingó', 0], ['Sportivo Italiano', 0], ['Argentino de Merlo', 0]],
      reservoir: ['Laferrere', 'Cañuelas', 'Victoriano Arenas', 'Deportivo Español', 'Defensores Unidos', 'Leandro N. Alem'] },
    // Japon : première saison d'août à mai (2026-27)
    J1: { nom: 'J1 League', pays: 'jp', niv: 70, bas: 'J2', desc: 3, nats: ['jp', 'jp', 'jp', 'jp', 'jp', 'jp', 'br'], clubs: [
      ['Urawa Red Diamonds', 60], ['Vissel Kobe', 50], ['Kawasaki Frontale', 45], ['Yokohama F. Marinos', 45], ['Kashima Antlers', 45], ['Sanfrecce Hiroshima', 40],
      ['Nagoya Grampus', 40], ['Gamba Osaka', 40], ['FC Tokyo', 40], ['Cerezo Osaka', 35], ['Kashiwa Reysol', 35], ['FC Machida Zelvia', 35],
      ['Kyoto Sanga', 25], ['Shimizu S-Pulse', 25], ['JEF United Chiba', 20], ['V-Varen Nagasaki', 20], ['Avispa Fukuoka', 20], ['Tokyo Verdy', 18],
      ['Fagiano Okayama', 15], ['Mito HollyHock', 12]] },
    J2: { nom: 'J2 League', pays: 'jp', niv: 63, haut: 'J1', bas: 'J3', desc: 3, nats: ['jp', 'jp', 'jp', 'jp', 'jp', 'br'], clubs: [
      ['Hokkaido Consadole Sapporo', 20], ['Shonan Bellmare', 18], ['Albirex Niigata', 18], ['Júbilo Iwata', 18], ['Yokohama FC', 15], ['RB Omiya Ardija', 15],
      ['Sagan Tosu', 15], ['Vegalta Sendai', 12], ['Oita Trinita', 10], ['Ventforet Kofu', 10], ['Montedio Yamagata', 10], ['Tokushima Vortis', 8],
      ['Blaublitz Akita', 6], ['Kataller Toyama', 6], ['Iwaki FC', 6], ['FC Imabari', 6], ['Fujieda MYFC', 5], ['Tochigi City', 5],
      ['Vanraure Hachinohe', 4], ['Tegevajaro Miyazaki', 4]] },
    J3: { nom: 'J3 League', pays: 'jp', niv: 56, haut: 'J2', desc: 2, nats: ['jp', 'jp', 'jp', 'jp', 'jp'], clubs: [
      ['Renofa Yamaguchi', 0], ['Roasso Kumamoto', 0], ['Ehime FC', 0], ['Matsumoto Yamaga', 0], ['Tochigi SC', 0], ['Thespa Gunma', 0], ['Kagoshima United', 0],
      ['Giravanz Kitakyushu', 0], ['Zweigen Kanazawa', 0], ['FC Gifu', 0], ['FC Osaka', 0], ['Nara Club', 0], ['AC Nagano Parceiro', 0], ['SC Sagamihara', 0],
      ['Fukushima United', 0], ['Azul Claro Numazu', 0], ['Gainare Tottori', 0], ['Kamatamare Sanuki', 0], ['FC Ryukyu', 0], ['Kochi United', 0]],
      reservoir: ['Reilac Shiga', 'Honda FC', 'Veertien Mie', 'Iwate Grulla Morioka', 'Verspah Oita', 'Criacao Shinjuku', 'Briobecca Urayasu'] }
  };
  // revenus des divisions semi-pro : du plus gros au plus petit, entre deux bornes (ordre de grandeur)
  const PALIERS = { PF1: [7, 1.5], PF2: [7, 1.5], SC1: [6, 1.5], SC2: [6, 1.5], SC3: [6, 1.5], NL3: [1.5, 0.4], BE3V: [1.2, 0.3], BE3F: [1.2, 0.4], LP3A: [3, 0.6], LP3B: [3, 0.6], BR3: [3, 0.6], AR2A: [4, 0.8], AR2B: [4, 0.8], AR3: [1.2, 0.3], J3: [5, 1.5] };
  for (const [k, [hi, lo]] of Object.entries(PALIERS)) { const cs = LIGUES[k].clubs, n = cs.length; cs.forEach((c, i) => { c[1] = Math.round((hi * Math.pow(lo / hi, i / Math.max(1, n - 1))) * 10) / 10; if (c[2] === 'B') c[1] = lo; }); }
  // 14/12 : nationalités au plus près du réel (60 pays depuis le 22/12) : part des joueurs du pays selon le championnat (élite, puis +15 et +25 points
  // dans les divisions inférieures), le reste tiré dans les filières étrangères habituelles du pays. nats = 600 tirages pondérés (assez pour que les petites filières existent).
  const LOCAL = { en: 35, de: 48, it: 38, es: 60, fr: 50, pt: 40, nl: 55, be: 40, br: 90, ar: 92, jp: 92 };
  const FILIERES = {
    fr: { sn: 8, ci: 8, ma: 6, dz: 6, ml: 6, cm: 6, gn: 5, tn: 3, be: 4, br: 3, pt: 3, ng: 2, gh: 3, ch: 2, hr: 1, rs: 1, de: 1, es: 2, it: 1, us: 2, dk: 1, se: 1, no: 1, at: 1, pl: 1, co: 1, ar: 1, kr: 1, jp: 1, cd: 4, bf: 3, ga: 3, cv: 1, eg: 1, ge: 1, al: 1, ro: 1, cz: 1, ca: 1, ec: 1, py: 1, ua: 1, ba: 1, hu: 1, wa: 1 },
    en: { sc: 8, fr: 6, es: 4, br: 5, pt: 5, nl: 5, ng: 5, gh: 4, de: 3, be: 4, dk: 4, no: 4, se: 3, ar: 3, us: 3, ci: 2, sn: 2, jp: 2, kr: 2, co: 2, uy: 2, pl: 2, hr: 2, ch: 2, at: 1, ma: 1, dz: 1, tr: 1, gr: 1, cm: 2, ml: 1, ie: 7, wa: 5, au: 2, cz: 2, hu: 1, ua: 2, ec: 2, cd: 2, bf: 1, eg: 1, ca: 1, mx: 1, py: 1, ro: 1, sk: 1, ba: 1 },
    es: { ar: 10, uy: 6, br: 7, fr: 6, pt: 4, ma: 6, co: 5, ng: 3, sn: 3, gh: 3, it: 2, nl: 2, de: 1, en: 1, us: 2, jp: 2, kr: 1, hr: 2, rs: 2, dz: 2, ml: 2, cm: 2, gr: 1, tr: 1, se: 1, dk: 1, no: 1, ch: 1, at: 1, ci: 2, ve: 4, py: 3, cl: 3, mx: 3, ec: 2, ro: 2, ge: 2, ua: 2, cv: 1, pe: 1, al: 1, cd: 1, bf: 1, si: 1, ga: 1 },
    de: { at: 10, fr: 5, nl: 5, ch: 6, dk: 5, pl: 5, hr: 4, rs: 3, tr: 6, se: 3, no: 3, be: 3, us: 3, jp: 4, kr: 3, gh: 2, ci: 2, cm: 2, ng: 2, sn: 2, ml: 1, ma: 2, dz: 1, en: 3, es: 2, pt: 2, br: 2, gr: 2, it: 1, co: 1, uy: 1, ba: 3, cz: 3, hu: 3, sk: 2, si: 2, al: 2, cd: 2, ge: 2, ca: 2, au: 1, bf: 1, ua: 1, ro: 1, ec: 1, ie: 1 },
    it: { fr: 6, ar: 7, br: 6, rs: 5, hr: 5, pl: 6, dk: 4, se: 3, no: 3, nl: 4, es: 3, pt: 3, de: 2, ch: 3, at: 2, be: 3, gr: 3, tr: 2, ng: 4, sn: 4, ci: 3, gh: 3, cm: 2, ml: 2, ma: 3, dz: 2, tn: 2, uy: 4, co: 3, us: 2, en: 2, kr: 1, jp: 1, al: 4, ro: 4, cz: 3, si: 3, ba: 3, sk: 3, ua: 2, cl: 2, py: 2, ve: 1, ge: 2, hu: 2, cd: 1, eg: 1, au: 1, cv: 1, ec: 1, pe: 1 },
    pt: { br: 25, ar: 3, uy: 3, co: 4, es: 4, fr: 3, sn: 2, ci: 2, gn: 3, ml: 2, cm: 2, ng: 3, gh: 3, ma: 2, dz: 1, tn: 1, jp: 3, kr: 2, us: 2, nl: 1, rs: 2, hr: 1, gr: 1, tr: 1, it: 1, be: 1, ch: 1, cv: 7, ve: 3, mx: 2, cl: 1, py: 1, pe: 1, ec: 2, cd: 2, bf: 2, ga: 2, ge: 1, ca: 1, ua: 1, ro: 1, au: 1, eg: 1 },
    nl: { be: 10, ma: 6, de: 5, dk: 5, no: 4, se: 4, fr: 3, en: 3, gh: 3, ng: 4, ci: 2, cm: 2, sn: 2, br: 3, ar: 1, jp: 4, kr: 2, us: 3, pl: 2, rs: 1, hr: 2, tr: 3, gr: 1, ch: 2, at: 2, es: 2, pt: 2, it: 1, sc: 2, dz: 1, tn: 1, cv: 4, cd: 2, cz: 2, ie: 2, hu: 1, au: 2, ca: 2, bf: 1, ba: 1, si: 1, sk: 1, ua: 1, mx: 2, cl: 1, ec: 1, ge: 1, al: 1, eg: 1, ro: 1 },
    be: { nl: 8, fr: 10, ma: 5, ci: 4, sn: 4, cm: 4, gn: 3, ml: 4, ng: 4, gh: 4, dz: 2, tn: 2, br: 3, ar: 1, co: 2, jp: 5, kr: 2, us: 2, dk: 3, no: 2, se: 2, de: 2, ch: 2, at: 1, rs: 1, hr: 2, gr: 1, tr: 1, es: 2, pt: 2, it: 1, en: 1, pl: 1, cd: 8, bf: 2, ec: 2, ca: 2, ga: 2, au: 1, al: 2, ba: 1, ge: 1, hu: 1, cz: 1, sk: 1, ua: 1, mx: 1, cv: 1, py: 1, ro: 1 },
    br: { ar: 30, uy: 20, co: 25, pt: 5, us: 2, jp: 1, es: 3, it: 2, fr: 2, py: 18, ec: 12, cl: 10, ve: 10, pe: 6 },
    ar: { uy: 30, co: 25, br: 25, es: 5, it: 5, us: 3, pt: 2, py: 30, cl: 14, ve: 8, ec: 8, pe: 8 },
    jp: { br: 30, kr: 35, co: 5, ar: 3, es: 4, ng: 3, gh: 3, cm: 3, nl: 3, de: 3, en: 2, se: 2, no: 2, us: 2, au: 6, pe: 1, ve: 1, cl: 1, py: 1 }
  };
  // le rang d'une division dans son pays (0 = élite), d'après les liens haut/bas
  const rangDiv = k => { let n = 0, L = LIGUES[k]; while (L && L.haut && n < 5) { L = LIGUES[[].concat(L.haut)[0]]; n++; } return n; };
  const natsPour = k => {
    const L = LIGUES[k], loc = Math.min(95, (LOCAL[L.pays] || 60) + [0, 15, 25, 30][Math.min(3, rangDiv(k))]), F = FILIERES[L.pays] || {};
    const tot = Object.values(F).reduce((a, b) => a + b, 0), out = [];
    for (let i = 0; i < loc * 6; i++) out.push(L.pays);
    // les plus grosses filières d'abord : en bas de l'échelle, les filières lointaines s'effacent
    const lst = Object.entries(F).sort((a, b) => b[1] - a[1]).filter((x, i) => i < 48 - rangDiv(k) * 13);
    const t2 = lst.reduce((a, x) => a + x[1], 0) || tot;
    for (const [n, w] of lst) for (let i = 0, m = Math.round((100 - loc) * 6 * w / t2); i < m; i++) out.push(n);
    return out.length ? out : [L.pays];
  };
  for (const k of Object.keys(LIGUES)) LIGUES[k].nats = natsPour(k);
  // les groupes d'une même division (Primera Federación, Serie C, Liga 3, Nationale 1) : les champions montent d'abord
  const groupes = L => L.bas ? [].concat(L.bas) : [];
  const ORDRE = ['L1', 'L2', 'N', 'PL', 'E2', 'E3', 'LL', 'LL2', 'PF1', 'PF2', 'BL', 'BL2', 'BL3', 'SA', 'SB', 'SC1', 'SC2', 'SC3', 'LP', 'LP2', 'LP3A', 'LP3B', 'NL', 'NL2', 'NL3', 'BE', 'BE2', 'BE3V', 'BE3F', 'BR', 'BR2', 'BR3', 'AR', 'AR2A', 'AR2B', 'AR3', 'J1', 'J2', 'J3'];
  // les pays, dans l'ordre du choix du club, et leurs divisions de haut en bas
  // le nom affiché suit la langue du jeu (textes « monde.pays.xx ») ; dans Node (robots), le nom français
  const PAYS = [['fr', 'France'], ['en', 'Angleterre'], ['es', 'Espagne'], ['de', 'Allemagne'], ['it', 'Italie'], ['pt', 'Portugal'], ['nl', 'Pays-Bas'], ['be', 'Belgique'], ['br', 'Brésil'], ['ar', 'Argentine'], ['jp', 'Japon']]
    .map(([k, n]) => [k, racine.tt ? racine.tt('monde.pays.' + k) : n]);
  const POSTES = ['G', 'G', 'DD', 'DD', 'DC', 'DC', 'DC', 'DG', 'DG', 'MC', 'MC', 'MC', 'MOC', 'MOC', 'AD', 'AD', 'AG', 'AG', 'BU', 'BU', 'MC', 'DC'];
  // un club qui joue en 4-4-2 : des milieux de côté à la place des ailiers, un attaquant de plus et un seul meneur
  const POSTES442 = POSTES.map((p, i) => p === 'AD' ? 'MD' : p === 'AG' ? 'MG' : p === 'MOC' && POSTES[i - 1] === 'MOC' ? 'BU' : p), postesDe = c => MOT && MOT.sysDe(c.nom) === '4-4-2' ? POSTES442 : POSTES;
  // un club qui gagne e fois plus que le club médian de sa division vaut 7 points de plus en première division (08/12 nuit : 3,8 écrasait les géants,
  // le PSG partait à ~1 étoile d'or). Pas de plafond par division : seul un plancher, et le maximum absolu de l'échelle (95 = 5 étoiles d'or).
  const K = 7;

  /* ---------- hasard à soi, sauvegardé avec le monde : la même graine refait le même monde ---------- */
  const alea = W => { W.r = (Math.imul(W.r ^ (W.r >>> 15), 2246822519) + 0x6D2B79F5) | 0; return ((W.r >>> 0) % 1000000) / 1000000; };
  const gauss = W => { let u = 0, v = 0; while (!u) u = alea(W); while (!v) v = alea(W); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const pick = (W, a) => a[Math.floor(alea(W) * a.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const r1 = x => Math.round(x * 10) / 10;
  // 19/12 (lot C) : le moteur de match commun (js/moteur.js), le même pour tous les matchs
  const MOT = racine.FS_MATCH || (typeof require === 'function' ? require('./js/moteur.js') : null);
  const mediane = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 1; };

  /* ---------- le niveau qu'un club peut tenir, avec son argent, dans sa division ---------- */
  const medRev = {};
  for (const k of ORDRE) medRev[k] = mediane(LIGUES[k].clubs.map(c => c[1]));
  // en première division, au-dessus du club médian : 7 points par facteur e (les géants se détachent : PSG, Real…) ;
  // ailleurs 3,8 comme avant (les divisions inférieures restent stables sur 10 saisons, vérifié par robots/monde.mjs)
  const cible = (rev, lg) => { const L = LIGUES[lg], x = Math.log(rev / medRev[lg]); return clamp(L.niv + (x > 0 && !L.haut ? K : 3.8) * x, L.niv - 7, 95); };
  // l'argent qu'apporte une saison : droits TV de la division, et le classement
  // chaque club a une « taille » (public, ville, histoire) : c.b ; dans une division plus riche, il gagne plus, mais pas autant que les habitués
  const revenuDe = (c, lg, rang, n) => c.b * Math.pow(medRev[lg], 0.4) * rangF(rang, n);
  const rangF = (rang, n) => Math.exp(0.6 * (n / 2 - rang) / n);
  // la taille : ses revenus d'aujourd'hui, ramenés à la place qu'il occupe d'habitude (les clubs sont rangés du plus riche au moins riche)
  const tailleDe = (rev, lg, rang, n) => rev / Math.pow(medRev[lg], 0.4) / rangF(rang, n);

  /* ---------- les joueurs : [id, âge, niveau, potentiel, poste, nationalité] ---------- */
  function joueur(W, niv, age, nats, poste) {
    const pot = age < 22 ? niv + 3 + alea(W) * 10 : age < 25 ? niv + alea(W) * 3 : niv;
    return [++W.uid, age, r1(niv), r1(Math.min(96, pot)), poste, pick(W, nats)];
  }
  function effectifNeuf(W, c) {
    const t = c.t, nats = LIGUES[c.lg].nats, E = [], PO = postesDe(c);
    PO.forEach((p, i) => {
      const age = 19 + Math.floor(alea(W) * 14);
      const niv = i % 2 === 0 || i >= 20 ? t + gauss(W) * 2.2 : t - 5 + gauss(W) * 3; // un titulaire et une doublure par poste
      E.push(joueur(W, niv, age, nats, p));
    });
    for (let i = 0; i < 3; i++) { const j = joueur(W, t - 14 + gauss(W) * 3, 17 + Math.floor(alea(W) * 2), nats, pick(W, PO)); j[3] = r1(clamp(t - 1 + gauss(W) * 5, j[2] + 2, 96)); E.push(j); }
    return E;
  }
  // la force d'un club : la moyenne de ses onze meilleurs
  function force(c) {
    if (!c.E) return c.f;
    const n = c.E.map(j => j[2]).sort((a, b) => b - a).slice(0, 11);
    return r1(n.reduce((s, x) => s + x, 0) / n.length);
  }

  /* ---------- créer le monde ---------- */
  function creer(graine, hem) {
    const W = { v: 1, r: (graine | 0) || 1, uid: 0, annee: 2026, clubs: [], hist: [], transferts: [], saisons: {}, g: hem === 'S' ? 'S' : 'N', gr: { N: { an: 2026, jj: 0 }, S: { an: 2026, jj: 0 } } };
    for (const lg of ORDRE) {
      const L = LIGUES[lg];
      L.clubs.forEach(([nom, rev, B], i) => {
        const c = { nom, lg, rev, b: r1(tailleDe(rev, lg, i + 1, L.clubs.length)), B: B === 'B' || undefined, t: 0 };
        c.b0 = c.b;
        c.t = r1(cible(rev, lg)); c.E = effectifNeuf(W, c); c.f = force(c);
        W.clubs.push(c);
      });
      for (const nom of L.reservoir || []) { const rev = r1(medRev[lg] * (0.45 + alea(W) * 0.25)); W.clubs.push({ nom, lg: 'res-' + lg, rev, b: r1(tailleDe(rev, lg, 13, 18)), b0: r1(tailleDe(rev, lg, 13, 18)), f: r1(L.niv - 3.5 + gauss(W) * 1.5), t: 0 }); }
    }
    for (const lg of ORDRE) nouvelleSaisonLigue(W, lg);
    coupesSaison(W, null); W.compl = 3;
    rattraper(W);
    return W;
  }

  /* ---------- une saison de championnat : calendrier aller-retour, journée par journée ---------- */
  function calendrier(n) {
    if (n % 2) return calendrier(n + 1).map(m => m.filter(([a, b]) => a < n && b < n));
    const ids = [...Array(n).keys()], tours = [];
    for (let r = 0; r < n - 1; r++) { const m = []; for (let i = 0; i < n / 2; i++) { const a = ids[i], b = ids[n - 1 - i]; m.push(r % 2 ? [b, a] : [a, b]); } tours.push(m); ids.splice(1, 0, ids.pop()); }
    return tours.concat(tours.map(m => m.map(([a, b]) => [b, a])));
  }
  const CALS = {};
  const clubsDe = (W, lg) => W.clubs.filter(c => c.lg === lg);
  // retrouver un club par son nom : un index gardé à part (pas dans la sauvegarde), refait si la liste change
  const IDX = new WeakMap();
  const club = (W, nom) => { let I = IDX.get(W); if (!I || I.n !== W.clubs.length) { I = { n: W.clubs.length, m: new Map(W.clubs.map(c => [c.nom, c])) }; IDX.set(W, I); } const c = I.m.get(nom); return c && c.nom === nom ? c : (W.clubs.find(c => c.nom === nom) || null); };
  function nouvelleSaisonLigue(W, lg) {
    const cs = clubsDe(W, lg);
    if (W.st) W.st[lg] = {};
    for (const c of cs) { delete c.fa; delete c.fj; } // tout le monde revient reposé
    W.saisons[lg] = { j: 0, nbJ: (cs.length - 1 + cs.length % 2) * 2, t: cs.map(c => ({ nom: c.nom, pts: 0, j: 0, bp: 0, bc: 0, g: 0, n: 0, p: 0 })) };
  }
  const poisson = (W, l) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= alea(W); } while (p > L); return k - 1; };
  /* ---------- 19/12 (lot C) : chaque match passe par le moteur commun (js/moteur.js) ----------
     Une équipe du monde = son effectif (c.E) et un style tiré de son nom et de sa taille. Un rôle peut fournir sa propre équipe
     (hooks[nom] : le club du recruteur, avec ses recrues). Les buts et passes de chaque division sont comptés (W.st) : meilleurs buteurs. */
  const hooks = {};
  const styleClub = (W, nom) => { const c = club(W, nom), lg = c ? c.lg.replace(/^res-/, '') : null; return MOT.styleDe(nom, c && medRev[lg] ? c.rev / medRev[lg] : 1); };
  function equipe(W, nom, o = {}) {
    const style = styleClub(W, nom);
    if (hooks[nom]) { const T = hooks[nom](W, o); if (T) return { style, ...T }; }
    const c = club(W, nom);
    if (c && c.E) return MOT.equipeMonde(c, { r: () => alea(W), style, cale: o.cale, fat: fatDe(c, o.jour) });
    return MOT.equipeForce(nom, (o.f != null ? o.f : forceDe(W, nom)) + (o.cale || 0), style);
  }
  // 24/12 : la fatigue des joueurs d'un club (c.fa, dans l'ordre de l'effectif) le jour d'un match, puis après (js/moteur.js : la même règle partout)
  const JREP = 2.5; // deux matchs ne sont jamais plus proches que ça
  const fatDe = (c, jour) => c.fa && jour != null ? c.fa.map(f => MOT.fatRepos(f, Math.max(JREP, jour - c.fj))) : null;
  function apresMatch(W, nom, L, jour) {
    const T = hooks[nom] && hooks[nom].apres; if (T) return T(W, L, jour);
    const c = club(W, nom); if (!c || !c.E || !L || jour == null) return;
    const m = new Map(L.map(x => [x.k, x])), F = fatDe(c, jour) || [];
    c.fa = c.E.map((j, i) => { const x = m.get(j[0]); return Math.round(x ? MOT.fatMatch(F[i], x.min, j[4]) : F[i] || 0); });
    c.fj = Math.round(Math.max(jour, c.fj || 0));
  }
  const rW = W => () => alea(W);
  // un match entre deux clubs, par leur nom ; f : une force imposée (le DS joue avec sa vraie force du moment)
  function matchN(W, a, b, o = {}) {
    const A = o.fa != null ? MOT.equipeForce(a, o.fa, styleClub(W, a)) : equipe(W, a, o), B = o.fb != null ? MOT.equipeForce(b, o.fb, styleClub(W, b)) : equipe(W, b, o);
    const R = MOT.jouer(A, B, { r: rW(W), dom: o.neutre ? 0 : 1.2, notes: o.notes });
    if (o.jour != null) { apresMatch(W, a, R.J[0], o.jour); apresMatch(W, b, R.J[1], o.jour); }
    return R;
  }
  function match(W, fa, fb) { const R = MOT.jouer(MOT.equipeForce('a', fa), MOT.equipeForce('b', fb), { r: rW(W) }); return [R.ga, R.gb]; }
  // compter les buts et passes décisives d'une division (W.st[lg][joueur] = buts × 256 + passes)
  function noterStats(W, lg, R) {
    const st = (W.st = W.st || {})[lg] = (W.st[lg] || {});
    for (const L of R.J) if (L) for (const x of L) if (x.b || x.pd) st[x.k] = (st[x.k] || 0) + x.b * 256 + x.pd;
  }
  // les meilleurs buteurs (ou passeurs) d'une division : [{ k, b, pd, club }]
  function buteurs(W, lg, par = 'b', n = 10) {
    const st = (W.st || {})[lg] || {}, ou = {};
    for (const c of clubsDe(W, lg)) for (const j of c.E || []) ou[j[0]] = [c.nom, j];
    for (const k in st) if (!ou[k] && !isNaN(+k)) for (const c of W.clubs) { const j = c.E && c.E.find(y => y[0] === +k); if (j) { ou[k] = [c.nom, j]; break; } } // parti l'hiver dans un autre championnat
    return Object.entries(st).map(([k, v]) => ({ k: isNaN(+k) ? k : +k, b: v >> 8, pd: v & 255, club: ou[k] ? ou[k][0] : null, j: ou[k] ? ou[k][1] : null }))
      .filter(x => x[par] > 0).sort((a, b) => b[par] - a[par] || (par === 'b' ? b.pd - a.pd : b.b - a.b)).slice(0, n);
  }
  const jourJ = (j, nb) => (j + 0.5) / nb * FIN_J; // le jour d'une journée de championnat
  function jouerJournee(W, lg) {
    const S = W.saisons[lg]; if (S.j >= S.nbJ) return;
    const cal = CALS[S.t.length] || (CALS[S.t.length] = calendrier(S.t.length)); // pas sauvegardé : il se refait à l'identique
    const jour = jourJ(S.j, S.nbJ);
    for (const [a, b] of cal[S.j]) {
      const A = S.t[a], B = S.t[b], suivi = W.suivi && (A.nom === W.suivi || B.nom === W.suivi), R = matchN(W, A.nom, B.nom, { notes: suivi, jour }), ga = R.ga, gb = R.gb;
      noterStats(W, lg, R);
      A.j++; B.j++; A.bp += ga; A.bc += gb; B.bp += gb; B.bc += ga;
      if (ga > gb) { A.pts += 3; A.g++; B.p++; } else if (ga < gb) { B.pts += 3; B.g++; A.p++; } else { A.pts++; B.pts++; A.n++; B.n++; }
      // 15/12 : les matchs du club suivi (celui du recruteur) sont gardés : score, adversaire, journée
      if (W.suivi && (A.nom === W.suivi || B.nom === W.suivi)) { const dom = A.nom === W.suivi; W.resN = (W.resN || 0) + 1; const e = dom ? 0 : 1; (W.res = W.res || []).push({ n: W.resN, an: anG(W, grLg(W, lg)), lg, j: S.j + 1, dom, adv: dom ? B.nom : A.nom, bp: dom ? ga : gb, bc: dom ? gb : ga, pos: dom ? R.pos : 100 - R.pos, ti: [R.tirs[e], R.tirs[1 - e]], L: R.J[e] ? R.J[e].map(x => [x.k, x.n == null ? null : x.n, x.b, x.pd, x.in, x.out == null ? 90 : x.out]) : null }); if (W.res.length > 60) W.res.shift(); }
    }
    S.j++;
  }
  /* ---------- 25/12 : deux calendriers ----------
     Groupe N (Europe, Japon) : la saison va de juillet à la mi-mai. Groupe S (Brésil, Argentine) : de janvier à la mi-novembre, comme en vrai.
     Chaque groupe a son année et son avancement (W.gr[g] = { an, jj }, jj : jours depuis le début de SA saison). W.g : le groupe du club du
     joueur ; W.annee est toujours l'année de ce groupe. L'autre groupe suit la même date (rattraper) et finit ses saisons tout seul. */
  const SUD = ['br', 'ar'], GAP = 340, SEM = 181; // GAP : le jour où l'on tourne la page d'une saison ; SEM : du 1er janvier au 1er juillet
  const grPays = pays => SUD.includes(pays) ? 'S' : 'N';
  // W.uni : une saison commencée avant le 25/12 au Brésil ou en Argentine se finit avec tout le monde dans le même calendrier
  const grLg = (W, lg) => W.uni ? 'N' : grPays((LIGUES[String(lg).replace(/^res-/, '')] || {}).pays);
  const grC = (W, C) => W.uni ? 'N' : C.type === 'nat' ? grPays(C.pays) : C.zone === 'sa' ? 'S' : 'N';
  const ordreG = (W, g) => ORDRE.filter(lg => grLg(W, lg) === g);
  const anG = (W, g) => W.gr && W.gr[g] ? W.gr[g].an : W.annee;
  // la date (jours depuis le 1er juillet 2026) d'un jour de la saison d'un groupe, et l'inverse
  const debutG = (g, an) => 365 * (an - 2026) - (g === 'S' ? SEM : 0);
  const labG = (g, an) => g === 'S' ? String(an) : `${an}-${String((an + 1) % 100).padStart(2, '0')}`;
  // l'autre groupe avance jusqu'à la date du nôtre
  function rattraper(W, nous) {
    if (W.uni) return;
    const g = W.g, o = g === 'S' ? 'N' : 'S', t = debutG(g, W.gr[g].an) + W.gr[g].jj;
    avancerG(W, o, t, nous);
  }
  function avancerG(W, g, t, nous) {
    while (t - debutG(g, W.gr[g].an) >= GAP) finG(W, g, { ailleurs: true, club: nous });
    const j = t - debutG(g, W.gr[g].an); if (j > W.gr[g].jj) jouerG(W, g, Math.min(FIN_J, j), null, nous);
  }
  // jouer toutes les divisions jusqu'à une part de la saison (0 à 1), sauf celle que le joueur joue lui-même
  function jouer(W, part, sauf, nous) {
    completer(W, nous);
    jouerG(W, W.g, clamp(part, 0, 1) * FIN_J, sauf, nous);
    rattraper(W, nous);
    delete W.cache;
  }
  // un groupe avance jusqu'au jour fin de sa saison
  function jouerG(W, g, fin, sauf, nous) {
    // semaine par semaine : championnats et coupes se suivent dans l'ordre (la fatigue d'un match compte pour le suivant)
    const E = W.gr[g], L = ordreG(W, g), pays_ = PAYS.map(x => x[0]).filter(p => W.uni || grPays(p) === g);
    let d = Math.min(E.jj || 0, fin);
    do {
      d = Math.min(fin, d + 7);
      for (const lg of L) { if (lg === sauf) continue; const S = W.saisons[lg], cible_ = Math.round(d / FIN_J * S.nbJ); while (S.j < cible_) jouerJournee(W, lg); }
      jouerCoupes(W, d, { attendre: true }, g);
      // 25/12 : le mercato de mi-saison des autres clubs, pays par pays, quand sa fenêtre se ferme
      const H = W.hiv = W.hiv && W.hiv.an ? { ok: {} } : W.hiv || { ok: {} };
      for (const pays of pays_) if (H.ok[pays] !== E.an && CAL[pays] && d >= fenetres(pays, W.uni ? 2 : 0)[1].a) { H.ok[pays] = E.an; marche(W, null, E.an, { pays, nous }); }
    } while (d < fin);
    E.jj = Math.max(E.jj || 0, fin);
  }
  const trier = t => [...t].sort((a, b) => b.pts - a.pts || (b.bp - b.bc) - (a.bp - a.bc) || b.bp - a.bp || a.nom.localeCompare(b.nom));
  const classement = (W, lg) => trier(W.saisons[lg].t);
  // le directeur sportif joue sa division lui-même : on reprend son classement tel quel
  function imposer(W, lg, lignes) {
    const S = W.saisons[lg];
    S.t = lignes.map(x => ({ nom: x.nom, pts: x.pts, j: x.j, bp: x.bp, bc: x.bc, g: x.g || 0, n: x.n || 0, p: x.p || 0 }));
    S.j = S.nbJ; S.impose = true;
  }

  /* ---------- fin de saison : montées, descentes, argent, joueurs, marché ---------- */
  function finSaison(W, opts = {}) {
    completer(W, opts.nous && opts.nous.nom);
    const nous = opts.nous && opts.nous.nom || W.suivi || W.nous, uni = W.uni;
    jouerG(W, W.g, FIN_J, null, nous); rattraper(W, nous);
    const bilan = finG(W, W.g, opts);
    if (uni) { // au Brésil ou en Argentine, la saison suivante commence en janvier ; l'Europe l'attend en juillet
      delete W.uni; W.g = 'S'; W.gr.S = { an: W.gr.N.an, jj: 0 };
    }
    W.annee = W.gr[W.g].an;
    rattraper(W, nous);
    // les champions des pays qui ne finissent pas en même temps : leur dernière saison terminée
    const der = W.der || {};
    for (const lg of ORDRE) if (!bilan.champions[lg] && der[lg]) bilan.champions[lg] = der[lg];
    delete W.cache;
    return bilan;
  }
  // le club du joueur change de continent : le monde avance jusqu'au début de la prochaine saison de ce groupe
  function installer(W, nom) {
    completer(W);
    const c = club(W, nom), g = c && !W.uni ? grLg(W, c.lg) : W.g; if (g === W.g) return W;
    const de = W.g, t0 = debutG(de, W.gr[de].an) + W.gr[de].jj;
    avancerG(W, g, t0);
    if (W.gr[g].jj > 0) finG(W, g, { ailleurs: true });
    W.g = g; W.annee = W.gr[g].an; rattraper(W);
    delete W.cache;
    return W;
  }
  // la fin de saison d'un groupe ; opts.ailleurs : ce n'est pas celui du joueur (opts.club : son club, que le marché ne touche pas)
  function finG(W, g, opts = {}) {
    const ORDRE = ordreG(W, g), aNous = !opts.ailleurs, DE = W.clubs.filter(c => grLg(W, c.lg) === g);
    jouerG(W, g, FIN_J, null, opts.club);
    jouerCoupes(W, 999, null, g); // ce qui reste (un match du joueur jamais joué) : le moteur du monde tranche

    const an = W.gr[g].an, bilan = { annee: an, lab: labG(W.uni ? 'N' : g, an), g, champions: {}, montees: [], descentes: [], barrages: [], classements: {} };
    const tables = {};
    for (const lg of ORDRE) { tables[lg] = classement(W, lg); bilan.champions[lg] = tables[lg][0].nom; bilan.classements[lg] = tables[lg].map(x => [x.nom, x.pts, x.bp - x.bc]); }
    // 17/12 (lot B) : le mérite de la saison = la place obtenue contre la place que promettait la force de l'effectif (rayonnement)
    for (const lg of ORDRE) { const T = tables[lg], n = T.length, parF = T.map(x => club(W, x.nom)).sort((x, y) => y.f - x.f).map(x => x.nom);
      T.forEach((x, i) => { const c = club(W, x.nom); c.mer = (parF.indexOf(x.nom) - i) / n + (i === 0 ? 0.15 : 0); }); }
    const bouge = []; // [club, nouvelle division]
    for (const lg of ORDRE) {
      const L = LIGUES[lg], T = tables[lg], n = T.length;
      // en dessous : une division, ou plusieurs groupes (leurs premiers montent d'abord, puis leurs deuxièmes…)
      const gs = groupes(L).map(k => tables[k].filter(x => !club(W, x.nom).B));
      const montables = gs.length ? [...Array(Math.max(...gs.map(g => g.length)))].flatMap((_, r) => gs.map(g => g[r]).filter(Boolean)) : W.clubs.filter(c => c.lg === 'res-' + lg).sort((a, b) => b.f + gauss(W) * 1.2 - a.f).map(c => ({ nom: c.nom }));
      // celui qui descend retourne dans son groupe s'il en vient, sinon dans le groupe le moins rempli
      const charge = {}; for (const k of groupes(L)) charge[k] = tables[k].length;
      const versBas = nom => { const g = groupes(L); if (!g.length) return 'res-' + lg; const c = club(W, nom), manque = k => charge[k] - LIGUES[k].clubs.length;
        const k = g.slice().sort((a, b) => manque(a) - manque(b) || (b === c.g) - (a === c.g))[0]; charge[k]++; return k; };
      const desc = T.slice(n - L.desc);
      const mont = montables.slice(0, L.desc);
      mont.forEach(x => { const c = club(W, x.nom); if (charge[c.lg] != null) charge[c.lg]--; });
      desc.forEach(x => bouge.push([x.nom, versBas(x.nom)]));
      mont.forEach(x => bouge.push([x.nom, lg]));
      if (L.barrage && montables.length > L.desc) {
        // le premier non relégué d'en bas contre le meilleur suivant d'en dessous, aller-retour
        const haut = T[n - L.desc - 1], bas_ = montables[L.desc], ch = club(W, haut.nom), cb = club(W, bas_.nom);
        // 18/12 : le barrage est joué match par match (aller chez l'équipe d'en dessous, retour chez celle d'en haut) ; on garde les scores
        // pour le vivre à l'écran ; « nous » (DS) joue avec sa vraie force du moment
        const fH = opts.nous && opts.nous.nom === haut.nom && opts.nous.f || ch.f, fB = opts.nous && opts.nous.nom === bas_.nom && opts.nous.f || cb.f;
        const oH = opts.nous && opts.nous.nom === haut.nom ? fH : null, oB = opts.nous && opts.nous.nom === bas_.nom ? fB : null;
        const R1 = matchN(W, bas_.nom, haut.nom, { fa: oB, fb: oH }), R2 = matchN(W, haut.nom, bas_.nom, { fa: oH, fb: oB });
        const [b1, a1] = [R1.ga, R1.gb], [a2, b2] = [R2.ga, R2.gb];
        const ga = a1 + a2, gb = b1 + b2, tab = ga === gb, gagnant = ga > gb || (tab && alea(W) < 0.55 + (fH - fB) / 40) ? haut.nom : bas_.nom;
        bilan.barrages.push({ lg, haut: haut.nom, bas: bas_.nom, aller: [b1, a1], retour: [a2, b2], tab, score: `${ga}-${gb}`, gagnant });
        if (gagnant !== haut.nom) { bouge.push([haut.nom, versBas(haut.nom)]); bouge.push([bas_.nom, lg]); }
      }
    }
    for (const [nom, vers] of bouge) {
      const c = club(W, nom), de = c.lg;
      const monte = vers.startsWith('res-') ? false : de.startsWith('res-') || ORDRE.indexOf(vers) < ORDRE.indexOf(de) && LIGUES[de].haut === vers;
      (monte ? bilan.montees : bilan.descentes).push({ nom, de: nomDiv(de), vers: nomDiv(vers) });
      if (monte && LIGUES[de] && LIGUES[de].haut === vers) c.g = de; // il se souvient de son groupe
      if (!monte) c.para = 1; // la descente : une saison de parachute (les revenus baissent moins vite)
      c.lg = vers;
      if (!vers.startsWith('res-') && !c.E) { c.t = r1(cible(c.rev, vers)); c.E = effectifNeuf(W, c); c.f = force(c); }
      if (vers.startsWith('res-')) { c.E = null; c.t = 0; }
    }
    // l'argent : les droits de la division et le classement ; on garde une bonne part de l'an passé (contrats, public, parachute)
    for (const c of DE) {
      if (c.lg.startsWith('res-')) { const lg0 = c.lg.slice(4); c.rev = r1(c.rev * 0.75 + revenuDe(c, lg0, 1, 2) * 0.6 * 0.25); c.f = r1(c.f * 0.75 + Math.min(LIGUES[lg0].niv - 2, cible(c.rev, lg0) - 3) * 0.25 + gauss(W) * 0.8); continue; }
      const T = tables[c.lg] || [], rg = T.findIndex(x => x.nom === c.nom) + 1 || Math.ceil((LIGUES[c.lg].clubs.length || 18) * 0.7);
      // tout en bas, l'argent de l'étage du dessus fond vite (pas de droits télé)
      const k = c.para > 0 ? (LIGUES[c.lg].bas ? 0.76 : 0.64) : 0.7; if (c.para) c.para--;
      c.rev = r1(Math.max(0.2, c.rev * k + revenuDe(c, c.lg, rg, T.length || 18) * (1 - k)));
      // le rayonnement (c.b) : le succès qui dure fait grandir un club, au mérite (mieux que sa force promettait) ; plafond souple au-delà
      // de 1,5 fois sa taille de départ (on monte trois fois moins vite), et un club qui retombe redescend aussi
      let nb = (c.b * 0.96 + tailleDe(c.rev, c.lg, rg, T.length || 18) * 0.04) * Math.exp(clamp(c.mer || 0, -0.5, 0.6) * 0.05);
      if (nb > c.b && nb > c.b0 * 1.5) nb = c.b + (nb - c.b) / 3;
      c.b = r1(clamp(nb, c.b0 * 0.6, c.b0 * 2)); c.mer = 0;
      c.t = r1(cible(c.rev, c.lg));
    }
    vieillir(W, bilan, DE);
    marche(W, bilan, an, aNous ? null : { g, nous: opts.club });
    for (const c of W.clubs) if (c.E) c.f = force(c);
    if (opts.nous) { const c = club(W, opts.nous.nom); if (c && opts.nous.f) c.f = r1(opts.nous.f); }
    W.hist.push(bilan); if (W.hist.length > 30) W.hist.shift();
    bilan.coupes = W.coupes.L.filter(C => grC(W, C) === g).map(C => ({ id: C.id, nom: C.nom, v: C.v || null }));
    Object.assign(W.der = W.der || {}, bilan.champions);
    W.gr[g] = { an: an + 1, jj: 0 };
    for (const lg of ORDRE) nouvelleSaisonLigue(W, lg);
    coupesSaison(W, tables, g);
    delete W.cache;
    return bilan;
  }
  const nomDiv = k => k.startsWith('res-') ? (typeof tt === 'function' ? tt('monde.sous', { x: LIGUES[k.slice(4)].nom }) : LIGUES[k.slice(4)].nom) : LIGUES[k].nom;

  // un an de plus pour tout le monde : les jeunes progressent vers leur potentiel, les anciens déclinent, certains arrêtent
  function vieillir(W, bilan, clubs) {
    let retraites = 0;
    for (const c of clubs) {
      if (!c.E) continue;
      const nats = LIGUES[c.lg].nats, garde = [];
      for (const j of c.E) {
        j[1]++;
        const a = j[1];
        if (a <= 23) j[2] = r1(Math.min(j[3], j[2] + (j[3] - j[2]) * (0.28 + alea(W) * 0.2) + gauss(W) * 0.8));
        else if (a <= 28) j[2] = r1(j[2] + gauss(W) * 0.9);
        else j[2] = r1(j[2] - declinAn(a) + 0.4 - alea(W) * 0.8);
        j[3] = Math.max(j[3], j[2]);
        if (a >= 36 || (a >= 33 && alea(W) < 0.3 + (a - 33) * 0.15) || (a >= 30 && j[2] < c.t - 12)) { retraites++; continue; }
        garde.push(j);
      }
      // le centre de formation remplace les départs : plus le club est riche, mieux il forme
      const PO = postesDe(c);
      while (garde.length < PO.length + 3) {
        const manque = PO.find(p => garde.filter(j => j[4] === p).length < PO.filter(x => x === p).length) || pick(W, PO);
        const j = joueur(W, c.t - 12 + gauss(W) * 3, 18 + Math.floor(alea(W) * 2), nats, manque);
        j[3] = r1(clamp(c.t - 2 + gauss(W) * 4.5, j[2] + 2, 96));
        garde.push(j);
      }
      c.E = garde;
    }
    bilan.retraites = retraites;
  }

  // ce qu'un joueur perd en une saison à cet âge, en moyenne : le même calcul pour le monde, le recruteur et le directeur sportif
  const declinAn = age => age < 29 ? 0 : 0.8 + 0.45 * (age - 29);
  // la valeur d'un joueur (M€) : LA formule du jeu, la même pour le monde, le recruteur et le directeur sportif
  const valeur = (niv, age, pot) => Math.max(0.03, 0.091 * Math.exp((niv + (age < 22 ? Math.min(6, (pot - niv) / 2) : 0) - 50) / 6) * (age < 22 ? 1.3 : age >= 31 ? 0.45 : age >= 28 ? 0.75 : 1));

  // le marché : les clubs en dessous de ce que leur argent permet achètent chez les clubs plus modestes
  // hiv (25/12) : le mercato de mi-saison des clubs d'un pays (hiv.pays ; un renfort au plus, un club sur trois), ou celui d'avant-saison d'un autre
  // groupe (hiv.g) ; notre club (hiv.nous), en pleine saison, n'y touche pas
  function marche(W, bilan, an, hiv) {
    const actifs = W.clubs.filter(c => c.E && !c.B).sort((a, b) => b.rev - a.rev);
    const lst = [];
    for (const c of actifs) {
      if (grLg(W, c.lg) !== (hiv ? hiv.g || grLg(W, c.lg) : W.g)) continue;
      if (hiv && (c.nom === hiv.nous || (hiv.pays && (LIGUES[c.lg].pays !== hiv.pays || alea(W) > 0.35)))) continue;
      for (let k = 0; k < (hiv && hiv.pays ? 1 : 3); k++) {
        c.f = force(c);
        const besoin = c.t - c.f + gauss(W) * 0.8;
        if (besoin < 0.6) break;
        const onze = c.E.map(j => j[2]).sort((a, b) => b - a), seuil = onze[Math.min(10, onze.length - 1)];
        // on cherche chez des clubs plus modestes, souvent dans le même pays
        let best = null, bs = -1e9;
        for (let t = 0; t < 40; t++) {
          const v = alea(W) < 0.6 ? pick(W, actifs.filter(x => LIGUES[x.lg].pays === LIGUES[c.lg].pays)) : pick(W, actifs);
          if (!v || v === c || v.t >= c.t - 0.5 || (hiv && v.nom === hiv.nous)) continue;
          for (const j of v.E) {
            if (j[1] > 30 || j[2] < seuil + 1 || j[2] > c.t + 6) continue;
            const s = j[2] - Math.abs(j[1] - 25) * 0.15 + alea(W);
            if (s > bs) { bs = s; best = [v, j]; }
          }
        }
        if (!best) break;
        const [v, j] = best, prix = r1(valeur(j[2], j[1], j[3]) * (1 + alea(W) * 0.4));
        v.E = v.E.filter(x => x !== j); c.E.push(j);
        // le vendeur encaisse (une partie dans ses revenus de l'an prochain) et lance un jeune
        v.rev = r1(v.rev + prix * 0.25);
        const nj = joueur(W, v.t - 8 + gauss(W) * 3, 19 + Math.floor(alea(W) * 3), LIGUES[v.lg].nats, j[4]); v.E.push(nj);
        // l'acheteur se sépare de son joueur le plus faible
        const faible = c.E.filter(x => x !== j).sort((a, b) => a[2] - b[2])[0]; c.E = c.E.filter(x => x !== faible);
        lst.push({ an, id: j[0], age: j[1], niv: j[2], poste: j[4], nat: j[5], de: v.nom, vers: c.nom, prix });
      }
    }
    if (hiv) { for (const x of lst) for (const n of [x.de, x.vers]) { const c = club(W, n); if (c) c.f = force(c); } W.transfertsH = (W.transfertsH || []).concat(lst).sort((a, b) => b.prix - a.prix).slice(0, 40); delete W.cache; return; }
    W.transferts = lst.sort((a, b) => b.prix - a.prix).slice(0, 60); W.transfertsH = [];
    bilan.nbTransferts = lst.length; bilan.depenses = r1(lst.reduce((s, x) => s + x.prix, 0));
  }


  /* ---------- 14/12 : le calendrier de chaque pays : fenêtres de mercato, coupes, quota d'étrangers ----------
     Les jours comptent depuis le 1er juillet (jour 0) ; la saison du jeu finit le jour FIN_J (mi-mai).
     Fenêtres réelles 2026-27 (relevées le 25/12 dans la presse ; [premier jour ouvert, premier jour FERMÉ]). L'été, dernier jour ouvert : Allemagne 31 août ;
     France, Angleterre, Espagne, Italie 1er septembre ; Pays-Bas 2 ; Belgique 3 ; Portugal 4 ; Japon 16 septembre ; Brésil 20 juillet - 11 septembre ;
     Argentine 31 juillet. L'hiver : France, Allemagne, Angleterre, Portugal 1er janvier - 1er février ; Italie 2 janvier - 1er février ; Espagne 2 janvier -
     2 février ; Pays-Bas 4 janvier - 2 février ; Brésil 4 janvier - 2 mars ; Japon 1er février - 3 mars. Pas encore publié : l'hiver de la Belgique
     (2 février supposé) et celui de l'Argentine (27 janvier, comme en 2026). L'été qui a ouvert en juin commence avec la saison du jeu.
     Au Brésil et en Argentine la saison commence en janvier : leurs jours comptent depuis le 1er janvier, et leur première fenêtre (« ete ») est celle de janvier. */
  const FIN_J = 322;
  const CAL = {
    fr: { ete: [0, 63], hiver: [184, 216] }, de: { ete: [0, 62], hiver: [184, 216] },
    en: { ete: [0, 63], hiver: [184, 216] }, es: { ete: [0, 63], hiver: [185, 217] }, it: { ete: [0, 63], hiver: [185, 216] }, pt: { ete: [0, 66], hiver: [184, 216] },
    nl: { ete: [0, 64], hiver: [187, 217] }, be: { ete: [0, 65], hiver: [184, 217] },
    br: { ete: [3, 61], hiver: [200, 254] }, ar: { ete: [0, 27], hiver: [181, 212] }, jp: { ete: [0, 78], hiver: [215, 246] }
  };
  // les dates d'avant le 25/12 : une saison déjà commencée la finit avec elles (G.calV = 1)
  const CAL1 = {
    fr: { ete: [0, 62], hiver: [184, 217] }, de: { ete: [0, 62], hiver: [184, 217] },
    en: { ete: [0, 63], hiver: [184, 217] }, es: { ete: [0, 63], hiver: [184, 217] }, it: { ete: [0, 63], hiver: [184, 217] }, pt: { ete: [0, 63], hiver: [184, 217] },
    nl: { ete: [0, 64], hiver: [184, 217] }, be: { ete: [0, 70], hiver: [184, 217] },
    br: { ete: [19, 73], hiver: [188, 270] }, ar: { ete: [0, 35], hiver: [184, 245] }, jp: { ete: [0, 56], hiver: [184, 262] }
  };
  // au Brésil et en Argentine, une saison commencée avec l'ancien calendrier (juillet-mai, G.calV = 2)
  const CAL2 = { br: { ete: [19, 73], hiver: [187, 245] }, ar: { ete: [0, 31], hiver: [184, 211] } };
  // un jour du jeu → sa date (« 31 août ») ; MOIS_J = premier jour de chaque mois depuis juillet
  const MOIS_J = [0, 31, 62, 92, 123, 153, 184, 215, 243, 274, 304, 335], MOIS_N = ['juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin'];
  const MOIS_JS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]; // les mêmes depuis janvier (Brésil, Argentine)
  const moisJ = sud => sud ? MOIS_JS : MOIS_J;
  const dateJ = (j, sud) => { const T = moisJ(sud); let m = 0; while (m < 11 && T[m + 1] <= j) m++; const d = Math.floor(j) - T[m] + 1; return `${d === 1 ? '1er' : d} ${MOIS_N[(m + (sud ? 6 : 0)) % 12]}`; };
  // la saison de ce pays va-t-elle de janvier à novembre ? (v = G.calV : une saison commencée avant garde l'ancien calendrier)
  const sud = (pays, v) => grPays(pays) === 'S' && !(v < 3);
  // les deux fenêtres d'un pays, avec la date du dernier jour ouvert
  const fenetres = (pays, v) => { const T = v === 1 ? CAL1 : v === 2 && CAL2[pays] ? CAL2 : CAL, C = T[pays] || T.fr, s = sud(pays, v || 3); return [{ k: 'ete', de: C.ete[0], a: C.ete[1], fin: dateJ(C.ete[1] - 1, s), debut: dateJ(C.ete[0], s) }, { k: 'hiver', de: C.hiver[0], a: C.hiver[1], fin: dateJ(C.hiver[1] - 1, s), debut: dateJ(C.hiver[0], s) }]; };
  // le mercato d'un pays est-il ouvert à cette date ? j : un jour de NOTRE saison (sud0 : la nôtre commence en janvier)
  const ouvert = (pays, j, sud0) => { const s = sud(pays), k = s === !!sud0 ? j : (j + (s ? 181 : 184)) % 365; return ouvertLoc(pays, k); };
  const ouvertLoc = (pays, j) => fenetres(pays).find(f => j >= f.de && j < f.a) || null;

  // coupes nationales, places en coupe continentale (championnat), quota d'étrangers ; type 'ue' = hors UE, 'etr' = non-nationaux
  const PAYS_C = {
    en: { cote: 5, coupe: 'FA Cup', zone: 'eu', c1: 4, c2: 2, c3: 1, quota: null }, es: { cote: 5, coupe: 'Copa del Rey', zone: 'eu', c1: 4, c2: 2, c3: 1, quota: 3, qt: 'ue' },
    de: { cote: 4.5, coupe: 'DFB-Pokal', zone: 'eu', c1: 4, c2: 2, c3: 1, quota: null }, it: { cote: 4.5, coupe: 'Coppa Italia', zone: 'eu', c1: 4, c2: 2, c3: 1, quota: 3, qt: 'ue' },
    fr: { cote: 4, coupe: 'Coupe de France', zone: 'eu', c1: 3, c2: 2, c3: 1, quota: 4, qt: 'ue' }, pt: { cote: 3.5, coupe: 'Taça de Portugal', zone: 'eu', c1: 2, c2: 2, c3: 1, quota: null },
    nl: { cote: 3.5, coupe: 'KNVB Beker', zone: 'eu', c1: 2, c2: 1, c3: 1, quota: null }, be: { cote: 3, coupe: 'Coupe de Belgique', zone: 'eu', c1: 1, c2: 1, c3: 1, quota: null },
    br: { cote: 3.5, coupe: 'Copa do Brasil', zone: 'sa', c1: 6, c2: 6, quota: 9, qt: 'etr' }, ar: { cote: 3, coupe: 'Copa Argentina', zone: 'sa', c1: 5, c2: 6, quota: 6, qt: 'etr' },
    jp: { cote: 2.5, coupe: "Coupe de l'Empereur", zone: 'as', c1: 3, c2: 1, quota: 5, qt: 'etr' }
  };
  // UE ; en France, les pays de l'accord de Cotonou ne comptent pas dans le quota
  const UE = ['fr', 'pt', 'it', 'es', 'nl', 'de', 'be', 'hr', 'pl', 'dk', 'se', 'at', 'gr', 'no', 'ch', 'ie', 'cz', 'sk', 'si', 'hu', 'ro'], COTONOU = ['sn', 'ci', 'gh', 'cm', 'ml', 'gn', 'ng', 'cd', 'bf', 'cv', 'ga'];
  const etranger = (nat, pays) => { const P = PAYS_C[pays]; if (!P || !P.quota) return false; return P.qt === 'etr' ? nat !== pays : !UE.includes(nat) && !(pays === 'fr' && COTONOU.includes(nat)); };
  const topDe = pays => ORDRE.find(k => LIGUES[k].pays === pays);
  // les coupes continentales : chaque zone a ses compétitions (champ du pays : c1, c2, c3) ; des invités venus de pays qu'on ne simule pas
  const CONT = {
    C1: { nom: 'Ligue des champions', zone: 'eu', champ: 'c1', k: 3 }, C2: { nom: 'Ligue Europa', zone: 'eu', champ: 'c2', k: 1.6, coupe: true }, C3: { nom: 'Ligue Conférence', zone: 'eu', champ: 'c3', k: 1 },
    LIB: { nom: 'Copa Libertadores', zone: 'sa', champ: 'c1', k: 2, inv: 5 }, SUD: { nom: 'Copa Sudamericana', zone: 'sa', champ: 'c2', k: 1, coupe: true, inv: 4 },
    ACLE: { nom: 'Ligue des champions AFC Élite', zone: 'as', champ: 'c1', k: 1.6, inv: 9 }, ACL2: { nom: 'Ligue des champions AFC 2', zone: 'as', champ: 'c2', k: 0.8, coupe: true, inv: 7 }
  };
  const INVITES = {
    sa: [['Peñarol', 68], ['Nacional', 67], ['Atlético Nacional', 67], ['Independiente del Valle', 68], ['LDU Quito', 67], ['Colo-Colo', 66], ['Universidad de Chile', 65], ['Olimpia', 65], ['Cerro Porteño', 65], ['Junior', 64], ['Universitario', 63], ['Bolívar', 62]],
    as: [['Al-Hilal', 76], ['Al-Nassr', 75], ['Al-Ahli', 74], ['Al-Ittihad', 74], ['Al-Sadd', 70], ['Ulsan HD', 68], ['Jeonbuk Hyundai', 68], ['Shanghai Port', 67], ['Al-Wahda', 67], ['Pohang Steelers', 66], ['Shanghai Shenhua', 66], ['Buriram United', 64], ["Johor Darul Ta'zim", 64], ['Melbourne City', 63]]
  };
  // les dates : coupe nationale (de la finale vers le premier tour), phase de ligue continentale (8 journées), puis élimination directe
  const JOURS_N = [315, 270, 232, 205, 120, 85, 70], JOURS_PH = [77, 92, 112, 126, 147, 161, 203, 211], JOURS_KO = [318, 301, 280, 252];
  const NOM_TOUR = { 2: 'Finale', 4: 'Demi-finales', 8: 'Quarts de finale', 16: 'Huitièmes de finale', 32: '1/16 de finale', 64: '1/32 de finale', 128: '1/64 de finale' };
  const forceDe = (W, nom) => { const c = club(W, nom); if (c) return c.f; const inv = Object.values(INVITES).flat().find(x => x[0] === nom); return inv ? inv[1] : 60; };
  const lgDe = (W, nom) => { const c = club(W, nom); return c ? c.lg : null; };
  // un match de coupe : sur un seul match, prolongation puis tirs au but si égalité
  function matchCoupe(W, a, b, neutre, jour) {
    const fa = forceDe(W, a), fb = forceDe(W, b), R = matchN(W, a, b, { neutre, jour });
    let ga = R.ga, gb = R.gb, tab = false;
    if (ga === gb) { tab = true; if (alea(W) < 0.5 + (fa - fb) / 50) ga++; else gb++; }
    return [ga, gb, tab];
  }
  // tirer au sort un tour : on mélange, l'équipe de la plus petite division reçoit
  function tirage(W, noms) {
    const t = noms.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(alea(W) * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
    const m = []; for (let i = 0; i + 1 < t.length; i += 2) { let a = t[i], b = t[i + 1]; const la = lgDe(W, a), lb = lgDe(W, b); if (la && lb && ORDRE.indexOf(lb) > ORDRE.indexOf(la)) [a, b] = [b, a]; m.push([a, b]); }
    return m;
  }
  const p2 = n => { let p = 1; while (p * 2 <= n) p *= 2; return p; };
  // la coupe nationale : tous les clubs du pays (sans les équipes réserves) ; tour préliminaire pour les plus petits si besoin
  function coupeNat(W, pays) {
    const P = PAYS_C[pays]; if (!P) return null;
    const noms = ORDRE.filter(k => LIGUES[k].pays === pays).flatMap(k => clubsDe(W, k).filter(c => !c.B).sort((a, b) => b.f - a.f).map(c => c.nom)).slice(0, 128);
    const N = noms.length, P2 = p2(N), tours = [];
    let taille = P2; const prelim = N > P2 ? (N - P2) * 2 : 0;
    if (prelim) tours.push({ nom: 'Tour préliminaire', n: prelim });
    while (taille >= 2) { tours.push({ nom: NOM_TOUR[taille] || `1/${taille / 2} de finale`, n: taille }); taille /= 2; }
    const jours = JOURS_N.slice(0, tours.length).reverse();
    tours.forEach((t, i) => { t.j = jours[i]; });
    const C = { id: 'N-' + pays, nom: P.coupe, type: 'nat', pays, tours, i: 0, attente: noms.slice(0, N - prelim), en: [] };
    // premier tour tiré tout de suite
    const premiers = prelim ? noms.slice(N - prelim) : noms; if (!prelim) C.attente = [];
    tours[0].m = tirage(W, premiers).map(([a, b]) => ({ a, b }));
    return C;
  }
  // une coupe continentale : phase de ligue (8 journées, un classement), puis les meilleurs en élimination directe
  function coupeCont(W, id, qualifies) {
    const D = CONT[id]; let noms = qualifies.slice();
    const inv = (INVITES[D.zone] || []).filter(x => !noms.includes(x[0]));
    for (let i = 0; i < (D.inv || 0) && inv.length; i++) noms.push(inv.splice(id === 'ACL2' || id === 'SUD' ? inv.length - 1 : 0, 1)[0][0]);
    if (noms.length < 4) return null;
    if (noms.length % 2) noms.push(inv.length ? inv.pop()[0] : noms[0]);
    noms = [...new Set(noms)]; if (noms.length % 2) noms.pop();
    const N = noms.length, K = N >= 20 ? 16 : N >= 12 ? 8 : 4, nj = Math.min(8, N - 1);
    // 8 adversaires différents pour chacun : on reprend les tours d'un calendrier aller simple
    const cal = calendrier(N).slice(0, nj).map(r => r.map(([a, b]) => ({ a: noms[a], b: noms[b] })));
    const tours = [];
    for (let i = 0; i < nj; i++) tours.push({ nom: `Phase de ligue · J${i + 1}`, j: JOURS_PH[i], m: cal[i], ph: true });
    for (let t = K, i = 0; t >= 2; t /= 2, i++) tours.push({ nom: NOM_TOUR[t], j: JOURS_KO[JOURS_KO.length - 1 - Math.log2(K) + 1 + i] || 318, n: t });
    tours.filter(t => !t.ph).forEach((t, i, a) => { t.j = JOURS_KO[a.length - 1 - i]; });
    return { id, nom: D.nom, type: 'cont', zone: D.zone, k: D.k, tours, i: 0, K, table: noms.map(nom => ({ nom, pts: 0, j: 0, bp: 0, bc: 0 })), en: [] };
  }
  // qui va en coupe continentale : les premiers du championnat (et le vainqueur de la coupe en 2e compétition)
  function qualifies(W, tables, g) {
    const Q = {};
    for (const id in CONT) Q[id] = [];
    for (const [pays, P] of Object.entries(PAYS_C)) {
      if (g && !W.uni && grPays(pays) !== g) continue;
      const top = topDe(pays), T = tables ? tables[top].map(x => x.nom) : LIGUES[top].clubs.map(c => c[0]);
      const ids = Object.keys(CONT).filter(id => CONT[id].zone === P.zone);
      let r = 0; const pris = new Set();
      for (const id of ids) { const n = P[CONT[id].champ] || 0; for (let i = 0; i < n && r < T.length; i++, r++) { Q[id].push(T[r]); pris.add(T[r]); } }
      const vc = W.palm && W.palm['N-' + pays] && W.palm['N-' + pays].length && tables ? W.palm['N-' + pays].slice(-1)[0].v : null, c2 = ids.find(id => CONT[id].coupe);
      if (vc && c2 && !pris.has(vc) && club(W, vc)) Q[c2].push(vc);
    }
    return Q;
  }
  // les coupes de la saison qui commence
  function coupesSaison(W, tables, g) {
    const Q = qualifies(W, tables, g), L = g && !W.uni && W.coupes ? W.coupes.L.filter(C => grC(W, C) !== g) : [], fait = x => g && !W.uni && x !== g;
    for (const pays of Object.keys(PAYS_C)) { if (fait(grPays(pays))) continue; const c = coupeNat(W, pays); if (c) L.push(c); }
    for (const id in CONT) { if (fait(CONT[id].zone === 'sa' ? 'S' : 'N')) continue; const c = coupeCont(W, id, Q[id]); if (c) L.push(c); }
    W.coupes = { an: W.annee, L };
  }
  // jouer un tour : les matchs du club du joueur (W.nous) passent par le jeu lui-même (o.joue), sinon le moteur du monde
  function jouerTour(W, C, T, o) {
    for (const m of T.m) {
      if (m.ga != null) continue;
      const nous = W.nous && (m.a === W.nous || m.b === W.nous);
      const r = nous && o && o.joue ? o.joue(m, C, T) : nous && o && o.attendre ? null : matchCoupe(W, m.a, m.b, C.type === 'cont' && T.n === 2, T.j);
      if (!r) return false;
      [m.ga, m.gb, m.tab] = r;
      if (T.ph) for (const [x, bp, bc] of [[m.a, m.ga, m.gb], [m.b, m.gb, m.ga]]) { const l = C.table.find(t => t.nom === x); l.j++; l.bp += bp; l.bc += bc; l.pts += bp > bc ? 3 : bp === bc ? 1 : 0; }
    }
    return true;
  }
  const vainqueurM = m => m.ga > m.gb ? m.a : m.b;
  // 18/12 : la zone de chaque place d'un classement : 'ch' titre, 'up' montée, 'bup' barrage pour monter, 'bdn' barrage pour se maintenir, 'dn' descente
  const zones = (lg, n) => { const L = LIGUES[lg]; if (!L) return []; const H = L.haut && LIGUES[L.haut], gs = H ? groupes(H) : [], k = Math.max(1, gs.length), gi = Math.max(0, gs.indexOf(lg));
    return [...Array(n)].map((_, i) => i >= n - L.desc ? 'dn' : L.barrage && i === n - L.desc - 1 ? 'bdn' : !H ? (i === 0 ? 'ch' : '') : i * k + gi < H.desc ? 'up' : H.barrage && i * k + gi === H.desc ? 'bup' : ''); };
  const tableTriee = C => [...C.table].sort((a, b) => b.pts - a.pts || (b.bp - b.bc) - (a.bp - a.bc) || b.bp - a.bp);
  // préparer le tour suivant une fois le précédent fini (le tirage est connu dès ce moment)
  function suivant(W, C) {
    const T = C.tours[C.i];
    C.i++;
    if (C.i >= C.tours.length) { // finale jouée
      const f = T.m[0], v = vainqueurM(f);
      C.v = v; W.palm = W.palm || {}; (W.palm[C.id] = W.palm[C.id] || []).push({ an: labG(W.uni ? 'N' : grC(W, C), anG(W, grC(W, C))), v, f: v === f.a ? f.b : f.a });
      if (W.palm[C.id].length > 30) W.palm[C.id].shift();
      const c = club(W, v); if (c) { c.rev = r1(c.rev * (C.type === 'cont' ? 1 + 0.05 * C.k : 1.03)); c.mer = (c.mer || 0) + (C.type === 'cont' ? 0.3 : 0.15); }
      return;
    }
    const N = C.tours[C.i];
    if (N.ph) return;
    let restants;
    if (T.ph) restants = tableTriee(C).slice(0, C.K).map(x => x.nom);
    else { restants = T.m.map(vainqueurM); if (C.attente && C.attente.length) { restants = C.attente.concat(restants); C.attente = []; } }
    N.m = (T.ph ? (() => { const s = restants, m = []; for (let i = 0; i < s.length / 2; i++) m.push([s[i], s[s.length - 1 - i]]); return m; })() : tirage(W, restants)).map(([a, b]) => ({ a, b }));
  }
  // avancer toutes les coupes jusqu'au jour j ; o.joue(m, C, T) joue les matchs du club du joueur
  function jouerCoupes(W, j, o, g = W.g) {
    completer(W);
    for (const C of W.coupes.L) {
      if (grC(W, C) !== g) continue;
      while (C.i < C.tours.length && C.tours[C.i].j <= j && C.tours[C.i].m) {
        const T = C.tours[C.i];
        if (!jouerTour(W, C, T, o)) break;
        suivant(W, C);
      }
    }
  }
  // où en est un club dans les coupes de la saison : en course, éliminé, prochain match
  function parcours(W, nom) {
    completer(W);
    const out = [];
    for (const C of W.coupes.L) {
      const ms = C.tours.flatMap((T, i) => (T.m || []).filter(m => m.a === nom || m.b === nom).map(m => ({ T, i, m })));
      const inscrit = ms.length || (C.attente || []).includes(nom) || (C.table || []).some(t => t.nom === nom);
      if (!inscrit) continue;
      const joues = ms.filter(x => x.m.ga != null), prochain = ms.find(x => x.m.ga == null);
      const der = joues.slice(-1)[0], ph = C.tours[C.i] && C.tours[C.i].ph;
      const elimine = !prochain && C.i < C.tours.length && !ph && !(C.attente || []).includes(nom) || (C.v && C.v !== nom) || (der && !der.T.ph && vainqueurM(der.m) !== nom);
      out.push({ C, joues, prochain, elimine: !!elimine && C.v !== nom, gagne: C.v === nom });
    }
    return out;
  }
  // les matchs de coupe d'un club entre deux jours (pour le calendrier du recruteur et du DS)
  const matchsCoupe = (W, nom, j0, j1) => { completer(W); return W.coupes.L.flatMap(C => C.tours.filter(T => T.j >= j0 && T.j < j1 && T.m).flatMap(T => T.m.filter(m => m.a === nom || m.b === nom).map(m => ({ C, T, m })))); };
  // une sauvegarde d'avant : on ajoute les championnats manquants (Brésil, Argentine, Japon) et les coupes de la saison
  function completer(W, nous) {
    if (!W.gr) { // une partie d'avant les deux calendriers : chacun reprend où il en est ; un club brésilien ou argentin finit sa saison à l'ancienne
      const n = club(W, nous || W.suivi || W.nous || ''), S = n && grPays((LIGUES[n.lg.replace(/^res-/, '')] || {}).pays) === 'S';
      W.g = 'N'; W.gr = { N: { an: W.annee, jj: W.jj || 0 }, S: { an: W.annee, jj: W.jj || 0 } }; delete W.jj;
      if (S) W.uni = 1;
    }
    if (W.compl === 3 && W.coupes) return W;
    for (const lg of ORDRE) {
      if (W.saisons[lg]) continue;
      const L = LIGUES[lg];
      L.clubs.forEach(([nom, rev, B], i) => { if (club(W, nom)) return; const c = { nom, lg, rev, b: r1(tailleDe(rev, lg, i + 1, L.clubs.length)), B: B === 'B' || undefined, t: 0 }; c.b0 = c.b; c.t = r1(cible(rev, lg)); c.E = effectifNeuf(W, c); c.f = force(c); W.clubs.push(c); });
      for (const nom of L.reservoir || []) { if (club(W, nom)) continue; const rev = r1(medRev[lg] * (0.45 + alea(W) * 0.25)); W.clubs.push({ nom, lg: 'res-' + lg, rev, b: r1(tailleDe(rev, lg, 13, 18)), b0: r1(tailleDe(rev, lg, 13, 18)), f: r1(L.niv - 3.5 + gauss(W) * 1.5), t: 0 }); }
      nouvelleSaisonLigue(W, lg);
      // rattraper les journées déjà jouées ailleurs
      const S0 = W.saisons[ORDRE[0]], part = S0 && S0.nbJ ? S0.j / S0.nbJ : 0, S = W.saisons[lg]; while (S.j < Math.round(part * S.nbJ)) jouerJournee(W, lg);
    }
    if (!W.coupes) coupesSaison(W, null);
    W.compl = 3;
    return W;
  }

  /* ---------- ce que les jeux et les robots lisent ---------- */
  function etat(W) {
    const out = {};
    for (const lg of ORDRE) {
      const cs = clubsDe(W, lg);
      const ages = cs.flatMap(c => c.E.map(j => j[1]));
      out[lg] = { n: cs.length, force: r1(cs.reduce((s, c) => s + c.f, 0) / cs.length), rev: r1(cs.reduce((s, c) => s + c.rev, 0) / cs.length), age: r1(ages.reduce((s, a) => s + a, 0) / ages.length),
        fMin: Math.min(...cs.map(c => c.f)), fMax: Math.max(...cs.map(c => c.f)) };
    }
    return out;
  }
  // 17/12 (lot B) : le rayonnement d'un club, de 0 à 100 sur l'échelle du monde (sa taille c.b : public, ville, histoire, succès)
  const B0 = ORDRE.flatMap(lg => LIGUES[lg].clubs.map(([, rev], i) => tailleDe(rev, lg, i + 1, LIGUES[lg].clubs.length)));
  const BMIN = Math.min(...B0), BMAX = Math.max(...B0);
  const rayon = c => c ? Math.round(clamp(100 * Math.log(Math.max(c.b, BMIN) / BMIN) / Math.log(BMAX / BMIN), 1, 100)) : null;
  const annee = W => labG(W.g || 'N', W.annee);
  // la saison en cours d'un championnat (« 2026-27 », ou « 2027 » au Brésil et en Argentine)
  const anneeLg = (W, lg) => { const g = grLg(W, lg); return labG(g, anG(W, g)); };

  const M = { declinAn, valeur, MOT, hooks, equipe, matchN, apresMatch, jourJ, styleClub, buteurs, noterStats, LIGUES, ORDRE, PAYS, groupes, zones, FIN_J, CAL, CAL1, MOIS_J, fenetres, ouvert, dateJ, moisJ, sud, SUD, labG, grPays, grC, installer, PAYS_C, UE, COTONOU, etranger, topDe, CONT, jouerCoupes, parcours, matchsCoupe, completer, tableTriee, forceDe, creer, clubsDe, club, jouer, jouerJournee, classement, imposer, finSaison, etat, annee, anneeLg, cible: (rev, lg) => cible(rev, lg), rayon, valeur, nomDiv, calendrier };
  racine.FS_MONDE = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
