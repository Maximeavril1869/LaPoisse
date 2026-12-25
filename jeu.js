/* La Poisse — moteur pur. Placer un malheur au bon endroit dans sa ligne, du moins grave au pire. */
(function (root, f) { var n = typeof module !== 'undefined' && module.exports, x = f(n ? require('./malheurs.js') : root.Malheurs); if (n) module.exports = x; else root.Jeu = x; })(this, function (M) {
  'use strict';
  var N = M.length, PERSO = 1000, MAXP = 60;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  /* ---------- Malheurs ajoutés par le joueur : [texte, note], gardés sur l'appareil ---------- */
  function propre(t, n) { t = String(t || '').trim().slice(0, 110); n = Math.round(parseFloat(String(n).replace(',', '.')) * 2) / 2; return t.length > 2 && n >= .5 && n <= 100 ? [t, n] : null; }
  function perso(l) {
    try {
      if (l) localStorage.setItem('lapoisse_perso_v1', JSON.stringify(l));
      return (JSON.parse(localStorage.getItem('lapoisse_perso_v1')) || []).map(function (x) { return propre(x[0], x[1]); }).filter(Boolean).slice(0, MAXP);
    } catch (e) { return []; }
  }
  /* Une carte est un numéro : place dans la liste (0 à 199), ou 1000 + rang pour une carte perso. */
  function texte(G, c) { return c >= PERSO ? G.R.perso[c - PERSO][0] : M[c].replace(/^\*/, ''); }
  function note(G, c) { return c >= PERSO ? G.R.perso[c - PERSO][1] : (c + 1) * 100 / N; }

  /* Bornes de l'emplacement i dans la ligne du joueur p */
  function bornes(G, p, i) { var l = G.R.lignes[p]; return [i ? note(G, l[i - 1]) : 0, i < l.length ? note(G, l[i]) : 101]; }
  function juste(G, p, i) { var b = bornes(G, p, i), n = note(G, G.R.carte); return n >= b[0] && n <= b[1]; }
  function range(G, p, c) { var l = G.R.lignes[p], n = note(G, c), i = 0; while (i < l.length && note(G, l[i]) < n) i++; l.splice(i, 0, c); }
  function exclu(G, a, b) { return G.R.essais.some(function (e) { return e.a <= a && e.b >= b; }); }      // déjà tenté par un autre : sûrement faux
  function but(G) { return G.opt.but || 10; }

  function pioche(G) { var R = G.R; if (!R.pio.length) { R.pio = melange(R.def); R.def = []; } return R.pio.length ? R.pio.pop() : null; }
  function newRound(G) {
    var R = G.R = { phase: 'place', turn: 0, lect: 0, lignes: [], perso: perso(), pio: [], def: [], carte: null, essais: [], res: null, gagne: [] };
    R.pio = serie(N).filter(function (c) { return G.opt.ton !== 'public' || M[c][0] !== '*'; }).concat(R.perso.map(function (x, k) { return PERSO + k; }));
    melange(R.pio);
    G.seats.forEach(function (s, p) { R.lignes.push([]); for (var i = 0; i < 3; i++) range(G, p, R.pio.pop()); });
    R.lect = R.turn = rnd(G.n); R.carte = pioche(G);
  }
  function humains(G) { return serie(G.n).filter(function (p) { return !G.seats[p].bot; }); }
  /* Une fois la carte révélée, n'importe quel humain peut passer à la suite. */
  function attend(G) { var R = G.R, h; if (R.phase === 'over') return []; if (R.phase === 'vu') { h = humains(G); return h.length ? h : [R.lect]; } return [R.turn]; }
  function fin(G, l) { var R = G.R; R.phase = 'over'; R.gagne = l; G.over = true; G.rounds.push(R.lignes.map(function (x) { return x.length; })); G.totals = G.rounds[0].slice(); }
  function act(G, p, a) {
    var R = G.R; if (!a) return false;
    if (R.phase === 'place' && a.t === 'place') {
      if (p !== R.turn || typeof a.i !== 'number' || a.i % 1 !== 0 || a.i < 0 || a.i > R.lignes[p].length) return false;
      if (juste(G, p, a.i)) {
        range(G, p, R.carte); R.res = { p: p, vol: p !== R.lect };
        if (R.lignes[p].length >= but(G)) fin(G, [p]); else R.phase = 'vu';
        return true;
      }
      var b = bornes(G, p, a.i); R.essais.push({ p: p, a: b[0], b: b[1] });
      var q = (p + 1) % G.n;
      if (G.opt.vol === 'non' || q === R.lect) { R.res = { p: -1 }; R.def.push(R.carte); R.phase = 'vu'; } else R.turn = q;
      return true;
    }
    if (R.phase === 'vu' && a.t === 'suite') {
      R.lect = R.turn = (R.lect + 1) % G.n; R.essais = []; R.res = null; R.carte = pioche(G); R.phase = 'place';
      if (R.carte == null) { var m = Math.max.apply(null, R.lignes.map(function (l) { return l.length; })); fin(G, serie(G.n).filter(function (x) { return R.lignes[x].length === m; })); }
      return true;
    }
    return false;
  }

  /* L'ordinateur se fait une idée floue de la gravité, puis choisit l'emplacement le plus probable parmi ceux qui restent possibles. */
  function gauss() { var s = 0; for (var i = 0; i < 12; i++) s += Math.random(); return s - 6; }
  function bot(G, p) {
    var R = G.R; if (R.phase !== 'place') return { t: 'suite' };
    var e = [0, 24, 15, 8][G.seats[p].bot || 2], idee = Math.max(1, Math.min(99, note(G, R.carte) + e * gauss())), m = -1, k = 0, i, b, x, s;
    for (i = 0; i <= R.lignes[p].length; i++) {
      b = bornes(G, p, i); s = 0;
      for (x = Math.ceil(b[0]); x <= Math.min(100, b[1]); x++) if (!exclu(G, x, x)) s += Math.exp(-(x - idee) * (x - idee) / (2 * e * e)) + 1e-9;
      if (s > m) { m = s; k = i; }
    }
    return { t: 'place', i: k };
  }

  return { id: 'lapoisse', nom: 'La Poisse', format: 1, uneManche: true, table: [2, 8], M: M, texte: texte, note: note, bornes: bornes, exclu: exclu, but: but, perso: perso, propre: propre, MAXP: MAXP,
    bots: function (m) { return m === 'table' ? [0] : m === 'online' ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 0; },
    texteSolo: '2 à 8 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux', texteTable: '2 à 8 joueurs autour d\'un seul écran',
    options: [
      { k: 'ton', titre: 'Ton', choix: [['tout', 'Sans filtre'], ['public', 'Tout public']], def: 'tout', aide: 'Sans filtre : les ' + N + ' malheurs. Tout public : ' + M.filter(function (x) { return x[0] !== '*'; }).length + ', sans l\'humour noir ni le trash.' },
      { k: 'but', titre: 'Cartes pour gagner', choix: [[7, '7 (rapide)'], [10, '10']], def: 10 },
      { k: 'vol', titre: 'Si un joueur se trompe', choix: [['oui', 'Les autres peuvent voler'], ['non', 'Carte perdue']], def: 'oui' }],
    delai: function () { return 1700; },
    newRound: newRound, attend: attend, act: act, bot: bot, winners: function (G) { return G.R.gagne; } };
});
