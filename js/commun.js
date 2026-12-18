/* ---------- commun scout + DS : un seul code pour ce que les deux rôles affichent pareil ----------
   (règle du projet : tout ce qui est commun aux deux rôles reste identique ; on l'améliore ici, une fois) */
(() => {
  const R = Math.round, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const virg = x => String(x).replace('.', ',');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mv = x => x < 1 ? `${R(x * 100) * 10} k€` : x < 10 ? `${virg(x.toFixed(1))} M€` : `${R(x)} M€`;
  // les profils de jeu par poste (ce que l'entraîneur demande, ce que la data annonce)
  const ROLES = {
    G: { [tt('commun.ROLES_Gardien.gardien')]: ['sf', 'pui', 'tet'] },
    DC: { [tt('commun.ROLES_Stoppeur.stoppeur')]: ['mar', 'tac', 'pui'], [tt('commun.ROLES_Relanceur.relanceur')]: ['pas', 'sf', 'vis'], [tt('commun.ROLES_Dfenseurrapide.defenseur_rapide')]: ['vit', 'tac', 'sf'], [tt('com.ROLES_Dfenseurarien.defenseur_aerien')]: ['tet', 'pui', 'mar'] },
    DD: { [tt('commun.ROLES_Latraloffensif.lateral_offensif')]: ['vit', 'end', 'pas'], [tt('commun.ROLES_Latraldfensif.lateral_defensif')]: ['mar', 'tac', 'pui'], [tt('commun.ROLES_Piston.piston')]: ['end', 'vit', 'dri'] },
    MC: { [tt('commun.ROLES_Rcuprateur.recuperateur')]: ['tac', 'end', 'pui'], [tt('commun.ROLES_Meneurrecul.meneur_recule')]: ['pas', 'vis', 'sf'], [tt('commun.ROLES_Boxtobox.box_to_box')]: ['end', 'pas', 'tac'] },
    MOC: { [tt('commun.ROLES_Meneurdejeu.meneur_jeu')]: ['vis', 'pas', 'dri'], [tt('commun.ROLES_Neufetdemi.neuf_demi')]: ['fin', 'app', 'dri'] },
    AD: { [tt('commun.ROLES_Ailierdribbleur.ailier_dribbleur')]: ['dri', 'vit', 'app'], [tt('commun.ROLES_Ailierdecouloir.ailier_couloir')]: ['end', 'vit', 'pas'], [tt('commun.ROLES_Ailierbuteur.ailier_buteur')]: ['fin', 'app', 'vit'] },
    BU: { [tt('commun.ROLES_Neufdesurface.neuf_surface')]: ['fin', 'tet', 'app'], [tt('commun.ROLES_Neufquidcroche.neuf_decroche')]: ['pas', 'dri', 'vis'], [tt('commun.ROLES_Pivot.pivot')]: ['pui', 'tet', 'fin'], [tt('commun.ROLES_Attaquantdeprofond.attaquant_profondeur')]: ['vit', 'app', 'fin'] }
  };
  ROLES.DG = ROLES.DD; ROLES.AG = ROLES.AD;
  const profil = J => { const rs = ROLES[J.poste]; let b = null, bs = -1e9; for (const r in rs) { const f = avg(rs[r].map(k => J.v[k])); if (f > bs) { bs = f; b = r; } } return b; };
  // le profil annoncé par la data : juste avec la probabilité pJuste, sinon un autre profil du poste
  const profilData = (J, pJuste, rnd) => { if (rnd() < pJuste) return profil(J); const k = Object.keys(ROLES[J.poste]); return k[Math.floor(rnd() * k.length)]; };
  // les stats de la saison, selon le poste : elles gonflent dans un championnat faible (niv = niveau de son championnat)
  function stats(J, niv, rnd, gauss, o = {}) {
    const rel = k => J.v[k] - niv + 70 + gauss() * 4, P = J.poste, off = ['BU', 'AD', 'AG', 'MOC'].includes(P);
    const m = 18 + Math.floor(rnd() * 14), b = Math.max(0, R(m * (J.v.fin - 35) / 160 * (off ? 1 : 0.2) + gauss()));
    const pd = Math.max(0, R(m * (J.v.pas + J.v.vis - 80) / 600 * (off || P === 'MC' || P === 'DD' || P === 'DG' ? 1 : 0.3) + gauss())) + (o.pd || 0);
    const pc = x => `${clamp(R(x), 15, 97)} %`, pm = x => `${virg(Math.max(0.1, x).toFixed(1))}/match`;
    const t = [tt('com.stats_t.matchs', { m })]; if (P !== 'G') { if (b) t.push(tt('commun.stats.texte', { b })); if (pd) t.push(tt('com.stats.dec', { pd })); }
    if (P === 'G') t.push(tt('com.stats.buts_encaisses', { max: Math.max(0, R(m * (1.35 - (rel('sf') - 70) / 45) + gauss() * 2)) }), tt('com.stats.arrets', { pc: pc(68 + (rel('sf') - 70) * 0.6) }), tt('com.stats.sorties_aeriennes', { pc: pc(55 + (rel('tet') - 70)) }));
    else if (P === 'DC') t.push(tt('com.stats.duels_gagnes', { pc: pc(58 + (avg([rel('mar'), rel('tac'), rel('pui')]) - 70) * 0.8) }), tt('com.stats.duels_aeriens', { pc: pc(58 + (rel('tet') - 70)) }), tt('com.stats.passes_reussies', { pc: pc(82 + (rel('pas') - 70) * 0.4) }));
    else if (P === 'DD' || P === 'DG') t.push(tt('com.stats.duels_gagnes', { pc: pc(55 + (avg([rel('mar'), rel('tac')]) - 70) * 0.8) }), tt('com.stats.centres_reussis', { pc: pc(26 + (rel('pas') - 70) * 0.6) }), `pointe ${R(32 + (rel('vit') - 70) / 6)} km/h`);
    else if (P === 'MC') t.push(tt('com.stats.passes_reussies', { pc: pc(84 + (rel('pas') - 70) * 0.4) }), tt('com.stats.recuperations', { pm: pm(5 + (rel('tac') - 70) / 7) }), `${R(10.5 + (rel('end') - 70) / 12)} km courus`);
    else if (P === 'MOC') t.push(tt('com.stats.passes_cles', { pm: pm(1.6 + (rel('vis') - 70) / 12) }), tt('com.stats.dribbles_reussis', { pm: pm(1.8 + (rel('dri') - 70) / 10) }));
    else if (P === 'AD' || P === 'AG') t.push(tt('com.stats.dribbles_reussis', { pm: pm(2 + (rel('dri') - 70) / 9) }), `pointe ${R(33 + (rel('vit') - 70) / 6)} km/h`, tt('com.stats.centres_reussis', { pc: pc(28 + (rel('pas') - 70) * 0.6) }));
    else if (P === 'BU') t.push(tt('com.stats.tirs_cadres', { pc: pc(45 + (rel('fin') - 70) * 0.8) }), tt('com.stats.duels_aeriens', { pc: pc(45 + (rel('tet') - 70)) }), `pointe ${R(32 + (rel('vit') - 70) / 6)} km/h`);
    // les tuiles de la carte joueur : toujours des pourcentages de réussite (jamais « par match »), mêmes valeurs que le texte
    const q = x => clamp(R(x), 15, 97), T = [['m', m]];
    if (P === 'G') T.push(['enc', Math.max(0, R(m * (1.35 - (J.v.sf - niv) / 45)))], ['arr', q(68 + (J.v.sf - niv) * 0.6)], ['sor', q(55 + (J.v.tet - niv))]);
    else {
      T.push(['b', b], ['pd', pd]);
      if (P === 'DC') T.push(['duel', q(58 + (avg([J.v.mar, J.v.tac, J.v.pui]) - niv) * 0.8)]);
      else if (P === 'DD' || P === 'DG') T.push(['duel', q(55 + (avg([J.v.mar, J.v.tac]) - niv) * 0.8)], ['cent', q(26 + (J.v.pas - niv) * 0.6)], ['vit', R(32 + (J.v.vit - niv) / 6)]);
      else if (P === 'MC') T.push(['pas', q(84 + (J.v.pas - niv) * 0.4)], ['duel', q(52 + (avg([J.v.tac, J.v.pui]) - niv) * 0.7)]);
      else if (P === 'MOC') T.push(['pas', q(80 + (J.v.pas - niv) * 0.4)], ['dri', q(48 + (J.v.dri - niv) * 0.8)]);
      else if (P === 'AD' || P === 'AG') T.push(['dri', q(50 + (J.v.dri - niv) * 0.8)], ['cent', q(28 + (J.v.pas - niv) * 0.6)], ['vit', R(33 + (J.v.vit - niv) / 6)]);
      else if (P === 'BU') T.push(['tir', q(45 + (J.v.fin - niv) * 0.8)], ['aer', q(45 + (J.v.tet - niv))], ['vit', R(32 + (J.v.vit - niv) / 6)]);
    }
    return { m, b, pd, txt: t.join(' · '), tuiles: T.slice(0, 5) };
  }
  // le prix, en couleur : vert (ok), ambre (amb, à la limite), rouge (neg, trop cher)
  const prix = (x, cls, lab = tt('commun.prix.prix_estime')) => `<span class="prix ${cls}">${lab} ≈ ${mv(x)}</span>`;
  // les lignes « stats » d'un joueur, identiques dans les listes du scout et du DS
  const txtStats = J => J.dataStats || (J.m != null ? tt('com.stats_t.matchs', { m: J.m }) : '');
  const lignesStats = (J, o = {}) => `<span class="mini" style="display:block">${esc(txtStats(J))}${J.ctx ? ` ${tt('commun.lignesStats.equipe_derniere')}` : ''}</span>${J.dataProf ? `<span class="mini" style="display:block">${tt('com.lignesStats.profil_data', { dataProf: esc(J.dataProf), x: o.faible ? ` · <span class="amb">${tt('com.lignesStats.championnat_plus_faible')}</span>` : '' })}</span>` : ''}`;
  // le bloc « Ce que disent les stats » des fiches joueur, identique pour le scout et le DS
  const panelStats = (J, plus = '') => `<div class="panel"><b>${tt('com.panelStats.disent_stats')}<p class="mini" style="margin:4px 0 0">${esc(txtStats(J))}${J.ctx ? ` ${tt('commun.lignesStats.equipe_derniere')}` : ''}${J.dataProf ? ` ${tt('com.panelStats.profil_data', { dataProf: esc(J.dataProf) })}` : ''}</p>${plus}</div>`;
  // le rôle visé par une recherche (même liste, même étiquette pour le scout et le DS)
  const ROLE_VISE = { titulaire: [tt('com.ROLE_VISE_titulaire.titulaire_tout_suite'), 'gold'], star: [tt('com.ROLE_VISE_star.star_gros_transfert'), 'red'], remplacant: [tt('com.ROLE_VISE_remplacant.remplacant_pour_rotation'), 'gray'], jeune: [tt('com.ROLE_VISE_jeune.jeune_developper'), ''], normal: [tt('com.ROLE_VISE_normal.renfort_sans_precision'), 'gray'], joker: [tt('cal.joker'), 'red'], perso: [tt('scout.perso.role'), 'gold'] };
  const roleTxt = t => (ROLE_VISE[t] || ROLE_VISE.normal)[0];
  const roleTag = t => `<span class="tag ${(ROLE_VISE[t] || ROLE_VISE.normal)[1]}" style="white-space:nowrap">${roleTxt(t)}</span>`;
  /* ---------- les étoiles Club Mercato : 15 paliers absolus (Bronze, Argent, Or × 1 à 5 étoiles), la même échelle dans tous les clubs ----------
     Le niveau interne (caché, ~45 à 95) devient un palier de 0 à 15 : 0 = aucune étoile en bronze, 5 = 5 bronze, 6 = 1 argent… 15 = 5 or.
     Une estimation [bas, haut] : étoiles pleines = borne basse, étoiles vides à contour = encore possible, étoiles grises = hors estimation.
     Si l'estimation chevauche deux métaux, on garde le métal du bas et une petite pastille dit jusqu'où elle peut monter (rien n'est masqué). */
  const METAUX = [['b', tt('com.METAUX.bronze')], ['a', tt('commun.METAUX.argent')], ['o', 'Or']];
  const NIV0 = 45, NIVP = 10 / 3; // un palier ≈ 3,3 points internes
  const palier = v => clamp(Math.round((v - NIV0) / NIVP), 0, 15);
  const decoupe = n => { const m = n <= 5 ? 0 : n <= 10 ? 1 : 2; return { m, k: n - 5 * m, nom: METAUX[m][1] }; };
  const nomPalier = n => { const d = decoupe(n); return tt('com.nomPalier.texte', { nom: d.nom, k: d.k }); };
  const etoile = c => `<svg class="s ${c}" viewBox="0 0 24 24" aria-hidden="true"><use href="#cm-st"/></svg>`;
  // a, b : niveaux internes (b facultatif). o.inconnu : jamais vu. o.taille : 'p' petit, 'g' grand.
  function etoiles(a, b, o = {}) {
    if (o.inconnu || a == null) return `<span class="st n ${o.taille || ''}" role="img" aria-label="${tt('com.etoiles.niveau_inconnu')}" title="${tt('com.etoiles.niveau_inconnu')}">${etoile('g').repeat(5)}</span>`;
    let n1 = palier(a), n2 = palier(b == null ? a : b); if (n2 < n1) [n1, n2] = [n2, n1];
    // deux groupes d'étoiles : le minimum et le maximum de l'estimation (décision de Jérome, 08/12) ; un seul si elle est sûre
    if (!o.proj) {
      const grp = n => { const d = decoupe(n); return `<span class="st ${METAUX[d.m][0]} ${o.taille || ''}">${[0, 1, 2, 3, 4].map(i => etoile(i < d.k ? 'f' : 'g')).join('')}</span>`; };
      const lab = n1 === n2 ? tt('com.etoiles_lab.niveau_estime', { nomPalier: nomPalier(n1) }) : tt('commun.etoiles.entre', { a: nomPalier(n1), b: nomPalier(n2) });
      return `<span class="stmm" role="img" aria-label="${lab}" title="${lab}" data-et="${n1},${n2}">${grp(n1)}${n2 !== n1 ? `<i class="stsep">–</i>${grp(n2)}` : ''}</span>`;
    }
    const d1 = decoupe(n1), d2 = decoupe(n2), meme = d1.m === d2.m || (d2.k === 0);
    const haut = meme ? (d2.m === d1.m ? d2.k : 5) : 5;
    const html = [0, 1, 2, 3, 4].map(i => etoile(i < d1.k ? 'f' : i < haut ? 'o' : 'g')).join('');
    const lab = n1 === n2 ? tt('com.etoiles_lab.niveau_estime', { nomPalier: nomPalier(n1) }) : tt('com.etoiles_lab.niveau_estime_moins_possible', { nomPalier: nomPalier(n1), nomPalier2: nomPalier(n2) });
    const plus = !meme ? `<b class="stx ${METAUX[d2.m][0]}" aria-hidden="true">→${d2.k}${etoile('f')}</b>` : '';
    return `<span class="st ${METAUX[d1.m][0]} ${o.taille || ''}" role="img" aria-label="${lab}" title="${lab}" data-et="${n1},${n2}">${html}${plus}</span>`;
  }
  // en texte, pour les phrases (verdicts, bilans) : « Argent 3★ » ou « Bronze 4★ à Argent 2★ »
  const etTexte = (a, b) => { const n1 = palier(a), n2 = palier(b == null ? a : b), t = n => { const d = decoupe(n); return `${d.nom} ${d.k}★`; }; return n1 === n2 ? t(n1) : `${t(Math.min(n1, n2))} à ${t(Math.max(n1, n2))}`; };
  // les qualités du staff (réputation, précision, flair…), notées de 0 à 5 : cinq étoiles neutres, pas de métal
  const etoilesQ = (a, b) => { const x = Math.round(a), y = Math.max(x, Math.round(b == null ? a : b)); return `<span class="st q" role="img" aria-label="${tt('com.etoilesQ.sur_5', { x: x === y ? x : x + ' à ' + y })}" title="${tt('com.etoilesQ.sur_5_2', { x2: x === y ? x : x + ' à ' + y })}">${[0, 1, 2, 3, 4].map(i => etoile(i < x ? 'f' : i < y ? 'o' : 'g')).join('')}</span>`; };
  /* ---------- pictogrammes Club Mercato : même trait arrondi, lisibles en petit (recréés en SVG d'après la bibliothèque validée) ---------- */
  const PICTOS = {
    bureau: '<path d="M3 20h18M5 20v-7h14v7M8 13V9h8v4M10 9V6h4v3"/>',
    calendrier: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/>',
    demande: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4"/>',
    reseau: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9"/>',
    jumelles: '<circle cx="6.5" cy="15.5" r="3.5"/><circle cx="17.5" cy="15.5" r="3.5"/><path d="M10 15.5h4M4 12.5 6 5h3l1 7M20 12.5 18 5h-3l-1 7"/>',
    loupe: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
    rapport: '<path d="M7 3h8l4 4v14H5V3z"/><path d="M15 3v4h4M8 12h8M8 16h5"/>',
    favori: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    contrat: '<path d="M6 3h9l4 4v8M6 3v18h7"/><path d="M9 9h6M9 13h4M14 20l2-4 5-5-2-2-5 5z"/>',
    transfert: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    budget: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 10v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4M5 14v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4"/>',
    salaire: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
    classement: '<path d="M5 20V12M12 20V5M19 20v-5"/><path d="M3 20h18"/>',
    historique: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5M12 7v5l3 2"/>',
    parametres: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    effectif: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.9 0 5 2 5 5.3"/>',
    terrain: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M12 5v14"/><circle cx="12" cy="12" r="2.5"/><path d="M3 9.5h2.5v5H3M21 9.5h-2.5v5H21"/>',
    poste: '<path d="M8 3 5 5l-2 4 3 1v10h12V10l3-1-2-4-3-2c-1 1.5-2.3 2-4 2s-3-.5-4-2z"/>',
    poignee: '<path d="m2 12 4-4 4 2 3-2 4 0 5 4M6 8l-4 4 6 6 2-1M22 12l-6 6-3-2"/><path d="m10 17 2 1.5M12.5 15l2.5 2"/>',
    coeur: '<path d="M12 20s-7.5-4.6-9-9.3C2 7.4 4.3 4.5 7.3 4.5c2 0 3.5 1.1 4.7 2.8 1.2-1.7 2.7-2.8 4.7-2.8 3 0 5.3 2.9 4.3 6.2C19.5 15.4 12 20 12 20z"/>',
    pouceHaut: '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.8 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7"/>',
    pouceBas: '<path d="M7 13V4H4v9zM7 13l4 7c1.5 0 2.5-1 2.2-2.6l-.4-3.4H19a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 17.8 4H7"/>',
    fusee: '<path d="M12 15c3-2 6-5.5 7-11-5.5 1-9 4-11 7zM9 11l-4 .5L3 14l4 .5M13 15l-.5 4L10 21l-.5-4M7 17l-2 2"/>',
    pousse: '<path d="M12 21v-9M12 12c0-4-3-6-8-6 0 4 3 6 8 6zM12 14c0-3.5 2.5-6 8-6 0 3.5-2.5 6-8 6z"/>',
    ecarter: '<path d="M6 6l12 12M18 6 6 18"/>',
    etoile: '<path d="M12 2.8l2.8 5.8 6.4.8-4.7 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3L2.8 9.4l6.4-.8z"/>',
    trophee: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    bouclier: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/>',
    sifflet: '<path d="M4 13c1-3 5-5 8-5h6v7a5 5 0 0 1-10 0M4 13H2M18 8l3-3"/>',
    message: '<path d="M4 5h16v11H9l-5 4z"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    avance: '<path d="m4 5 8 7-8 7zM12 5l8 7-8 7z"/>',
    repos: '<path d="M3 8v12M21 13v7M3 14h18M5 10h6v4H5zM11 12h8a2 2 0 0 1 2 2"/>',
    google: '', menu: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
    president: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7M12 14l-1.5 3 1.5 4 1.5-4z"/>',
    mercato: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    saison: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 15l2 2 5-5"/>'
  };
  const picto = (id, s = 20) => `<svg class="pi" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PICTOS[id] || PICTOS.etoile}</svg>`;
  // le dessin de l'étoile, une seule fois dans la page
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="cm-st" viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.45 1.2 6.45L12 17.1l-5.8 3.15 1.2-6.45L2.65 9.35l6.5-.85z" stroke-width="1.6" stroke-linejoin="round"/></symbol></svg>');
  // décors (images Kling, dossier decors/) : un bandeau photo, assombri vers le bas pour que le texte reste lisible
  const decor = (id, o = {}) => `<div class="decor${o.cl ? ' ' + o.cl : ''}" style="background-image:url(decors/${id}.webp)${o.h ? ';height:' + o.h + 'px' : ''}${o.pos ? ';background-position:' + o.pos : ''}" role="img" aria-hidden="true"></div>`;
  // LA carte joueur : une seule pour tout le jeu (scout et DS), comme sur les maquettes
  // portrait arrondi bordé menthe · nom · badge de poste + âge/club · à droite : étoiles, statut, chevron
  const iniJ = J => esc((String(J.prenom || J.nom || '?')[0] + (String(J.nom || '').split(' ').pop()[0] || '')).toUpperCase());
  // badge de poste aux couleurs de la tactique : gardien orange, défense bleu, milieu vert, attaque rouge (partout, scout et DS)
  const ligneP = p => p === 'G' ? 'g' : ['DD', 'DC', 'DG'].includes(p) ? 'd' : ['MC', 'MOC', 'MD', 'MG'].includes(p) ? 'm' : 'a';
  // les signes au bout d'une observation (supervision du scout, rapports des scouts du DS) : un seul jeu d'icônes
  // diamant = trait / geste rare positif · diamant fêlé gris-rouge = trait négatif · petite loupe ambre = à vérifier · ▲ ▼ = bonne / mauvaise action
  const SVG_DIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="dmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8FBFF"/><stop offset=".5" stop-color="#8FDDF2"/><stop offset="1" stop-color="#3FA7C9"/></linearGradient></defs><path d="M5 9.2 8.2 5h7.6L19 9.2 12 19.5z" fill="url(#dmg)" stroke="#fff" stroke-width=".7" stroke-linejoin="round"/><path d="M5 9.2h14M8.2 5l1.6 4.2L12 19.5l2.2-10.3L15.8 5M9.8 9.2 12 5l2.2 4.2" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width=".6"/><path d="M9.4 6.2 8.6 8.2" stroke="#fff" stroke-width=".9" stroke-linecap="round"/></svg>';
  const SVG_FELE = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="dmf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9CFD2"/><stop offset=".55" stop-color="#8C8F94"/><stop offset="1" stop-color="#9C3B35"/></linearGradient></defs><path d="M5 9.2 8.2 5h7.6L19 9.2 12 19.5z" fill="url(#dmf)" stroke="#E9C1BC" stroke-width=".7" stroke-linejoin="round"/><path d="M5 9.2h14M8.2 5l1.6 4.2L12 19.5M15.8 5l-1.6 4.2" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".55"/><path d="M13.4 5.2 11.6 8.4l2 1.9-2.3 2.6 1.4 1.7-1.5 3.1" fill="none" stroke="#3a0d0a" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  const SVG_LOUPE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.3" cy="10.3" r="5.6" fill="rgba(255,226,140,.18)" stroke="#FFC94D" stroke-width="2.3"/><path d="M14.6 14.6 19.5 19.5" stroke="#FFC94D" stroke-width="2.8" stroke-linecap="round"/><path d="M8 8.6a3 3 0 0 1 2.6-1.6" stroke="#FFF1C4" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>';
  const sig = (k, titre = '') => k === 'dia' ? `<span class="sign dia" title="${esc(titre)}">${SVG_DIA}</span>` : k === 'fele' ? `<span class="sign fele" title="${esc(titre)}">${SVG_FELE}</span>` : k === 'loupe' ? `<span class="sign loupe" title="${esc(titre)}">${SVG_LOUPE}</span>` : k === 'pos' ? '<span class="sign pos">▲</span>' : k === 'neg' ? '<span class="sign neg">▼</span>' : '<span class="sign"></span>';
  // jauges sur la même échelle que les étoiles (15 paliers bronze / argent / or) : pleine = sûr, hachurée = possible (scout et DS)
  const jauge15 = x => `<span class="jg15">${Array.from({ length: 15 }, (_, i) => { const c = NIV0 + (i + 0.5) * NIVP; return `<i class="${i < 5 ? 'b' : i < 10 ? 'a' : 'o'} ${!x ? '' : c <= x.lo ? 'f' : c <= x.hi ? 'h' : ''}"></i>`; }).join('')}</span>`;
  const posteB = p => p ? `<span class="cjpo ${ligneP(p)}">${esc(p)}</span>` : '';
  // taille et poids : infos publiques, tirées une fois pour toutes du joueur (même valeur partout)
  const gabarit = J => { const n = (+J.uid || String(J.nom).length) * 2654435761 >>> 0, b = { G: 189, DC: 186, DD: 178, DG: 177, MC: 180, MOC: 176, AD: 175, AG: 175, BU: 183 }[J.poste] || 180, t = b + (n % 11) - 5, p = Math.round((t - 100) * 0.92 + ((n >> 5) % 7) - 3); return { t: (t / 100).toFixed(2).replace('.', ',') + ' m', p: p + ' kg' }; };
  // l'en-tête joueur des maquettes (supervision, rapport, entretien, négociation) : photo, nom, âge, poste | club | pays
  const enteteJoueur = (J, o = {}) => { const cl = o.club != null ? o.club : J.club, ec = !J.libre && window.FS_CLUBS && FS_CLUBS.ecusson ? FS_CLUBS.ecusson(cl, 32) : '', fl = drapeau(natDe(J)), dv = J.libre ? '' : o.div != null ? o.div : ligueDe(J); // 18/12 : un joueur libre = « Libre », sans écusson ni division
    // nationalité du joueur = drapeau près du nom ; pays du club = sa division, à côté de l'écusson
    return `<div class="suph${o.cl ? ' ' + o.cl : ''}"><span class="ava cjp supp">${iniJ(J)}${window.FS_IMG(J)}</span><span class="supn"><b>${o.nom || esc(J.nom)}${fl ? ` <span class="cjf">${fl}</span>` : ''}</b><span class="supa"><span>${tt('commun.carte.age', { age: J.age })}</span>${posteB(J.poste)}${o.posteNom ? `<span class="supl">${esc(o.posteNom)}</span>` : ''}</span></span>${cl ? `<span class="supc">${ec}<span>${esc(window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(cl) : cl)}</span>${dv ? `<span class="supd">${esc(dv)}</span>` : ''}</span>` : ''}</div>`; };
  // « Malo Perrin » → « M. Perrin » (listes, comme la maquette)
  const nomCourt = J => { const t = String(J.prenom && !String(J.nom).startsWith(J.prenom) ? J.prenom + ' ' + J.nom : J.nom).trim().split(/\s+/); return esc(t.length > 1 ? t[0][0] + '. ' + t.slice(1).join(' ') : t[0]); };
  const statut = (txt, ton = 'gr') => `<span class="cjst ${ton}">${txt}</span>`;
  // LA carte joueur (règle de Jérome, 08/12) : une seule carte verte, STRICTEMENT la même sur toutes les pages (scout et DS)
  // portrait haut qui remplit la carte · nom + drapeau (nationalité) · poste + profil data · âge · club + division
  // · étoiles min-max (si observé) + prix estimé en couleur · tuiles de stats. Sélection = même carte + contour doré lumineux (.on).
  const TUI = { m: 'matchs', b: 'buts', pd: 'passes_d', duel: 'duels', aer: 'aeriens', cent: 'centres', pas: 'passes', dri: 'dribbles', tir: 'tirs', arr: 'arrets', sor: 'sorties', enc: 'encaisses', vit: 'vitesse' };
  const PCT = { duel: 1, aer: 1, cent: 1, pas: 1, dri: 1, tir: 1, arr: 1, sor: 1 };
  // toujours une rangée de tuiles (des tirets quand on n'a pas encore les stats) : toutes les cartes ont la même hauteur
  const tuiles = (J, T) => (T || J.dataT || (J.m != null ? [['m', J.m], ['b', '–'], ['pd', '–']] : [['m', '–'], ['b', '–'], ['pd', '–']])).map(([k, v]) => `<span class="cjt"><b>${v}${PCT[k] ? '<i>%</i>' : k === 'vit' ? '<i>km/h</i>' : ''}</b><span>${tt('commun.tuiles.' + TUI[k])}</span></span>`).join('');
  const ligueDe = J => { const L = window.FS_MONDE && J.lg && window.FS_MONDE.LIGUES[J.lg]; if (L) return L.nom; const r = carteJoueur[document.body.classList.contains('ds') ? 'ds' : 'scout']; return r && r.ligue ? r.ligue(J) : ''; };
  const natDe = J => typeof J.nat === 'string' ? J.nat : J.nk;
  // 08/12 nuit : la division en court sur la carte (« D2 🇧🇪 ») : la ligne du club tient toujours sur une ligne, toutes les cartes ont la même hauteur
  const divCourt = J => { const M = window.FS_MONDE, L = M && J.lg && M.LIGUES[J.lg]; if (!L) return ligueDe(J); const d = M.ORDRE.filter(k => M.LIGUES[k].pays === L.pays && !k.startsWith('res-')); const n = Math.max(1, d.filter(k => M.LIGUES[k].niv > L.niv).length + 1); return `D${n} ${drapeau(L.pays)}`; };
  const carteJoueur = (J, o = {}) => {
    const t = o.el || (o.attrs ? 'button' : 'div');
    const std = !o.libre && J && J.v && J.poste;
    if (!std) {
      const nom = o.nom != null ? o.nom : esc(J.prenom && !String(J.nom).startsWith(J.prenom) ? J.prenom + ' ' + J.nom : J.nom);
      const meta = o.meta != null ? o.meta : [J.age ? tt('commun.carte.age', { age: J.age }) : '', o.club !== false && J.club ? esc(J.club) : ''].filter(Boolean).join(' · ');
      const po = o.poste !== undefined ? o.poste : J.poste;
      return `<${t} class="cj${o.cl ? ' ' + o.cl : ''}"${t === 'button' ? ' type="button"' : ''}${o.attrs ? ' ' + o.attrs : ''}>${o.avant || ''}<span class="ava cjp">${iniJ(J)}${window.FS_IMG(J)}</span><span class="cjb"><span class="cjn">${nom}${o.apresNom || ''}</span>${po || meta ? `<span class="cjm">${posteB(po)}${meta ? `<span>${meta}</span>` : ''}</span>` : ''}${o.ligne ? `<span class="cjl">${o.ligne}</span>` : ''}${o.sous || ''}</span>${o.droite ? `<span class="cjr">${o.droite}</span>` : ''}${o.chev ? '<span class="cjc" aria-hidden="true">›</span>' : ''}</${t}>`;
    }
    const role = carteJoueur[document.body.classList.contains('ds') ? 'ds' : 'scout'] || {};
    const est = o.est !== undefined ? o.est : role.est ? role.est(J) : null;
    const px = o.prix !== undefined ? o.prix : role.prix ? role.prix(J) : null;
    const club = o.club != null ? o.club : J.club, div = J.libre ? '' : o.div != null ? o.div : divCourt(J);
    const ec = club && !J.libre && window.FS_CLUBS && FS_CLUBS.ecusson ? FS_CLUBS.ecusson(club, 18) : '';
    const fl = drapeau(natDe(J));
    const prof = o.profil !== undefined ? o.profil : J.dataProf;
    // 08/12 soir : portrait intégré (collé au bord gauche, pleine hauteur, fondu), nom jamais coupé, une seule ligne d'étoiles,
    // ce que la page ajoute (statut, rapport rendu…) sur la ligne du poste, à droite, sans rien chevaucher
    return `<${t} class="cj std${o.cl ? ' ' + o.cl : ''}"${t === 'button' ? ' type="button"' : ''}${o.attrs ? ' ' + o.attrs : ''}>${o.avant || ''}<span class="ava cjp" aria-hidden="true">${iniJ(J)}${window.FS_IMG(J)}</span><span class="cjb">`
      + `<span class="cjn${String(o.nom != null ? o.nom : nomCourt(J)).replace(/<[^>]*>|&\w+;/g, 'x').length > 16 ? ' lg' : ''}"><span class="cjnn">${o.nom != null ? o.nom : nomCourt(J)}</span>${fl ? `<span class="cjf" title="${esc(J.nat && J.nat.pays || '')}">${fl}</span>` : ''}<span class="cja">${tt('commun.carte.age', { age: J.age })}</span>${o.apresNom || ''}</span>`
      + `<span class="cjm">${posteB(o.poste !== undefined ? o.poste : J.poste)}${o.forme !== false && role.forme ? formeFleche(role.forme(J)) : ''}${prof && !o.droite ? `<span class="cjpr">${esc(prof)}</span>` : ''}${o.droite ? `<span class="cjd">${o.droite}</span>` : ''}</span>`
      + (club ? `<span class="cjc2">${ec}<span>${esc(window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(club) : club)}${div ? ` · ${esc(div)}` : ''}</span></span>` : '')
      + `<span class="cje">${est === false ? '' : est ? etoiles(est[0], est[1], { taille: 'p', minmax: 1 }) : etoiles(null, null, { inconnu: 1, taille: 'p' })}${px ? `<span class="prix ${px.cls || ''}">${mv(px.v)}</span>` : ''}</span>`
      + (o.tuiles === false ? '' : `<span class="cjts">${tuiles(J, role.tuiles ? role.tuiles(J) : null)}</span>`)
      + (o.sous ? `<span class="cjx2">${o.sous}</span>` : '')
      + (o.bas ? `<span class="cjx2">${o.bas}</span>` : '')
      + `</span>${o.chev ? '<span class="cjc" aria-hidden="true">›</span>' : ''}</${t}>`;
  };
  // l'en-tête commun (maquettes ChatGPT) : [retour] logo · Saison N · budget
  const haut = o => `${o.back ? `<button class="back" id="bk" aria-label="${tt('commun.haut.retour')}">${tt('commun.haut.retour')}</button>` : ''}<span class="cmh4"><img src="icone/logo.webp" alt="${tt('commun.haut.club_mercato')}" decoding="async"></span><span class="tpills">${o.saison ? `<span class="tpill tsai">${tt('com.haut.saison', { picto: picto('calendrier', 17), saison: o.saison })}</span>` : ''}${o.budget != null ? `<span class="money" title="${o.titre || tt('com.haut.budget')}">${picto('budget', 17)}<b>${o.budget}</b></span>` : ''}</span>${window.FS_SON ? FS_SON.bouton() : ''}`;
  // le drapeau d'un pays à partir de sa clé (fr, pt, en…)
  const drapeau = k => { k = String(k || ''); if (k === 'en') return '🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}'; if (k === 'sc') return '🏴\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}'; return k.length === 2 ? String.fromCodePoint(...[...k.toUpperCase()].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : ''; };
  // bilan de saison façon trophée (maquette 16), commun scout et DS : trophée + 3 chiffres, puis faits marquants
  const bilanHaut = (saison, L) => `<div class="supt"><span><h1>${tt('commun.bilanHaut.bilan_saison')}</h1><span class="sw"></span></span></div><div class="bilh"><div class="bilt">${tt('com.bilanHaut.saison', { picto: picto('trophee', 58), saison })}<span>${tt('com.bilanHaut.bilan')}</span></div>${L.map(([ic, v, lab]) => `<div class="bils">${picto(ic, 26)}<b>${v}</b><span>${lab}</span></div>`).join('')}</div>`;
  const faits = (L, titre = tt('com.faits.faits_marquants')) => L.length ? `<div class="faits"><h3>${titre}</h3>${L.map(([ok, t]) => `<div class="fait ${ok === false ? 'non' : ok === 'et' ? 'et' : ''}"><i>${ok === false ? '✕' : ok === 'et' ? '★' : '✓'}</i><span>${t}</span></div>`).join('')}</div>` : '';
  // les deux notes lisibles d'un contact (scout et DS) : Relation (ton lien) et Fiabilité (ses tuyaux), sur 10
  const c10 = x => Math.max(1, Math.min(10, x));
  const noteRel = c => c10(Math.round(c.rel != null ? c.rel * 2 : c.type === 'ds' ? 7 : c.type === 'ami' ? 8 : 6));
  const noteFiab = c => c10(Math.round(c.fiab * 10));
  const notesC = c => `<span class="rnotes"><span>${tt('res.relation')} <b>${noteRel(c)}/10</b></span><span>${tt('res.fiabilite')} <b>${noteFiab(c)}/10</b></span></span>`;
  // un contact du réseau, pareil pour le scout et le DS : la carte de liste, l'en-tête de sa fiche, l'en-tête d'un appel
  const visageC = c => ({ id: 'ct' + c.id, nom: c.nom, age: 47, ph: c.ph || undefined });
  const carteContact = (c, o = {}) => carteJoueur(visageC(c), { attrs: o.attrs || '', nom: esc(c.nom), poste: null, meta: esc(c.role), sous: `${notesC(c)}${o.tuy ? tuyChip() : o.connait ? `<span class="rconn">${tt('res.connait', { nom: esc(o.connait) })}</span>` : ''}`, chev: 1, cl: o.connait || o.tuy ? 'hot' : '' });
  const enteteContact = c => `<div class="ctg cmc"><span class="ava ctgp">${esc(c.nom[0])}${window.FS_IMG(visageC(c))}</span><span class="ctgn"><b>${esc(c.nom)}</b><small>${esc(c.role)}</small>${notesC(c)}</span></div>`;
  const telHaut = c => `<div class="enth tel"><span class="ava entp hg">${esc(c.nom[0])}${window.FS_IMG(visageC(c))}</span><span class="entn"><small class="telc">${picto('message', 16)} ${tt('res.appel_cours')}</small><b>${esc(c.nom)}</b><small>${esc(c.role)}</small></span></div>`;
  const bulle = (c, t, moi) => moi ? `<div class="msg me"><p>${esc(t)}</p></div>` : `<div class="msg them"><span class="ava msgp">${esc(c.nom[0])}${window.FS_IMG(visageC(c))}</span><p>${esc(t)}</p></div>`;
  /* 14/12 : les bruits de couloir du réseau (recruteur et DS, même code) : un contact qui a quelque chose pour toi est DORÉ dans Réseau ;
     tu l'appelles, il te le donne. Vrai ou faux selon sa fiabilité (rien dans le texte ne le trahit : seule sa note de fiabilité compte). */
  const tuyChip = () => `<span class="rconn rtuy">${picto('message', 13)} ${tt('tuy.nom')}</span>`;
  const tuyBloc = c => `<div class="tuyb"><span>${tt('tuy.a_quelque_chose', { prenom: esc(c.nom.split(' ')[0]) })}</span><button class="btn" id="tuyok" type="button">${picto('message', 18)} ${tt('res.appeler')}</button></div>`;
  // le coup de fil : il ouvre, je l'écoute, il donne son bruit de couloir, il conclut
  const tuyFil = (c, txt) => [[0, pick1(tt.l('tuy.ouv'))], [1, pick1(tt.l('tuy.moi'))], [0, txt], [0, pick1(tt.l('tuy.fin'))]];
  const tuyAppel = (c, fil) => `${decor('scene-appel', { pos: 'center 80%' })}${telHaut(c)}<div class="fil">${fil.map(([moi, t]) => bulle(c, t, moi)).join('')}</div>`;
  const pick1 = L => L[Math.floor(Math.random() * L.length)];
  // ce que dit le contact quand il donne un nom : le même enthousiasme, que ce soit vrai ou non
  const tuyTxt = (k, v) => pick1(tt.l('tuy.' + k)).replace(/\{(\w+)\}/g, (m, x) => v[x] != null ? v[x] : m);
  /* 14/12 : les coupes (monde.js) : le parcours d'un club, le tableau d'une coupe, le palmarès ; communs au recruteur et au DS */
  const tourCourt = n => /^Phase de ligue · (J\d+)/.test(n) ? n.replace(/^Phase de ligue · /, '') : ({ Finale: tt('cal.t.finale'), 'Demi-finales': '1/2', 'Quarts de finale': '1/4', 'Huitièmes de finale': '1/8', 'Tour préliminaire': tt('cal.t.prelim') }[n] || n.replace(/ de finale$/, ''));
  const tourLong = n => /^Phase de ligue · J(\d+)/.test(n) ? tt('cal.t.phase', { j: n.match(/J(\d+)/)[1] }) : ({ Finale: tt('cal.t.finale'), 'Demi-finales': tt('cal.t.demi'), 'Quarts de finale': tt('cal.t.quart'), 'Huitièmes de finale': tt('cal.t.huitieme'), 'Tour préliminaire': tt('cal.t.prelim') }[n] || n);
  const coupeStatut = p => p.gagne ? statut(tt('ds.coupe.vainqueur'), 'or') : p.elimine ? statut(tt('ds.coupe.eliminee'), 'rg') : statut(p.joues.length ? tt('ds.coupe.en_course') : tt('ds.coupe.a_venir'), 'ok');
  const scoreM = (m, nom) => { const dom = m.a === nom, bp = dom ? m.ga : m.gb, bc = dom ? m.gb : m.ga; return `<span class="dl ${bp > bc ? 'pos' : 'neg'}">${bp}-${bc}${m.tab ? ' tab' : ''}</span>`; };
  function parcoursHtml(W, nom) {
    const M = window.FS_MONDE; if (!W || !M) return '';
    const adv = m => m.a === nom ? m.b : m.a;
    return M.parcours(W, nom).map(p => `<button class="cmc cupc" data-coupe="${esc(p.C.id)}"><span class="cuph"><b>${esc(p.C.nom)}</b>${coupeStatut(p)}</span>
      ${p.joues.slice(-3).map(x => `<span class="e"><span class="d">${esc(tourCourt(x.T.nom))}</span><span class="x">${esc(window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(adv(x.m)) : adv(x.m))}</span>${scoreM(x.m, nom)}</span>`).join('')}
      ${p.prochain ? `<span class="e nxt"><span class="d">${esc(tourCourt(p.prochain.T.nom))}</span><span class="x">${esc(adv(p.prochain.m))}</span><span class="dl">${esc(M.dateJ(p.prochain.T.j))}</span></span>` : !p.joues.length && !p.elimine ? `<span class="e nxt"><span class="x">${tt('cal.entre_plus_tard')}</span></span>` : ''}</button>`).join('');
  }
  // une coupe : sa phase de ligue (classement), ses tours à élimination directe (les derniers), son palmarès
  function coupeHtml(W, id, nom) {
    const M = window.FS_MONDE; if (!W || !M) return '';
    M.completer(W);
    const C = W.coupes.L.find(x => x.id === id); if (!C) return '';
    const ct = c => esc(window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(c) : c);
    const mm = m => `<div class="e${m.a === nom || m.b === nom ? ' us' : ''}"><span class="x">${ct(m.a)}</span><span class="dl">${m.ga != null ? `${m.ga}-${m.gb}${m.tab ? ' tab' : ''}` : '–'}</span><span class="x r">${ct(m.b)}</span></div>`;
    const ko = C.tours.filter(T => !T.ph && T.m && (T.n <= 16 || T.m.some(m => m.a === nom || m.b === nom))).reverse();
    const ph = C.table && C.table.some(t => t.j) ? M.tableTriee(C) : null;
    const palm = ((W.palm || {})[id] || []).slice().reverse().slice(0, 8);
    return `<p class="kick" style="margin:0">${esc(C.type === 'cont' ? tt('cal.coupe_cont') : tt('cal.coupe_nat'))}</p><h2 style="margin-top:2px">${esc(C.nom)}</h2>
      ${C.v ? `<p class="mini">${tt('cal.vainqueur', { v: esc(C.v) })}</p>` : ''}
      ${ko.map(T => `<div class="sh"><h2 class="h2" style="font-size:18px">${esc(tourLong(T.nom))}</h2><span class="mini">${esc(M.dateJ(T.j))}</span></div><div class="panel lines cupm">${T.m.map(mm).join('')}</div>`).join('')}
      ${ph ? `<div class="sh"><h2 class="h2" style="font-size:18px">${tt('cal.phase_ligue')}</h2></div><div class="panel scroll"><table><tr><th>#</th><th>Club</th><th class="n">J</th><th class="n">${tt('commun.ficheClassement_innerHTM.pts')}</th></tr>${ph.map((t, i) => `<tr style="${t.nom === nom ? 'color:var(--green);font-weight:800' : ''}"><td class="${i < C.K ? 'pos' : ''}">${i + 1}</td><td>${esc(t.nom)}</td><td class="n">${t.j}</td><td class="n"><b>${t.pts}</b></td></tr>`).join('')}</table></div><p class="mini" style="margin-top:6px">${tt('cal.phase_qualif', { k: C.K })}</p>` : ''}
      ${!ko.length && !ph ? `<p class="mini">${tt('cal.pas_commence', { d: esc(M.dateJ(C.tours[0].j)) })}</p>` : ''}
      ${palm.length ? `<div class="sh"><h2 class="h2" style="font-size:18px">${tt('ds.ficheMonde.palmares')}</h2></div><div class="panel lines">${palm.map(x => `<div class="e"><span class="d">${esc(x.an)}</span><span class="x"><b>${esc(x.v)}</b> <small>${tt('cal.contre', { f: esc(x.f) })}</small></span></div>`).join('')}</div>` : ''}`;
  }
  // toutes les coupes du monde de la saison, par pays et par zone : pour suivre (et ouvrir) n'importe laquelle
  function listeCoupesHtml(W) {
    const M = window.FS_MONDE; if (!W || !M) return '';
    M.completer(W);
    return `<div class="cmlist cupl">${W.coupes.L.map(C => `<button class="cmli" data-coupe="${esc(C.id)}"><span class="ic">${drapeau(C.pays || '') || '🏆'}</span><span class="grow">${esc(C.nom)}<small class="cmls">${C.v ? tt('cal.vainqueur', { v: esc(C.v) }) : esc(tourLong((C.tours[C.i] || C.tours[C.tours.length - 1]).nom))}</small></span><span class="chev">›</span></button>`).join('')}</div>`;
  }
  /* 14/12 : le travail hors mercato, commun au recruteur et au directeur sportif ----------
     repérer (les meilleurs d'un championnat, par poste), garder un joueur pour le mercato, et à l'ouverture voir ce qu'il est devenu */
  // classer un championnat par ce que disent les stats (matchs, buts, passes décisives, le reste un peu)
  const scoreData = J => (J.dataT || [['m', J.m], ['b', J.b], ['pd', J.pd]]).reduce((t, [k, v]) => t + (parseFloat(String(v).replace(',', '.')) || 0) * ({ m: 0.25, b: 2, pd: 1.5 }[k] != null ? { m: 0.25, b: 2, pd: 1.5 }[k] : 0.04), 0);
  // quelques mois plus tard : il a pu signer ailleurs ; sinon sa cote a bougé (les jeunes montent, les plus de 30 ans baissent)
  const evolGarde = (J, val, rnd, gauss) => {
    const a = J.age || 25, parti = rnd() < (a >= 22 && a <= 28 ? 0.16 : 0.1);
    const f = Math.max(0.7, Math.min(1.45, (a < 22 ? 1.12 : a >= 30 ? 0.9 : 1) + gauss() * (a < 22 ? 0.1 : 0.07)));
    return { parti, val: val * f };
  };
  const celluleGarde = (carte, attr, fait, lab, labFait) => `<div class="lcell">${carte}<div class="ctga"><button class="btn sec" ${attr} ${fait ? 'disabled' : ''} type="button">${fait ? '✓ ' + labFait : lab}</button></div></div>`;
  const reperage = o => `<div class="supt"><span><h1>${tt('com.hm.reperer')}</h1><span class="sw"></span></span></div>
    <div class="pchips rpl">${o.ligues.map(([k, nm]) => `<button class="chip ${k === o.lg ? 'on' : ''}" data-rlg="${k}" type="button">${esc(nm)}</button>`).join('')}</div>
    <div class="pchips rpp">${o.postes.map(([p, nm]) => `<button class="chip ${p === o.po ? 'on' : ''}" data-rpo="${p}" type="button" aria-label="${esc(nm)}">${esc(p)}</button>`).join('')}</div>
    ${o.classement ? `<p style="margin:2px 2px 10px"><button class="link" data-rcl="1" type="button">${picto('classement', 16)} ${tt('com.hm.classement')}</button></p>` : ''}
    ${o.cellules.join('')}`;
  // l'écran d'ouverture du mercato : chaque joueur gardé, encore là (cote d'avant → d'aujourd'hui) ou parti
  const ouvertureHtml = L => `<div class="supt"><span><h1>${tt('com.hm.ouverture')}</h1><span class="sw"></span></span></div>
    ${L.map(x => carteJoueur(x.J, { cl: x.parti ? 'nu' : '', bas: x.parti ? statut(tt('com.hm.parti', { club: esc(x.parti) }), 'rg') : statut(tt('com.hm.cote', { avant: mv(x.avant), apres: mv(x.apres) }), x.apres > x.avant * 1.05 ? 'or' : x.apres < x.avant * 0.95 ? 'gr' : 'ok') })).join('')}`;
  // 14/12 : 21 nationalités de plus (36 en tout), communes au recruteur et au DS ; visages pris dans les banques existantes (LOOK)
  window.FS_NATS_PLUS = {
    hr: { pays: tt('commun.NATS_pays.croatie'), sel: tt('commun.NATS_sel.vatreni'), villes: ["Zagreb", "Split", "Rijeka", "Osijek"], pre: ["Luka", "Ivan", "Marko", "Josip", "Mateo", "Ante", "Petar", "Domagoj", "Nikola", "Dario", "Lovro", "Borna", "Mislav", "Filip"], nom: ["Kovačić", "Perišić", "Vlašić", "Jurić", "Babić", "Horvat", "Marić", "Matić", "Šimić", "Pavlović", "Grgić", "Brozović", "Erceg", "Budimir"] },
    rs: { pays: tt('commun.NATS_pays.serbie'), sel: tt('commun.NATS_sel.orlovi'), villes: ["Belgrade", "Novi Sad", "Niš", "Kragujevac"], pre: ["Nemanja", "Dušan", "Stefan", "Aleksandar", "Lazar", "Uroš", "Miloš", "Strahinja", "Filip", "Veljko", "Nikola", "Andrija"], nom: ["Jovanović", "Petrović", "Nikolić", "Ilić", "Đorđević", "Stojanović", "Marković", "Lukić", "Gudelj", "Babić", "Milenković", "Živković"] },
    pl: { pays: tt('commun.NATS_pays.pologne'), sel: tt('commun.NATS_sel.bialo_czerwoni'), villes: ["Varsovie", "Cracovie", "Poznań", "Gdańsk", "Łódź"], pre: ["Jakub", "Kacper", "Mateusz", "Bartosz", "Szymon", "Kamil", "Piotr", "Michał", "Przemysław", "Krystian", "Dawid", "Patryk"], nom: ["Kowalski", "Nowak", "Wiśniewski", "Zieliński", "Lewandowski", "Kamiński", "Szymański", "Piątek", "Bednarek", "Frankowski", "Grosicki", "Moder"] },
    dk: { pays: tt('commun.NATS_pays.danemark'), sel: tt('commun.NATS_sel.danish_dynamite'), villes: ["Copenhague", "Aarhus", "Odense", "Aalborg"], pre: ["Mikkel", "Rasmus", "Mathias", "Jonas", "Frederik", "Anders", "Kasper", "Christian", "Andreas", "Emil", "Mads", "Oliver"], nom: ["Jensen", "Nielsen", "Hansen", "Pedersen", "Andersen", "Christensen", "Larsen", "Sørensen", "Kristensen", "Højbjerg", "Damsgaard", "Skov"] },
    se: { pays: tt('commun.NATS_pays.suede'), sel: tt('commun.NATS_sel.blagult'), villes: ["Stockholm", "Göteborg", "Malmö", "Uppsala"], pre: ["Viktor", "Emil", "Alexander", "Isak", "Gustav", "Linus", "Oscar", "Anton", "Jesper", "Hugo", "Elias", "Samuel"], nom: ["Andersson", "Johansson", "Karlsson", "Nilsson", "Eriksson", "Lindqvist", "Larsson", "Forsberg", "Lindelöf", "Bergvall", "Ekdal", "Svensson"] },
    no: { pays: tt('commun.NATS_pays.norvege'), sel: tt('commun.NATS_sel.landslaget'), villes: ["Oslo", "Bergen", "Trondheim", "Stavanger"], pre: ["Martin", "Sander", "Kristian", "Jørgen", "Erling", "Fredrik", "Ola", "Morten", "Håkon", "Sivert", "Henrik", "Leo"], nom: ["Hansen", "Johansen", "Olsen", "Larsen", "Berg", "Haugen", "Strand", "Ødegaard", "Sørloth", "Thorstvedt", "Aursnes", "Østigård"] },
    ch: { pays: tt('commun.NATS_pays.suisse'), sel: tt('commun.NATS_sel.nati'), villes: ["Zurich", "Bâle", "Genève", "Berne", "Lausanne"], pre: ["Nico", "Fabian", "Remo", "Silvan", "Ruben", "Noah", "Dan", "Cédric", "Kevin", "Yvon", "Denis", "Ardon"], nom: ["Müller", "Meier", "Schmid", "Keller", "Widmer", "Freuler", "Zakaria", "Xhaka", "Elvedi", "Ndoye", "Vargas", "Rieder"] },
    at: { pays: tt('commun.NATS_pays.autriche'), sel: tt('commun.NATS_sel.burschen'), villes: ["Vienne", "Graz", "Linz", "Salzbourg"], pre: ["Lukas", "Florian", "Maximilian", "Stefan", "Philipp", "Marcel", "Konrad", "Christoph", "Patrick", "Nicolas", "Romano", "Kevin"], nom: ["Gruber", "Huber", "Bauer", "Wagner", "Pichler", "Steiner", "Moser", "Mayer", "Laimer", "Posch", "Schlager", "Grillitsch"] },
    sc: { pays: tt('commun.NATS_pays.ecosse'), sel: tt('commun.NATS_sel.tartan_army'), villes: ["Glasgow", "Édimbourg", "Aberdeen", "Dundee"], pre: ["Callum", "Lewis", "Ryan", "Scott", "Kieran", "Ross", "Lyndon", "Billy", "Calum", "Fraser", "Craig", "Jamie"], nom: ["McGregor", "Robertson", "McTominay", "Campbell", "Stewart", "MacLeod", "Gilmour", "Armstrong", "Fraser", "Christie", "McKenna", "Hendry"] },
    tr: { pays: tt('commun.NATS_pays.turquie'), sel: tt('commun.NATS_sel.ay_yildizlilar'), villes: ["Istanbul", "Ankara", "Izmir", "Trabzon", "Bursa"], pre: ["Emre", "Burak", "Arda", "Kerem", "Mert", "Yusuf", "Ferdi", "Hakan", "Orkun", "Cengiz", "Kaan", "Barış"], nom: ["Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Aydın", "Öztürk", "Kökçü", "Güler", "Akgün", "Ünder", "Kahveci"] },
    gr: { pays: tt('commun.NATS_pays.grece'), sel: tt('commun.NATS_sel.galanolefki'), villes: ["Athènes", "Thessalonique", "Patras", "Héraklion"], pre: ["Giorgos", "Dimitris", "Kostas", "Nikos", "Christos", "Vangelis", "Anastasios", "Panagiotis", "Fotis", "Tasos", "Giannis", "Manolis"], nom: ["Papadopoulos", "Georgiou", "Pavlidis", "Mantalos", "Bakasetas", "Tzolis", "Giakoumakis", "Siopis", "Hatzidiakos", "Koulierakis", "Mavropanos", "Konstantelias"] },
    cm: { pays: tt('commun.NATS_pays.cameroun'), sel: tt('commun.NATS_sel.lions_indomptables'), villes: ["Douala", "Yaoundé", "Bafoussam", "Garoua"], pre: ["Samuel", "Vincent", "André", "Karl", "Bryan", "Frank", "Olivier", "Jean-Charles", "Christian", "Georges", "Junior", "Martin"], nom: ["Mbeumo", "Anguissa", "Toko Ekambi", "Castelletto", "Ngadeu", "Onana", "Nkoudou", "Moukoko", "Tolo", "Mbappé", "Ngamaleu", "Kunde"] },
    ml: { pays: tt('commun.NATS_pays.mali'), sel: tt('commun.NATS_sel.aigles'), villes: ["Bamako", "Sikasso", "Ségou", "Kayes"], pre: ["Moussa", "Amadou", "Yves", "Lassana", "Sékou", "Mamadou", "Kalifa", "Hamari", "Boubacar", "Adama", "Ibrahima", "Nene"], nom: ["Traoré", "Coulibaly", "Diarra", "Keïta", "Haïdara", "Doumbia", "Bissouma", "Sangaré", "Dembélé", "Samassékou", "Konaté", "Touré"] },
    dz: { pays: tt('commun.NATS_pays.algerie'), sel: tt('commun.NATS_sel.fennecs'), villes: ["Alger", "Oran", "Constantine", "Sétif", "Annaba"], pre: ["Riyad", "Ismaël", "Amine", "Houssem", "Yacine", "Farès", "Ramy", "Rayan", "Nabil", "Saïd", "Badredine", "Aïssa"], nom: ["Mahrez", "Bennacer", "Aouar", "Gouiri", "Belaïli", "Benrahma", "Zerrouki", "Atal", "Mandi", "Bensebaini", "Chaïbi", "Boudaoui"] },
    tn: { pays: tt('commun.NATS_pays.tunisie'), sel: tt('commun.NATS_sel.aigles_carthage'), villes: ["Tunis", "Sfax", "Sousse", "Monastir"], pre: ["Hannibal", "Ellyes", "Wahbi", "Aïssa", "Youssef", "Montassar", "Anis", "Ali", "Naïm", "Hamza", "Seifeddine", "Mohamed Ali"], nom: ["Mejbri", "Skhiri", "Khazri", "Laïdouni", "Msakni", "Talbi", "Ben Slimane", "Abdi", "Sliti", "Jaziri", "Rafia", "Dräger"] },
    ng: { pays: tt('commun.NATS_pays.nigeria'), sel: tt('commun.NATS_sel.super_eagles'), villes: ["Lagos", "Abuja", "Kano", "Ibadan", "Enugu"], pre: ["Victor", "Samuel", "Ademola", "Alex", "Wilfred", "Calvin", "Moses", "Kelechi", "Frank", "Terem", "Raphael", "Chidera"], nom: ["Osimhen", "Lookman", "Iwobi", "Ndidi", "Onyeka", "Chukwueze", "Aina", "Ekong", "Bassey", "Moffi", "Simon", "Onuachu"] },
    gn: { pays: tt('commun.NATS_pays.guinee'), sel: tt('commun.NATS_sel.syli_national'), villes: ["Conakry", "Kankan", "Labé", "Nzérékoré"], pre: ["Serhou", "Ilaix", "Amadou", "Mohamed", "Morgan", "Aguibou", "Issiaga", "Mouctar", "Facinet", "Naby", "Saïdou", "Ousmane"], nom: ["Guirassy", "Camara", "Bah", "Diallo", "Sylla", "Soumah", "Kanté", "Barry", "Conté", "Keïta", "Touré", "Sow"] },
    uy: { pays: tt('commun.NATS_pays.uruguay'), sel: tt('commun.NATS_sel.celeste'), villes: ["Montevideo", "Salto", "Paysandú", "Maldonado"], pre: ["Federico", "Rodrigo", "Darwin", "Facundo", "Ronald", "Nahitan", "Manuel", "Matías", "Agustín", "Maximiliano", "Giorgian", "Brian"], nom: ["Valverde", "Bentancur", "Núñez", "Pellistri", "Araújo", "Ugarte", "Olivera", "De Arrascaeta", "Viña", "Giménez", "Rodríguez", "Cáceres"] },
    co: { pays: tt('commun.NATS_pays.colombie'), sel: tt('commun.NATS_sel.cafeteros'), villes: ["Medellín", "Cali", "Barranquilla", "Bogotá"], pre: ["Luis", "James", "Jhon", "Daniel", "Richard", "Jefferson", "Yerry", "Davinson", "Juan Camilo", "Jhon Jader", "Kevin", "Wilmar"], nom: ["Díaz", "Rodríguez", "Arias", "Muñoz", "Ríos", "Lerma", "Mina", "Sánchez", "Cuesta", "Córdoba", "Borré", "Carrascal"] },
    kr: { pays: tt('commun.NATS_pays.coree_sud'), sel: tt('commun.NATS_sel.taeguk'), villes: ["Séoul", "Busan", "Incheon", "Daegu"], pre: ["Min-jae", "Heung-min", "Kang-in", "Hee-chan", "Jae-sung", "Gue-sung", "Seung-ho", "In-beom", "Woo-yeong", "Hyun-jun", "Jun-ho", "Ji-soo"], nom: ["Kim", "Lee", "Park", "Hwang", "Jeong", "Cho", "Son", "Oh", "Bae", "Yang", "Seol", "Paik"] },
    us: { pays: tt('commun.NATS_pays.etats_unis'), sel: tt('commun.NATS_sel.stars_stripes'), villes: ["Dallas", "Philadelphie", "Seattle", "Atlanta", "New York"], pre: ["Christian", "Weston", "Tyler", "Gio", "Brenden", "Timothy", "Sergiño", "Ricardo", "Folarin", "Malik", "Joe", "Haji"], nom: ["Pulisic", "McKennie", "Adams", "Reyna", "Aaronson", "Weah", "Dest", "Pepi", "Balogun", "Tillman", "Scally", "Robinson"] },
  };
  // des Français aux noms plus variés (toutes les régions, toutes les origines)
  window.FS_FR_PLUS = { pre: ["Baptiste", "Valentin", "Arthur", "Gabriel", "Louis", "Jules", "Paul", "Raphaël", "Antoine", "Benjamin", "Dylan", "Teddy", "Steven", "Ludovic", "Jérémy", "Mathieu", "Thibault", "Yohan", "Axel", "Esteban", "Mattéo", "Nolan", "Timothé", "Erwan", "Gwendal", "Yannick", "Pierre-Louis", "Jean-Baptiste", "Moussa", "Mamadou", "Ousmane", "Adama", "Karim", "Nabil", "Ryad", "Wissam", "Younes", "Amine", "Christopher", "Jean-Kévin", "Warren", "Désiré", "Rudy", "Lenny", "Ylan", "Sacha", "Djibril", "Issa", "Lassana", "Tidiane", "Cheick", "Mohamed", "Soufiane", "Anis", "Steve", "Loris", "Florent", "Grégory", "Damien", "Sébastien"], nom: ["Dubois", "Laurent", "Simon", "Michel", "Leroy", "David", "Bertrand", "Morel", "Girard", "Andre", "Bonnet", "Dupont", "Blanc", "Guerin", "Muller", "Henry", "Roussel", "Nicolas", "Perrot", "Clément", "Morin", "Fournier", "Masson", "Picard", "Le Bihan", "Le Gall", "Quéméner", "Etcheverry", "Larralde", "Casanova", "Santoni", "Ortiz", "Fernandes", "Da Silva", "Ferreira", "Pereira", "Nguyen", "Kamara", "Koné", "Doucouré", "Sissoko", "Cissé", "Ba", "Ndiaye", "Mendy", "Gomis", "Bakayoko", "Kanté", "Fofana", "Tchouaméni", "Zaïre", "Mbemba", "Kalulu", "Haddad", "Mansouri", "Belkacem", "Zerrouki", "Hadjadj", "Boudjemaa", "Ouattara", "Pépin", "Courtois", "Vidal", "Maréchal", "Delorme", "Rigaud", "Bouvier", "Charpentier", "Lebrun", "Collet", "Poulain"] };
  window.FS_LOOK_PLUS = {"hr": [["eu", 100]], "rs": [["eu", 100]], "pl": [["eu", 100]], "dk": [["eu", 85], ["afr", 10], ["mag", 5]], "se": [["eu", 75], ["afr", 15], ["mag", 10]], "no": [["eu", 85], ["afr", 15]], "ch": [["eu", 65], ["afr", 20], ["mag", 15]], "at": [["eu", 85], ["afr", 10], ["med", 5]], "sc": [["eu", 95], ["afr", 5]], "tr": [["med", 90], ["eu", 10]], "gr": [["med", 90], ["eu", 10]], "cm": [["afr", 100]], "ml": [["afr", 100]], "dz": [["mag", 100]], "tn": [["mag", 100]], "ng": [["afr", 100]], "gn": [["afr", 100]], "uy": [["med", 75], ["eu", 20], ["br", 5]], "co": [["br", 60], ["med", 40]], "kr": [["as", 100]], "us": [["eu", 50], ["afr", 35], ["med", 15]]};
  /* ---------- 15/12 : la vie du club, commune au recruteur et au DS ----------
     la forme du moment (par séries, sans rien sauvegarder), la note d'un joueur sur un match, la carte du dernier match, l'équipe type */
  const hashF = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // la forme : une série qui monte et descend d'une semaine à l'autre (les dernières semaines comptent plus), environ de -4 à +4 points.
  // Elle déplace seulement la moyenne : un joueur irrégulier en forme reste irrégulier (son écart d'un match à l'autre ne change pas)
  const forme = (id, t) => { let f = 0; for (let k = 0; k < 6; k++) f += Math.pow(0.7, k) * (hashF('forme', id, t - k) * 2 - 1) * 1.7; return Math.round(f * 10) / 10; };
  const formeSens = f => f >= 1.2 ? 'up' : f <= -1.2 ? 'down' : 'eq';
  // 15/12 : Jérome ne veut plus de flèche de forme à l'écran ; la forme compte toujours dans les notes et les matchs
  const formeFleche = () => '';
  // la note d'un joueur sur un match (sur 10, par demi-points) : son niveau face à l'équipe, le score, sa forme, et sa régularité
  const noteMatch = o => { const irr = o.irr ? 3.2 : 1.2, n = 5.9 + (o.niv - o.ref) / 7 + Math.max(-1, Math.min(1, o.diff * 0.3)) + (o.forme || 0) * 0.22 + (o.h - 0.5) * irr + (o.buts || 0) * 0.8 + (o.pd || 0) * 0.4; return Math.max(3, Math.min(9.5, Math.round(n * 2) / 2)); };
  const noteTxt = n => String(n).replace('.', ',');
  const noteCls = n => n >= 7 ? 'ok' : n >= 5.5 ? 'amb' : 'neg';
  // le dernier match : le score, puis les joueurs mis en avant (tes recrues) avec leur note ; « 1er match » pour des débuts
  const carteMatch = m => {
    const res = m.bp > m.bc ? 'v' : m.bp < m.bc ? 'd' : 'n';
    const g = m.dom ? [m.nous, m.adv] : [m.adv, m.nous], s = m.dom ? [m.bp, m.bc] : [m.bc, m.bp];
    const li = x => `<div class="mrow${x.premier ? ' deb' : ''}"><span class="ava mini2">${iniJ(x.J)}${window.FS_IMG(x.J)}</span><span class="grow"><b>${esc(nomCourt(x.J))}${x.entre ? ` <span class="tag">${tt('club.entre_min', { m: x.min || 60 })}</span>` : ''}</b><small>${posteB(x.J.poste)}${x.premier ? `<span class="tag gold">${tt('club.premier_match')}</span>` : ''}</small></span><span class="mev">${'⚽'.repeat(x.buts || 0)}${x.pd ? `<i>${tt('club.pd', { n: x.pd })}</i>` : ''}</span>${formeFleche(x.forme)}<span class="mnote ${noteCls(x.note)}">${noteTxt(x.note)}</span></div>`;
    return `<div class="cmc cmatch ${res}"><div class="msc"><span class="mt">${esc(g[0])}</span><b>${s[0]}<i>-</i>${s[1]}</b><span class="mt">${esc(g[1])}</span></div><p class="mini mlab">${esc(m.lab || '')}</p>${(m.lignes || []).length ? `<div class="mrows">${m.lignes.map(li).join('')}</div>` : m.vide ? `<p class="mini" style="margin:6px 0 0">${m.vide}</p>` : ''}${m.eq != null ? `<div class="meq"><span>${tt('club.moy_equipe')}</span><span class="mnote">${noteTxt(m.eq)}</span></div>` : ''}</div>`;
  };
  // l'équipe type sur un terrain : slots [{k, x, y, nom, niv, moi}] ; « moi » = arrivé grâce à toi (contour doré)
  const terrainXI = slots => `<div class="xit">${slots.map(s => `<div class="xis${s.moi ? ' moi' : ''}" style="left:${s.x}%;top:${s.y}%"><span class="xip">${s.k.replace('2', '')}</span><b>${esc(s.nom)}</b>${etoiles(s.niv, null, { taille: 'p' })}</div>`).join('')}</div>`;
  // le classement autour de nous : les 3 premiers, puis nos voisins ; notre ligne en vert
  const classementCourt = (T, nous, tout) => {
    const i = Math.max(0, T.findIndex(t => t.nom === nous)), d0 = Math.max(0, Math.min(T.length - 3, i - 1)), garde = new Set(tout ? T.map((_, k) => k) : [0, ...[0, 1, 2].map(k => d0 + k)].filter(k => k >= 0 && k < T.length));
    let prec = -1; const rows = [];
    for (const k of [...garde].sort((a, b) => a - b)) { if (prec >= 0 && k > prec + 1) rows.push('<tr class="sep"><td colspan="4">…</td></tr>'); prec = k; const t = T[k]; rows.push(`<tr class="${t.nom === nous ? 'nous' : ''}"><td>${k + 1}</td><td class="cn">${window.FS_CLUBS && FS_CLUBS.ecusson ? FS_CLUBS.ecusson(t.nom, 16) : ''}<span>${esc(window.FS_CLUBS && FS_CLUBS.court ? FS_CLUBS.court(t.nom) : t.nom)}</span></td><td class="n">${t.j}</td><td class="n"><b>${t.pts}</b></td></tr>`); }
    return `<table class="clt"><tr><th>#</th><th>${tt('club.club')}</th><th class="n">J</th><th class="n">${tt('commun.ficheClassement_innerHTM.pts')}</th></tr>${rows.join('')}</table>`;
  };
  // l'objectif d'une saison, cohérent avec la force réelle de l'équipe dans sa vraie division : la place attendue → un objectif lisible
  const objectifDe = (place, n, desc) => place <= 1 ? tt('carr.of.titre') : place <= Math.max(3, Math.round(n / 4)) ? tt('carr.of.top', { n: Math.max(2, place) }) : place >= n - (desc || 3) - 1 ? tt('carr.of.maintien') : tt('carr.of.finir', { n: Math.min(n - (desc || 3) - 1, place + 1) });
  const objectifPlace = (place, n, desc) => place <= 1 ? 1 : place <= Math.max(3, Math.round(n / 4)) ? Math.max(2, place) : place >= n - (desc || 3) - 1 ? n - (desc || 3) : Math.min(n - (desc || 3) - 1, place + 1);
  // 17/12 : l'historique de carrière dit la saison en mots, avec la confiance de fin de saison (recruteur et DS : même règle)
  const appreciation = c => tt('carr.app.' + (c >= 80 ? 4 : c >= 65 ? 3 : c >= 45 ? 2 : c >= 30 ? 1 : 0));
  const bilanCarriere = c => tt('carr.bilan_mots', { app: appreciation(c), conf: Math.round(c) });
  /* ---------- 17/12 (lot B) : l'histoire du club, son ambition, son rayonnement ; le rappel « À suivre » (recruteur + DS) ---------- */
  // l'histoire réelle (js/histoire.js, fabriqué depuis histoire/<pays>.json) ; un club absent = profil neutre, jamais inventé
  const histoire = nom => (window.FS_HISTOIRE || {})[nom] || null;
  // l'ambition qui découle de l'histoire : d = places visées au-dessus de ce que promet la force ; prio = l'axe que le président met en avant
  const AMB = { grand_actuel: [2, 'resultats'], historique: [1, 'resultats'], grand_dechu: [1, 'resultats'], nouveau_riche: [1, 'resultats'], formateur: [0, 'construire'], ascenseur: [0, 'finances'], modeste_stable: [-1, 'finances'] };
  const ambition = nom => { const h = histoire(nom), a = h && h.s && AMB[h.s]; return a ? { k: h.s, d: a[0], prio: a[1] } : { k: null, d: 0, prio: null }; };
  // l'objectif de classement d'un club : la place que promet sa force, l'ambition de son histoire, et (DS) l'exigence qui monte chaque saison au même club
  const objectifClub = (place, n, desc, nom, exig = 0) => objectifPlace(Math.max(1, Math.min(n, place - ambition(nom).d - exig)), n, desc);
  const rayonDe = (W, nom) => { const M = window.FS_MONDE; return W && M && M.rayon ? M.rayon(M.club(W, nom)) : null; };
  // le bloc « le club » : surnom, statut, palmarès, une phrase, le rival, le rayonnement (et sa variation depuis r0)
  const blocClub = (nom, W, r0) => {
    const h = histoire(nom), ray = rayonDe(W, nom), d = ray != null && r0 != null ? ray - r0 : 0;
    const pal = h ? [[h.t, 'hist.ch'], [h.c, 'hist.cp'], [h.e, 'hist.eu']].filter(x => x[0] > 0).map(([n, k]) => `<span class="tag gray">🏆 ${tt(k, { n })}</span>`).join('') : '';
    return `<div class="panel hclub"><div class="row between" style="gap:8px"><b>${esc(h && h.sur ? h.sur : nom)}</b>${h && h.s ? `<span class="tag gold">${tt('hist.s.' + h.s)}</span>` : ''}</div>
      ${pal ? `<div class="hpal">${pal}</div>` : ''}${h && h.r ? `<p class="mini" style="margin:6px 0 0">${esc(h.r)}</p>` : ''}
      ${h && h.riv ? `<p class="mini" style="margin:4px 0 0">${tt('hist.rival', { r: esc(h.riv) })}</p>` : ''}
      ${ray != null ? `<div class="hray"><span>${tt('hist.rayonnement')}</span><span class="hbar"><i style="width:${ray}%"></i></span><b>${ray}</b>${d ? `<small class="${d > 0 ? 'pos' : 'neg'}">${d > 0 ? '+' : ''}${d}</small>` : ''}</div>` : ''}</div>`;
  };
  // le rappel « À suivre » : non, dans 6 mois, dans 1 an ; le moment venu, ce qui a changé (club, âge, valeur). Le temps se compte en mois depuis
  // le début de la carrière au club (chaque rôle donne le sien). L = la liste du rôle (G.rappels) ; o = { id, J: { nom, poste, age, club, val }, m }
  const rapSeg = (m, attr = 'data-rapl', pre = '') => `<div class="rapw"><span class="mini">${tt('hist.rap.titre')}</span><div class="seg c3">${[0, 6, 12].map(k => `<button type="button" class="${(m || 0) === k ? 'on' : ''}" ${attr}="${pre}${k}">${tt('hist.rap.m' + k)}</button>`).join('')}</div></div>`;
  const rapPoser = (L, id, J, m, now) => { L = (L || []).filter(r => r.id !== id); if (m) L.push({ id, J: { nom: J.nom, poste: J.poste, age: J.age, club: J.club, val: J.val }, m, du: now }); return L; };
  const rapDe = (L, id) => (L || []).find(r => r.id === id);
  const rapDus = (L, now) => (L || []).filter(r => !r.fait && now >= r.du + r.m);
  // ce qu'il est devenu : tiré une fois, gardé avec le rappel
  const rapEvol = (r, rnd, gauss, clubs) => {
    if (!r.ev) { const e = evolGarde(r.J, r.J.val || 0.1, rnd, gauss), autres = (clubs || []).filter(c => c !== r.J.club); r.ev = { club: e.parti && autres.length ? autres[Math.floor(rnd() * autres.length)] : r.J.club, val: e.val, age: (r.J.age || 20) + (r.m >= 12 ? 1 : rnd() < 0.5 ? 1 : 0) }; }
    return r.ev;
  };
  const rapHtml = (r, mv) => { const e = r.ev, ln = (k, a, b, ton) => `<div class="e"><span class="x">${tt(k)}</span><span class="mini">${a}</span><b class="${ton || ''}">${b}</b></div>`;
    return `<h2>${tt('hist.rap.dedans', { nom: esc(r.J.nom), m: tt('hist.rap.il_y_a' + r.m) })}</h2><div class="panel lines">
      ${ln('hist.rap.club', esc(r.J.club || '—'), esc(e.club || '—'), e.club !== r.J.club ? 'amb' : '')}${ln('hist.rap.age', r.J.age, e.age)}${ln('hist.rap.valeur', mv(r.J.val || 0), mv(e.val), e.val > r.J.val * 1.05 ? 'pos' : e.val < r.J.val * 0.95 ? 'neg' : '')}</div>`; };
  window.FS_COM = { histoire, ambition, objectifClub, rayonDe, blocClub, rapSeg, rapPoser, rapDe, rapDus, rapEvol, rapHtml, appreciation, bilanCarriere, hashF, forme, formeSens, formeFleche, noteMatch, noteTxt, noteCls, carteMatch, terrainXI, classementCourt, objectifDe, objectifPlace, tuyChip, tuyBloc, tuyFil, tuyAppel, tuyTxt, parcoursHtml, coupeHtml, listeCoupesHtml, tourCourt, scoreData, evolGarde, celluleGarde, reperage, ouvertureHtml, noteRel, noteFiab, notesC, visageC, carteContact, enteteContact, telHaut, bulle, posteB, sig, SVG_DIA, jauge15, NIV0, NIVP, iniJ, bilanHaut, faits, drapeau, haut, decor, carteJoueur, enteteJoueur, nomCourt, gabarit, posteB, statut, ROLES, profil, profilData, stats, prix, lignesStats, panelStats, ROLE_VISE, roleTxt, roleTag, palier, decoupe, nomPalier, etoiles, etTexte, etoilesQ, METAUX, PICTOS, picto };
})();
