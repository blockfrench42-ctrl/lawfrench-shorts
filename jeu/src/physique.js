// Physique : corps rigide à 6 degrés de liberté, 4 suspensions, pneus à glissement combiné (type Pacejka), moteur, boîte, différentiel.
// Repère voiture : z avant, y haut, x gauche. Unités SI.
import { clamp, lerp } from './monde.js';
const G = 9.81, IDLE = 950, PIC_L = .1, PIC_A = .135;
export const PAS_PHYS = 1 / 300;

export const VOITURES = [
  { id: 'aria', nom: 'Aria GT', type: 'Supercar · moteur central', ch: 570, masse: 1390, emp: 2.62, voie: 1.64, avant: .42, hCG: .43, rayon: .34, couple: 620, rupteur: 8600, rapports: [3.1, 2.18, 1.65, 1.3, 1.05, .86, .71], pont: 4.1, motrice: [0, 1], mu: 1.32, k: [62000, 78000], arb: [24000, 16000], frein: [3500, 2300], cda: .68, appui: [.55, .95], braquage: .58, cyl: 8 },
  { id: 'lupo', nom: 'Lupo RS', type: 'Compacte · traction', ch: 300, masse: 1290, emp: 2.58, voie: 1.56, avant: .6, hCG: .49, rayon: .32, couple: 400, rupteur: 7000, rapports: [3.4, 2.1, 1.48, 1.14, .92, .77], pont: 3.95, motrice: [1, 0], mu: 1.14, k: [48000, 42000], arb: [12000, 22000], frein: [3000, 1500], cda: .7, appui: [.08, .15], braquage: .64, cyl: 4 },
  { id: 'kaze', nom: 'Kaze R', type: 'Coupé · propulsion', ch: 420, masse: 1420, emp: 2.62, voie: 1.58, avant: .53, hCG: .46, rayon: .33, couple: 560, rupteur: 7600, rapports: [3.3, 2.1, 1.5, 1.18, .95, .78], pont: 3.8, motrice: [0, 1], mu: 1.16, k: [55000, 52000], arb: [22000, 10000], frein: [3100, 1900], cda: .69, appui: [.15, .3], braquage: .75, cyl: 6 },
  { id: 'zenith', nom: 'Zenith LM', type: 'Prototype · 4 roues motrices', ch: 780, masse: 1080, emp: 2.95, voie: 1.7, avant: .46, hCG: .34, rayon: .35, couple: 760, rupteur: 9200, rapports: [2.9, 2.15, 1.68, 1.36, 1.13, .96, .82], pont: 4.0, motrice: [.35, .65], mu: 1.55, k: [120000, 135000], arb: [30000, 24000], frein: [3700, 2900], cda: 1.0, appui: [2.1, 2.7], braquage: .5, cyl: 10 },
];

const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norme = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const pacejka = r => Math.sin(1.45 * Math.atan(1.885 * r)); // maximum en r = 1, puis chute
const ADHERENCE = [1, .96, .72, .55];

export class Voiture {
  constructor(spec, monde) {
    this.s = spec; this.monde = monde; const m = spec.masse;
    this.I = [m * 1.35, m * 1.5, m * .38]; // tangage, lacet, roulis
    this.auto = true; this.abs = true; this.tc = true; this.esp = true; this.guide = true;
    this.cmd = { gaz: 0, frein: 0, volant: 0, main: 0 };
    // courbe de couple calée pour atteindre la puissance annoncée
    const P = spec.ch * 735.5; this.couple = tr => { const x = tr / spec.rupteur; return Math.min(spec.couple * (.62 + .38 * Math.sin(Math.min(x * 2.2, 1.57))), P * (x > .93 ? 1 - (x - .93) * 2 : 1) / Math.max(tr * .10472, 60)); };
    this.pose(0, 0, 0);
  }
  pose(x, z, cap) {
    this.p = [x, this.monde.sol(x, z) + this.s.hCG + .03, z]; this.v = [0, 0, 0]; this.w = [0, 0, 0];
    this.q = [0, Math.sin(cap / 2), 0, Math.cos(cap / 2)]; this.rapport = 1; this.tr = IDLE; this.change = 0; this.angle = 0; this.gaz = 0; this.choc = 0; this.arriere = false; this.gx = this.gy = 0;
    this.roues = [0, 1, 2, 3].map(i => ({ av: i < 2, x: (i % 2 ? -1 : 1) * this.s.voie / 2, z: this.s.emp * (i < 2 ? 1 - this.s.avant : -this.s.avant), w: 0, comp: .06, rot: 0, fz: 0, sr: 0, sa: 0, glisse: 0, temp: 60, surf: 0, abs: 1, y: 0, cx: x, cy: 0, cz: z }));
    this.base();
  }
  base() {
    const [x, y, z, w] = this.q;
    this.g = [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)]; this.h = [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)]; this.a = [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
  }
  monde2(l) { const { g, h, a, p } = this; return [0, 1, 2].map(k => p[k] + g[k] * l[0] + h[k] * l[1] + a[k] * l[2]); }
  get vitesse() { return sc(this.v, this.a); }
  vPoint(r) { const c = croix(this.w, r); return [this.v[0] + c[0], this.v[1] + c[1], this.v[2] + c[2]]; }

  impulsion(J, r) { // J en N·s au bras r
    const { g, h, a, I, s } = this, T = croix(r, J), d = [sc(T, g) / I[0], sc(T, h) / I[1], sc(T, a) / I[2]];
    for (let k = 0; k < 3; k++) { this.v[k] += J[k] / s.masse; this.w[k] += g[k] * d[0] + h[k] * d[1] + a[k] * d[2]; }
  }
  // Choc contre un obstacle fixe ou mobile : normale horizontale vers la voiture
  heurte(nx, nz, prof, px, pz, vx = 0, vz = 0) {
    this.p[0] += nx * prof; this.p[2] += nz * prof;
    const r = [px - this.p[0], 0, pz - this.p[2]], v = this.vPoint(r), vn = (v[0] - vx) * nx + (v[2] - vz) * nz; if (vn >= 0) return 0;
    const rn = r[2] * nx - r[0] * nz, m = 1 / (1 / this.s.masse + rn * rn / this.I[1]), j = -1.25 * vn * m, tx = -nz, tz = nx, vt = (v[0] - vx) * tx + (v[2] - vz) * tz, f = clamp(-vt * m * .4, -.25 * j, .25 * j);
    this.impulsion([nx * j + tx * f, 0, nz * j + tz * f], r); this.choc = Math.max(this.choc, -vn); return j;
  }

  pas(dt) {
    const { s, monde, cmd, roues } = this; this.base(); const { g, h, a } = this;
    const vit = sc(this.v, a), va = Math.abs(vit), F = [0, -s.masse * G, 0], T = [0, 0, 0];
    const force = (f, r) => { const c = croix(r, f); for (let k = 0; k < 3; k++) { F[k] += f[k]; T[k] += c[k]; } };

    // Marche arrière automatique
    if (this.auto) { if (!this.arriere && vit < .6 && cmd.frein > .3 && cmd.gaz < .1) { this.arriere = true; this.rapport = -1; } else if (this.arriere && cmd.gaz > .1 && vit > -1) { this.arriere = false; this.rapport = 1; } }
    const inv = this.auto && this.arriere, gaz = inv ? cmd.frein : cmd.gaz, frein = inv ? cmd.gaz : cmd.frein;

    // Direction : butée réduite avec la vitesse, contre-braquage assisté si l'aide est active
    let but = cmd.volant * s.braquage;
    if (this.guide) { const lim = Math.min(s.braquage, Math.atan(s.emp * s.mu * G / Math.max(vit * vit, 1)) + .1); but = cmd.volant * lim; if (vit > 6) but = clamp(but + Math.atan2(sc(this.v, g), vit) * .55, -s.braquage, s.braquage); }
    this.angle += clamp(but - this.angle, -3.2 * dt, 3.2 * dt);

    // Moteur et boîte
    const ratio = this.rapport === 0 ? 0 : (this.rapport < 0 ? -3.2 : s.rapports[this.rapport - 1]) * s.pont, m0 = s.motrice[0], wm = (roues[0].w + roues[1].w) / 2 * m0 + (roues[2].w + roues[3].w) / 2 * (1 - m0);
    const trRoue = wm * ratio / .10472, patine = Math.abs(trRoue) < IDLE + gaz * 2600;
    const cible = ratio ? Math.max(trRoue, IDLE + gaz * 2600) : IDLE + gaz * (s.rupteur - IDLE); this.tr += (cible - this.tr) * Math.min(1, dt * 22);
    this.change = Math.max(0, this.change - dt);
    if (this.auto && !this.arriere && !this.change && this.rapport > 0) {
      const vr = vit / s.rayon * s.pont / .10472, n = s.rapports; // régime théorique d'après la vitesse du véhicule, insensible au patinage
      if (vr * n[this.rapport - 1] > s.rupteur * lerp(.62, .965, gaz) && this.rapport < n.length) this.passe(1);
      else if (this.rapport > 1 && vr * n[this.rapport - 2] < s.rupteur * lerp(.45, .82, Math.max(gaz, frein))) this.passe(-1);
    }
    const pireSr = Math.max(...roues.map(r => s.motrice[r.av ? 0 : 1] ? Math.abs(r.sr) * (r.w * ratio > 0 ? 1 : 0) : 0));
    const lim = this.tc && pireSr > PIC_L * 1.25 ? clamp(1 - (pireSr - PIC_L * 1.25) * 5, .08, 1) : 1; this.tcActif = lim < .95 && gaz > .2;
    this.gaz = gaz * lim;
    let couple = 0; if (ratio && !this.change) couple = this.tr > s.rupteur ? -60 : this.couple(this.tr) * this.gaz - (patine ? 0 : (1 - gaz) * (25 + this.tr * .011));
    const Tr = couple * ratio * .92, inertieMot = patine || this.change ? 0 : .09 * ratio * ratio;

    // ESP : léger rappel de lacet vers la trajectoire demandée
    if (this.esp && vit > 8) { const lac = sc(this.w, h), vou = clamp(vit * Math.tan(this.angle) / s.emp, -s.mu * G / vit, s.mu * G / vit), k = clamp((vou - lac) * s.masse * 2.2, -4500, 4500); if (Math.abs(vou - lac) > .12) for (let i = 0; i < 3; i++) T[i] += h[i] * k; }

    let sol = 0; this.absActif = false;
    for (let i = 0; i < 4; i++) {
      const r = roues[i], j = i ^ 1, b = [0, 1, 2].map(k => g[k] * r.x + h[k] * .1 + a[k] * r.z); // point haut de suspension, à 10 cm au-dessus du centre de gravité
      const X = this.p[0] + b[0], Y = this.p[1] + b[1], Z = this.p[2] + b[2], hs = monde.sol(X, Z);
      const n = norme([hs - monde.sol(X + .4, Z), .4, hs - monde.sol(X, Z + .4)]);
      const dist = (Y - hs) * n[1] / Math.max(.3, sc(h, n)), ax = r.av ? 0 : 1, repos = s.masse * G * (r.av ? s.avant : 1 - s.avant) / 2 / s.k[ax];
      const comp = s.hCG + .1 + repos - dist, prec = r.comp; r.comp = clamp(comp, -.09, .3); r.y = -(dist - s.rayon) + .1; r.surf = monde.surface(X, Z);
      if (comp <= -.02) { r.fz = 0; r.sr = r.sa = r.glisse = 0; r.enlair = true; r.w += (Tr * s.motrice[ax] / 2) / (1.4 + inertieMot) * dt; r.w *= 1 - Math.min(1, frein * 8 * dt); r.rot += r.w * dt; continue; }
      r.enlair = false; sol++;
      const c = [b[0] - h[0] * dist, b[1] - h[1] * dist, b[2] - h[2] * dist], v = this.vPoint(c), vn = sc(v, n), kk = s.k[ax];
      r.cx = this.p[0] + c[0]; r.cy = hs; r.cz = this.p[2] + c[2];
      const amort = 2 * .62 * Math.sqrt(kk * s.masse / 4);
      let fz = kk * comp - amort * clamp(vn, -4, 4) + s.arb[ax] * (r.comp - roues[j].comp) + (comp > repos + .075 ? (comp - repos - .075) * kk * 6 : 0);
      fz = clamp(fz, 0, s.masse * G * 4); r.fz = fz;

      const an = r.av ? this.angle : 0, ca = Math.cos(an), sa = Math.sin(an);
      let f = [0, 1, 2].map(k => a[k] * ca + g[k] * sa); const fn = sc(f, n); f = norme(f.map((q, k) => q - n[k] * fn)); const cot = croix(n, f);
      const vx = sc(v, f), vy = sc(v, cot), den = Math.max(Math.abs(vx), 3);
      r.sr = (r.w * s.rayon - vx) / den; r.sa = Math.atan2(vy, den);
      const chaud = 1 - clamp((r.temp - 90) / 190, -.28, .45) ** 2 * 1.1, charge = 1 - .11 * clamp(fz / (s.masse * G / 4) - 1, -.8, 2.5), mu = s.mu * ADHERENCE[r.surf] * chaud * charge * (r.av ? 1 : 1.045);
      const X1 = r.sr / PIC_L, Y1 = Math.tan(r.sa) / PIC_A, rho = Math.hypot(X1, Y1) || 1e-6, Fm = mu * fz * pacejka(rho), fx = Fm * X1 / rho, fy = -Fm * Y1 / rho;
      const resist = -vx / Math.max(Math.abs(vx), 1) * fz * [.012, .015, .05, .09][r.surf];
      force([0, 1, 2].map(k => n[k] * fz + f[k] * (fx + resist) + cot[k] * fy), c);

      // Rotation de roue, schéma semi-implicite (sinon instable à basse vitesse)
      const K = s.rayon * s.rayon * mu * fz * 2.7 / PIC_L / den, I = 1.4 + inertieMot * s.motrice[ax] * .5, Ie = I + dt * K;
      const diff = s.motrice[ax] ? clamp((roues[j].w - r.w) * 90, -900, 900) : 0;
      r.w += dt * (Tr * s.motrice[ax] / 2 + diff - fx * s.rayon) / Ie;
      if (this.abs && frein > .1 && va > 3) { r.abs = clamp(r.abs + (r.sr < -PIC_L * 1.25 ? -14 : 9) * dt, .12, 1); if (r.abs < .9) this.absActif = true; } else r.abs = 1;
      const tb = (frein * s.frein[ax] * r.abs + (r.av ? 0 : cmd.main * 4200)) * dt / Ie; r.w = Math.abs(r.w) < tb ? 0 : r.w - Math.sign(r.w) * tb;
      r.rot += r.w * dt;
      r.glisse = Math.hypot(r.w * s.rayon - vx, vy) * (rho > 1 ? Math.min(1, rho - 1) : 0);
      r.temp += (Math.abs(Fm) * Math.hypot(r.w * s.rayon - vx, vy) * 4.2e-4 - (r.temp - 45) * (.018 + va * .0011)) * dt;
    }
    this.auSol = sol;

    // Aérodynamique
    const v2 = sc(this.v, this.v), vl = Math.sqrt(v2) || 1; for (let k = 0; k < 3; k++) F[k] -= this.v[k] / vl * .6125 * s.cda * v2;
    for (const i of [0, 1]) { const z = s.emp * (i ? -s.avant : 1 - s.avant), L = .6125 * s.appui[i] * vit * vit; force(h.map(q => -q * L), a.map(q => q * z)); }

    // Caisse contre le sol (tonneau, saut)
    for (const x of [-.85, .85]) for (const y of [-.22, .75]) for (const z of [-2, 2]) {
      const r = [0, 1, 2].map(k => g[k] * x + h[k] * y + a[k] * z), e = monde.sol(this.p[0] + r[0], this.p[2] + r[2]) - this.p[1] - r[1];
      if (e > 0) { const v = this.vPoint(r), N0 = clamp(e * 90000 - v[1] * 5000, 0, 60000), vt = Math.hypot(v[0], v[2]) || 1, q = N0 * .45 / Math.max(vt, 1); force([-v[0] * q, N0, -v[2] * q], r); }
    }

    // Intégration
    const { I } = this, wl = [sc(this.w, g), sc(this.w, h), sc(this.w, a)], tl = [sc(T, g), sc(T, h), sc(T, a)];
    const dw = [(tl[0] - (I[2] - I[1]) * wl[1] * wl[2]) / I[0], (tl[1] - (I[0] - I[2]) * wl[2] * wl[0]) / I[1], (tl[2] - (I[1] - I[0]) * wl[0] * wl[1]) / I[2]];
    for (let k = 0; k < 3; k++) { this.w[k] = (this.w[k] + dt * (g[k] * dw[0] + h[k] * dw[1] + a[k] * dw[2])) * (1 - .04 * dt); this.v[k] += F[k] / s.masse * dt; this.p[k] += this.v[k] * dt; }
    this.gx = lerp(this.gx, sc(F, g) / s.masse / G, .03); this.gy = lerp(this.gy, (sc(F, a) + s.masse * G * a[1]) / s.masse / G, .03);
    const [x, y, z, w] = this.q, [p, q, r] = this.w, d = dt / 2, Q = [x + d * (p * w + q * z - r * y), y + d * (q * w + r * x - p * z), z + d * (r * w + p * y - q * x), w - d * (p * x + q * y + r * z)], l = Math.hypot(...Q); this.q = Q.map(c => c / l);
  }
  passe(d) { const n = clamp(this.rapport + d, this.auto ? 1 : -1, this.s.rapports.length); if (n !== this.rapport && !(d < 0 && n > 0 && this.vitesse / this.s.rayon * this.s.rapports[n - 1] * this.s.pont / .10472 > this.s.rupteur * 1.04)) { this.rapport = n; this.change = .09; } }

  obstacles() { // arbres, bâtiments, glissières : trois cercles le long de la caisse
    const M = this.monde, R = .92;
    for (const z of [1.35, 0, -1.35]) {
      let x = this.p[0] + this.a[0] * z, y = this.p[2] + this.a[2] * z;
      for (const o of M.obstacles(x, y) || []) {
        if (o.r) { const dx = x - o.x, dz = y - o.z, d = Math.hypot(dx, dz) || .01; if (d < R + o.r && this.p[1] < o.y + 6) this.heurte(dx / d, dz / d, R + o.r - d, o.x + dx / d * o.r, o.z + dz / d * o.r); }
        else {
          const dx = x - o.x, dz = y - o.z, qx = clamp(dx, -o.w, o.w), qz = clamp(dz, -o.d, o.d), ex = dx - qx, ez = dz - qz, d = Math.hypot(ex, ez);
          if (d > 0) { if (d < R) this.heurte(ex / d, ez / d, R - d, o.x + qx, o.z + qz); }
          else if (o.w - Math.abs(dx) < o.d - Math.abs(dz)) this.heurte(Math.sign(dx), 0, o.w - Math.abs(dx) + R, x, y); else this.heurte(0, Math.sign(dz), o.d - Math.abs(dz) + R, x, y);
        }
      }
      const q = M.proche(x, y); if (!q || !q.r.rail) continue;
      const c = q.lat > 0 ? 1 : -1, lim = q.r.l + 1.9, e = Math.abs(q.lat) + R - lim;
      if (e > 0 && e < 1.7 && q.r.rail[c > 0 ? 0 : 1][q.i] && this.p[1] < q.h + 1.6) { const nx = -q.tz * c, nz = q.tx * c; this.heurte(nx, nz, e, x - nx * R, y - nz * R); }
    }
  }
}
