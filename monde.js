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
      reservoir: ['Benfica Castelo Branco', 'SU Sintrense', 'Real SC', 'Oriental Lisboa'] }
  };
  // revenus des divisions semi-pro : du plus gros au plus petit, entre deux bornes (ordre de grandeur)
  const PALIERS = { PF1: [7, 1.5], PF2: [7, 1.5], SC1: [6, 1.5], SC2: [6, 1.5], SC3: [6, 1.5], NL3: [1.5, 0.4], BE3V: [1.2, 0.3], BE3F: [1.2, 0.3], LP3A: [3, 0.6], LP3B: [3, 0.6] };
  for (const [k, [hi, lo]] of Object.entries(PALIERS)) { const cs = LIGUES[k].clubs, n = cs.length; cs.forEach((c, i) => { c[1] = Math.round((hi * Math.pow(lo / hi, i / Math.max(1, n - 1))) * 10) / 10; if (c[2] === 'B') c[1] = lo; }); }
  // les groupes d'une même division (Primera Federación, Serie C, Liga 3, Nationale 1) : les champions montent d'abord
  const groupes = L => L.bas ? [].concat(L.bas) : [];
  const ORDRE = ['L1', 'L2', 'N', 'PL', 'E2', 'E3', 'LL', 'LL2', 'PF1', 'PF2', 'BL', 'BL2', 'BL3', 'SA', 'SB', 'SC1', 'SC2', 'SC3', 'LP', 'LP2', 'LP3A', 'LP3B', 'NL', 'NL2', 'NL3', 'BE', 'BE2', 'BE3V', 'BE3F'];
  // les pays, dans l'ordre du choix du club, et leurs divisions de haut en bas
  const PAYS = [['fr', 'France'], ['en', 'Angleterre'], ['es', 'Espagne'], ['de', 'Allemagne'], ['it', 'Italie'], ['pt', 'Portugal'], ['nl', 'Pays-Bas'], ['be', 'Belgique']];
  const POSTES = ['G', 'G', 'DD', 'DD', 'DC', 'DC', 'DC', 'DG', 'DG', 'MC', 'MC', 'MC', 'MOC', 'MOC', 'AD', 'AD', 'AG', 'AG', 'BU', 'BU', 'MC', 'DC'];
  // un club qui gagne e fois plus que le club médian de sa division vaut 7 points de plus en première division (08/12 nuit : 3,8 écrasait les géants,
  // le PSG partait à ~1 étoile d'or). Pas de plafond par division : seul un plancher, et le maximum absolu de l'échelle (95 = 5 étoiles d'or).
  const K = 7;

  /* ---------- hasard à soi, sauvegardé avec le monde : la même graine refait le même monde ---------- */
  const alea = W => { W.r = (Math.imul(W.r ^ (W.r >>> 15), 2246822519) + 0x6D2B79F5) | 0; return ((W.r >>> 0) % 1000000) / 1000000; };
  const gauss = W => { let u = 0, v = 0; while (!u) u = alea(W); while (!v) v = alea(W); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const pick = (W, a) => a[Math.floor(alea(W) * a.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const r1 = x => Math.round(x * 10) / 10;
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
    const t = c.t, nats = LIGUES[c.lg].nats, E = [];
    POSTES.forEach((p, i) => {
      const age = 19 + Math.floor(alea(W) * 14);
      const niv = i % 2 === 0 || i >= 20 ? t + gauss(W) * 2.2 : t - 5 + gauss(W) * 3; // un titulaire et une doublure par poste
      E.push(joueur(W, niv, age, nats, p));
    });
    for (let i = 0; i < 3; i++) { const j = joueur(W, t - 14 + gauss(W) * 3, 17 + Math.floor(alea(W) * 2), nats, pick(W, POSTES)); j[3] = r1(clamp(t - 1 + gauss(W) * 5, j[2] + 2, 96)); E.push(j); }
    return E;
  }
  // la force d'un club : la moyenne de ses onze meilleurs
  function force(c) {
    if (!c.E) return c.f;
    const n = c.E.map(j => j[2]).sort((a, b) => b - a).slice(0, 11);
    return r1(n.reduce((s, x) => s + x, 0) / n.length);
  }

  /* ---------- créer le monde ---------- */
  function creer(graine) {
    const W = { v: 1, r: (graine | 0) || 1, uid: 0, annee: 2026, clubs: [], hist: [], transferts: [], saisons: {} };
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
  const club = (W, nom) => W.clubs.find(c => c.nom === nom) || null;
  function nouvelleSaisonLigue(W, lg) {
    const cs = clubsDe(W, lg);
    W.saisons[lg] = { j: 0, nbJ: (cs.length - 1 + cs.length % 2) * 2, t: cs.map(c => ({ nom: c.nom, pts: 0, j: 0, bp: 0, bc: 0, g: 0, n: 0, p: 0 })) };
  }
  const poisson = (W, l) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= alea(W); } while (p > L); return k - 1; };
  // le même modèle de match que celui du directeur sportif : écart de force, avantage du terrain
  function match(W, fa, fb) {
    const d = fa + gauss(W) * 1.5 - (fb + gauss(W) * 1.5) + 1.2;
    // buts attendus plafonnés en douceur (~3 au plus en moyenne) : jamais de 11-0 réguliers
    const lam = x => 3.2 * Math.tanh(1.3 * Math.exp(x / 13) / 3.2);
    return [poisson(W, lam(d)), poisson(W, lam(-d))];
  }
  function jouerJournee(W, lg) {
    const S = W.saisons[lg]; if (S.j >= S.nbJ) return;
    const cal = CALS[S.t.length] || (CALS[S.t.length] = calendrier(S.t.length)); // pas sauvegardé : il se refait à l'identique
    for (const [a, b] of cal[S.j]) {
      const A = S.t[a], B = S.t[b], fa = club(W, A.nom).f, fb = club(W, B.nom).f, [ga, gb] = match(W, fa, fb);
      A.j++; B.j++; A.bp += ga; A.bc += gb; B.bp += gb; B.bc += ga;
      if (ga > gb) { A.pts += 3; A.g++; B.p++; } else if (ga < gb) { B.pts += 3; B.g++; A.p++; } else { A.pts++; B.pts++; A.n++; B.n++; }
    }
    S.j++;
  }
  // jouer toutes les divisions jusqu'à une part de la saison (0 à 1), sauf celle que le joueur joue lui-même
  function jouer(W, part, sauf) {
    for (const lg of ORDRE) { if (lg === sauf) continue; const S = W.saisons[lg], cible_ = Math.round(clamp(part, 0, 1) * S.nbJ); while (S.j < cible_) jouerJournee(W, lg); }
    delete W.cache;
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
    jouer(W, 1, null);
    const an = W.annee, bilan = { annee: an, lab: `${an}-${String((an + 1) % 100).padStart(2, '0')}`, champions: {}, montees: [], descentes: [], barrages: [], classements: {} };
    const tables = {};
    for (const lg of ORDRE) { tables[lg] = classement(W, lg); bilan.champions[lg] = tables[lg][0].nom; bilan.classements[lg] = tables[lg].map(x => [x.nom, x.pts, x.bp - x.bc]); }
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
        const [a1, b1] = match(W, ch.f, cb.f), [b2, a2] = match(W, cb.f, ch.f);
        const ga = a1 + a2, gb = b1 + b2, gagnant = ga > gb || (ga === gb && alea(W) < 0.55 + (ch.f - cb.f) / 40) ? haut.nom : bas_.nom;
        bilan.barrages.push({ lg, haut: haut.nom, bas: bas_.nom, score: `${ga}-${gb}`, gagnant });
        if (gagnant !== haut.nom) { bouge.push([haut.nom, versBas(haut.nom)]); bouge.push([bas_.nom, lg]); }
      }
    }
    for (const [nom, vers] of bouge) {
      const c = club(W, nom), de = c.lg;
      const monte = vers.startsWith('res-') ? false : de.startsWith('res-') || ORDRE.indexOf(vers) < ORDRE.indexOf(de) && LIGUES[de].haut === vers;
      (monte ? bilan.montees : bilan.descentes).push({ nom, de: nomDiv(de), vers: nomDiv(vers) });
      if (monte && LIGUES[de] && LIGUES[de].haut === vers) c.g = de; // il se souvient de son groupe
      c.lg = vers;
      if (!vers.startsWith('res-') && !c.E) { c.t = r1(cible(c.rev, vers)); c.E = effectifNeuf(W, c); c.f = force(c); }
      if (vers.startsWith('res-')) { c.E = null; c.t = 0; }
    }
    // l'argent : les droits de la division et le classement ; on garde une bonne part de l'an passé (contrats, public, parachute)
    for (const c of W.clubs) {
      if (c.lg.startsWith('res-')) { const lg0 = c.lg.slice(4); c.rev = r1(c.rev * 0.75 + revenuDe(c, lg0, 1, 2) * 0.6 * 0.25); c.f = r1(c.f * 0.75 + Math.min(LIGUES[lg0].niv - 2, cible(c.rev, lg0) - 3) * 0.25 + gauss(W) * 0.8); continue; }
      const T = tables[c.lg] || [], rg = T.findIndex(x => x.nom === c.nom) + 1 || Math.ceil((LIGUES[c.lg].clubs.length || 18) * 0.7);
      c.rev = r1(Math.max(0.2, c.rev * 0.7 + revenuDe(c, c.lg, rg, T.length || 18) * 0.3));
      c.b = r1(clamp(c.b * 0.96 + tailleDe(c.rev, c.lg, rg, T.length || 18) * 0.04, c.b0 * 0.7, c.b0 * 1.5)); // le succès qui dure fait grandir un club, un peu
      c.t = r1(cible(c.rev, c.lg));
    }
    vieillir(W, bilan);
    marche(W, bilan, an);
    for (const c of W.clubs) if (c.E) c.f = force(c);
    if (opts.nous) { const c = club(W, opts.nous.nom); if (c && opts.nous.f) c.f = r1(opts.nous.f); }
    W.hist.push(bilan); if (W.hist.length > 30) W.hist.shift();
    W.annee++;
    for (const lg of ORDRE) nouvelleSaisonLigue(W, lg);
    delete W.cache;
    return bilan;
  }
  const nomDiv = k => k.startsWith('res-') ? `sous la ${LIGUES[k.slice(4)].nom}` : LIGUES[k].nom;

  // un an de plus pour tout le monde : les jeunes progressent vers leur potentiel, les anciens déclinent, certains arrêtent
  function vieillir(W, bilan) {
    let retraites = 0;
    for (const c of W.clubs) {
      if (!c.E) continue;
      const nats = LIGUES[c.lg].nats, garde = [];
      for (const j of c.E) {
        j[1]++;
        const a = j[1];
        if (a <= 23) j[2] = r1(Math.min(j[3], j[2] + (j[3] - j[2]) * (0.28 + alea(W) * 0.2) + gauss(W) * 0.8));
        else if (a <= 28) j[2] = r1(j[2] + gauss(W) * 0.9);
        else j[2] = r1(j[2] - (0.4 + 0.45 * (a - 29)) - alea(W) * 0.8);
        j[3] = Math.max(j[3], j[2]);
        if (a >= 36 || (a >= 33 && alea(W) < 0.3 + (a - 33) * 0.15) || (a >= 30 && j[2] < c.t - 12)) { retraites++; continue; }
        garde.push(j);
      }
      // le centre de formation remplace les départs : plus le club est riche, mieux il forme
      while (garde.length < POSTES.length + 3) {
        const manque = POSTES.find(p => garde.filter(j => j[4] === p).length < POSTES.filter(x => x === p).length) || pick(W, POSTES);
        const j = joueur(W, c.t - 12 + gauss(W) * 3, 18 + Math.floor(alea(W) * 2), nats, manque);
        j[3] = r1(clamp(c.t - 2 + gauss(W) * 4.5, j[2] + 2, 96));
        garde.push(j);
      }
      c.E = garde;
    }
    bilan.retraites = retraites;
  }

  // la valeur d'un joueur : la même formule que dans le jeu (M€)
  const valeur = (niv, age, pot) => Math.max(0.03, 0.091 * Math.exp((niv + (age < 22 ? Math.min(6, (pot - niv) / 2) : 0) - 50) / 6) * (age < 22 ? 1.3 : age >= 31 ? 0.45 : age >= 28 ? 0.75 : 1));

  // le marché : les clubs en dessous de ce que leur argent permet achètent chez les clubs plus modestes
  function marche(W, bilan, an) {
    const actifs = W.clubs.filter(c => c.E && !c.B).sort((a, b) => b.rev - a.rev);
    const lst = [];
    for (const c of actifs) {
      for (let k = 0; k < 3; k++) {
        c.f = force(c);
        const besoin = c.t - c.f + gauss(W) * 0.8;
        if (besoin < 0.6) break;
        const onze = c.E.map(j => j[2]).sort((a, b) => b - a), seuil = onze[Math.min(10, onze.length - 1)];
        // on cherche chez des clubs plus modestes, souvent dans le même pays
        let best = null, bs = -1e9;
        for (let t = 0; t < 40; t++) {
          const v = alea(W) < 0.6 ? pick(W, actifs.filter(x => LIGUES[x.lg].pays === LIGUES[c.lg].pays)) : pick(W, actifs);
          if (!v || v === c || v.t >= c.t - 0.5) continue;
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
    W.transferts = lst.sort((a, b) => b.prix - a.prix).slice(0, 60);
    bilan.nbTransferts = lst.length; bilan.depenses = r1(lst.reduce((s, x) => s + x.prix, 0));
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
  const annee = W => `${W.annee}-${String((W.annee + 1) % 100).padStart(2, '0')}`;

  const M = { LIGUES, ORDRE, PAYS, groupes, creer, clubsDe, club, jouer, jouerJournee, classement, imposer, finSaison, etat, annee, cible: (rev, lg) => cible(rev, lg), valeur, nomDiv, calendrier };
  racine.FS_MONDE = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
