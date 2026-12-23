// @3d
// ---------- Short 3D : ton chien mord le livreur ----------
const R3 = (() => {
  THREE.ColorManagement.legacyMode = false; // couleurs fidèles (sRGB)
  const cv3 = document.createElement('canvas'); cv3.width = W; cv3.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas: cv3, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ecdf7); scene.fog = new THREE.Fog(0xcfe9fb, 28, 75);
  const cam = new THREE.PerspectiveCamera(50, W / H, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x4f6b30, 0.6));
  const sun = new THREE.DirectionalLight(0xffe9c4, 1.7); sun.position.set(-9, 15, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.0004;
  scene.add(sun);
  const M = (c, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; }
  const grp = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // décor : pelouse, rue, trottoir, allée, maison, clôture, arbres
  const g0 = mesh(new THREE.PlaneGeometry(160, 160), M(0x5a9e35, 0.95), 0, 0, 0); g0.rotation.x = -Math.PI / 2; g0.castShadow = false;
  const road = mesh(new THREE.PlaneGeometry(160, 6), M(0x5d6168, 0.9), 0, 0.01, 6.2); road.rotation.x = -Math.PI / 2;
  for (let x = -40; x < 40; x += 4) { const l = mesh(new THREE.PlaneGeometry(2, 0.18), M(0xf1f1ea), x, 0.02, 6.2); l.rotation.x = -Math.PI / 2; }
  mesh(new THREE.BoxGeometry(160, 0.16, 2.6), M(0xd7d2c8, 0.85), 0, 0.08, 2.0);
  mesh(new THREE.BoxGeometry(2.2, 0.04, 9), M(0xc9b48f, 0.9), 0, 0.03, -4.6);
  const house = grp(0, 0, -12);
  mesh(new THREE.BoxGeometry(9, 5, 6), M(0xf3e7d3, 0.85), 0, 2.5, 0, house);
  const roof = mesh(new THREE.ConeGeometry(7, 3.2, 4), M(0xb4503a, 0.7), 0, 6.6, 0, house); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.75);
  mesh(new THREE.BoxGeometry(1.4, 2.5, 0.12), M(0x6b3b1f, 0.6), 0, 1.25, 3.02, house);
  for (const wx of [-2.9, 2.9]) { mesh(new THREE.BoxGeometry(1.6, 1.3, 0.1), new THREE.MeshStandardMaterial({ color: 0xbfe0ff, roughness: 0.15, metalness: 0.3 }), wx, 3, 3.02, house); mesh(new THREE.BoxGeometry(1.8, 0.15, 0.2), M(0xffffff), wx, 2.3, 3.05, house); }
  mesh(new THREE.BoxGeometry(2.4, 0.3, 1.4), M(0xbdb6aa), 0, 0.15, 3.6, house);
  const white = M(0xf7f6f1, 0.6);
  for (let x = -12; x <= 12; x += 1.2) { if (Math.abs(x) < 1.3) continue; mesh(new THREE.BoxGeometry(0.14, 1.2, 0.14), white, x, 0.6, 0); }
  for (const s of [-1, 1]) for (const y of [0.4, 0.95]) mesh(new THREE.BoxGeometry(10.8, 0.1, 0.08), white, s * 6.7, y, 0);
  mesh(new THREE.BoxGeometry(0.22, 1.5, 0.22), white, -1.25, 0.75, 0); mesh(new THREE.BoxGeometry(0.22, 1.5, 0.22), white, 1.25, 0.75, 0);
  const gate = grp(-1.2, 0, 0); // le portail pivote autour du poteau de gauche
  for (const y of [0.4, 0.95]) mesh(new THREE.BoxGeometry(2.4, 0.1, 0.07), white, 1.2, y, 0, gate);
  for (let x = 0.15; x < 2.4; x += 0.38) mesh(new THREE.BoxGeometry(0.1, 1.1, 0.06), white, x, 0.62, 0, gate);
  function tree(x, z, s) { mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 2.2 * s, 10), M(0x6b4a2b), x, 1.1 * s, z); const f = M(0x2f7d32, 0.9); mesh(new THREE.SphereGeometry(1.3 * s, 18, 14), f, x, 2.9 * s, z); mesh(new THREE.SphereGeometry(0.9 * s, 16, 12), f, x + 0.7 * s, 2.5 * s, z + 0.3); }
  tree(-6, -5, 1.3); tree(6.5, -7, 1.5); tree(-11, -10, 1.6); tree(12, -3, 1.2);
  for (const [x, z] of [[-3.2, -8.6], [3.2, -8.6], [-2, -1], [2.4, -1.2]]) mesh(new THREE.SphereGeometry(0.6, 14, 10), M(0x3c8f3a, 0.9), x, 0.4, z);

  // personnage (regarde vers +z)
  function human(o) {
    const g = grp(); const shirt = M(o.shirt, 0.7), pants = M(o.pants, 0.8), skin = M(o.skin, 0.55);
    mesh(new THREE.CapsuleGeometry(0.36, 0.62, 6, 14), shirt, 0, 1.42, 0, g);
    const head = grp(0, 2.18, 0, g);
    mesh(new THREE.SphereGeometry(0.33, 24, 18), skin, 0, 0, 0, head);
    for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.075, 12, 10), M(0xffffff, 0.3), s * 0.12, 0.05, 0.28, head); mesh(new THREE.SphereGeometry(0.04, 10, 8), M(0x1b1b1b, 0.3), s * 0.12, 0.05, 0.345, head); mesh(new THREE.SphereGeometry(0.07, 10, 8), skin, s * 0.33, 0, 0, head); }
    mesh(new THREE.SphereGeometry(0.06, 10, 8), skin, 0, -0.04, 0.33, head);
    const mouth = mesh(new THREE.BoxGeometry(0.14, 0.03, 0.02), M(0x7a2e2e), 0, -0.15, 0.31, head);
    if (o.cap) { mesh(new THREE.SphereGeometry(0.345, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(o.cap, 0.6), 0, 0.04, 0, head); mesh(new THREE.BoxGeometry(0.42, 0.04, 0.3), M(o.cap, 0.6), 0, 0.06, 0.38, head); }
    else mesh(new THREE.SphereGeometry(0.35, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), M(o.hair, 0.9), 0, 0.05, -0.02, head);
    const limb = (x, y, r, len, mat, hand) => { const p = grp(x, y, 0, g); mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat, 0, -len / 2 - r, 0, p); mesh(hand ? new THREE.SphereGeometry(r * 1.15, 10, 8) : new THREE.BoxGeometry(0.22, 0.12, 0.36), hand ? skin : M(0x222222, 0.6), 0, -len - r * 2 + (hand ? 0 : 0.03), hand ? 0 : 0.07, p); return p; };
    const lArm = limb(-0.48, 1.8, 0.11, 0.55, shirt, true), rArm = limb(0.48, 1.8, 0.11, 0.55, shirt, true);
    const lLeg = limb(-0.17, 0.98, 0.14, 0.62, pants, false), rLeg = limb(0.17, 0.98, 0.14, 0.62, pants, false);
    return { g, head, mouth, lArm, rArm, lLeg, rLeg };
  }
  const liv = human({ shirt: 0xf2b705, pants: 0x2b3440, skin: 0xd9a066, cap: 0xf2b705 });
  const parcel = mesh(new THREE.BoxGeometry(0.6, 0.45, 0.45), M(0xc08a50, 0.85), 0, 1.35, 0.55, liv.g);
  mesh(new THREE.BoxGeometry(0.62, 0.06, 0.47), M(0xe8c07a, 0.8), 0, 1.35, 0.55, liv.g);
  const you = human({ shirt: 0x2563eb, pants: 0x334155, skin: 0xf5d0a9, hair: 0x6b4423 });

  // le chien (regarde vers +x)
  const dog = grp(); const fur = M(0x8a5a2b, 0.85), dark = M(0x4a2f17, 0.85);
  mesh(new THREE.CapsuleGeometry(0.33, 0.85, 6, 14), fur, 0, 0.78, 0, dog).rotation.z = Math.PI / 2;
  const dHead = grp(0.78, 1.08, 0, dog);
  mesh(new THREE.SphereGeometry(0.31, 20, 16), fur, 0, 0, 0, dHead);
  mesh(new THREE.BoxGeometry(0.34, 0.2, 0.26), fur, 0.3, -0.07, 0, dHead);
  const jaw = mesh(new THREE.BoxGeometry(0.3, 0.07, 0.22), dark, 0.3, -0.2, 0, dHead);
  mesh(new THREE.SphereGeometry(0.065, 10, 8), M(0x111111, 0.3), 0.48, -0.02, 0, dHead);
  for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.06, 10, 8), M(0x111111, 0.2), 0.2, 0.1, s * 0.15, dHead); const ear = mesh(new THREE.SphereGeometry(0.14, 10, 8), dark, -0.05, 0.12, s * 0.27, dHead); ear.scale.set(0.6, 1.3, 0.35); }
  const dLegs = [[0.42, 0.2], [0.42, -0.2], [-0.42, 0.2], [-0.42, -0.2]].map(([x, z]) => { const p = grp(x, 0.62, z, dog); mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.6, 10), fur, 0, -0.3, 0, p); return p; });
  const tail = grp(-0.72, 0.95, 0, dog); mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.55, 8), fur, 0, 0.27, 0, tail); tail.rotation.z = 0.7;

  function walk(h, ph, amp = 0.6) { const a = Math.sin(ph) * amp; h.lLeg.rotation.x = a; h.rLeg.rotation.x = -a; h.lArm.rotation.x = -a * 0.8; h.rArm.rotation.x = a * 0.8; }
  // état de l'histoire, temps s de 0 à 6 : le livreur longe le trottoir (0-1.6), passe le portail ouvert (1.6-2.6),
  // le chien fonce (2.2-3.2), morsure à 3.2, chute, il reste au sol ; le propriétaire sort à 4.2
  function story(s) {
    gate.rotation.y = -1.45; // le portail est resté OUVERT
    let lx, lz, ry;
    if (s < 1.6) { lx = lerp(-7, 0, s / 1.6); lz = 1.9; ry = Math.PI / 2; } else { const k = clamp((s - 1.6) / 1.0); lx = 0; lz = lerp(1.9, -1.6, k); ry = lerp(Math.PI / 2, Math.PI, clamp((s - 1.6) / 0.3)); }
    const fall = eOut(clamp((s - 3.25) / 0.45));
    liv.g.position.set(lx, 0, lz); liv.g.rotation.set(fall * 1.35, ry, 0, 'YXZ');
    liv.g.position.y = fall * 0.18;
    if (s < 2.6) walk(liv, s * 9); else { walk(liv, 0, 0); liv.lArm.rotation.x = -fall * 2.2; liv.rArm.rotation.x = -fall * 2.5; liv.lLeg.rotation.x = -fall * 0.6; }
    liv.head.rotation.x = s > 2.7 && s < 3.3 ? 0.3 : 0; liv.mouth.scale.set(s > 3.2 ? 0.8 : 1, s > 3.2 ? 5 : 1, 1);
    parcel.visible = s < 3.3;
    // le chien
    let dx, dz, run = s > 2.2 && s < 3.2;
    const k = clamp((s - 2.2) / 1.0);
    dx = lerp(2.5, 0.75, eInOut(k)); dz = lerp(-7, -1.2, eInOut(k));
    if (s > 3.2) { dx = 0.75 + Math.sin(T * 9) * 0.05; dz = -1.2; }
    dog.position.set(dx, Math.abs(Math.sin(T * 14)) * (run ? 0.12 : 0.03), dz);
    dog.rotation.y = Math.atan2(-(lz - dz), lx - dx);
    dLegs.forEach((p, i) => p.rotation.z = run ? Math.sin(T * 18 + i * 1.6) * 0.7 : 0);
    jaw.position.y = -0.2 - (Math.sin(T * 16) > 0 ? 0.06 : 0) * (s > 2.4 ? 1 : 0);
    tail.rotation.x = Math.sin(T * 12) * 0.4;
    // le propriétaire
    you.g.visible = s > 4.2;
    const yk = clamp((s - 4.2) / 1.0); you.g.position.set(-0.6, 0, lerp(-8.6, -5.5, yk)); you.g.rotation.y = 0; walk(you, yk < 1 ? T * 8 : 0, yk < 1 ? 0.5 : 0);
    if (yk >= 1) { you.lArm.rotation.x = -2.4; you.rArm.rotation.x = -2.4; }
  }
  const v = new THREE.Vector3();
  return {
    render(s, c) { story(s); cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); renderer.render(scene, cam); return cv3; },
    project(x, y, z) { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
    livPos: () => liv.g.position,
  };
})();
function w3(s, c, dim) { ctx.drawImage(R3.render(s, c), 0, 0); if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, W, H); } }
const camL = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
const CAM_BITE = [4.4, 2.0, -4.4, 0.3, 0.9, -1.3];
function bigText(t, t0, txt, y, size, hl) { if (t > t0) pop(seg(t, t0, t0 + 0.18), 540, y + size / 2, () => rich(txt, 540, y, 1000, size, { hl: hl || '#facc15' })); }

const SC = [
  { d: 2.6, shake: [0.05], sfx: [[0, 'boom']], draw(t) {
      w3(3.35 + t * 0.15, CAM_BITE, 0.3);
      bigText(t, 0.0, 'Ton chien mord *le livreur*…', 230, 92);
      bigText(t, 0.6, '*TA FAUTE* ?', 520, 140, '#ef4444');
      if (t > 1.3) alpha(seg(t, 1.3, 1.5), () => { ctx.fillStyle = '#facc15'; rr(150, 1160, 780, 110, 30); ctx.fill(); rich('Un détail va *tout changer*…', 540, 1188, 740, 52, { stroke: false, fill: '#111', hl: '#b91c1c' }); });
    } },
  { d: 3.9, caps: [[0, 3.9, 'Le livreur arrive avec *ton colis*.']], sfx: [[3.0, 'pop']], draw(t) {
      const s = lerp(0, 1.7, t / 3.9), lx = s < 1.6 ? lerp(-7, 0, s / 1.6) : 0;
      w3(s, s < 1.6 ? [lx + 1.2, 1.9, 6.8, lx, 1.2, 1.9] : [1.2, 1.9, 6.8, 0, 1.1, 0.5]);
    } },
  { d: 3.5, shake: [2.8], caps: [[0, 2.8, 'Ton chien *fonce* sur lui…'], [2.8, 3.5, '*IL MORD* !']], sfx: [[1.0, 'pop'], [1.6, 'pop'], [2.8, 'boom']], draw(t) {
      const k = t / 3.5; w3(lerp(1.7, 3.6, k), camL([3.2, 2.4, -6.5, 0.5, 1, -2.5], CAM_BITE, eInOut(k)));
    } },
  { d: 3.0, caps: [[0, 3, 'Il *porte plainte* contre toi.']], sfx: [[0, 'siren', 3], [0.9, 'pop']], draw(t) {
      w3(lerp(4.2, 5.4, t / 3), [-5.2, 3.0, -3.4, 0.2, 0.7, -2.0]);
      badge(t, 0.8, 300, '📝 PLAINTE DÉPOSÉE', '#1e3a8a');
    } },
  { d: 2.5, sfx: [[0, 'boom'], [0.8, 'pop'], [1.1, 'pop']], draw(t) {
      w3(5.4, [-5.2, 3.0, -3.4, 0.2, 0.7, -2.0], 0.75);
      bigText(t, 0, 'Il est entré chez toi… *ta faute* ?', 260, 92, '#ef4444');
      const pulse = 1 + 0.07 * Math.sin(T * 10);
      pop(seg(t, 0.7, 0.95), 290, 900, () => pill(290, 900, 'OUI', '#16a34a', pulse));
      pop(seg(t, 0.9, 1.15), 790, 900, () => pill(790, 900, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.2, 1.4), () => rich('Réponds en commentaire 👇', 540, 1250, 900, 56));
    } },
  { d: 4.0, caps: [[0, 4, 'On rembobine… regarde *le portail*.']], sfx: [[0, 'rewind', 2.4], [2.8, 'boom']], draw(t) {
      const c = [2.2, 2.3, 6.0, -0.2, 0.9, 0];
      w3(t < 2.4 ? lerp(5.4, 1.75, eInOut(t / 2.4)) : 1.75, c);
      ctx.fillStyle = 'rgba(30,58,138,.25)'; ctx.fillRect(0, 0, W, H);
      if (t < 2.4) for (let i = 0; i < 6; i++) { const y = (T * 1400 + i * 330) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, y, W, 18 + (i % 3) * 10); }
      ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (t < 2.4 || Math.floor(T * 2) % 2) ctx.fillText(t < 2.4 ? '◀◀ REMBOBINAGE' : 'II PAUSE · 10:42', 60, 190);
      if (t > 2.8) { const p = eOut(seg(t, 2.8, 3.2)), [gx, gy] = R3.project(-1.2, 0.7, 1.2), [px, py] = R3.project(1.25, 0.9, 0);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.ellipse(gx, gy, 150 * p + 1, 190 * p + 1, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(px, py, 90 * p + 1, 130 * p + 1, 0, 0, Math.PI * 2); ctx.stroke(); }
    } },
  { d: 4.5, shake: [2.2], caps: [[0, 2.2, 'Le portail était *OUVERT*…'], [2.2, 4.5, '…et *aucun panneau* « chien ».']], sfx: [[0.1, 'boom'], [2.2, 'boom']], draw(t) {
      const k = eInOut(t / 4.5); w3(0.2, camL([2.6, 1.7, 5.2, -0.4, 0.7, 0], [2.0, 1.4, 3.0, 0.6, 0.8, 0], k));
      badge(t, 0.3, 250, '🚪 PORTAIL OUVERT', '#dc2626');
      badge(t, 2.4, 420, '🚫 AUCUN PANNEAU', '#dc2626');
    } },
  { d: 6, shake: [2.6], caps: [[0, 6, 'Le chien est à toi : *tu es responsable*.']], sfx: [[0.1, 'whoosh'], [2.6, 'boom']], draw(t) {
      w3(5.4, [-5.2, 3.0, -3.4, 0.2, 0.7, -2.0], 0.55);
      const red = '#b91c1c';
      card({ y: 200, h: 800, color: red, code: 'CODE CIVIL', art: 'Art. 1243', p: seg(t, 0, 0.5), body: (x, y, w) => {
        const yy = rich('Le propriétaire d\'un animal est *responsable* du dommage qu\'il a causé.', x, y, w, 50, lawTxt(red));
        alpha(seg(t, 2.6, 2.9), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('Même s\'il s\'est *échappé*.', x, yy + 60, w, 50, lawTxt(red)); });
      } });
    } },
  { d: 3.5, caps: [[0, 3.5, 'Et *tu paies tout*.']], sfx: [[0.2, 'cash'], [1.0, 'cash'], [1.8, 'cash']], draw(t) {
      w3(5.4, [1.8, 1.4, 1.2, 0, 0.5, -1.4], 0.6);
      ['Soins', 'Arrêt de travail', 'Colis abîmé'].forEach((s, i) => { if (t > 0.2 + i * 0.8) pop(seg(t, 0.2 + i * 0.8, 0.4 + i * 0.8), 540, 420 + i * 220, () => { ctx.fillStyle = '#fff'; rr(190, 350 + i * 220, 700, 150, 30); ctx.fill(); rich(s + ' : *€€€*', 540, 395 + i * 220, 660, 60, { stroke: false, fill: '#111', hl: '#16a34a' }); }); });
    } },
  { d: 5.0, shake: [2.0], caps: [[2.0, 5, 'Ton chien, *ta responsabilité*.']], sfx: [[0, 'rewind', 1.9], [2.0, 'boom']], draw(t) {
      w3(5.4 + t * 0.05, camL([-1.5, 2.0, -2.2, -0.6, 1.9, -5.5], [-1.1, 2.1, -3.2, -0.6, 2.0, -5.5], t / 5), 0.25);
      if (t < 2) { const n = Math.floor(t * 3) % 3 + 1; rich('La réponse est' + '.'.repeat(n), 540, 330, 1000, 90); }
      else pop(seg(t, 2, 2.25), 540, 420, () => pill(540, 420, 'OUI', '#dc2626', 1.5, 520));
    } },
  { d: 1.5, sfx: [[0, 'pop']], draw(t) {
      w3(3.5, CAM_BITE, 0.4);
      bigText(t, 0, 'T\'aurais dit *quoi* ?', 600, 96);
    } },
];
