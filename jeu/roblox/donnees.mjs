// Convertit le monde du jeu en données Roblox (studs). Usage : node donnees.mjs > dist/donnees.json
import { creerMonde, lisse, lerp, VILLE } from '../src/monde.js';
const E = 1.4, LARGE = 2.6, M = creerMonde(), r1 = v => Math.round(v * 100) / 100; // routes élargies : les voitures Roblox sont plus grosses que les vraies
const routes = M.routes.map(r => {
  const n = r.X.length - 1, idx = []; for (let i = 0; i < n; i += 3) idx.push(i); if (n - idx.at(-1) < 2) idx.pop(); idx.push(n);
  return { nom: r.nom, l: r.l * LARGE, circuit: !!r.circuit, ville: !!r.ville, boucle: !!r.boucle, p: idx.map(i => [r1(r.X[i] * E), r1(r.H[i] * E), r1(r.Z[i] * E)]), courbe: idx.map(i => +(r.courbure[i] / E).toFixed(5)), rail: r.rail ? r.rail.map(R => idx.map(i => R[i])) : null, r };
});
const l = new Map(routes.map(o => [o.r, o.l])); for (const o of routes) delete o.r;
const hv = VILLE.h * E, dansVille = (x, z, m) => x > VILLE.x0 - m && x < VILLE.x1 + m && z > VILLE.z0 - m && z < VILLE.z1 + m;
function hauteur(X, Z) { // relief en studs, aplani sous les routes élargies
  const x = X / E, z = Z / E; if (dansVille(x, z, 14)) return hv - 2;
  if (Math.abs(x + 1400) < 115 && z > 1440 && z < 1555) return M.circuit.H[0] * E - 2;
  const b = M.terrain(x, z) * E, q = M.proche(x, z); return q ? lerp(q.h * E - 2, b, lisse(l.get(q.r) + 15, 55, q.d * E)) : b;
}
const PAS = 16, DEMI = 3920, N = DEMI * 2 / PAS + 1, A = Array.from({ length: 91 }, (_, i) => String.fromCharCode(35 + i)).filter(c => !'\\]&<>"'.includes(c)), B = A.length; // base 85 : deux signes par hauteur, au dixième de stud
const H = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H.push(Math.max(-40, hauteur(i * PAS - DEMI, j * PAS - DEMI)));
if (H.reduce((a, b) => Math.max(a, b)) * 10 + 400 >= B * B) throw Error('relief trop haut pour le codage');
const code = H.map(h => { const v = Math.round((h + 40) * 10); return A[Math.floor(v / B)] + A[v % B]; }).join('');
const relief = (X, Z) => { const u = (X + DEMI) / PAS, v = (Z + DEMI) / PAS, i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * N + i; return lerp(lerp(H[o], H[o + 1], a), lerp(H[o + N], H[o + N + 1], a), b); };
// contrôle : le relief ne doit jamais dépasser d'une route
for (const r of routes) r.p.forEach(([x, y, z], i) => { const [x2, , z2] = r.p[Math.min(i + 1, r.p.length - 1)], [x1, , z1] = r.p[Math.max(i - 1, 0)], L = Math.hypot(x2 - x1, z2 - z1); for (const c of [-1, -.5, 0, .5, 1]) { const h = relief(x + (z2 - z1) / L * r.l * c, z - (x2 - x1) / L * r.l * c); if (h > y - .3) throw Error(`relief au-dessus de ${r.nom} en ${i} : ${(h - y).toFixed(2)}`); } });
const libres = M.arbres.filter(a => { if (dansVille(a.x, a.z, 14)) return a.y === VILLE.h; const q = M.proche(a.x, a.z); return !(q && q.d * E < l.get(q.r) + 7) && !(Math.abs(a.x + 1400) < 130 && a.z > 1430 && a.z < 1560); }), saut = libres.length / 2400;
const arbres = Array.from({ length: 2400 }, (_, i) => libres[Math.floor(i * saut)]).map(a => [r1(a.x * E), r1(dansVille(a.x, a.z, 14) ? hv + .5 : relief(a.x * E, a.z * E) - .5), r1(a.z * E), r1(a.e * 1.5), a.pin ? 1 : 0]);
const batiments = M.batiments.filter(b => !b.stands).map(b => [r1(b.x * E), r1(b.z * E), r1(b.w * 2 * E), r1(b.d * 2 * E), r1(b.h * E), b.t]);
console.log(JSON.stringify({ routes, arbres, batiments, hv, ville: [VILLE.x0 * E, VILLE.z0 * E, VILLE.x1 * E, VILLE.z1 * E], stand: [r1(-1400 * E), r1(M.circuit.H[0] * E), 1500 * E], relief: { pas: PAS, demi: DEMI, n: N, alphabet: A.join(''), code } }));
