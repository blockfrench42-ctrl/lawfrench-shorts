import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { creerMonde, clamp, lerp, TAILLE } from './monde.js';
import { Voiture, VOITURES, PAS_PHYS } from './physique.js';
import { creerVoiture } from './carrosserie.js';
import { creerDecor, HEURES } from './decor.js';
import { Son } from './son.js';

const $ = s => document.querySelector(s), attends = () => new Promise(r => setTimeout(r, 30));
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage plein ou bloqué : le jeu continue */ } };
const COULEURS = { rouge: 0xb20f0a, bleu: 0x0b3fa8, jaune: 0xe6a800, blanc: 0xe9eaec, noir: 0x0a0b0d, vert: 0x0c4a2c, gris: 0x7d858c, orange: 0xdd4a05 };
const LIEUX = { circuit: ['Circuit du Ponant', 'Circuit', 1108], corniche: ['Corniche', 'Corniche', 60], col: ['Col des Aigles', 'Col des Aigles', 430], ville: ['Centre-ville', 'Avenue 3', 24] };
const QUALITES = { bas: ['Fluide', .75, 1024, 0, 200], moyen: ['Équilibré', 1, 2048, 2, 260], haut: ['Élevé', 1.25, 4096, 4, 330], ultra: ['Ultra', 2, 8192, 8, 480] };
const cfg = { voiture: 'aria', couleur: 'rouge', lieu: 'circuit', heure: 'matin', qualite: 'haut', auto: true, aides: true, ...lire('hc-cfg', {}) };
if (!VOITURES.some(v => v.id === cfg.voiture)) cfg.voiture = 'aria'; for (const [k, T] of [['couleur', COULEURS], ['lieu', LIEUX], ['heure', HEURES], ['qualite', QUALITES]]) if (!(cfg[k] in T)) cfg[k] = Object.keys(T)[0];

const rendu = new THREE.WebGLRenderer({ canvas: $('#vue'), powerPreference: 'high-performance', antialias: false }); rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .3, 14000);
await attends(); const M = creerMonde(); $('#etape').textContent = 'Plantation des arbres et construction de la ville…'; await attends();
const decor = creerDecor(M, scene, rendu); $('#etape').textContent = 'Réglage de la lumière…'; await attends();

// ---------- image ----------
let compo, bloom;
function qualite() {
  const [, pr, om, ms, vue] = QUALITES[cfg.qualite], w = innerWidth, h = innerHeight; rendu.setPixelRatio(Math.min(pr, devicePixelRatio * pr)); rendu.setSize(w, h, false);
  const s = decor.soleil.shadow; if (s.mapSize.x !== om) { s.mapSize.set(om, om); s.map?.dispose(); s.map = null; } decor.vue = vue; decor.touffes.visible = cfg.qualite !== 'bas';
  compo?.renderTarget1.dispose(); compo?.renderTarget2.dispose(); bloom?.dispose();
  const t = rendu.getDrawingBufferSize(new THREE.Vector2()); compo = new EffectComposer(rendu, new THREE.WebGLRenderTarget(t.x, t.y, { type: THREE.HalfFloatType, samples: ms })); bloom = new UnrealBloomPass(new THREE.Vector2(t.x / 2, t.y / 2), .16, .55, 1.4);
  compo.addPass(new RenderPass(scene, cam)); compo.addPass(bloom); compo.addPass(new OutputPass()); cam.aspect = w / h; cam.updateProjectionMatrix();
}
addEventListener('resize', qualite); qualite(); decor.regler(cfg.heure);

// ---------- voiture du joueur ----------
let auto3d, V, phares = false, son = null, muet = false;
const spots = [1, -1].map(s => { const l = new THREE.SpotLight(0xe8efff, 0, 160, .5, .55, 1.5); scene.add(l, l.target); return l; });
const contact = new THREE.Mesh(new THREE.PlaneGeometry(3, 5.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .75, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -20, map: (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(9px)'; g.fillStyle = '#000'; g.fillRect(14, 16, 36, 96); return new THREE.CanvasTexture(c); })() })); scene.add(contact);
function choisir() {
  const spec = VOITURES.find(v => v.id === cfg.voiture); if (auto3d) { scene.remove(auto3d.groupe); auto3d.groupe.traverse(o => o.geometry?.dispose()); }
  auto3d = creerVoiture(spec, COULEURS[cfg.couleur]); scene.add(auto3d.groupe); V = new Voiture(spec, M); if (son) son.cyl = spec.cyl; options(); placer();
}
const options = () => { V.auto = cfg.auto; V.abs = V.tc = V.esp = V.guide = cfg.aides; };
function poserSur(r, i, lat = 0) { const j = Math.min(i, r.X.length - 2), dx = r.X[j + 1] - r.X[j], dz = r.Z[j + 1] - r.Z[j], l = Math.hypot(dx, dz); V.pose(r.X[j] + dz / l * lat, r.Z[j] - dx / l * lat, Math.atan2(dx, dz)); options(); camInit = true; tour.t = -1; }
function placer() { const [, nom, i] = LIEUX[cfg.lieu], r = M.routes.find(r => r.nom === nom); poserSur(r, i, r.circuit ? 0 : -2.4); }
function replacer() { let b = [1e9]; for (const r of M.routes) for (let i = 0; i < r.X.length; i++) { const d = Math.hypot(r.X[i] - V.p[0], r.Z[i] - V.p[2]); if (d < b[0]) b = [d, r, i]; } const [, r, i] = b, j = Math.min(i, r.X.length - 2), sens = V.a[0] * (r.X[j + 1] - r.X[j]) + V.a[2] * (r.Z[j + 1] - r.Z[j]) >= 0 || r.circuit; poserSur(r, i, r.circuit ? 0 : sens ? -2.4 : 2.4); if (!sens) V.pose(V.p[0], V.p[2], Math.atan2(r.X[j] - r.X[j + 1], r.Z[j] - r.Z[j + 1])); }

// ---------- circulation ----------
const trafic = []; { const axes = ['Corniche', 'Col des Aigles', 'Avenue 3', 'Rue 3', 'Route du Circuit'].map(n => M.routes.find(r => r.nom === n)), cols = Object.values(COULEURS);
  for (let k = 0; k < 20; k++) { const spec = VOITURES[k % 3 ? 1 : 2], m = creerVoiture(spec, cols[k * 3 % cols.length], false), r = axes[k < 11 ? 0 : 1 + k % 4]; scene.add(m.groupe); trafic.push({ m, r, i: (k * .61803 % 1) * (r.X.length - 2), d: k % 2 ? 1 : -1, v: 15, sx: 0, sz: 0, ox: 0, oz: 0, arret: 0, rot: 0, dc: 0 }); } }
function majTrafic(dt) {
  for (const c of trafic) {
    const r = c.r, n = r.X.length - 1, k = Math.floor(c.i), a = Math.max(0, Math.min(n - 1, k)), f = c.i - a; let vb = r.nom === 'Corniche' ? 23 : r.ville ? 11 : 13;
    for (let e = 0; e < 12; e++) vb = Math.min(vb, Math.sqrt(3 / Math.max(1e-4, Math.abs(r.courbure[clamp(a + e * c.d, 0, n)]))));
    const devant = (x, z) => { const ex = x - c.x, ez = z - c.z, l = ex * c.tx + ez * c.tz; return l > 0 && l < 9 + c.v * 1.1 && Math.abs(ex * c.tz - ez * c.tx) < 1.8 ? l : 0; };
    if (c.x !== undefined) { const l = devant(V.p[0], V.p[2]); if (l) vb = Math.min(vb, Math.max(0, (l - 7) * .9)); for (const o of trafic) if (o !== c && o.x !== undefined && o.r === r && o.d === c.d) { const q = devant(o.x, o.z); if (q) vb = Math.min(vb, Math.max(0, (q - 7) * .9)); } }
    c.arret = Math.max(0, c.arret - dt); if (c.arret) vb = 0; c.v += clamp(vb - c.v, -7 * dt, 2.5 * dt); c.i += c.d * c.v * dt / r.pas;
    if (r.boucle) c.i = (c.i % n + n) % n; else if (c.i > n - 2 || c.i < 1) { c.d *= -1; c.i = clamp(c.i, 1, n - 2); }
    const b = Math.min(a + 1, n), dx = r.X[b] - r.X[a], dz = r.Z[b] - r.Z[a], l = Math.hypot(dx, dz) || 1, lat = -r.l * .5 * c.d;
    c.ox += c.sx * dt; c.oz += c.sz * dt; const fr = Math.exp(-2.2 * dt); c.sx *= fr; c.sz *= fr; if (!c.arret) { const q = Math.exp(-.6 * dt); c.ox *= q; c.oz *= q; c.dc *= q; }
    c.tx = dx / l * c.d; c.tz = dz / l * c.d; c.x = lerp(r.X[a], r.X[b], f) + dz / l * lat + c.ox; c.z = lerp(r.Z[a], r.Z[b], f) - dx / l * lat + c.oz; const y = M.sol(c.x, c.z), ya = M.sol(c.x + c.tx * 2, c.z + c.tz * 2);
    const g = c.m.groupe; g.position.set(c.x, y, c.z); g.rotation.set(0, 0, 0); g.rotation.order = 'YXZ'; g.rotation.y = Math.atan2(c.tx, c.tz) + c.dc; g.rotation.x = -Math.atan2(ya - y, 2); g.visible = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 900; c.rot += c.v * dt / .32; for (const w of c.m.roues) w.tour.rotation.x = c.rot;
    c.m.feuAr.emissiveIntensity = vb < c.v - .5 ? 5 : .6; c.m.phare.emissiveIntensity = decor.heure.nuit ? 9 : 1;
    if (Math.hypot(c.x - V.p[0], c.z - V.p[2]) < 6) for (const u of [1.3, -1.3]) for (const w of [1.35, 0, -1.35]) { const px = V.p[0] + V.a[0] * w, pz = V.p[2] + V.a[2] * w, ex = px - c.x - c.tx * u, ez = pz - c.z - c.tz * u, d = Math.hypot(ex, ez) || .01; if (d < 1.85) { const J = V.heurte(ex / d, ez / d, 1.85 - d, px - ex / d, pz - ez / d, c.tx * c.v + c.sx, c.tz * c.v + c.sz) * .8; if (J > 300) { c.sx -= ex / d * J / 1300; c.sz -= ez / d * J / 1300; c.arret = 5; c.dc += clamp(J / 9000, 0, .6) * Math.sign(u * (ex * c.tz - ez * c.tx)); } } }
  }
}

// ---------- traces de pneus et fumée ----------
const NT = 2400, gt = new THREE.BufferGeometry(), pT = new Float32Array(NT * 18), aT = new Float32Array(NT * 24); gt.setAttribute('position', new THREE.BufferAttribute(pT, 3)); gt.setAttribute('color', new THREE.BufferAttribute(aT, 4)); const traces = new THREE.Mesh(gt, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -18 })); traces.frustumCulled = false; scene.add(traces); let iT = 0; const prec = [null, null, null, null];
const NF = 260, pF = new Float32Array(NF * 3), dF = new Float32Array(NF * 2).fill(1), fum = Array.from({ length: NF }, () => ({ a: 1, v: [0, 0, 0] })), gF = new THREE.BufferGeometry(); gF.setAttribute('position', new THREE.BufferAttribute(pF, 3)); gF.setAttribute('d', new THREE.BufferAttribute(dF, 2)); let iF = 0;
const mF = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color() }, h: { value: 900 } }, vertexShader: 'attribute vec2 d; varying vec2 v; uniform float h; void main(){ v=d; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=d.x>=1.?0.:h*(.5+d.x*3.4)/-p.z; }', fragmentShader: 'varying vec2 v; uniform vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.1,r)*(1.-v.x)*.2; gl_FragColor=vec4(mix(c,c*vec3(.62,.5,.34),v.y),a); }' }); const fumee = new THREE.Points(gF, mF); fumee.frustumCulled = false; scene.add(fumee);
function effets(dt) {
  V.roues.forEach((r, k) => {
    const g = r.enlair ? 0 : r.glisse, dur = r.surf < 2; if (dur && g > .9) { const w = .12, lx = V.g[0] * w, lz = V.g[2] * w, y = r.cy + .012, P = [r.cx, y, r.cz], q = prec[k]; if (q && Math.hypot(P[0] - q[0], P[2] - q[2]) > .22) { if (Math.hypot(P[0] - q[0], P[2] - q[2]) < 3) { const o = iT * 18, A = Math.min(.5, g * .07); pT.set([q[0] + lx, q[1], q[2] + lz, P[0] + lx, y, P[2] + lz, q[0] - lx, q[1], q[2] - lz, q[0] - lx, q[1], q[2] - lz, P[0] + lx, y, P[2] + lz, P[0] - lx, y, P[2] - lz], o); for (let i = 0; i < 6; i++) aT.set([.012, .012, .013, A], iT * 24 + i * 4); iT = (iT + 1) % NT; gt.attributes.position.needsUpdate = gt.attributes.color.needsUpdate = true; } prec[k] = P; } else if (!q) prec[k] = P; } else prec[k] = null;
    const vit = Math.abs(V.vitesse); if ((dur ? g > 3 : vit > 6) && Math.random() < dt * (dur ? Math.min(70, g * 9) : 30)) { const f = fum[iF]; f.a = 0; f.v = [V.v[0] * .25 + Math.random() - .5, .8 + Math.random(), V.v[2] * .25 + Math.random() - .5]; pF.set([r.cx, r.cy + .15, r.cz], iF * 3); dF[iF * 2 + 1] = dur ? 0 : 1; iF = (iF + 1) % NF; }
  });
  fum.forEach((f, i) => { f.a = Math.min(1, f.a + dt * .6); for (let k = 0; k < 3; k++) pF[i * 3 + k] += f.v[k] * dt * (1 - f.a * .6); dF[i * 2] = f.a; }); gF.attributes.position.needsUpdate = gF.attributes.d.needsUpdate = true; mF.uniforms.c.value.set(decor.heure.nuit ? 0x222831 : 0xe2e2e2);
}

// ---------- commandes ----------
const T = {}; let mode = 'menu', vue = 0, camInit = true, volClavier = 0; const VUES = ['poursuite', 'éloignée', 'cockpit', 'capot'];
let msgT; const message = t => { const m = $('#msg'); m.textContent = t; m.style.opacity = 1; clearTimeout(msgT); msgT = setTimeout(() => m.style.opacity = 0, 1900); };
const heureSuivante = () => { const k = Object.keys(HEURES); cfg.heure = k[(k.indexOf(cfg.heure) + 1) % k.length]; decor.regler(cfg.heure); phares = !!HEURES[cfg.heure].nuit; menu(); message(HEURES[cfg.heure].nom); };
const actions = { KeyC: () => { vue = (vue + 1) % 4; camInit = true; message('Caméra ' + VUES[vue]); }, KeyR: replacer, KeyH: () => { phares = !phares; }, KeyT: heureSuivante, KeyE: () => V.passe(1), KeyQ: () => V.passe(-1), KeyK: () => { muet = !muet; message(muet ? 'Son coupé' : 'Son activé'); } };
addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat) return mode === 'jeu' ? versMenu() : $('#menu').dataset.pause && conduire(); if (mode !== 'jeu') return; if (/Arrow|Space/.test(e.code)) e.preventDefault(); T[e.code] = true; if (!e.repeat) actions[e.code]?.(); });
addEventListener('keyup', e => { T[e.code] = false; }); addEventListener('blur', () => { for (const k in T) T[k] = false; });
let padAv = [];
function commandes(dt) {
  const b = (...k) => +k.some(x => T[x]), c = V.cmd, va = Math.abs(V.vitesse), vis = b('ArrowLeft', 'KeyA') - b('ArrowRight', 'KeyD');
  const vt = vis && Math.sign(vis) === Math.sign(volClavier || vis) ? lerp(4.2, 2.1, clamp(va / 50, 0, 1)) : 6.5; volClavier += clamp(vis - volClavier, -vt * dt, vt * dt);
  const gz = b('ArrowUp', 'KeyW'), fr = b('ArrowDown', 'KeyS'); c.gaz = clamp(c.gaz + clamp(gz - c.gaz, -8 * dt, 4.5 * dt), 0, 1); c.frein = clamp(c.frein + clamp(fr - c.frein, -9 * dt, 5 * dt), 0, 1); c.volant = volClavier; c.main = b('Space');
  const p = [...navigator.getGamepads()].find(p => p?.mapping === 'standard'); if (!p) return; const P = p.buttons.map(b => b.value), a = p.axes[0], z = Math.max(0, Math.abs(a) - .08) / .92; if (z > 0) c.volant = -Math.sign(a) * z ** 1.6; c.gaz = Math.max(c.gaz, P[7]); c.frein = Math.max(c.frein, P[6]); c.main = Math.max(c.main, P[1]);
  const neuf = i => P[i] > .5 && !(padAv[i] > .5); if (neuf(0)) V.passe(1); if (neuf(2)) V.passe(-1); if (neuf(3)) actions.KeyC(); if (neuf(8)) replacer(); if (neuf(9)) versMenu(); padAv = P;
}

// ---------- chronomètre ----------
const tour = { t: -1, i: 0, max: 0, valide: true, trace: [], dernier: null }, fmt = t => t == null ? '–:––.–––' : `${Math.floor(t / 60)}:${(t % 60).toFixed(3).padStart(6, '0')}`; let record = null, ecart = null;
const cleRec = () => 'hc-tour-' + V.s.id;
function chrono(dt) {
  const r = M.circuit, n = r.X.length - 1, q = M.proche(V.p[0], V.p[2], r); if (tour.t >= 0) tour.t += dt; if (!q || q.d > 30) { tour.t = -1; tour.pres = null; ecart = null; return; }
  const i = q.i; if (q.d > r.l + 2.2 && tour.t >= 0 && tour.valide) { tour.valide = false; message('Hors piste : tour non valable'); }
  if (tour.pres != null) {
    if (tour.pres > n * .9 && i < n * .1) { // ligne franchie dans le bon sens
      if (tour.t > 0 && tour.max > n * .9 && tour.valide) { tour.dernier = tour.t; if (!record || tour.t < record.t) { record = { t: tour.t, trace: tour.trace }; ecrire(cleRec(), record); message('Record ! ' + fmt(tour.t)); } else message(fmt(tour.t)); }
      Object.assign(tour, { t: 0, max: 0, valide: true, trace: [] }); ecart = null;
    } else if (i > tour.max && i - tour.max < 30) { tour.max = i; if (tour.t >= 0) { tour.trace[i] = +tour.t.toFixed(3); const b = record?.trace[i]; if (b != null) ecart = tour.t - b; } }
  }
  tour.pres = i;
}

// ---------- interface ----------
const carteFond = document.createElement('canvas'); carteFond.width = carteFond.height = 1500; { const g = carteFond.getContext('2d'), k = 1500 / TAILLE, e = v => (v + TAILLE / 2) * k; const im = g.createImageData(1500, 1500); for (let y = 0; y < 1500; y++) for (let x = 0; x < 1500; x++) { const h = M.terrain(x / k - TAILLE / 2, y / k - TAILLE / 2), o = (y * 1500 + x) * 4; im.data.set(h < 1 ? [24, 52, 66, 255] : [52 + h * .22, 60 + h * .2, 46 + h * .24, 255], o); } g.putImageData(im, 0, 0); g.lineJoin = 'round'; for (const [w, f] of [[2.4, () => '#15181b'], [1, r => r.circuit ? '#ff6a55' : '#f0eee6']]) for (const r of M.routes) { g.strokeStyle = f(r); g.lineWidth = r.l * 2 * k * 1.3 + (w > 2 ? 3 : 0); g.beginPath(); r.X.forEach((x, i) => g[i ? 'lineTo' : 'moveTo'](e(x), e(r.Z[i]))); g.stroke(); } }
const gc = $('#comp').getContext('2d'), gm = $('#carte').getContext('2d'), gr = $('#roues').getContext('2d'), POL = 'Bahnschrift,"Segoe UI","DejaVu Sans",sans-serif';
function hud() {
  const g = gc, R = V.s.rupteur, max = Math.ceil(R / 1000) * 1000, a0 = 2.3, A = r => a0 + r / max * 4.3; g.clearRect(0, 0, 600, 600); g.lineCap = 'butt';
  g.fillStyle = 'rgba(11,13,16,.66)'; g.beginPath(); g.arc(300, 300, 292, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = '#3a4047'; g.beginPath(); g.arc(300, 300, 258, A(0), A(max)); g.stroke(); g.strokeStyle = '#8f1c12'; g.beginPath(); g.arc(300, 300, 258, A(R * .93), A(max)); g.stroke(); g.strokeStyle = V.tr > R * .93 ? '#ff4a34' : '#f4f3ef'; g.beginPath(); g.arc(300, 300, 258, A(0), A(Math.min(V.tr, max))); g.stroke();
  g.fillStyle = '#d8d7d2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 30px ${POL}`; for (let k = 0; k <= max / 1000; k++) g.fillText(k, 300 + Math.cos(A(k * 1000)) * 218, 300 + Math.sin(A(k * 1000)) * 218);
  g.fillStyle = '#fff'; g.font = `700 150px ${POL}`; g.fillText(V.rapport < 0 ? 'R' : V.rapport || 'N', 300, 250); g.font = `700 84px ${POL}`; g.fillText(Math.abs(V.vitesse * 3.6).toFixed(0), 300, 385); g.font = `500 26px ${POL}`; g.fillText('km/h', 300, 440);
  for (const [x, v, c] of [[400, V.gaz, '#57b947'], [180, V.cmd.frein, '#e0301e']]) { g.fillStyle = '#3a4047'; g.fillRect(x, 480, 20, 60); g.fillStyle = c; g.fillRect(x, 540 - 60 * v, 20, 60 * v); } g.font = `700 24px ${POL}`; for (const [x, t, on] of [[256, 'ABS', V.absActif], [340, 'TC', V.tcActif]]) { g.fillStyle = on ? '#ffc53d' : '#555b62'; g.fillText(t, x, 505); }
  const cap = Math.atan2(V.a[0], V.a[2]), k = 1500 / TAILLE; gm.save(); gm.fillStyle = '#183442'; gm.fillRect(0, 0, 460, 460); gm.translate(230, 270); gm.rotate(cap + Math.PI); gm.scale(1.7, 1.7); gm.translate(-(V.p[0] + TAILLE / 2) * k, -(V.p[2] + TAILLE / 2) * k); gm.drawImage(carteFond, 0, 0); gm.fillStyle = '#ffc53d'; for (const c of trafic) { gm.beginPath(); gm.arc((c.x + TAILLE / 2) * k, (c.z + TAILLE / 2) * k, 2.3, 0, 7); gm.fill(); } gm.restore(); gm.fillStyle = '#e0301e'; gm.strokeStyle = '#fff'; gm.lineWidth = 4; gm.beginPath(); gm.moveTo(230, 250); gm.lineTo(246, 288); gm.lineTo(230, 279); gm.lineTo(214, 288); gm.closePath(); gm.stroke(); gm.fill();
  gr.clearRect(0, 0, 300, 300); gr.fillStyle = 'rgba(11,13,16,.66)'; gr.beginPath(); gr.roundRect(0, 0, 300, 300, 14); gr.fill(); gr.textAlign = 'center'; gr.font = `600 24px ${POL}`; V.roues.forEach((r, i) => { const x = i % 2 ? 232 : 24, y = i < 2 ? 24 : 172; gr.fillStyle = `hsl(${clamp(215 - (r.temp - 50) * 2.4, 0, 215)} 75% 52%)`; gr.beginPath(); gr.roundRect(x, y, 44, 76, 9); gr.fill(); gr.fillStyle = '#eee'; gr.fillText(r.temp.toFixed(0) + '°', x + 22, y + 100); }); gr.strokeStyle = '#6a7078'; gr.lineWidth = 2; gr.beginPath(); gr.arc(150, 150, 52, 0, 7); gr.stroke(); gr.beginPath(); gr.arc(150, 150, 26, 0, 7); gr.stroke(); gr.fillStyle = '#e0301e'; gr.beginPath(); gr.arc(150 + clamp(V.gx, -2, 2) * 26, 150 + clamp(V.gy, -2, 2) * 26, 8, 0, 7); gr.fill();
  const t = $('#tours'); t.hidden = tour.pres == null; if (!t.hidden) { t.children[0].textContent = tour.t < 0 ? 'Prêt' : fmt(tour.t); const [e, d, b] = t.querySelectorAll('i'); e.textContent = ecart == null ? '–' : (ecart > 0 ? '+' : '') + ecart.toFixed(2); e.style.color = ecart > 0 ? '#ff7a66' : '#7fd46f'; d.textContent = fmt(tour.dernier); b.textContent = fmt(record?.t); }
}
function menu() {
  const lig = (id, L, actif, f, st) => { const e = $(id); e.replaceChildren(...L.map(([k, n]) => { const b = document.createElement('button'); if (st) { b.style.background = '#' + n.toString(16).padStart(6, '0'); b.setAttribute('aria-label', 'Couleur ' + k); } else b.textContent = n; b.setAttribute('aria-pressed', actif(k)); b.onclick = () => { f(k); ecrire('hc-cfg', cfg); menu(); }; return b; })); };
  const s = VOITURES.find(v => v.id === cfg.voiture);
  lig('#m-voiture', VOITURES.map(v => [v.id, v.nom]), k => k === cfg.voiture, k => { cfg.voiture = k; choisir(); changer(); }); lig('#m-couleur', Object.entries(COULEURS), k => k === cfg.couleur, k => { cfg.couleur = k; auto3d.peinture.color.set(COULEURS[k]); }, true);
  lig('#m-lieu', Object.entries(LIEUX).map(([k, v]) => [k, v[0]]), k => k === cfg.lieu, k => { cfg.lieu = k; placer(); changer(); }); lig('#m-heure', Object.entries(HEURES).map(([k, v]) => [k, v.nom]), k => k === cfg.heure, k => { cfg.heure = k; decor.regler(k); phares = !!HEURES[k].nuit; });
  lig('#m-aides', [['auto', 'Boîte ' + (cfg.auto ? 'automatique' : 'manuelle')], ['aides', 'Aides ' + (cfg.aides ? 'activées' : 'coupées')]], k => cfg[k], k => { cfg[k] = !cfg[k]; options(); }); lig('#m-qualite', Object.entries(QUALITES).map(([k, v]) => [k, v[0]]), k => k === cfg.qualite, k => { cfg.qualite = k; qualite(); });
  $('#fiche b').textContent = s.nom; $('#fiche p').textContent = `${s.type} · ${s.ch} ch · ${s.masse} kg`;
}
const changer = () => { delete $('#menu').dataset.pause; $('#go').textContent = 'Conduire'; };
function conduire() { if (!son) { son = new Son(V.s.cyl); } son.c.resume(); record = lire(cleRec(), null); if (!record?.trace || !(record.t > 0)) record = null; mode = 'jeu'; camInit = true; $('#menu').hidden = true; $('#hud').hidden = false; document.activeElement?.blur(); }
function versMenu() { mode = 'menu'; for (const k in T) T[k] = false; $('#menu').hidden = false; $('#hud').hidden = true; $('#menu').dataset.pause = 1; $('#go').textContent = 'Reprendre'; menu(); }
$('#go').onclick = conduire;

// ---------- caméra ----------
const cp = new THREE.Vector3(), cv = new THREE.Vector3(), vv = new THREE.Vector3(), q3 = new THREE.Quaternion(), tmp = new THREE.Vector3(), haut = new THREE.Vector3(); let tMenu = 0, secousse = 0; const demi = new THREE.Quaternion(0, 1, 0, 0);
function camera(dt) {
  const g = auto3d.groupe, vit = Math.hypot(...V.v);
  if (mode === 'menu') { tMenu += dt; const a = Math.atan2(V.a[0], V.a[2]) + .75 + Math.sin(tMenu * .13) * .55, d = innerWidth < 1100 ? 7.6 : 6.3, y = Math.max(V.p[1] + .75, M.sol(V.p[0] + Math.sin(a) * d, V.p[2] + Math.cos(a) * d) + .5); cam.fov = 42; cam.near = .3; cam.up.set(0, 1, 0); cam.position.set(V.p[0] + Math.sin(a) * d, y, V.p[2] + Math.cos(a) * d); cam.lookAt(V.p[0], V.p[1] + .1, V.p[2]); cam.setViewOffset(innerWidth, innerHeight, -165, 0, innerWidth, innerHeight); cam.updateProjectionMatrix(); return; }
  cam.clearViewOffset(); secousse = lerp(secousse, Math.min(1, V.choc * .15) + V.roues.filter(r => r.surf > 0 && !r.enlair).length * Math.min(vit, 40) * .0022, .25); const tr = () => (Math.random() - .5) * secousse * .09;
  if (vue < 2) {
    const [d, h] = vue ? [7.6, 2.3] : [5.5, 1.62]; vv.set(V.v[0], 0, V.v[2]); tmp.set(V.a[0], 0, V.a[2]).normalize(); if (V.vitesse > 4) tmp.multiplyScalar(.55).addScaledVector(vv.normalize(), .45).normalize(); if (T.KeyB) tmp.negate();
    if (camInit) { cv.copy(tmp); camInit = false; } cv.lerp(tmp, 1 - Math.exp(-dt * 5.5)).normalize(); const D = d + clamp(V.gy, -1.5, 1.5) * .28 + vit * .006;
    cp.set(V.p[0] - cv.x * D, V.p[1] + h - .45, V.p[2] - cv.z * D); cp.y = Math.max(cp.y, M.sol(cp.x, cp.z) + .6); cam.position.copy(cp); cam.up.set(0, 1, 0); cam.near = .3; cam.lookAt(V.p[0] + cv.x * 3, V.p[1] + .52, V.p[2] + cv.z * 3); cam.fov = 54 + Math.min(vit * .24, 18);
  } else { const o = vue === 2 && auto3d.oeil ? auto3d.oeil : [0, vue === 2 ? 1 : 1.02, V.s.id === 'lupo' ? 1.0 : .95]; tmp.set(...o); if (vue === 2) { tmp.x -= V.gx * .015; tmp.z -= V.gy * .02; } g.localToWorld(tmp); cam.position.copy(tmp); cam.quaternion.copy(g.quaternion).multiply(demi); cam.rotateX(vue === 2 ? -.07 : -.03); if (T.KeyB) cam.rotateY(Math.PI); cam.near = .06; cam.fov = 60 + Math.min(vit * .1, 8); }
  cam.position.y += tr(); cam.position.x += tr(); cam.updateProjectionMatrix();
}

function dessineVoiture() {
  const G = auto3d.groupe; q3.set(...V.q); haut.set(0, V.s.hCG, 0).applyQuaternion(q3); G.quaternion.copy(q3); G.position.set(V.p[0] - haut.x, V.p[1] - haut.y, V.p[2] - haut.z);
  auto3d.roues.forEach((w, i) => { const r = V.roues[i]; w.g.position.y = V.s.hCG + r.y; w.g.rotation.y = i < 2 ? V.angle : 0; w.tour.rotation.x = r.rot % 6.2832; }); auto3d.volant.rotation.z = -V.angle * -7;
  auto3d.feuAr.emissiveIntensity = V.cmd.frein > .05 && !V.arriere ? 7 : phares ? 1.6 : .35; auto3d.recul.emissiveIntensity = V.rapport < 0 ? 3 : 0; auto3d.phare.emissiveIntensity = phares ? 10 : 1.1;
  spots.forEach((l, i) => { l.intensity = phares ? decor.heure.nuit ? 420 : 60 : 0; const s = i ? -.62 : .62; tmp.set(s, .68, auto3d.zavant + .06); l.position.copy(G.localToWorld(tmp)); tmp.set(s * 1.4, -.9, auto3d.zavant + 32); l.target.position.copy(G.localToWorld(tmp)); });
  const y = V.roues.reduce((s, r) => s + r.cy, 0) / 4; contact.position.set(V.p[0], y + .03, V.p[2]); contact.quaternion.copy(q3); contact.visible = V.auSol > 2; contact.translateZ((auto3d.zavant + auto3d.arriere) / 2);
}

// ---------- boucle ----------
let av = performance.now(), acc = 0, n = 0, tn = av, temps = 0;
function pas(dt) { if (mode === 'jeu') { commandes(dt); acc += dt; while (acc >= PAS_PHYS) { V.pas(PAS_PHYS); acc -= PAS_PHYS; } V.obstacles(); chrono(dt); effets(dt); if (V.p[1] < -.6 || !Number.isFinite(V.p[0])) { if (!Number.isFinite(V.p[0])) placer(); else replacer(); message('Remis sur la route'); } } else for (let k = 0; k < dt / PAS_PHYS && V.v.some(v => Math.abs(v) > 0) && !$('#menu').dataset.pause; k++) { V.cmd = { gaz: 0, frein: 0, volant: 0, main: 1 }; V.pas(PAS_PHYS); }
  if (mode === 'jeu' || !$('#menu').dataset.pause) majTrafic(dt); temps += dt; V.base(); dessineVoiture(); son?.maj(V, mode === 'jeu' && !muet); V.choc *= Math.exp(-dt * 9); camera(dt); decor.maj({ x: V.p[0], y: V.p[1], z: V.p[2] }, cam.position, temps); if (mode === 'jeu') hud(); }
function boucle(t) { requestAnimationFrame(boucle); const dt = Math.min(.05, (t - av) / 1000); av = t; if (dt <= 0) return; pas(dt); mF.uniforms.h.value = rendu.domElement.height; compo.render(dt); if (++n && t - tn > 500) { $('#ips').textContent = Math.round(n * 1000 / (t - tn)) + ' i/s'; n = 0; tn = t; } }
choisir(); phares = !!HEURES[cfg.heure].nuit; menu(); $('#charge').hidden = true; $('#menu').hidden = false; pas(.016); requestAnimationFrame(boucle);
window.jeu = { get V() { return V; }, M, cfg, cam, scene, rendu, decor, T, trafic, conduire, versMenu, choisir, menu, poserSur, vue: v => { vue = v; camInit = true; }, heure: h => { cfg.heure = h; decor.regler(h); phares = !!HEURES[h].nuit; }, pas, image: () => compo.render(.016) }; // accès pour les essais automatiques
