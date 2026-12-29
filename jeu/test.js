import assert from 'node:assert';
import { creerMonde, TAILLE } from './src/monde.js';
import { Voiture, VOITURES, PAS_PHYS as dt } from './src/physique.js';

const plat = { sol: () => 0, surface: () => 0, proche: () => null, obstacles: () => null };
const roule = (v, t, f) => { for (let i = 0; i < t / dt; i++) { if (f?.(i * dt) === false) return i * dt; v.pas(dt); assert(v.p.every(Number.isFinite), 'état non fini'); } return t; };
for (const s of VOITURES) {
  const v = new Voiture(s, plat); roule(v, 2); assert(Math.abs(v.vitesse) < .05 && v.h[1] > .999, 'immobile et à plat'); const y = v.p[1];
  v.cmd.gaz = 1; const t100 = roule(v, 20, () => v.vitesse < 27.78); roule(v, 60); const vmax = v.vitesse * 3.6;
  const u = new Voiture(s, plat); u.v = [0, 0, 27.78]; u.roues.forEach(r => r.w = 27.78 / s.rayon); u.rapport = 3; u.cmd.frein = 1; roule(u, 10, () => u.vitesse > .5); const df = u.p[2];
  const w = new Voiture(s, plat); w.v = [0, 0, 25]; w.roues.forEach(r => r.w = 25 / s.rayon); w.rapport = 3; w.cmd.gaz = .35; w.cmd.volant = .8; let g = 0, n = 0; roule(w, 5, t => { if (t > 2) { g += Math.abs(w.gx); n++; } });
  const m = new Voiture(s, plat); m.cmd.frein = 1; roule(m, 4);
  console.log(s.nom.padEnd(10), `repos y=${y.toFixed(3)}/${s.hCG}`, `0-100 ${t100.toFixed(1)}s`, `vmax ${vmax.toFixed(0)}`, `100-0 ${df.toFixed(0)}m`, `lat ${(g / n).toFixed(2)}g`, `droite x=${v.p[0].toFixed(1)}`, `arrière ${(m.vitesse * 3.6).toFixed(0)}`, 'temp', w.roues.map(r => r.temp | 0).join());
  assert(t100 > 1.8 && t100 < 7.5 && vmax > 220 && vmax < 400 && df > 18 && df < 45 && g / n > .8 && w.h[1] > .9 && m.vitesse < -3, s.nom);
}

console.time('monde'); const M = creerMonde(); console.timeEnd('monde');
for (const r of M.routes) {
  let ou = 0, or = 0, pente = 0, rmin = 1e9, creve = -1e9; for (let i = 0; i < r.X.length - 1; i++) { const pe = Math.abs(r.H[i + 1] - r.H[i]) / r.pas; if (pe > pente) { pente = pe; ou = i; } const ra = 1 / Math.abs(r.courbure[i] || 1e-9); if (ra < rmin) { rmin = ra; or = i; } for (const c of [-.9, 0, .9]) { const x = r.X[i] - (r.Z[i + 1] - r.Z[i]) / r.pas * r.l * c, z = r.Z[i] + (r.X[i + 1] - r.X[i]) / r.pas * r.l * c; creve = Math.max(creve, M.terrain(x, z) - M.sol(x, z)); } }
  if (!r.ville) console.log(r.nom.padEnd(17), `${(r.longueur / 1000).toFixed(1)} km`, `pente max ${(pente * 100).toFixed(0)}%`, `@${ou}/${r.X.length}`, `rayon min ${rmin.toFixed(0)}m @${or} (${r.X[or].toFixed(0)},${r.Z[or].toFixed(0)})`, `alt ${Math.min(...r.H).toFixed(0)}-${Math.max(...r.H).toFixed(0)}`, `terrain/route ${creve.toFixed(2)}`);
  assert(creve < 0, 'le terrain perce la route ' + r.nom); assert(pente < .2, 'pente ' + r.nom);
}
// deux routes ne se croisent qu'à la même altitude
for (const r of M.routes) for (let i = 0; i < r.X.length; i++) for (const o of M.routes) if (o !== r) { const q = M.proche(r.X[i], r.Z[i], o); if (q && q.d < 3) assert(Math.abs(q.h - r.H[i]) < .3, `${r.nom} × ${o.nom}`); }
console.log(M.arbres.length, 'arbres', M.batiments.length, 'bâtiments');

// un pilote simple doit boucler le circuit sans se retourner
{ const r = M.circuit, v = new Voiture(VOITURES[0], M); v.pose(r.X[0], r.Z[0], Math.atan2(r.X[1] - r.X[0], r.Z[1] - r.Z[0])); let prog = 0, last = 0, hors = 0, m = r.X.length - 1, vm = 0;
  const t = roule(v, 240, () => { const q = M.proche(v.p[0], v.p[2], r); assert(q, 'sorti du circuit'); let d = q.i - last; if (d < -m / 2) d += m; if (d > m / 2) d -= m; prog += d; last = q.i; if (q.d > r.l) hors++; vm = Math.max(vm, v.vitesse);
    const j = (last + 3 + (v.vitesse * .13 | 0)) % m, dx = r.X[j] - v.p[0], dz = r.Z[j] - v.p[2], cap = Math.atan2(dx * v.g[0] + dz * v.g[2], dx * v.a[0] + dz * v.a[2]);
    let c = 0; for (let k = 0; k < 6 + v.vitesse * .6; k++) c = Math.max(c, Math.abs(r.courbure[(last + k) % m])); const vc = Math.min(60, Math.sqrt(8 / Math.max(c, 1e-4)));
    v.cmd.volant = Math.max(-1, Math.min(1, cap * 2.5)); v.cmd.gaz = v.vitesse < vc ? .8 : 0; v.cmd.frein = v.vitesse > vc + 2 ? .6 : 0; v.obstacles(); return prog < m; });
  console.log(`tour robot ${t.toFixed(1)}s, hors piste ${(hors * dt).toFixed(1)}s, ${(vm * 3.6).toFixed(0)} km/h max`); assert(prog >= m && v.h[1] > .9 && hors * dt < 5); }
console.log('OK');
