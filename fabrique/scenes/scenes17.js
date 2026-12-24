// @3d
// ---------- Short 3D : tu gardes un portefeuille trouvé ----------
const R3 = (() => {
  THREE.ColorManagement.legacyMode = false; // couleurs fidèles (sRGB)
  const RW = Math.round(W * 1.05), RH = Math.round(H * 1.05); // marge de 5 % : pas de bord noir quand le cadre tremble
  const cv3 = document.createElement('canvas'); cv3.width = RW; cv3.height = RH;
  const renderer = new THREE.WebGLRenderer({ canvas: cv3, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(RW, RH, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd8ecfa, 30, 80);
  const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 200); scene.add(cam);
  scene.add(new THREE.HemisphereLight(0xeaf4ff, 0xa08f78, 0.82));
  const sun = new THREE.DirectionalLight(0xffecca, 1.55); sun.position.set(-7, 13, 11); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -8, near: 1, far: 50 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const bleu = [new THREE.PointLight(0x2f6bff, 0, 12), new THREE.PointLight(0x2f6bff, 0, 12)]; bleu[0].position.set(2.2, 2.4, 2.6); bleu[1].position.set(-1.6, 2.4, 2.2); scene.add(...bleu); // gyrophare

  const M = (c, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const box3 = (w, h, d) => new THREE.BoxGeometry(w, h, d), sph = (r, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; }
  const grp = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }
  const mot = (txt, w, h, bg, fg, size) => tex(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + size * 0.04, w * 0.92); });
  const Mt = (map, r = 0.7) => new THREE.MeshStandardMaterial({ map, roughness: r, side: THREE.DoubleSide });
  scene.background = tex(4, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#58aaf0'); l.addColorStop(1, '#e3f3ff'); g.fillStyle = l; g.fillRect(0, 0, w, h); });

  // ===== la rue : trottoir, chaussée, commerces, lampadaire avec caméra =====
  const rue = grp();
  const dalle = tex(256, 256, g => { g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 2 ? '120,105,85' : '255,255,255'},.07)`; g.fillRect((i * 97) % 256, (i * 57) % 256, 5, 5); } g.strokeStyle = '#b7ad9b'; g.lineWidth = 6; g.strokeRect(0, 0, 256, 256); });
  dalle.wrapS = dalle.wrapT = THREE.RepeatWrapping; dalle.repeat.set(50, 5);
  mesh(new THREE.PlaneGeometry(60, 6), Mt(dalle, 0.9), 0, 0, -0.5, rue).rotation.x = -Math.PI / 2;
  mesh(box3(60, 0.2, 0.28), M(0xbdb6a8, 0.85), 0, -0.095, 2.55, rue);
  mesh(new THREE.PlaneGeometry(60, 8), M(0x5b6068, 0.95), 0, -0.15, 6.6, rue).rotation.x = -Math.PI / 2;
  for (let x = -28; x < 28; x += 3) mesh(new THREE.PlaneGeometry(1.6, 0.16), M(0xf4f4ee), x, -0.14, 6.6, rue).rotation.x = -Math.PI / 2;
  mesh(box3(60, 0.2, 4), M(0xcfc8ba, 0.9), 0, -0.1, 12.6, rue);
  const verre = new THREE.MeshStandardMaterial({ color: 0x9fd0f5, roughness: 0.12, metalness: 0.35 }), blanc = M(0xfaf7f0, 0.6), fer = M(0x2b3038, 0.5, 0.4), pierre = M(0xf3ecdd, 0.8);
  function fenetre(x, y, vol, p) {
    mesh(box3(1.04, 1.74, 0.08), blanc, x, y, 0.04, p); mesh(box3(0.86, 1.56, 0.05), verre, x, y, 0.08, p); mesh(box3(0.05, 1.56, 0.06), blanc, x, y, 0.11, p); mesh(box3(0.86, 0.05, 0.06), blanc, x, y + 0.3, 0.11, p);
    for (const s of [-1, 1]) mesh(box3(0.42, 1.66, 0.07), vol, x + s * 0.76, y, 0.05, p);
    mesh(box3(1.3, 0.09, 0.3), pierre, x, y - 0.92, 0.15, p); mesh(box3(1.22, 0.05, 0.05), fer, x, y - 0.36, 0.27, p); for (let i = 0; i < 6; i++) mesh(box3(0.03, 0.52, 0.03), fer, x - 0.55 + i * 0.22, y - 0.62, 0.27, p);
  }
  function commerce(x, w, h, mur, volet, bois, nom, toile) {
    const b = grp(x, 0, -2.6, rue), v = M(volet, 0.7), dev = M(bois, 0.5);
    mesh(box3(w, h, 2), M(mur, 0.92), 0, h / 2, -1, b); mesh(box3(w, 0.34, 2.4), pierre, 0, h, -1, b); mesh(box3(w, 0.18, 0.2), pierre, 0, 3.5, 0.06, b);
    mesh(box3(w - 0.4, 3.2, 0.14), dev, 0, 1.6, 0.05, b); mesh(box3(w - 2, 1.7, 0.06), verre, -0.45, 1.5, 0.12, b); mesh(box3(0.9, 2.3, 0.06), verre, w / 2 - 0.85, 1.2, 0.12, b); mesh(sph(0.05), M(0xe8c15a, 0.3, 0.6), w / 2 - 1.2, 1.15, 0.18, b);
    mesh(new THREE.PlaneGeometry(w - 0.7, 0.6), Mt(mot(nom, 1024, 150, '#' + new THREE.Color(bois).getHexString(), '#fff6dc', 104)), 0, 3.0, 0.135, b);
    const ray = tex(512, 64, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fffaf0' : toile; g.fillRect(i * 32, 0, 32, 64); } });
    mesh(box3(w - 0.5, 0.05, 1.15), Mt(ray, 0.85), 0, 2.42, 0.66, b).rotation.x = 0.36; mesh(box3(w - 0.5, 0.2, 0.04), Mt(ray, 0.85), 0, 2.13, 1.2, b);
    for (let y = 4.85; y < h - 1; y += 2.55) for (const wx of [-w / 4 - 0.1, w / 4 + 0.1]) fenetre(wx, y, v, b);
  }
  commerce(-8.4, 5.6, 11, 0xf0dfc0, 0x4d7c6f, 0x14532d, 'BOULANGERIE', '#15803d'); commerce(-2.8, 5.6, 12.2, 0xf6cfb0, 0x3b6ea5, 0x7f1d1d, 'CAFÉ DU COIN', '#dc2626');
  commerce(2.8, 5.6, 10.4, 0xf3e6b8, 0xa65a3a, 0x1e3a8a, 'LIBRAIRIE', '#2563eb'); commerce(8.4, 5.6, 11.6, 0xd9e3ea, 0x64748b, 0x4c1d95, 'FLEURISTE', '#9333ea');
  for (let i = 0; i < 7; i++) { // immeubles d'en face
    const c = ['#eadbc0', '#f1c9ad', '#dfe6ea', '#f3e2b0', '#e6cfd2', '#d5e2d0', '#efdcc4'][i], h = 10 + (i * 37 % 4);
    mesh(box3(6.4, h, 3), Mt(tex(256, 512, g => { g.fillStyle = c; g.fillRect(0, 0, 256, 512); for (let y = 30; y < 420; y += 96) for (let x = 26; x < 230; x += 74) { g.fillStyle = '#fff'; g.fillRect(x - 5, y - 5, 54, 72); g.fillStyle = '#7fb2da'; g.fillRect(x, y, 44, 62); } g.fillStyle = '#5b4636'; g.fillRect(0, 440, 256, 72); }), 0.9), -13 + i * 6.4, h / 2, 16.2, rue);
  }
  const pot = (x, z) => { mesh(cyl(0.3, 0.22, 0.5), M(0xb4643c, 0.8), x, 0.25, z, rue); for (const [a, b, c, r] of [[0, 0.78, 0, 0.36], [0.16, 1.02, 0.06, 0.26], [-0.14, 1.0, -0.05, 0.24]]) mesh(sph(r, 14, 10), M(0x3f9142, 0.9), x + a, b, z + c, rue); };
  pot(1.55, -1.75); pot(-5.4, -1.75); pot(5.7, -1.75);
  const arbre = (x, z) => { mesh(cyl(0.13, 0.2, 3.2), M(0x6b4a2b, 0.9), x, 1.6, z, rue); for (const [a, b, c, r] of [[0, 4.2, 0, 1.25], [0.8, 3.7, 0.3, 0.85], [-0.75, 3.8, -0.2, 0.9], [0.1, 5.1, 0.1, 0.85]]) mesh(sph(r, 16, 12), M(0x4b9a45, 0.95), x + a, b, z + c, rue); };
  arbre(-6.6, 1.9); arbre(9.4, 1.9);
  const lamp = grp(3.15, 0, 2.0, rue); mesh(cyl(0.07, 0.1, 5, 12), fer, 0, 2.5, 0, lamp); mesh(cyl(0.16, 0.22, 0.4, 12), fer, 0, 0.2, 0, lamp); mesh(cyl(0.26, 0.16, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe08a, emissiveIntensity: 0.35 }), 0, 5.25, 0, lamp); mesh(new THREE.ConeGeometry(0.34, 0.28, 8), fer, 0, 5.62, 0, lamp);
  const oeil = grp(2.55, 3.9, 1.75, rue); // caméra de surveillance
  mesh(box3(0.62, 0.07, 0.07), fer, 2.85, 4.08, 1.87, rue).rotation.y = -0.4;
  mesh(box3(0.34, 0.28, 0.66), M(0xe9edf2, 0.4, 0.1), 0, 0, 0, oeil); mesh(box3(0.42, 0.05, 0.86), M(0xcfd6de, 0.4), 0, 0.17, 0.06, oeil); mesh(cyl(0.125, 0.125, 0.12, 28), M(0x2c3440, 0.35, 0.3), 0, 0, 0.36, oeil).rotation.x = Math.PI / 2; mesh(box3(0.345, 0.05, 0.5), M(0x2563eb, 0.5), 0, -0.05, -0.05, oeil);
  mesh(new THREE.CircleGeometry(0.108, 32), new THREE.MeshBasicMaterial({ map: tex(256, 256, g => { const l = g.createRadialGradient(128, 128, 8, 128, 128, 128); [[0, '#7cc4ff'], [0.16, '#1d4ed8'], [0.4, '#0b1f56'], [0.62, '#020617'], [0.72, '#1e3a8a'], [0.8, '#020617'], [1, '#334155']].forEach(([a, c]) => l.addColorStop(a, c)); g.fillStyle = l; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(88, 78, 24, 15, -0.7, 0, 7); g.fill(); g.beginPath(); g.arc(166, 176, 9, 0, 7); g.fill(); }) }), 0, 0, 0.421, oeil);
  const led = mesh(sph(0.032, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2020 }), 0.125, 0.095, 0.335, oeil);
  oeil.lookAt(0, 1.4, 0.3);
  // voiture de police
  const auto = grp(7.4, -0.15, 4.7, rue), caisse = M(0xf4f7fb, 0.35, 0.1);
  mesh(box3(4.2, 0.72, 1.8), caisse, 0, 0.68, 0, auto); mesh(box3(2.3, 0.66, 1.56), verre, -0.1, 1.34, 0, auto); mesh(box3(2.1, 0.08, 1.5), caisse, -0.1, 1.7, 0, auto); mesh(box3(4.24, 0.16, 1.84), M(0x1d4ed8, 0.5), 0, 0.72, 0, auto); mesh(box3(4.24, 0.05, 1.84), M(0xdc2626, 0.5), 0, 0.58, 0, auto);
  for (const x of [-1.35, 1.35]) for (const z of [-0.86, 0.86]) { mesh(cyl(0.36, 0.36, 0.24, 20), M(0x1b1d22, 0.8), x, 0.36, z, auto).rotation.x = Math.PI / 2; mesh(cyl(0.18, 0.18, 0.26, 16), M(0xc5ccd6, 0.3, 0.5), x, 0.36, z, auto).rotation.x = Math.PI / 2; }
  for (const z of [-0.55, 0.55]) mesh(sph(0.13, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff6cf }), -2.08, 0.78, z, auto);
  const pcap = mesh(new THREE.PlaneGeometry(1.4, 0.3), Mt(mot('POLICE', 512, 110, '#1d4ed8', '#fff', 92)), -2.125, 0.74, 0, auto); pcap.rotation.y = -Math.PI / 2; pcap.scale.x = 0.62;
  const gyro = [-0.4, 0.4].map(z => mesh(box3(0.3, 0.18, 0.55), new THREE.MeshBasicMaterial({ color: 0x1e3a8a }), -0.1, 1.84, z, auto));

  // ===== mur de photo d'identité judiciaire + barreaux =====
  const cell = grp();
  mesh(new THREE.PlaneGeometry(8, 7), Mt(tex(1024, 896, (g, w, h) => { g.fillStyle = '#c9d0d8'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.font = `900 30px ${FONT}`; for (let cm = 100; cm <= 240; cm += 10) { const y = h - (cm / 62) * 128; g.fillStyle = '#6b7684'; g.fillRect(0, y - 2, w, 4); if (cm % 20 === 0) for (const x of [352, 612]) g.fillText(cm, x, y - 18); } }), 0.9), 0, 3.5, -0.75, cell);
  mesh(new THREE.PlaneGeometry(8, 6), M(0x7c8591, 0.9), 0, 0, 1.5, cell).rotation.x = -Math.PI / 2;
  const grille = grp(0, 0, 0.98, cell), acier = M(0x3a414c, 0.35, 0.7); for (let i = -4; i < 4; i++) mesh(cyl(0.05, 0.05, 4.6, 12), acier, (i + 0.5) * 0.54, 2.3, 0, grille); for (const y of [0.45, 3.6]) mesh(box3(4.4, 0.1, 0.12), acier, 0, y, 0, grille);

  // ===== personnages articulés (regardent vers +z) =====
  const HIP = 0.97, L1 = 0.42, L2 = 0.44;
  function human(o) {
    const g = grp(), sk = M(o.skin, 0.55), haut = M(o.shirt, 0.78), bas = M(o.pants, 0.8), noir = M(0x15120f, 0.25), sourcil = M(o.brow, 0.9);
    const hips = grp(0, HIP, 0, g), torso = grp(0, 0, 0, hips);
    mesh(new THREE.CapsuleGeometry(0.36, 0.48, 8, 24), haut, 0, 0.5, 0, torso).scale.z = 0.86; mesh(sph(0.33, 20, 14), bas, 0, 0.03, 0, hips).scale.set(1.03, 0.78, 0.87);
    const head = grp(0, 1.1, 0, torso); mesh(cyl(0.12, 0.13, 0.2), sk, 0, 0.03, 0, head);
    const f = grp(0, 0.4, 0, head); mesh(sph(0.38, 32, 24), sk, 0, 0, 0, f); mesh(sph(0.062, 12, 10), sk, 0, -0.045, 0.385, f);
    for (const s of [-1, 1]) mesh(sph(0.085, 12, 10), sk, s * 0.375, -0.01, 0, f);
    const eyes = [], lids = [], brows = [];
    for (const s of [-1, 1]) {
      const e = grp(s * 0.14, 0.06, 0.285, f); mesh(sph(0.1, 18, 14), M(0xffffff, 0.25), 0, 0, 0, e); mesh(sph(0.056, 14, 12), noir, 0, 0, 0.062, e); mesh(sph(0.016, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.022, 0.028, 0.108, e).castShadow = false; eyes.push(e);
      lids.push(mesh(new THREE.SphereGeometry(0.108, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), sk, s * 0.14, 0.06, 0.285, f)); brows.push(mesh(box3(0.18, 0.042, 0.06), sourcil, s * 0.145, 0.215, 0.33, f));
    }
    const rouge = M(0x7a1f1f, 0.6), arc = new THREE.TorusGeometry(0.105, 0.02, 8, 20, Math.PI), bouche = {}; // bouches : une seule visible à la fois
    bouche.sourire = mesh(arc, rouge, 0, -0.105, 0.37, f); bouche.sourire.rotation.set(0.42, 0, Math.PI); bouche.triste = mesh(arc, rouge, 0, -0.25, 0.302, f); bouche.triste.rotation.x = 0.62; bouche.oh = mesh(sph(0.095, 16, 12), rouge, 0, -0.185, 0.3, f); bouche.oh.scale.set(0.85, 1.1, 0.5);
    bouche.dents = grp(0, -0.09, 0.372, f); mesh(new THREE.CircleGeometry(0.15, 24, Math.PI, Math.PI), rouge, 0, 0, 0, bouche.dents); mesh(new THREE.CircleGeometry(0.115, 24, Math.PI, Math.PI), M(0xffffff, 0.3), 0, -0.012, 0.006, bouche.dents); bouche.dents.rotation.x = 0.4;
    const membre = (x, y, p, r, a, b, m1, m2, fin) => { const A = grp(x, y, 0, p); mesh(new THREE.CapsuleGeometry(r, a, 6, 14), m1, 0, -a / 2, 0, A); const B = grp(0, -a, 0, A); mesh(new THREE.CapsuleGeometry(r * 0.94, b, 6, 14), m2, 0, -b / 2, 0, B); const E = grp(0, -b, 0, B); fin(E); return { A, B, E }; };
    const main = s => E => { mesh(sph(0.125, 14, 12), sk, 0, -0.05, 0, E); mesh(sph(0.055, 10, 8), sk, -s * 0.09, -0.03, 0.07, E); }, pied = E => { const c = mesh(new THREE.CapsuleGeometry(0.105, 0.2, 6, 12), M(o.shoe, 0.55), 0, -0.02, 0.08, E); c.rotation.x = Math.PI / 2; c.scale.set(1, 1, 0.8); };
    const lA = membre(-0.45, 0.82, torso, 0.108, L1, L2 - 0.05, haut, haut, main(-1)), rA = membre(0.45, 0.82, torso, 0.108, L1, L2 - 0.05, haut, haut, main(1));
    const lL = membre(-0.17, -0.02, hips, 0.14, 0.44, 0.42, bas, bas, pied), rL = membre(0.17, -0.02, hips, 0.14, 0.44, 0.42, bas, bas, pied);
    return { g, hips, torso, head, f, eyes, lids, brows, bouche, lA, rA, lL, rL };
  }
  // remet le personnage debout, puis applique l'accroupi (c) et le buste penché (b)
  function pose(h, x, z, ry, c = 0, b = 0) {
    h.g.visible = true; h.g.position.set(x, 0, z); h.g.rotation.set(0, ry, 0);
    for (const m of [h.lA, h.rA, h.lL, h.rL]) { m.A.rotation.set(0, 0, 0); m.B.rotation.set(0, 0, 0); m.E.rotation.set(0, 0, 0); }
    h.lA.A.rotation.z = -0.13; h.rA.A.rotation.z = 0.13; h.lA.B.rotation.x = h.rA.B.rotation.x = -0.2;
    const a = Math.acos(1 - c / 0.86); for (const l of [h.lL, h.rL]) { l.A.rotation.x = -a; l.B.rotation.x = 2 * a; l.E.rotation.x = -a; }
    h.hips.position.set(0, HIP - c, -0.32 * c); h.torso.rotation.set(b, 0, 0); h.head.rotation.set(0, 0, 0);
  }
  // expression : bouche, sourcils (+ malin / - inquiet), paupières (0 ouvertes, 1 mi-closes), regard
  function face(h, m, br = 0, li = 0, lx = 0, ly = 0) {
    for (const k in h.bouche) h.bouche[k].visible = k === m; const cl = (T + h.g.id * 0.7) % 2.6 < 0.1 ? 1.9 : 0;
    h.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * br * 0.38; b.position.y = 0.215 - (br > 0 ? 0.035 * br : 0.02 * br); }); h.lids.forEach(l => l.rotation.x = Math.max(cl, -1 + li * 0.95)); h.eyes.forEach(e => e.rotation.set(ly, lx, 0));
  }
  function marche(h, ph, a = 0.55) {
    [[h.lL, h.rA, ph], [h.rL, h.lA, ph + Math.PI]].forEach(([l, b, p]) => { l.A.rotation.x = -Math.sin(p) * a; l.B.rotation.x = Math.max(0, Math.cos(p)) * a * 1.5; b.A.rotation.x = -Math.sin(p) * a * 0.8; b.B.rotation.x = -0.45; });
    h.hips.position.y = HIP - 0.05 + Math.abs(Math.cos(ph)) * 0.05;
  }
  // place une main sur un point du monde (deux os) ; w = dosage
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), qx = new THREE.Quaternion(), BAS = new THREE.Vector3(0, -1, 0), AX = new THREE.Vector3(1, 0, 0);
  function main3(arm, x, y, z, w = 1) {
    if (w <= 0) return; scene.updateMatrixWorld(true); v1.set(x, y, z); if (w < 1) { arm.E.getWorldPosition(v2); v1.lerpVectors(v2, v1, w); }
    arm.A.parent.worldToLocal(v1).sub(arm.A.position); const d = clamp(v1.length(), 0.2, L1 + L2 - 0.01), A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), E = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    arm.A.quaternion.copy(q1.setFromUnitVectors(BAS, v1.normalize())).multiply(qx.setFromAxisAngle(AX, A)); arm.B.rotation.set(E - Math.PI, 0, 0);
  }

  const AZ = new THREE.Vector3(0, 0, 1);
  function redresse(o, a) { scene.updateMatrixWorld(true); o.parent.getWorldQuaternion(q1).invert(); o.quaternion.copy(q1).multiply(qx.setFromAxisAngle(AZ, a)); } // garde un objet tenu bien à plat face à l'image

  // toi
  const moi = human({ shirt: 0x2563eb, pants: 0x2f3e55, skin: 0xf6cda3, shoe: 0xf8fafc, brow: 0x4a2f18 }), chev = M(0x5b3a1e, 0.9);
  mesh(new THREE.SphereGeometry(0.405, 28, 18, 0, Math.PI * 2, 0, 1.42), chev, 0, 0.045, -0.05, moi.f); for (const [x, y, z, r] of [[-0.22, 0.29, 0.19, 0.11], [-0.09, 0.345, 0.22, 0.13], [0.06, 0.36, 0.21, 0.135], [0.2, 0.31, 0.17, 0.115], [0, 0.43, 0.02, 0.12]]) mesh(sph(r, 14, 10), chev, x, y, z, moi.f);
  const cap2 = mesh(new THREE.TorusGeometry(0.25, 0.1, 10, 26), M(0x1d4ed8, 0.85), 0, 1.0, -0.07, moi.torso); cap2.rotation.x = 1.3; for (const s of [-1, 1]) mesh(cyl(0.012, 0.012, 0.24, 6), blanc, s * 0.09, 0.84, 0.315, moi.torso);
  // la mamie
  const mam = human({ shirt: 0xdb2777, pants: 0xe6c3a4, skin: 0xf3cbaa, shoe: 0x5b2a3c, brow: 0xb8bcc4 }), gris = M(0xe3e6ec, 0.9), dore = M(0xd9a520, 0.35, 0.5); mam.g.scale.setScalar(0.9);
  mesh(cyl(0.34, 0.5, 0.66, 26), M(0xc21d67, 0.8), 0, -0.2, 0, mam.hips).scale.z = 0.88; for (const y of [0.35, 0.58, 0.8]) mesh(sph(0.035, 8, 6), M(0xffe3f0, 0.4), 0, y, 0.31, mam.torso);
  mesh(new THREE.SphereGeometry(0.405, 28, 18, 0, Math.PI * 2, 0, 1.45), gris, 0, 0.05, -0.05, mam.f); mesh(sph(0.19), gris, 0, 0.44, -0.12, mam.f); for (const s of [-1, 1]) { mesh(sph(0.13, 12, 10), gris, s * 0.3, 0.17, 0.12, mam.f); mesh(new THREE.TorusGeometry(0.125, 0.015, 8, 24), dore, s * 0.145, 0.055, 0.385, mam.f); mesh(box3(0.018, 0.018, 0.42), dore, s * 0.325, 0.06, 0.2, mam.f).rotation.y = s * -0.26; mesh(sph(0.06, 10, 8), M(0xf29bb0, 0.8), s * 0.24, -0.1, 0.27, mam.f).scale.z = 0.4; }
  const sac = grp(0, -0.12, 0, mam.lA.E); mesh(box3(0.16, 0.3, 0.42), M(0x7c4a24, 0.6), 0, -0.26, 0, sac); mesh(box3(0.18, 0.09, 0.44), M(0x5f3517, 0.6), 0, -0.13, 0, sac); mesh(box3(0.05, 0.018, 0.018), dore, 0, 0.055, 0.4, mam.f); mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 18, Math.PI), M(0x5f3517, 0.6), 0, -0.1, 0, sac).rotation.y = Math.PI / 2;
  // le policier
  const flic = human({ shirt: 0x1e3a6e, pants: 0x16213a, skin: 0xc98f5e, shoe: 0x111318, brow: 0x201812 }), marine = M(0x14274f, 0.6);
  mesh(new THREE.SphereGeometry(0.395, 26, 16, 0, Math.PI * 2, 0, 1.5), M(0x201812, 0.9), 0, 0.02, -0.05, flic.f); mesh(cyl(0.47, 0.4, 0.16, 28), marine, 0, 0.36, -0.03, flic.f); mesh(cyl(0.405, 0.405, 0.1, 28), M(0x0b1428, 0.5), 0, 0.24, -0.02, flic.f); const vis = mesh(cyl(0.34, 0.34, 0.035, 24), M(0x0b0f18, 0.25), 0, 0.2, 0.2, flic.f); vis.rotation.x = 0.22; mesh(sph(0.06, 12, 10), dore, 0, 0.35, 0.41, flic.f).scale.z = 0.5;
  mesh(new THREE.CylinderGeometry(0.372, 0.372, 0.17, 24, 1, true, -0.62, 1.24), Mt(mot('POLICE', 512, 128, '#1e3a6e', '#ffffff', 100)), 0, 0.62, 0, flic.torso).scale.z = 0.87; mesh(cyl(0.375, 0.375, 0.1, 26), M(0x0d0f14, 0.5), 0, 0.17, 0, flic.torso).scale.z = 0.88;

  // ===== le portefeuille, les billets, la carte d'identité =====
  const tBillet = tex(512, 256, (g, w, h) => { g.fillStyle = '#f59e42'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd9a0'; g.fillRect(150, 0, 212, h); g.strokeStyle = '#b45309'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = '#92400e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 130px ${FONT}`; g.fillText('50 €', w / 2, h / 2 + 6); });
  const gBillet = box3(0.34, 0.17, 0.003), mBillet = Mt(tBillet, 0.8);
  const billet = (p, x = 0, y = 0, z = 0) => mesh(gBillet, mBillet, x, y, z, p);
  const tId = tex(1024, 645, (g, w, h) => { const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#eaf3ff'); l.addColorStop(1, '#b9d6fb'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = '#1d4ed8'; g.fillRect(0, 0, w, 124); g.fillStyle = '#fff'; g.font = `900 66px ${FONT}`; g.textBaseline = 'middle'; g.fillText('CARTE D\'IDENTITÉ', 44, 66);
    g.fillStyle = '#fff'; g.fillRect(44, 164, 300, 400); g.fillStyle = '#cfe3fb'; g.fillRect(54, 174, 280, 380); g.save(); g.beginPath(); g.rect(54, 174, 280, 380); g.clip(); const c = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    g.fillStyle = '#db2777'; g.beginPath(); g.ellipse(194, 580, 150, 120, 0, 0, 7); g.fill(); c(194, 232, 44, '#cfd3da'); c(194, 350, 112, '#dfe2e8'); c(194, 372, 96, '#f3cbaa'); for (const x of [156, 232]) { c(x, 366, 12, '#1b1b1b'); g.strokeStyle = '#d9a520'; g.lineWidth = 7; g.beginPath(); g.arc(x, 366, 32, 0, 7); g.stroke(); } g.strokeStyle = '#7a1f1f'; g.lineWidth = 8; g.beginPath(); g.arc(194, 405, 34, 0.35, 2.8); g.stroke(); g.restore();
    const ch = (y, a, b, s) => { g.fillStyle = '#54708f'; g.font = `800 32px ${FONT}`; g.fillText(a, 396, y); g.fillStyle = '#0f172a'; g.font = `900 ${s}px ${FONT}`; g.fillText(b, 396, y + 58, 590); }; ch(188, 'NOM', 'MARTIN Jeanne', 66); ch(326, 'NÉE EN', '1947', 60); ch(460, 'ADRESSE', '12 rue des Lilas', 62); });
  const wal = grp(), cuir = M(0x7a3f1d, 0.55), dedans = M(0xa8612f, 0.7), volets = [-1, 1].map(s => { const p = grp(0, 0, 0, wal); mesh(box3(0.37, 0.03, 0.29), cuir, s * 0.185, 0, 0, p); mesh(box3(0.34, 0.014, 0.26), dedans, s * 0.185, 0.018, 0, p); mesh(box3(0.34, 0.02, 0.1), cuir, s * 0.185, 0.048, 0.08, p); return p; });
  const carteId = mesh(new THREE.PlaneGeometry(0.3, 0.189), Mt(tId, 0.5), -0.185, 0.036, -0.045, volets[0]); carteId.rotation.set(-Math.PI / 2, 0, 0.07);
  for (let i = 0; i < 5; i++) { const b = billet(volets[1], 0.185 + (i - 2) * 0.022, 0.028 + i * 0.0035, -0.085 - (i % 2) * 0.02); b.rotation.set(-Math.PI / 2, 0, (2 - i) * 0.09); }
  const eventail = grp(0, -0.06, 0.03, moi.rA.E); for (let i = -2; i <= 2; i++) { const p = grp(0, 0, i * 0.006, eventail); p.rotation.z = i * 0.27; billet(p, 0, -0.2, 0).rotation.z = Math.PI / 2; }
  const pluie = Array.from({ length: 24 }, () => billet(scene));
  // grande carte d'identité devant la caméra, avec un voile sombre derrière
  const voile = mesh(new THREE.PlaneGeometry(6, 9), new THREE.MeshBasicMaterial({ color: 0x050b1a, transparent: true, opacity: 0.6, depthTest: false, depthWrite: false, fog: false }), 0, 0, -1.4, cam), IDW = 0.415, IDH = IDW * 645 / 1024;
  const grande = mesh(new THREE.PlaneGeometry(IDW, IDH), new THREE.MeshBasicMaterial({ map: tId, side: THREE.DoubleSide, toneMapped: false, fog: false, transparent: true, depthTest: false }), 0, 0, -1, cam); voile.renderOrder = 10; grande.renderOrder = 11; voile.castShadow = grande.castShadow = voile.receiveShadow = false;

  // valeur animée : [[temps, valeur], ...]
  const K = (s, k) => { let i = 0; while (i < k.length - 2 && s >= k[i + 1][0]) i++; const [a, x] = k[i], [b, y] = k[i + 1]; return lerp(x, y, eInOut(clamp((s - a) / (b - a)))); };
  const qSol = new THREE.Quaternion(), qMain = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0.34, -0.94), new THREE.Vector3(0, -0.94, -0.34)));
  function porte(x, y, z, q, pli) { wal.visible = true; wal.position.set(x, y, z); wal.quaternion.copy(q); volets[0].rotation.z = -pli * 1.5; volets[1].rotation.z = pli * 1.5; }

  // histoire, temps s : la mamie perd son portefeuille (0.85) ; tu arrives (2-2.8), tu l'attrapes (3.55), tu te relèves (4.2),
  // tu regardes autour (4.4-6), tu gardes tout (6-7.5) ; police (8-10) ; photo judiciaire (11-13) ; tu paies (13-15) ; tu rends (16-18)
  const MX = -0.12, MZ = -0.02;
  function dansLaRue(s) {
    if (s < 4.5) { pose(mam, -1.5 + 1.75 * s, 0.55, Math.PI / 2, 0, 0.14); marche(mam, s * 8, 0.42); mam.lA.A.rotation.x *= 0.3; mam.lA.B.rotation.x = -0.1; face(mam, 'sourire'); }
    const c = K(s, [[2.7, 0], [3.2, 1], [3.7, 1], [4.2, 0]]), x = K(s, [[1.9, -5], [2.75, MX]]);
    pose(moi, x, MZ, K(s, [[2.5, 1.4], [2.85, -0.35], [3.7, -0.35], [4.2, 0]]), 0.5 * c, 0.05 + 0.95 * c); if (s < 2.75) marche(moi, s * 13, 0.75); moi.head.rotation.x = -0.5 * c;
    if (s < 3.55) face(moi, s < 2.6 ? 'sourire' : 'oh', -0.6, 0, 0, 0.35 * c); else if (s < 4.4) face(moi, 'dents', 0.6, 0.1, 0, 0.35);
    if (s < 0.85) { scene.updateMatrixWorld(true); sac.getWorldPosition(v2); porte(v2.x, v2.y - 0.02, v2.z, qSol, 0.98); wal.rotation.set(Math.PI / 2, 0, 0); }
    else if (s < 3.6) { const k = clamp((s - 0.85) / 0.38), b = clamp((s - 1.23) / 0.3); porte(0, lerp(0.75, 0.03, k * k) + 0.16 * Math.sin(b * Math.PI), 0.95, qSol, lerp(0.98, 0.05, eOut(b))); wal.rotation.set((1 - k) * 1.6, (1 - b) * 0.9, (1 - k) * 1.1); }
    else { const k = K(s, [[3.6, 0], [4.25, 1]]); porte(lerp(0, MX, k), lerp(0.03, 1.36, k), lerp(0.95, MZ + 0.62, k), qSol.clone().slerp(qMain, k), lerp(0.05, 0.3, k)); }
    if (s > 2.9 && s < 6) { const p = wal.position, k = clamp((s - 3.6) / 0.6), r = lerp(0.3, 0.33, k), surv = s < 3.6 ? K(s, [[3.0, 0.5], [3.5, 0.1]]) : 0.06; main3(moi.rA, p.x + r, p.y + surv, p.z, clamp((s - 2.9) / 0.35)); if (s > 3.6) main3(moi.lA, p.x - r, p.y + 0.06, p.z, k); }
    if (s >= 4.4 && s < 6) { const r = K(s, [[4.4, 0], [4.65, 0.85], [5.05, 0.85], [5.3, -0.85], [5.7, -0.85], [5.9, 0]]); moi.head.rotation.y = r; moi.torso.rotation.y = r * 0.12; face(moi, 'triste', 0.7, 0.75, r * 0.5, 0); }
    if (s >= 6) { const h = Math.abs(Math.sin((s - 6) * 7)) * 0.16 * clamp((7.3 - s) / 0.6); moi.g.position.y = h; moi.head.rotation.z = Math.sin(T * 9) * 0.06; face(moi, 'dents', 0.8, 0.12, 0, -0.1); porte(MX - 0.36, 1.3 + h, MZ + 0.55, qMain, 0.45); main3(moi.lA, MX - 0.36, 1.2 + h, MZ + 0.5); const bas = clamp((s - 6.62) / 0.06); main3(moi.rA, MX + lerp(0.72, 0.6, bas), lerp(2.3, 1.42, bas) + h, MZ + lerp(0.38, 0.5, bas)); eventail.visible = true; redresse(eventail, Math.PI + Math.sin(T * 14) * 0.12); billets(MX, MZ); }
  }
  function billets(x, z) { pluie.forEach((b, i) => { b.visible = true; b.position.set(x + (i % 2 ? 1 : -1) * (0.78 + (i * 53 % 100) / 90), 4.1 - ((T * (0.9 + (i % 5) * 0.16) + i * 0.71) % 4.1), z + (i * 37 % 100) / 50 - 0.9); b.rotation.set(T * 2.2 + i, T * 1.4 + i * 2, i); }); }
  function police(u) {
    const e = eOut(clamp(u / 0.35)); pose(moi, 0.66, -0.05, -1.15); face(moi, 'oh', -1, 0, -0.1, 0); moi.g.rotation.z = Math.sin(T * 30) * 0.012;
    main3(moi.lA, 0.33, 2.45, -0.44); main3(moi.rA, 0.74, 2.45, 0.46); porte(0.1, 0.03, 0.3, qSol, 0.05); wal.rotation.y = -1.1;
    pose(flic, lerp(-1.2, 0.06, e), lerp(2.6, 1.22, e), -2.45); if (e < 0.95) marche(flic, u * 20, 0.6); face(flic, 'triste', 1, 0.35, 0, 0); main3(flic.lA, lerp(-0.4, 0.62, e), 1.78, lerp(2, 0.42, e)); main3(flic.rA, flic.g.position.x - 0.42, 1.1, flic.g.position.z + 0.12);
    const on = Math.floor(T * 7) % 2; bleu[0].intensity = on ? 3.2 : 0.3; bleu[1].intensity = on ? 0.3 : 3.2; gyro.forEach((m, i) => m.material.color.set(on === i ? 0x5aa0ff : 0x17306e));
  }
  function photo(u) { // u : secondes depuis le début de la scène ; la grille tombe à 2.6
    rue.visible = false; cell.visible = true; pose(moi, 0, 0.26, 0); const k = clamp((u - 2.6) / 0.16), r = clamp((u - 2.76) / 0.3); grille.position.y = u < 2.6 ? 6 : lerp(5, 0, k * k) + 0.16 * Math.sin(r * Math.PI) * (1 - r);
    moi.head.rotation.y = u < 2.5 ? Math.sin(u * 2.4) * 0.25 : 0; face(moi, u > 2.6 ? 'oh' : 'triste', -1, 0, 0, 0);
    if (u > 2.95) { const w = eOut(clamp((u - 2.95) / 0.25)), s = Math.sin(T * 26) * 0.012 * clamp(3.8 - u); main3(moi.lA, -0.27 + s, 1.5, 0.93, w); main3(moi.rA, 0.27 + s, 1.5, 0.93, w); face(moi, 'triste', -1, 0, 0, 0); }
  }
  function payer() {
    pose(moi, -0.68, 0.1, 0.35); moi.head.rotation.z = -0.1; face(moi, 'triste', -1, 0.2, 0.3, 0.1); main3(moi.rA, -0.12, 1.45, 0.62); main3(moi.lA, -1.05, 1.05, 0.35);
    pose(mam, 0.7, 0.15, -0.35); face(mam, 'sourire', -0.3, 0, -0.3, 0); mam.head.rotation.z = Math.sin(T * 5) * 0.05; sac.visible = false; porte(0.62, 1.12, 0.66, qMain, 0.35); main3(mam.lA, 0.36, 1.08, 0.62); main3(mam.rA, 0.9, 1.08, 0.62);
    pluie.slice(0, 7).forEach((b, i) => { const k = (T * 0.85 + i / 7) % 1; b.visible = true; b.position.set(lerp(-0.1, 0.62, k), 1.62 + Math.sin(k * Math.PI) * 0.2 - 0.1 * k, 0.76); b.rotation.set(-0.35 + k * 6.3, 0.2, 0.25 - k * 0.5); });
  }
  function rendre(u) { // tu rends le portefeuille au policier
    const k = eInOut(clamp((u - 0.35) / 0.6)), x = lerp(-0.34, 0.2, k); pose(moi, -0.78, 0.05, 0.75); face(moi, 'sourire', -0.4, 0, 0.1, 0); pose(flic, 0.78, 0.1, -0.7); face(flic, 'sourire', 0, 0.1, -0.1, 0); flic.head.rotation.x = Math.sin(T * 6) * 0.06;
    porte(x, 1.42, 0.68, qMain, 0.96); wal.rotation.set(Math.PI / 2, 0, 0); main3(moi.rA, Math.min(x - 0.08, -0.05), 1.36, 0.62); main3(flic.lA, lerp(0.34, x + 0.12, k), lerp(1.2, 1.36, k), 0.64); main3(flic.rA, 1.12, 2.4, 0.42, K(u, [[1.3, 0], [1.6, 1]])); // salut
  }
  function accroche(u) { porte(0, 0.03, 0.95, qSol, 0.05); if (u < 0.35) return; const k = eOut(clamp((u - 0.35) / 0.45)); pose(moi, lerp(2.3, 1.12, k), 1.0, -Math.PI / 2, 0.6, 0.9); moi.head.rotation.x = -0.9; main3(moi.lA, lerp(1.5, 0.33, k), lerp(0.7, 0.16 + Math.sin(T * 22) * 0.012, k), 0.76); }
  function gros(u) { pose(moi, 0, 0, 0); moi.head.rotation.set(-0.05, Math.sin(u * 3.2) * 0.22, 0.1); face(moi, 'triste', -0.9, 0.1, Math.sin(u * 3.2) * 0.45, -0.35); main3(moi.rA, 0.2, 2.02, 0.42); porte(-0.3, 1.32, 0.5, qMain, 0.35); main3(moi.lA, -0.42, 1.24, 0.46); } // il réfléchit
  function story(s) {
    rue.visible = true; for (const o of [cell, moi.g, mam.g, flic.g, wal, eventail, voile, grande, ...pluie]) o.visible = false; sac.visible = true; bleu.forEach(l => l.intensity = 0); led.visible = Math.floor(T * 5) % 2 === 0;
    if (s < 8) dansLaRue(s); else if (s < 11) police(s - 8); else if (s < 20) photo(s - 11); else if (s < 30) payer(); else if (s < 40) rendre(s - 30); else if (s < 50) gros(s - 40); else accroche(s - 50);
  }
  const p3 = new THREE.Vector3(), px = () => { p3.project(cam); return [(p3.x + 1) / 2 * RW - (RW - W) / 2, (1 - p3.y) / 2 * RH - (RH - H) / 2]; };
  return {
    // c = [caméra x y z, cible x y z, focale, roulis] ; id = avancée (0-1) de la grande carte d'identité
    render(s, c, id = 0) {
      story(s); cam.fov = Math.atan(Math.tan((c[6] || 50) * Math.PI / 360) * 1.05) * 360 / Math.PI; cam.updateProjectionMatrix(); cam.position.set(c[0] + Math.sin(T * 2.1) * 0.012, c[1] + Math.sin(T * 2.9) * 0.01, c[2]); cam.up.set(Math.sin(c[7] || 0), Math.cos(c[7] || 0), 0); cam.lookAt(c[3], c[4], c[5]); scene.updateMatrixWorld(true);
      if (id > 0) { const k = eOut(clamp(id)); carteId.getWorldPosition(p3); cam.worldToLocal(p3); voile.visible = grande.visible = true; voile.material.opacity = 0.62 * k; grande.position.set(lerp(p3.x, 0, k), lerp(p3.y, 0.055, k), lerp(p3.z, -1, k)); grande.scale.setScalar(lerp(0.4, 1, k)); grande.rotation.set((1 - k) * -0.8, (1 - k) * 6.28 + Math.sin(T * 1.8) * 0.1, Math.sin(T * 1.3) * 0.025 + (1 - k) * 0.5); scene.updateMatrixWorld(true); }
      renderer.render(scene, cam); return cv3;
    },
    project(x, y, z) { p3.set(x, y, z); return px(); },
    carte() { carteId.getWorldPosition(p3); return px(); },
    tete() { moi.f.getWorldPosition(p3); return px(); },
    champ(u, v) { p3.set((u / 1024 - 0.5) * IDW, (0.5 - v / 645) * IDH, 0.001).applyMatrix4(grande.matrixWorld); return px(); }, // point de la grande carte (pixels de l'image) -> écran
  };
})();

function fond(c) { ctx.fillStyle = c; ctx.fillRect(-40, -60, W + 80, H + 120); }
function w3(s, c, dim, id) { const i = R3.render(s, c, id); ctx.drawImage(i, (W - i.width) / 2, (H - i.height) / 2); if (dim) fond(`rgba(4,8,20,${dim})`); }
const camL = (a, b, k) => Array.from({ length: 8 }, (_, i) => lerp(a[i] ?? (i === 6 ? 50 : 0), b[i] ?? (i === 6 ? 50 : 0), k));
function bigText(t, t0, txt, y, size, hl) { if (t > t0) pop(seg(t, t0, t0 + 0.18), 540, y + size / 2, () => rich(txt, 540, y, 920, size, { hl: hl || '#facc15' })); }
function lignes(k) { // traits de vitesse sur un impact (k de 1 à 0)
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = 0.6 * clamp(k); ctx.fillStyle = '#fff';
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2 + Math.sin(i * 7.3) * 0.1, r = 700 + 220 * Math.abs(Math.sin(i * 3.7 + Math.floor(T * 24))), w = 0.014; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * r, 960 + Math.sin(a) * r); for (const e of [-w, w]) ctx.lineTo(540 + Math.cos(a + e) * 1500, 960 + Math.sin(a + e) * 1500); ctx.fill(); }
  ctx.restore();
}
const CAM_LOIN = [0.3, 1.9, 3.9, 0, 0.42, 0.9], CAM_SOL = [0.04, 1.16, 2.3, 0, 0.2, 0.92], CAM_LARGE = [0.5, 1.7, 5.6, 0, 1.35, 0.4], CAM_CASH = [0.35, 1.7, 3.95, 0.02, 2.4, 0, 50, -0.05], CAM_FLIC = [-4.55, 1.85, -1.1, 0.42, 1.78, 0.62], CAM_CARTE = [0.02, 1.2, 2.32, -0.01, 0.16, 0.92];
const VU = 2.1; // instant où le portefeuille est seul par terre, carte visible

const SC = [
  { d: 2.6, shake: [0.05, 1.3], sfx: [[0, 'boom'], [0.4, 'whoosh'], [1.3, 'boom'], [1.35, 'cash']], draw(t) { // accroche
      if (t < 1.3) { w3(50 + t, camL(CAM_LOIN, CAM_SOL, eOut(seg(t, 0, 0.45)))); lignes(1 - t / 0.5); bigText(t, -0.12, '*500\u00a0€*', 200, 210); bigText(t, 0.1, 'par terre…', 440, 112); }
      else { w3(6.05 + (t - 1.3) * 0.4, camL([0.6, 1.5, 5.4, 0, 2.2, 0, 50, 0.12], CAM_CASH, eOut(seg(t, 1.3, 1.6)))); lignes(1 - (t - 1.3) / 0.5); bigText(t, 1.3, '*TU LES GARDES*\u00a0?', 190, 128, '#ef4444');
        if (t > 1.85) alpha(seg(t, 1.85, 2.0), () => { ctx.fillStyle = '#facc15'; rr(120, 1590, 840, 116, 30); ctx.fill(); rich('Un détail va *tout changer*…', 540, 1621, 800, 54, { stroke: false, fill: '#111', hl: '#b91c1c' }); }); }
    } },
  { d: 3.9, caps: [[0, 2.25, 'Une *mamie* perd son portefeuille…'], [2.25, 3.9, 'Toi, *tu le ramasses*\u00a0!']], sfx: [[0.95, 'pop'], [1.3, 'click'], [2.25, 'whoosh'], [3.1, 'pop']], draw(t) {
      if (t < 2.25) { const s = lerp(0.1, 2.05, t / 2.25); w3(s, camL([-0.5, 1.5, 6.4, -0.75, 1.0, 0.6], [0.35, 1.25, 5.2, 0.45, 0.72, 0.7], eInOut(t / 2.25))); }
      else { const k = (t - 2.25) / 1.65, c = camL([-4.9, 1.8, 2.6, 0, 1.2, 0.65], [-4.5, 1.75, 2.75, -0.02, 1.3, 0.55], eInOut(k)); c[4] -= 0.3 * Math.sin(Math.PI * seg(k, 0.12, 0.9)); w3(lerp(2.5, 4.25, k), c); } // on suit la main vers le sol
    } },
  { d: 3.5, shake: [2.5], caps: [[0, 2.5, '*500\u00a0€*… et personne ne\u00a0regarde.'], [2.5, 3.5, '*TU GARDES TOUT*\u00a0!']], sfx: [[0.1, 'cash'], [1.1, 'pop'], [1.7, 'pop'], [2.5, 'boom'], [2.55, 'cash'], [2.9, 'cash']], draw(t) {
      if (t < 2.5) w3(lerp(4.32, 5.95, t / 2.5), camL([0.1, 2.0, 3.9, -0.1, 1.78, 0.1], [0.2, 2.05, 3.15, -0.1, 1.95, 0.1], t / 2.5));
      else { w3(6 + (t - 2.5) * 0.6, camL([0.9, 1.0, 4.9, 0, 1.8, 0, 50, 0.14], [0.4, 1.25, 3.8, 0, 2.05, 0, 50, -0.07], eOut(seg(t, 2.5, 2.85)))); lignes(1 - (t - 2.5) / 0.5); }
    } },
  { d: 3.0, shake: [1.7], caps: [[0, 1.7, 'Une caméra a *tout\u00a0filmé*\u00a0!'], [1.7, 3, 'La *police* arrive\u00a0!']], sfx: [[0, 'whoosh'], [0.6, 'click'], [1.6, 'siren', 1.4], [1.7, 'boom']], draw(t) {
      if (t < 0.6) { w3(6.6, camL([-0.2, 2.5, 2.5, 2.4, 3.7, 1.7], [1.18, 3.16, 2.16, 2.36, 3.64, 1.66], eOut(seg(t, 0, 0.35)))); lignes(1 - t / 0.4); }
      else if (t < 1.7) { // l'image vue par la caméra
        ctx.save(); ctx.filter = 'saturate(.3) contrast(1.15) brightness(1.02)'; w3(6.7 + (t - 0.6) * 0.5, [2.3, 3.75, 2.55, -0.12, 1.78, 0.05, 46]); ctx.restore(); fond('rgba(20,60,50,.18)');
        ctx.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 12) ctx.fillRect(0, y, W, 4);
        ctx.font = `900 50px ${FONT}`; ctx.textBaseline = 'top'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = 11; const ecrit = (s, x, y, al, c) => { ctx.textAlign = al; ctx.strokeText(s, x, y); ctx.fillStyle = c; ctx.fillText(s, x, y); };
        ecrit('CAM 04', 90, 205, 'left', '#fff'); ecrit('10:42:' + (17 + Math.floor((t - 0.6) * 2)), 990, 205, 'right', '#fff'); ecrit('REC', 146, 275, 'left', '#ef4444'); if (Math.floor(T * 4) % 2) { ctx.fillStyle = '#ef4444'; circle(112, 299, 18); }
        const [x, y] = R3.tete(), r = lerp(235, 205, eOut(seg(t, 0.65, 0.95))); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 12; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(x + a * r, y + b * (r - 70)); ctx.lineTo(x + a * r, y + b * r); ctx.lineTo(x + a * (r - 70), y + b * r); ctx.stroke(); }
      } else { w3(8 + (t - 1.7), camL([-5.5, 2.2, -1.3, 0.42, 1.85, 0.65], CAM_FLIC, eOut(seg(t, 1.7, 2.1)))); if (Math.floor(T * 7) % 2) fond('rgba(37,99,235,.2)'); bigText(t, 1.75, '*RATÉ*\u00a0!', 240, 140, '#ef4444'); }
    } },
  { d: 2.5, sfx: [[0, 'boom'], [0.7, 'pop'], [0.9, 'pop']], draw(t) {
      w3(9.3, CAM_FLIC, 0.74);
      bigText(t, 0, 'Trouvé par terre, *tu\u00a0gardes*…', 270, 88); bigText(t, 0.45, '*C\'EST NORMAL*\u00a0?', 540, 98, '#ef4444');
      const pulse = 1 + 0.07 * Math.sin(T * 10);
      pop(seg(t, 0.7, 0.95), 290, 900, () => pill(290, 900, 'OUI', '#16a34a', pulse));
      pop(seg(t, 0.9, 1.15), 790, 900, () => pill(790, 900, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.2, 1.4), () => rich('Réponds en commentaire 👇', 540, 1200, 900, 56));
    } },
  { d: 4.0, caps: [[0, 2.2, 'On *rembobine*…'], [2.2, 4, 'Regarde *dans\u00a0le portefeuille*.']], sfx: [[0, 'rewind', 2.2], [2.5, 'boom'], [2.8, 'pop']], draw(t) {
      const plan = t < 0.5 ? CAM_FLIC : t < 1.3 ? camL(CAM_CASH, CAM_LARGE, eInOut(seg(t, 0.8, 1.3))) : camL(CAM_LARGE, CAM_SOL, eInOut(seg(t, 1.5, 2.2)));
      w3(t < 0.5 ? lerp(9.3, 8, t / 0.5) : t < 1 ? lerp(6.6, 5.9, seg(t, 0.5, 1)) : lerp(5.4, VU, seg(t, 1, 2.1)), camL(plan, CAM_CARTE, eInOut(seg(t, 2.2, 3.6))));
      fond(`rgba(30,58,138,${0.28 - 0.16 * seg(t, 2.2, 2.6)})`);
      if (t < 2.2) for (let i = 0; i < 7; i++) { const y = (T * 1500 + i * 290) % H; ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(0, y, W, 16 + (i % 3) * 12); }
      if (t < 2.2 || Math.floor(T * 3) % 2) rich(t < 2.2 ? '◀◀ REMBOBINAGE' : 'II PAUSE · 10:42', 80, 245, 920, 62, { align: 'left' });
      if (t > 2.5) { const p = eBack(seg(t, 2.5, 2.8)), [x, y] = R3.carte(), b = 1 + 0.05 * Math.sin(T * 9); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 16; ell(x, y, 220 * p * b + 1, 170 * p * b + 1); ctx.stroke(); ctx.globalAlpha = 0.55; ctx.lineWidth = 9; ell(x, y, 262 * p * b + 1, 212 * p * b + 1); ctx.stroke(); ctx.globalAlpha = 1; }
    } },
  { d: 4.5, shake: [0.45, 2.3], caps: [[0, 2.2, 'Sa *carte d\'identité* était dedans\u00a0!'], [2.2, 4.5, 'Avec *son nom* et\u00a0*son\u00a0adresse*\u00a0!']], sfx: [[0.05, 'whoosh'], [0.45, 'boom'], [2.35, 'pop'], [3.4, 'pop']], draw(t) {
      w3(VU, CAM_CARTE, 0, seg(t, 0.02, 0.55));
      bigText(t, 0.5, 'Le détail qui *change\u00a0tout*', 230, 98);
      const champ = (t0, u0, v0, u1, v1) => { const k = eOut(seg(t, t0, t0 + 0.25)); if (k <= 0) return; const q = [[u0, v0], [lerp(u0, u1, k), v0], [lerp(u0, u1, k), v1], [u0, v1]].map(([u, v]) => R3.champ(u, v)); ctx.beginPath(); q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 11; ctx.lineJoin = 'round'; ctx.stroke(); };
      champ(2.3, 378, 158, 1002, 290); champ(3.35, 378, 430, 1002, 562);
    } },
  { d: 6, shake: [2.62], caps: [[0, 2.6, 'Le garder, c\'est *un\u00a0vol*.'], [2.6, 6, 'Jusqu\'à *3\u00a0ans* de\u00a0prison\u00a0!']], sfx: [[0.1, 'whoosh'], [2.6, 'boom'], [2.7, 'click'], [4.2, 'cash']], draw(t) {
      w3(11 + t, camL([0, 2.0, 4.85, 0, 3.04, 0], [0, 2.0, 4.6, 0, 3.04, 0], t / 6)); if (t > 2.6) lignes((3.0 - t) / 0.4);
      const red = '#b91c1c';
      card({ y: 218, h: 700, color: red, code: 'CODE PÉNAL', art: 'Art. 311-1 et 311-3', p: seg(t, 0, 0.4), body: (x, y, w) => {
        const yy = rich('Prendre la chose *d\'autrui*, même *perdue*, c\'est un *vol*.', x, y, w, 52, lawTxt(red));
        alpha(seg(t, 2.6, 2.8), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 26, w + 40, 256, 24); ctx.fill(); rich('*3\u00a0ans* de prison', x + 10, yy + 50, w, 86, lawTxt(red)); });
        alpha(seg(t, 4.2, 4.4), () => rich('et *45\u00a0000\u00a0€* d\'amende', x + 10, yy + 166, w, 68, lawTxt(red)));
      } });
    } },
  { d: 3.5, caps: [[0, 3.5, 'Et *tu paies tout*.']], sfx: [[0.95, 'cash'], [1.75, 'cash'], [2.7, 'cash']], draw(t) {
      w3(20 + t, camL([0.1, 2.0, 5.7, 0, 2.86, 0], [-0.1, 2.0, 5.4, 0, 2.8, 0], t / 3.5));
      const g = ctx.createLinearGradient(0, 0, 0, 1150); g.addColorStop(0, 'rgba(4,8,20,.6)'); g.addColorStop(0.75, 'rgba(4,8,20,.45)'); g.addColorStop(0.95, 'rgba(4,8,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1150);
      [['L\'argent', 0.95], ['Le préjudice', 1.75], ['L\'avocat', 2.7]].forEach(([s, a], i) => { if (t > a) pop(seg(t, a, a + 0.2), 540, 295 + i * 190, () => { ctx.fillStyle = '#fff'; rr(170, 220 + i * 190, 740, 150, 32); ctx.fill(); rich(s + ' : *€€€*', 540, 262 + i * 190, 700, 66, { stroke: false, fill: '#111', hl: '#16a34a' }); }); });
    } },
  { d: 5.0, shake: [2.05], caps: [[2.55, 5, 'Rends-le à la *police* ou\u00a0à\u00a0la\u00a0*mairie*.']], sfx: [[0, 'rewind', 1.9], [2.05, 'boom'], [3.0, 'ding']], draw(t) {
      if (t < 2.05) { w3(40 + t, camL([0.35, 2.25, 3.4, 0, 2.66, 0], [0.12, 2.3, 2.8, 0, 2.6, 0], t / 2.05), 0.12); rich('La réponse est' + '.'.repeat(Math.floor(t * 3) % 3 + 1), 540, 300, 920, 92); }
      else { w3(30 + (t - 2.05), camL([0.5, 1.9, 6.8, 0.06, 2.6, 0.2], [0.06, 1.95, 5.95, 0.06, 2.52, 0.2], eOut(seg(t, 2.05, 2.5)))); lignes(1 - (t - 2.05) / 0.5); pop(seg(t, 2.05, 2.3), 540, 390, () => pill(540, 390, 'NON', '#dc2626', 1.5, 520)); }
    } },
  { d: 1.5, sfx: [[0, 'pop']], draw(t) { // boucle : on revient exactement sur la première image
      w3(50, camL(CAM_SOL, CAM_LOIN, eInOut(t / 1.5)), 0.2 * (1 - seg(t, 1.1, 1.5)));
      bigText(t, 0, 'T\'aurais dit *quoi*\u00a0?', 300, 98);
    } },
];
