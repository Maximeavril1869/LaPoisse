/* Règles précises. */
'use strict';
var test = require('node:test'), assert = require('node:assert'), J = require('../jeu.js');
function neuf(n, opt) { var G = { n: n, seats: [], opt: Object.assign({ ton: 'tout', but: 10, vol: 'oui' }, opt), totals: [], rounds: [], mem: {}, roundNo: 1 }; for (var i = 0; i < n; i++) G.seats.push({ name: 'J' + i, bot: 0 }); J.newRound(G); return G; }
function trie(G) { G.R.lignes.forEach(function (l) { l.forEach(function (c, i) { assert.ok(!i || J.note(G, l[i - 1]) <= J.note(G, c)); }); }); }
test('liste : 200 textes différents, notes de 0,5 à 100', function () { var G = neuf(2); assert.equal(J.M.length, 200); assert.equal(new Set(J.M.map(function (x) { return x.replace('*', ''); })).size, 200); assert.equal(J.note(G, 0), .5); assert.equal(J.note(G, 199), 100); });
test('tout public : aucune carte sans filtre', function () { var G = neuf(8, { ton: 'public' }), R = G.R; R.pio.concat([R.carte], ...R.lignes).forEach(function (c) { assert.notEqual(J.M[c][0], '*'); }); });
test('placement juste, vol, puis carte perdue', function () {
  var G = neuf(3), R = G.R, p = R.lect, q = (p + 1) % 3; R.lignes = [[10, 50, 90], [10, 50, 90], [10, 50, 90]]; R.carte = 70;
  assert.ok(!J.act(G, q, { t: 'place', i: 2 })); assert.ok(!J.act(G, p, { t: 'place', i: 4 })); assert.ok(J.act(G, p, { t: 'place', i: 0 })); assert.equal(R.turn, q); assert.equal(R.phase, 'place');
  assert.ok(J.act(G, q, { t: 'place', i: 2 })); assert.deepEqual(R.lignes[q], [10, 50, 70, 90]); assert.deepEqual(R.res, { p: q, vol: true }); trie(G);
  assert.ok(J.act(G, p, { t: 'suite' })); assert.equal(R.turn, q); assert.ok(!J.act(G, p, { t: 'suite' }));
  R.lignes = [[10, 50, 90], [10, 50, 90], [10, 50, 90]]; R.carte = 70; for (var i = 0; i < 3; i++) assert.ok(J.act(G, R.turn, { t: 'place', i: 0 })); assert.equal(R.res.p, -1); assert.equal(R.phase, 'vu');
});
test('sans vol : la carte est perdue tout de suite', function () { var G = neuf(4, { vol: 'non' }), R = G.R; R.lignes[R.turn] = [10, 50, 90]; R.carte = 70; J.act(G, R.turn, { t: 'place', i: 0 }); assert.equal(R.phase, 'vu'); });
test('même note que la voisine : les deux côtés sont justes', function () { [1, 2].forEach(function (i) { var G = neuf(2), R = G.R, p = R.turn; R.perso = [['Pareil', 25.5]]; R.lignes[p] = [10, 50, 90]; R.carte = 1000; assert.ok(J.act(G, p, { t: 'place', i: i })); assert.equal(R.lignes[p].length, 4); trie(G); }); });
test('cartes perso : contrôle de la saisie', function () { assert.deepEqual(J.propre(' Une tuile ', '42,3'), ['Une tuile', 42.5]); assert.equal(J.propre('Oups', '0'), null); assert.equal(J.propre('Oups', '101'), null); assert.equal(J.propre('', '5'), null); assert.equal(J.propre('Oups', 'abc'), null); });
test('victoire à l\'objectif', function () { var G = neuf(2, { but: 7 }), R = G.R, p = R.turn; R.lignes[p] = [10, 20, 30, 40, 50, 60]; R.carte = 70; J.act(G, p, { t: 'place', i: 6 }); assert.ok(G.over); assert.deepEqual(J.winners(G), [p]); });
