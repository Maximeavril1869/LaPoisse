/* La Poisse — affichage, règles et écran des malheurs perso. */
(function () {
  'use strict';
  var J = window.Jeu, esc = window.Noyau.esc, A = window.Noyau.act, Se = window.Noyau.sel;
  function nb(x) { return String(x).replace('.', ','); }
  function note(n) { return '<b class="note" style="--n:' + n + '">' + nb(n) + '</b>'; }
  function entre(b) { return b[0] === 0 && b[1] > 100 ? 'n\'importe où' : b[0] === 0 ? 'moins de ' + nb(b[1]) : b[1] > 100 ? 'plus de ' + nb(b[0]) : 'entre ' + nb(b[0]) + ' et ' + nb(b[1]); }
  function ligne(c, p, jouable) {
    var G = c.G, l = c.R.lignes[p], h = '', i, b;
    function trou(i) { if (!jouable) return ''; b = J.bornes(G, p, i); return '<button class="ici' + (c.S.i === i ? ' on' : J.exclu(G, b[0], b[1]) ? ' non' : '') + '"' + Se(i) + '>' + (c.S.i === i ? 'Ici : ' : '') + entre(b) + '</button>'; }
    for (i = 0; i < l.length; i++) h += trou(i) + '<div class="rg' + (l[i] === c.R.carte ? ' neuf' : '') + '">' + note(J.note(G, l[i])) + '<span>' + esc(J.texte(G, l[i])) + '</span></div>';
    return '<div class="ligne' + (jouable ? '' : ' serre') + '">' + h + trou(l.length) + '</div>';
  }
  function carte(c, vue) { return '<div class="mal"><span>' + esc(J.texte(c.G, c.R.carte)) + '</span>' + (vue ? note(J.note(c.G, c.R.carte)) : '<b class="note inc">?</b>') + '</div>'; }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, tab = G.mode === 'table', ph = R.phase, vu = ph !== 'place', msg, ac = '', qui, t = '';
    var o = G.seats.map(function (s, p) { return '<div class="opp' + (ph === 'place' && R.turn === p ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + R.lignes[p].length + '/' + J.but(G) + '</em></div>' + (ph === 'place' && R.turn === p ? '<div class="inf">' + (p === R.lect ? 'joue' : 'tente le vol') + '</div>' : '') + '</div>'; }).join('');
    if (R.carte != null) t = carte(c, vu);
    if (!vu && R.essais.length) t += '<div class="rate">Raté : ' + R.essais.map(function (e) { return c.nom(e.p) + ' (' + entre([e.a, e.b]) + ')'; }).join(', ') + '</div>';
    /* la ligne affichée : celle du joueur en cours sur un appareil partagé ou un plateau, sinon la sienne */
    qui = me >= 0 && !tab ? me : vu && R.res && R.res.p >= 0 ? R.res.p : vu ? R.lect : R.turn;
    if (ph === 'over') msg = 'Partie terminée';
    else if (vu) {
      var p = R.res.p, toi = p === me && !tab;
      msg = p < 0 ? 'Personne n\'a trouvé, la carte est perdue' : toi ? (R.res.vol ? 'Bien volé !' : 'Bien placé !') : c.nom(p) + (R.res.vol ? ' vole la carte' : ' a bien placé');
      if (c.actif) ac = '<button class="btn sun"' + A({ t: 'suite' }) + '>Malheur suivant</button>';
    } else if (c.actif) {
      msg = (tab ? c.nom(me) + ', ' : '') + (me === R.lect ? (tab ? 'à' : 'À') + ' toi : où le places-tu ?' : (tab ? 'c' : 'C') + 'hacun son tour : tente de voler la carte');
      ac = '<button class="btn sun"' + (S.i == null ? ' disabled' : A({ t: 'place', i: S.i })) + '>' + (S.i == null ? 'Touche un emplacement' : 'Placer ' + entre(J.bornes(G, me, S.i))) + '</button>';
    } else msg = c.nom(R.turn) + ' réfléchit…';
    var l = '<div class="titreMain">' + (qui === me && !tab ? 'Ta ligne' : 'Ligne de ' + c.nom(qui)) + ' · du moins grave au pire</div>' + ligne(c, qui, c.actif && ph === 'place');
    return { titre: 'La Poisse', sous: (G.opt.ton === 'public' ? 'Tout public' : 'Sans filtre') + ' · ' + J.but(G) + ' cartes pour gagner', opps: o, table: t + (c.plateau ? l : ''), msg: msg, mine: l, actions: ac,
      bilan: ph === 'over' && R.carte != null ? '<p>Dernier malheur : « ' + esc(J.texte(G, R.carte)) + ' » ' + note(J.note(G, R.carte)) + '</p>' : '' };
  }
  function scores(c) {
    return '<table class="sc"><tr><th></th><th>Cartes</th></tr>' + c.G.seats.map(function (s, p) { return '<tr><td' + (c.G.over && c.R.gagne.indexOf(p) >= 0 ? ' class="win"' : '') + '>' + c.nomBrut(p) + '</td><td>' + c.R.lignes[p].length + ' / ' + J.but(c.G) + '</td></tr>'; }).join('') + '</table>';
  }

  /* ---------- Mes malheurs ---------- */
  (function () {
    var b = document.createElement('button'), d = document.createElement('dialog'), av = document.getElementById('btnRules');
    b.className = 'btn ghost'; b.id = 'btnPerso'; b.textContent = 'Mes malheurs'; av.parentNode.insertBefore(b, av);
    d.id = 'dlgPerso'; d.innerHTML = '<div class="dlg"><h2>Mes malheurs</h2><p class="doux">Ils s\'ajoutent au paquet à la prochaine partie et restent sur cet appareil. En ligne, l\'autre joueur les voit pendant la partie.</p><form id="fP"><input class="txt" id="pT" maxlength="110" autocomplete="off" placeholder="Il t\'arrive quoi ?" aria-label="Le malheur"><input class="txt" id="pN" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="Note de 0,5 (rien) à 100 (le pire)" aria-label="Note de 0,5 à 100"><p class="olerr" id="pE" role="alert" hidden></p><button class="btn sun" type="submit">Ajouter</button></form><div id="pL"></div><button class="btn ghost" data-close>Fermer</button></div>';
    document.body.appendChild(d);
    function $(i) { return document.getElementById(i); }
    function err(t) { $('pE').hidden = !t; $('pE').textContent = t; }
    function liste() { $('pL').innerHTML = J.perso().map(function (x, i) { return '<div class="perso">' + note(x[1]) + '<span>' + esc(x[0]) + '</span><button data-sup="' + i + '" aria-label="Supprimer ' + esc(x[0]) + '">✕</button></div>'; }).join('') || '<p class="doux">Aucun pour l\'instant.</p>'; }
    b.addEventListener('click', function () { err(''); liste(); d.showModal(); });
    $('fP').addEventListener('submit', function (e) {
      e.preventDefault(); var l = J.perso(), x = J.propre($('pT').value, $('pN').value);
      if (!x) { err('Il faut un texte et une note entre 0,5 et 100.'); return; }
      if (l.length >= J.MAXP) { err(J.MAXP + ' malheurs au maximum.'); return; }
      l.push(x); if (J.perso(l).length !== l.length) { err('Impossible d\'enregistrer sur cet appareil.'); return; }
      err(''); $('pT').value = $('pN').value = ''; liste();
    });
    $('pL').addEventListener('click', function (e) { var t = e.target.closest('[data-sup]'); if (!t) return; var l = J.perso(); l.splice(+t.getAttribute('data-sup'), 1); J.perso(l); liste(); });
  })();

  window.Vue = { masquable: true, rend: rend, sel: function (S, s) { S.i = S.i === +s ? null : +s; }, scores: scores, hero: function () { return [6, 48, 97].map(note).join(''); },
    regles: '<h4>But</h4><p>Être le premier à réunir 10 malheurs (ou 7) dans ta ligne.</p><h4>Ton tour</h4><ul><li>Chaque malheur a une note cachée, de 0,5 (une broutille) à 100 (le pire).</li><li>Tu commences avec 3 malheurs classés. Un nouveau est tiré : touche l\'endroit de ta ligne où il doit aller, puis confirme.</li><li>Bien placé, il rejoint ta ligne. Plus elle s\'allonge, plus les écarts se resserrent.</li></ul><h4>Le vol</h4><p>Si tu te trompes, la note reste cachée et le joueur suivant tente de placer la carte dans sa propre ligne, et ainsi de suite. Si personne ne trouve, la carte est perdue. L\'emplacement grisé a déjà été essayé par un autre.</p><h4>Les notes</h4><p>Elles sont inventées pour ce jeu et parfaitement discutables. Tu peux ajouter les tiens dans « Mes malheurs ».</p>' };
})();
