// Voitures modélisées par le code : une carrosserie « loftée » (sections le long de l'axe), puis des pièces posées sur sa surface.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, lisse } from './monde.js';

// profils : [z, valeur] de l'arrière vers l'avant ; L longueur, l demi-largeur, haut/ceinture = capot et épaule, toit = pavillon
const F = {
  aria: { L: 4.5, l: .97, bas: .13, haut: [[-2.25, .78], [-1.9, .93], [-1.2, .97], [-.4, .9], [.7, .84], [1.5, .69], [2.05, .55], [2.25, .44]], ceint: [[-2.25, .7], [-1.7, .86], [-1, .84], [0, .74], [.8, .76], [1.35, .8], [2, .5], [2.25, .4]], toit: [[-1.55, .93], [-.9, 1.09], [-.25, 1.19], [.2, 1.17], [.62, 1.02], [1.12, .79]], aile: .06, aileron: 1.12, prises: true },
  lupo: { L: 4.15, l: .91, bas: .17, haut: [[-2.07, .84], [-1.8, .98], [-1, .98], [.6, .96], [1.2, .91], [1.75, .8], [2.07, .62]], ceint: [[-2.07, .8], [-1.7, .92], [0, .87], [1, .85], [1.7, .72], [2.07, .56]], toit: [[-2.0, .95], [-1.75, 1.3], [-1.2, 1.44], [-.3, 1.48], [.2, 1.43], [.7, 1.17], [1.08, .92]], aile: .035, hayon: true },
  kaze: { L: 4.45, l: .92, bas: .15, haut: [[-2.22, .82], [-1.9, .97], [-1.3, .97], [.4, .92], [1.2, .86], [1.8, .74], [2.22, .56]], ceint: [[-2.22, .76], [-1.7, .9], [-.6, .84], [.4, .82], [1.4, .78], [1.9, .63], [2.22, .5]], toit: [[-1.7, .95], [-1.1, 1.19], [-.5, 1.29], [-.05, 1.28], [.35, 1.12], [.85, .88]], aile: .05, aileron: 1.2 },
  zenith: { L: 4.85, l: 1.0, bas: .08, haut: [[-2.42, .66], [-2, .77], [-1.3, .8], [-.3, .74], [.6, .64], [1.3, .53], [2, .4], [2.42, .24]], ceint: [[-2.42, .6], [-1.7, .8], [-1.1, .77], [-.2, .5], [.6, .52], [1.2, .82], [1.6, .8], [2, .55], [2.42, .22]], toit: [[-1.6, .78], [-.8, .93], [0, 1.03], [.4, 1.0], [.8, .83], [1.2, .56]], aile: .02, aileron: 1.13, derive: true, etroit: .74 },
};
const courbe = (K, z) => { // Catmull-Rom monotone sur table
  if (z <= K[0][0]) return K[0][1]; const n = K.length - 1; if (z >= K[n][0]) return K[n][1];
  let i = 0; while (K[i + 1][0] < z) i++;
  const m = j => j <= 0 || j >= n ? (K[clamp(j + 1, 0, n)][1] - K[clamp(j - 1, 0, n)][1]) / (K[clamp(j + 1, 0, n)][0] - K[clamp(j - 1, 0, n)][0]) : ((a, b) => a * b <= 0 ? 0 : 2 * a * b / (a + b))((K[j][1] - K[j - 1][1]) / (K[j][0] - K[j - 1][0]), (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]));
  const h = K[i + 1][0] - K[i][0], t = (z - K[i][0]) / h, a = t * t * (3 - 2 * t);
  return K[i][1] * (1 - a) + K[i + 1][1] * a + h * (t * (1 - t) ** 2 * m(i) - t * t * (1 - t) * m(i + 1));
};

function grille(zs, ts, f) { // maille (z, t) avec normales lissées
  const P = [], I = [], U = []; for (const z of zs) for (const t of ts) { P.push(...f(z, t)); U.push(z, t); }
  const m = ts.length; for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; I.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const suite = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

const matiere = {
  noir: new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: .55, metalness: .2 }),
  mat: new THREE.MeshStandardMaterial({ color: 0x050506, roughness: .95, side: THREE.DoubleSide }),
  carbone: new THREE.MeshPhysicalMaterial({ color: 0x15171a, roughness: .4, metalness: .4, clearcoat: .8, side: THREE.DoubleSide }),
  verre: new THREE.MeshPhysicalMaterial({ color: 0x0a0f12, roughness: .03, metalness: .1, transparent: true, opacity: .72, clearcoat: 1, envMapIntensity: 1.3 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: .2, metalness: 1 }),
  pneu: new THREE.MeshStandardMaterial({ color: 0x111112, roughness: .92 }),
  disque: new THREE.MeshStandardMaterial({ color: 0x8b8d90, roughness: .35, metalness: .9 }),
  etrier: new THREE.MeshStandardMaterial({ color: 0xc21a10, roughness: .4 }),
  dedans: new THREE.MeshStandardMaterial({ color: 0x101113, roughness: .95, side: THREE.BackSide }),
  cuir: new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: .85 }),
};

export function creerVoiture(spec, couleur, detail = true) {
  const f = F[spec.id], G = new THREE.Group(), zav = spec.emp * (1 - spec.avant), zar = -spec.emp * spec.avant, Ra = spec.rayon + .055, D = f.L / 2;
  const dz = (zav + zar) / 2; // le centre de gravité n'est pas au milieu : la caisse est centrée sur l'empattement
  const caisse = new THREE.Group(); G.add(caisse); const Z = z => z - dz; // z monde voiture -> z profil
  const peinture = new THREE.MeshPhysicalMaterial({ color: couleur, metalness: .55, roughness: .32, clearcoat: 1, clearcoatRoughness: .03 });
  const feuAr = new THREE.MeshStandardMaterial({ color: 0x5a0505, emissive: 0xff1408, emissiveIntensity: .5, roughness: .2 }), phare = new THREE.MeshStandardMaterial({ color: 0xeef4ff, emissive: 0xdfeaff, emissiveIntensity: .6, roughness: .1 }), recul = new THREE.MeshStandardMaterial({ color: 0x999999, emissive: 0xffffff, emissiveIntensity: 0 });

  const bout = z => { const e = clamp((Math.abs(Z(z)) - (D - .42)) / .42, 0, 1); return Math.sqrt(1 - e * e * .55); };
  const larg = z => { const u = Z(z) / D; return (f.l * (1 - .07 * u * u) + f.aile * (Math.exp(-(((z - zav) / .5) ** 2)) * .7 + Math.exp(-(((z - zar) / .55) ** 2)))) * bout(z); };
  const bas = z => { let y = f.bas + lisse(D - .5, D, Z(z)) * .07 + lisse(D - .6, D, -Z(z)) * .16; for (const c of [zav, zar]) { const e = Math.abs(z - c); if (e < Ra) y = Math.max(y, spec.rayon + Math.sqrt(Ra * Ra - e * e)); } return y; };
  const surf = (z, t, off = 0) => { // t de -1 (bas droit) à 1 (bas gauche), 0 au sommet
    const a = Math.abs(t), s = Math.sign(t) || 1, w = larg(z), sh = courbe(f.ceint, Z(z)), h = Math.max(courbe(f.haut, Z(z)), .01), b = Math.min(bas(z), sh - .015); let x, y;
    if (a > .5) { const v = (a - .5) * 2; y = lerp(sh, b, v); const bv = (sh - y) / (sh - f.bas); x = w * (1 - .02 * Math.sin(bv * Math.PI * 2) - .075 * bv ** 3 ); }
    else { const p = a * Math.PI; const cx = Math.sin(p) ** .62; x = w * cx; y = sh + (h - sh) * Math.cos(p) ** (h > sh ? .75 : 1.1); if (a === 0) x = 0; }
    return off ? [s * x * (1 + off * (a > .25 ? 1 : 0)), y + off * (a > .5 ? 0 : 1), z] : [s * x, y, z];
  };
  let zs = suite(-D + dz, D + dz, 90); for (const c of [zav, zar]) for (let k = 0; k <= 24; k++) zs.push(c - Ra * Math.cos(k / 24 * Math.PI)); zs = [...new Set(zs.map(z => +z.toFixed(4)))].sort((a, b) => a - b);
  const ts = [...suite(-1, -.5, 12), ...suite(-.5, .5, 28).slice(1), ...suite(.5, 1, 12).slice(1)];
  const add = (g, m, p = caisse, ombre = true) => { const o = new THREE.Mesh(g, m); o.castShadow = ombre; o.receiveShadow = true; p.add(o); return o; };
  const coque = grille(zs, ts, (z, t) => surf(z, t)), T = f.toit; // la coque est ouverte sous le vitrage : on y voit l'habitacle
  { const I = coque.index.array, m = ts.length - 1, J = []; for (let k = 0; k < I.length; k += 6) { const q = k / 6, z = Z(zs[q / m | 0]), t = Math.abs(ts[q % m] + .015); if (!(z > T[0][0] + .3 && z < T.at(-1)[0] - .3 && t < (f.etroit ? .24 : .37))) J.push(...I.slice(k, k + 6)); } coque.setIndex(J); }
  add(coque, peinture); if (detail) add(coque, matiere.dedans, caisse, false);
  // faces avant et arrière
  for (const s of [1, -1]) {
    const z0 = s * D + dz; const g = grille([0, .35, .7, 1], ts, (k, t) => { const [x, y] = surf(z0, t), yc = (bas(z0) + courbe(f.haut, Z(z0))) / 2; return [x * (1 - k * .999), lerp(y, yc, k * .999), z0 + s * .05 * Math.sin(k * 1.57)]; });
    if (s < 0) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; g.computeVertexNormals(); }
    add(g, s > 0 ? peinture : matiere.noir);
  }
  // soubassement et passages de roue
  add(new THREE.BoxGeometry(f.l * 1.72, .06, f.L - .5).translate(0, f.bas + .05, dz), matiere.noir);
  add(new THREE.BoxGeometry(f.l * 1.3, .42, spec.emp - Ra * 2).translate(0, f.bas + .24, dz), matiere.mat);
  for (const c of [zav, zar]) for (const s of [1, -1]) add(new THREE.CylinderGeometry(Ra - .012, Ra - .012, .42, 28, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).translate(s * (f.l * .93 - .21), spec.rayon, c), matiere.mat);

  // pièce conforme : un morceau de surface légèrement décollé
  const piece = (z0, z1, t0, t1, m, off = .006, n = 10) => add(grille(suite(z0 + dz, z1 + dz, n), suite(t0, t1, n), (z, t) => surf(z, t, off)), m, caisse, false);
  const deux = (z0, z1, t0, t1, m, off) => { piece(z0, z1, t0, t1, m, off); piece(z0, z1, -t1, -t0, m, off); };
  if (detail) {
    deux(-.62, -.605, .5, .93, matiere.mat, .003); deux(.72, .735, .5, .93, matiere.mat, .003); // portières
    deux(-.42, -.24, .565, .59, matiere.carbone, .012); // poignées
    deux(-1 + (zar + zav) / 2 * 0 + .1, .5, .93, .985, matiere.carbone, .02); // bas de caisse
    if (f.prises) { deux(-1.02, -.7, .56, .8, matiere.mat, .004); for (let k = 0; k < 5; k++) piece(-1.85 + k * .13, -1.79 + k * .13, -.2, .2, matiere.mat, .004); }
    else for (const s of [1, -1]) piece(D - 1.05, D - .8, s > 0 ? .1 : -.24, s > 0 ? .24 : -.1, matiere.mat, .004);
  }
  // optiques
  const zp = D - .1; deux(zp - .42, zp - .06, .36, .49, matiere.noir, .004); deux(zp - .36, zp - .12, .395, .425, phare, .009); deux(zp - .3, zp - .09, .455, .475, phare, .009);
  const yB = courbe(f.haut, -D), wB = larg(-D + dz), boite = (w, h, d, x, y, z, m, r = .012) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 2.1, d / 2.1)).translate(x, y, z + dz), m);
  boite(wB * 1.72, .055, .05, 0, yB - .1, -D - .035, feuAr); boite(.52, .11, .02, 0, yB - .22, -D - .06, new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: .5 }));
  for (const s of [1, -1]) { boite(.2, .05, .04, s * wB * .55, yB - .19, -D - .04, recul); const e = add(new THREE.CylinderGeometry(.05, .055, .14, 20, 1, true).rotateX(Math.PI / 2).translate(s * (f.prises ? .13 : .5), f.bas + .2, -D + dz - .04), matiere.chrome); e.material = matiere.chrome; }
  for (let k = -3; k <= 3; k++) boite(.018, .13, .32, k * .2, f.bas + .1, -D + .12, matiere.carbone);
  // face avant : calandre et lame
  const yA = bas(D + dz), hA = courbe(f.haut, D) - yA; boite(larg(D + dz) * 1.15, Math.max(.07, hA * .5), .03, 0, yA + hA * .38, D + .035, matiere.mat);
  boite(larg(D + dz) * 2.04, .025, .4, 0, f.bas + .03, D - .13, matiere.carbone);
  // rétroviseurs
  for (const s of [1, -1]) { const zr = f.toit.at(-1)[0] - .42; boite(.17, .1, .1, s * (f.l + .09), courbe(f.ceint, zr) + .14, zr, peinture, .04); boite(.14, .02, .04, s * (f.l - .02), courbe(f.ceint, zr) + .09, zr, matiere.noir); }
  if (f.aileron) { const za = -D + .22, w = f.l * 1.75; add(grille(suite(-.17, .17, 10), suite(-w / 2, w / 2, 8), (z, x) => [x, f.aileron + .03 * Math.cos(z * 9) - z * .22, z + za + dz]), matiere.carbone); for (const s of [1, -1]) { boite(.02, .2, .4, s * w / 2, f.aileron - .02, za, matiere.carbone); const y0 = courbe(f.haut, za) - .04; boite(.025, f.aileron - y0, .16, s * w * .3, (f.aileron + y0) / 2, za, matiere.carbone); } }
  if (f.derive) add(grille(suite(-2.2, -.3, 14), [0, 1], (z, k) => [0, lerp(courbe(f.haut, z) - .02, Math.max(courbe(f.haut, z), 1.02 - lisse(-1, -.2, z) * .1), k), z + dz]), matiere.carbone);

  // habitacle
  const z0 = T[0][0], z1 = T.at(-1)[0], wt = f.etroit || .84, zmax = T.reduce((a, b) => b[1] > a[1] ? b : a)[0];
  const serre = (z, t, off = 0) => { const a = Math.abs(t), s = Math.sign(t), zz = z, h = courbe(T, zz), b = Math.min(courbe(f.ceint, zz), courbe(f.haut, zz)) - .05, W = larg(z + dz) / bout(z + dz) * wt * (1 - .18 * lisse(.2, 1.4, Math.abs(zz + .1))) * (1.08), wh = W * .74; let x, y; const v = Math.max(h - b, .001);
    if (a > .5) { const k = (a - .5) * 2; y = lerp(b + v * .86, b, k); x = lerp(wh, W, k ** .85); } else { const p = a * Math.PI; x = wh * Math.sin(p) ** .75; y = b + v * (.86 + .14 * Math.cos(p) ** .8); if (!a) x = 0; }
    return [s * (x + off), y + off, z + dz]; };
  const zv = suite(z0, z1, 64), tv = [...suite(-1, -.5, 12), ...suite(-.5, .5, 24).slice(1), ...suite(.5, 1, 12).slice(1)], tout = grille(zv, tv, (z, t) => serre(z, t)), idx = tout.index.array, V = [], P = [];
  const zpb = zmax + .24, zlun = f.hayon ? z0 + .3 : zmax - .55;
  for (let k = 0; k < idx.length; k += 6) { const q = k / 6 | 0, m = tv.length - 1, z = zv[q / m | 0], t = Math.abs(tv[q % m] + .02), pav = t < .5 && z < zpb && z > zlun, mont = Math.abs(t - .5) < .06 || (t > .5 && (Math.abs(z - (f.hayon ? -.95 : zlun - .02)) < .045)) || (t > .5 && z > z1 - .24) || (t > .5 && z < z0 + (f.hayon ? .25 : .45)); (pav || mont ? P : V).push(...idx.slice(k, k + 6)); }
  const sous = I => { const g = tout.clone(); g.setIndex(I); return g; };
  const toitM = add(sous(P), peinture), vitres = add(sous(V), matiere.verre, caisse, false); vitres.renderOrder = 2;
  const garniture = add(sous(P), matiere.dedans, caisse, false); garniture.scale.set(.99, .995, .99);

  // intérieur : planche de bord, sièges, volant (à gauche)
  const vol = new THREE.Group(); let oeil = null;
  if (detail) {
    const ycap = courbe(f.haut, z1 - .25), zt = z1 - .52, xs = f.derive ? 0 : .36;
    boite(f.l * 1.78, .16, .42, 0, ycap - .08, zt + .16, matiere.cuir, .07); boite(.42, .07, .16, xs, ycap - .005, zt + .02, matiere.noir, .03);
    boite(.24, .3, .8, f.derive ? .5 : 0, ycap - .36, zt - .4, matiere.cuir, .05);
    for (const x of f.derive ? [0] : [.36, -.36]) { boite(.46, .14, .5, x, ycap - .5, zt - .65, matiere.cuir, .06); const d = boite(.44, .62, .13, 0, 0, -dz, matiere.cuir, .06); d.position.set(x, ycap - .2, zt - .98 + dz); d.rotation.x = -.25; }
    vol.add(new THREE.Mesh(new THREE.TorusGeometry(.165, .016, 12, 40), matiere.cuir)); for (const a of [0, Math.PI, -Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.15, .03, .012), matiere.noir); b.position.set(Math.cos(a) * .085, Math.sin(a) * .085, 0); b.rotation.z = a; vol.add(b); } vol.add(new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .03, 20).rotateX(Math.PI / 2), matiere.noir));
    const axe = new THREE.Group(); axe.position.set(xs, ycap - .07, zt - .14 + dz); axe.rotation.x = .38; axe.add(vol); caisse.add(axe);
    oeil = [xs, Math.min(courbe(T, zt - .5) - .13, ycap + .24), zt - .62 + dz];
  }

  // roues
  const R = spec.rayon, lp = [.215, .27][+(spec.ch > 350)], jante = R * .7, prof = [[jante, -lp / 2], [R - .035, -lp / 2 - .004], [R - .008, -lp / 2 + .025], [R, -lp / 2 + .05], [R, lp / 2 - .05], [R - .008, lp / 2 - .025], [R - .035, lp / 2 + .004], [jante, lp / 2]].map(p => new THREE.Vector2(...p));
  const gPneu = new THREE.LatheGeometry(prof, detail ? 48 : 20).rotateZ(-Math.PI / 2), br = [], nb = spec.cyl === 10 ? 10 : spec.cyl === 4 ? 5 : 7;
  br.push(new THREE.LatheGeometry([[jante * .97, lp / 2 - .015], [jante + .006, lp / 2 - .004], [jante + .006, -lp / 2]].map(p => new THREE.Vector2(...p)), 40).rotateZ(-Math.PI / 2));
  for (let k = 0; k < nb; k++) for (const e of [-.11, .11]) br.push(new THREE.BoxGeometry(.03, jante * .95, .028).translate(0, jante * .5, 0).rotateZ(-.1).translate(lp / 2 - .045, 0, 0).rotateX(k / nb * Math.PI * 2 + e));
  br.push(new THREE.CylinderGeometry(.055, .065, .05, 20).rotateZ(Math.PI / 2).translate(lp / 2 - .03, 0, 0));
  const gJante = mergeGeometries(br.map(g => g.index ? g.toNonIndexed() : g)), gDisque = new THREE.CylinderGeometry(jante * .8, jante * .8, .025, 36).rotateZ(Math.PI / 2), mJante = new THREE.MeshStandardMaterial({ color: spec.id === 'kaze' ? 0xb08a4a : spec.id === 'lupo' ? 0xd9dcdf : 0x2b2d30, roughness: .28, metalness: .85, side: THREE.DoubleSide });
  const roues = [0, 1, 2, 3].map(i => { const s = i % 2 ? -1 : 1, g = new THREE.Group(), tour = new THREE.Group(); g.position.set(s * spec.voie / 2, R, i < 2 ? zav : zar); g.rotation.order = 'YXZ'; add(gPneu, matiere.pneu, tour); const j = add(gJante, mJante, tour); if (s < 0) j.rotation.y = Math.PI; add(gDisque, matiere.disque, tour, false); g.add(tour); if (detail) add(new THREE.BoxGeometry(.07, jante * .75, .13).translate(0, 0, jante * .62), matiere.etrier, g, false); G.add(g); return { g, tour, s }; });
  return { groupe: G, caisse, roues, volant: vol, peinture, feuAr, phare, recul, vitres, toitM, oeil, zavant: D + dz, arriere: -D + dz };
}
