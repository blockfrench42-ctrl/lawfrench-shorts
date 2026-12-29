// Le monde en données pures (sans rendu) : relief, routes, obstacles. Utilisé par la physique et par le décor.
export const TAILLE = 6000, PAS = 5, N = TAILLE / PAS + 1, BORD = 3.5, EAU = 0;
export const VILLE = { x0: 830, x1: 1670, z0: 480, z1: 1320, h: 14 };

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const lisse = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function alea(seed) { // mulberry32 : le même monde à chaque lancement
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hache = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function bruit(x, z) {
  const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10);
  return lerp(lerp(hache(i, j), hache(i + 1, j), u), lerp(hache(i, j + 1), hache(i + 1, j + 1), u), v) * 2 - 1;
}
export function fbm(x, z, n = 5) { let a = .5, s = 0; for (let k = 0; k < n; k++) { s += a * bruit(x, z); const t = x * 1.6 + z * 1.2; z = z * 1.6 - x * 1.2 + 17; x = t + 5; a *= .5; } return s; }

function relief(x, z) {
  let h = 30 + fbm(x / 800, z / 800) * 55;
  const m = lisse(1700, 200, Math.hypot((x - 100) * .75, z + 1000));
  const crete = 1 - Math.sqrt(fbm(x / 700 + 9, z / 700 - 4, 4) ** 2 + .004) * 1.9;
  h += m * (60 + 290 * crete * crete + fbm(x / 130, z / 130, 3) * 26);
  const plat = (cx, cz, r0, r1, y) => { h = lerp(y, h, lisse(r0, r1, Math.hypot(x - cx, z - cz))); };
  plat(1250, 900, 560, 900, VILLE.h);
  h = lerp(26 + fbm(x / 400, z / 400, 3) * 22, h, lisse(650, 950, Math.hypot(x + 1330, z - 1050)));
  return lerp(h, -30, lisse(2350, 2850, Math.hypot(x, z) + fbm(x / 500, z / 500, 3) * 250));
}

const TRACES = [
  { nom: 'Corniche', l: 5, boucle: true, rails: true, p: [[2150, 0], [2100, 900], [1750, 1700], [900, 2050], [0, 1900], [-900, 2150], [-1800, 1880], [-2200, 1000], [-2050, 100], [-2250, -800], [-1700, -1500], [-800, -1800], [200, -2150], [1100, -1850], [1900, -1300], [2300, -700]] },
  { nom: 'Circuit', l: 6.5, boucle: true, circuit: true, p: [[-1400, 1500], [-1150, 1500], [-920, 1480], [-780, 1390], [-740, 1250], [-880, 1130], [-1080, 1200], [-1230, 1130], [-1180, 960], [-980, 880], [-900, 700], [-1050, 560], [-1300, 600], [-1400, 760], [-1550, 800], [-1700, 650], [-1860, 720], [-1900, 950], [-1760, 1100], [-1820, 1280], [-1890, 1400], [-1800, 1490], [-1620, 1500]] },
  { nom: 'Col des Aigles', l: 4.2, lacets: true, rails: true, p: [[-2050, 100], [-1500, -100], [-1100, -500], [-700, -300], [-500, -800], [-150, -450], [100, -950], [420, -560], [600, -1100], [850, -700], [1200, -1000], [1500, -600], [1800, -150], [2150, 0]] },
  { nom: 'Voie Est', l: 5, p: [[1650, 900], [1870, 930], [2100, 900]] },
  { nom: 'Route du Circuit', l: 4.6, p: [[850, 900], [500, 820], [150, 700], [-150, 960], [-450, 1180], [-740, 1250]] },
  { nom: 'Route du Col', l: 4.6, p: [[1250, 500], [1230, 200], [1400, -200], [1500, -600]] },
];
for (let k = 0; k < 5; k++) {
  const x = 850 + k * 200, z = 500 + k * 200;
  TRACES.splice(k * 2, 0, { nom: 'Avenue ' + (k + 1), l: 6, ville: true, p: [[x, 495], [x, 1305]] }, { nom: 'Rue ' + (k + 1), l: 6, ville: true, p: [[845, z], [1655, z]] });
}

const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function echantillonne({ p, boucle, lacets }) {
  const fin = [], n = p.length, g = i => boucle ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  for (let i = 0; i < (boucle ? n : n - 1); i++) for (let k = 0; k < 100; k++) fin.push([0, 1].map(c => cr(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c], k / 100)));
  fin.push(boucle ? fin[0] : p[n - 1]);
  if (lacets) { // arrondit les épingles : moyenne glissante sur ~70 m, réduite aux extrémités
    const src = fin.map(q => q.slice()); for (let it = 0; it < 2; it++) { const c = fin.map(q => q.slice()); for (let i = 0; i < c.length; i++) { const D = 35, m = [0, 0, 0]; const bout = Math.min(D, Math.hypot(c[i][0] - src[0][0], c[i][1] - src[0][1]), Math.hypot(c[i][0] - src.at(-1)[0], c[i][1] - src.at(-1)[1])); for (const d of [-1, 1]) for (let j = i, l = 0; c[j] && l <= bout; j += d) { const q = c[j + d], e = q ? Math.hypot(q[0] - c[j][0], q[1] - c[j][1]) : 1; m[0] += c[j][0] * e; m[1] += c[j][1] * e; m[2] += e; l += e; } if (bout > 1) fin[i] = [m[0] / m[2], m[1] / m[2]]; } }
  }
  const s = [0]; for (let i = 1; i < fin.length; i++) s.push(s[i - 1] + Math.hypot(fin[i][0] - fin[i - 1][0], fin[i][1] - fin[i - 1][1]));
  const total = s.at(-1), m = Math.round(total / 4), X = [], Z = [];
  for (let k = 0, i = 0; k <= m; k++) { const d = total * k / m; while (i < s.length - 2 && s[i + 1] < d) i++; const t = (d - s[i]) / (s[i + 1] - s[i] || 1); X.push(lerp(fin[i][0], fin[i + 1][0], t)); Z.push(lerp(fin[i][1], fin[i + 1][1], t)); }
  return { X, Z, pas: total / m, longueur: total };
}

const MAILLE = 40, cle = (x, z) => (Math.floor(x / MAILLE) + 200) * 1000 + Math.floor(z / MAILLE) + 200;

export function creerMonde() {
  const H = new Float32Array(N * N), routes = [], cases = new Map();
  // Route la plus proche (à moins de 40 m). Renvoie un objet partagé : à lire tout de suite.
  const res = { d: 0, lat: 0, h: 0, r: null, i: 0, t: 0, tx: 0, tz: 0 };
  function proche(x, z, filtre) {
    let best = 1e9; res.r = null;
    const c0 = cle(x, z);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const L = cases.get(c0 + a * 1000 + b); if (!L) continue;
      for (const [r, i] of L) {
        if (filtre && r !== filtre) continue;
        const ax = r.X[i], az = r.Z[i], ux = r.X[i + 1] - ax, uz = r.Z[i + 1] - az;
        const t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1);
        const ex = x - ax - ux * t, ez = z - az - uz * t, d = Math.hypot(ex, ez);
        if (d - r.l < best) { best = d - r.l; const l = Math.hypot(ux, uz); res.d = d; res.r = r; res.i = i; res.t = t; res.tx = ux / l; res.tz = uz / l; res.lat = (ex * uz - ez * ux) / l; res.h = lerp(r.H[i], r.H[i + 1], t); }
      }
    }
    return res.r ? res : null;
  }

  for (const T0 of TRACES) {
    const T = { ...T0, p: T0.p.map(q => q.slice()) };
    if (!T.boucle && !T.ville) for (const q of [T.p[0], T.p.at(-1)]) { const a = proche(q[0], q[1]); if (a) { const { r, i, t } = a; q[0] = lerp(r.X[i], r.X[i + 1], t); q[1] = lerp(r.Z[i], r.Z[i + 1], t); } }
    const r = { ...T, ...echantillonne(T) }, n = r.X.length;
    let h = r.X.map((x, i) => T.ville ? VILLE.h : Math.max(6, relief(x, r.Z[i])));
    // raccord en altitude avec les routes déjà posées, amorti sur `W` échantillons
    const raccord = (h, W) => {
      const e = h.map((v, i) => { const q = proche(r.X[i], r.Z[i]); return q && q.d < q.r.l + 9 ? q.h - v : null; });
      return h.map((v, i) => {
        if (e[i] !== null) return v + e[i];
        let s = 0, p = 0; for (const dir of [-1, 1]) for (let k = 1; k < W; k++) if (e[i + dir * k] != null) { const w = 1 - lisse(0, W, k); s += e[i + dir * k] * w; p += w; break; }
        return v + s / Math.max(1, p);
      });
    };
    if (!T.ville) {
      h = raccord(h, 170);
      // pente bornée : moyenne des enveloppes haute et basse
      const m = n - 1, g = i => T.boucle ? (i % m + m) % m : clamp(i, 0, m), dh = (T.circuit ? .05 : T.nom === 'Corniche' ? .06 : .085) * r.pas;
      const env = c => { const e = h.slice(); for (const d of [1, -1]) for (let k = 0, i = d > 0 ? 0 : m; k < 2 * n; k++, i += d) { const a = g(i), b = g(i - d); if (T.boucle || (i >= 0 && i <= m)) e[a] = c * Math.max(c * e[a], c * e[b] - dh); } return e; };
      const e1 = env(1), e2 = env(-1); h = h.map((_, i) => (e1[i] + e2[i]) / 2); if (T.boucle) h[m] = h[0];
      else { const [p0, p1] = [0, m].map(i => proche(r.X[i], r.Z[i])?.h); h = h.map((v, i) => clamp(clamp(v, p0 - dh * i, p0 + dh * i), p1 - dh * (m - i), p1 + dh * (m - i))); }
      if (T.circuit) h = h.map((v, i) => lerp(h[0], v, lisse(110, 420, Math.min(i, m - i) * r.pas))); // ligne droite des stands à plat
      for (let it = 0; it < 3; it++) { // lissage du profil : trois moyennes glissantes
        const w = T.circuit ? 22 : 16;
        h = h.map((_, i) => { let s = 0; for (let k = -w; k <= w; k++) s += h[T.boucle ? (i + k + m) % m : clamp(i + k, 0, n - 1)]; return s / (2 * w + 1); });
      }
      h = raccord(h, 80);
    }
    r.H = h; routes.push(r);
    r.courbure = r.X.map((_, i) => { if (!T.boucle && (i < 4 || i > n - 5)) return 0; const m = n - 1, g = k => T.boucle ? (i + k + m) % m : clamp(i + k, 0, m), a = g(-4), b = g(4); const v = Math.atan2(r.X[b] - r.X[i], r.Z[b] - r.Z[i]) - Math.atan2(r.X[i] - r.X[a], r.Z[i] - r.Z[a]); return Math.atan2(Math.sin(v), Math.cos(v)) / (4 * r.pas); });
    for (let i = 0; i < n - 1; i++) { const k = cle(r.X[i], r.Z[i]); cases.has(k) ? cases.get(k).push([r, i]) : cases.set(k, [[r, i]]); }
  }

  // Relief sur grille, creusé et remblayé au passage des routes
  const dmin = new Float32Array(N * N).fill(1e9), sw = new Float64Array(N * N), sh = new Float64Array(N * N), R = 60, k = Math.ceil(R / PAS);
  for (const r of routes) for (let i = 0; i < r.X.length; i++) {
    const cx = Math.round((r.X[i] + TAILLE / 2) / PAS), cz = Math.round((r.Z[i] + TAILLE / 2) / PAS);
    for (let b = Math.max(0, cz - k); b <= Math.min(N - 1, cz + k); b++) for (let a = Math.max(0, cx - k); a <= Math.min(N - 1, cx + k); a++) {
      const d = Math.hypot(a * PAS - TAILLE / 2 - r.X[i], b * PAS - TAILLE / 2 - r.Z[i]); if (d > R) continue;
      const o = b * N + a, w = 1 / (d * d + 4) ** 2; sw[o] += w; sh[o] += w * r.H[i]; if (d - r.l < dmin[o]) dmin[o] = d - r.l;
    }
  }
  for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
    const o = b * N + a, x = a * PAS - TAILLE / 2, z = b * PAS - TAILLE / 2, h = relief(x, z);
    H[o] = sw[o] ? lerp(sh[o] / sw[o] - .45, h, lisse(6, R - 7, dmin[o])) : h;
    if (Math.abs(x + 1400) < 110 && z > 1455 && z < 1550) H[o] = sh[o] / sw[o] - .45;
    if (x > VILLE.x0 - 6 && x < VILLE.x1 + 6 && z > VILLE.z0 - 6 && z < VILLE.z1 + 6) H[o] = VILLE.h - .4;
  }

  function terrain(x, z) {
    const u = clamp((x + TAILLE / 2) / PAS, 0, N - 1.001), v = clamp((z + TAILLE / 2) / PAS, 0, N - 1.001), i = u | 0, j = v | 0, o = j * N + i, a = u - i, b = v - j;
    return a + b < 1 ? H[o] + (H[o + 1] - H[o]) * a + (H[o + N] - H[o]) * b : H[o + N + 1] + (H[o + N] - H[o + N + 1]) * (1 - a) + (H[o + 1] - H[o + N + 1]) * (1 - b);
  }
  const enVille = (x, z) => x > VILLE.x0 && x < VILLE.x1 && z > VILLE.z0 && z < VILLE.z1;
  function sol(x, z) {
    if (enVille(x, z)) return VILLE.h;
    const q = proche(x, z), y = terrain(x, z);
    return q && q.d < q.r.l + BORD ? lerp(q.h, y, clamp((q.d - q.r.l) / BORD, 0, 1)) : y;
  }
  // 0 bitume, 1 vibreur, 2 bas-côté, 3 herbe
  function surface(x, z) {
    if (enVille(x, z)) return 0;
    const q = proche(x, z); if (!q) return 3;
    const e = q.d - q.r.l; return e < 0 ? 0 : e < 1.2 && q.r.circuit ? 1 : e < BORD ? 2 : 3;
  }

  // Obstacles
  const rnd = alea(7), arbres = [], batiments = [], obst = new Map();
  const ajoute = (x, z, r, o) => { for (let i = Math.floor((x - r) / MAILLE); i <= Math.floor((x + r) / MAILLE); i++) for (let j = Math.floor((z - r) / MAILLE); j <= Math.floor((z + r) / MAILLE); j++) { const c = (i + 200) * 1000 + j + 200; obst.has(c) ? obst.get(c).push(o) : obst.set(c, [o]); } };
  for (let bx = 0; bx < 4; bx++) for (let bz = 0; bz < 4; bz++) {
    if (bx === 1 && bz === 2) continue; // parc
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = 850 + bx * 200 + 34 + i * 44, z = 500 + bz * 200 + 34 + j * 44, c = lisse(480, 60, Math.hypot(x - 1250, z - 900));
      const o = { x, z, w: 15 + rnd() * 4.5, d: 15 + rnd() * 4.5, h: 12 + rnd() * 14 + c * c * rnd() * 95, t: Math.floor(rnd() * 4) }; // w et d : demi-côtés
      batiments.push(o); ajoute(x, z, 28, o);
    }
  }
  const stands = { x: -1400, z: 1526, w: 90, d: 7, h: 9, stands: true }; batiments.push(stands); ajoute(stands.x, stands.z, 95, stands);
  for (let n = 0; n < 120000 && arbres.length < 20000; n++) {
    const x = (rnd() - .5) * 5600, z = (rnd() - .5) * 5600, y = terrain(x, z), parc = x > 1062 && x < 1238 && z > 912 && z < 1088;
    if (y < 4 || y > 265 || enVille(x, z) && !parc || x > -1600 && x < -1200 && z > 1470 && z < 1570) continue;
    if (!parc && rnd() > lisse(0, .2, fbm(x / 260 + 40, z / 260, 3)) * .95 + .05) continue;
    const q = proche(x, z); if (q && q.d < q.r.l + (q.r.circuit ? 20 : 8)) continue;
    if (Math.abs(terrain(x + 4, z) - y) + Math.abs(terrain(x, z + 4) - y) > 4.5) continue;
    const o = { x, z, y: parc ? VILLE.h : y, r: .45, e: .75 + rnd() * .7, pin: y > 110 || fbm(x / 400, z / 400, 2) > .1 }; arbres.push(o); ajoute(x, z, 1, o);
  }

  // Glissières là où le terrain tombe ou dans les virages : une par côté, tous les échantillons
  for (const r of routes) if (r.rails) r.rail = [1, -1].map(c => r.X.map((x, i) => {
    const j = Math.min(i, r.X.length - 2), dx = r.X[j + 1] - r.X[j], dz = r.Z[j + 1] - r.Z[j], l = Math.hypot(dx, dz), nx = dz / l * c, nz = -dx / l * c;
    for (let k = -3; k <= 3; k++) { const a = clamp(i + k, 0, r.X.length - 1); for (const e of [3, 14]) { const q = proche(r.X[a] + nx * (r.l + e), r.Z[a] + nz * (r.l + e)); if (q && q.r !== r) return false; } }
    return terrain(x + nx * (r.l + 22), r.Z[i] + nz * (r.l + 22)) < r.H[i] - 3.5 || r.courbure[i] * c < -.006;
  }));

  return { H, routes, proche, terrain, sol, surface, enVille, arbres, batiments, obstacles: (x, z) => obst.get(cle(x, z)), circuit: routes.find(r => r.circuit) };
}
