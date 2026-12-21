// ---------- pétard du 31 ----------
const NEIGH = { skin: '#e0ac69', shirt: '#0891b2', pants: '#1f2937', hair: '#3f2a1d', style: 'short', glasses: true };
function burst(x, y, r, col, k) {
  ctx.save(); ctx.globalAlpha = clamp(1 - k) ; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, r0 = r * k * 0.5, r1 = r * k; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore();
}
function skyShow() { for (let i = 0; i < 4; i++) { const per = 1.6, k = ((T + i * 0.4) % per) / per; burst(180 + i * 240, 200 + (i % 2) * 160, 160, ['#f472b6', '#facc15', '#60a5fa', '#4ade80'][i], k); } }
function poster(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#fff'; rr(-110, -130, 220, 260, 8); ctx.fill(); ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-110, -130, 220, 44);
  ctx.fillStyle = '#fff'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ARRÊTÉ PRÉFECTORAL', 0, -108, 200);
  ctx.fillStyle = '#111'; ctx.font = `800 24px ${FONT}`; ctx.fillText('Pétards et', 0, -50); ctx.fillText('feux d\'artifice', 0, -20);
  ctx.fillStyle = '#dc2626'; ctx.font = `900 34px ${FONT}`; ctx.fillText('INTERDITS', 0, 25);
  ctx.fillStyle = '#111'; ctx.font = `800 22px ${FONT}`; ctx.fillText('28 déc. → 2 janv.', 0, 80);
  ctx.restore();
}
function mortar(x, y, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#b91c1c'; rr(-26, -110, 52, 110, 8); ctx.fill(); ctx.fillStyle = '#fde047'; ctx.fillRect(-26, -80, 52, 14); ctx.restore(); }
// t de 0 à 4 : tu allumes (0-1.2), la fusée part de travers (1.2-2.2), le voisin est touché (2.2+)
function fireNight(t) {
  bgStreet(0, false); night(); skyShow();
  poster(660, 980);
  mortar(430, 1500, 0.55);
  const hit = 2.2;
  P(NEIGH, { x: 850, y: 1500, s: 0.85, flip: true, mood: t < hit ? 'happy' : 'shocked', armR: t > hit ? 2.9 : 0.2, armL: t > hit ? 2.7 : 0.2, look: -1, sweat: t > hit });
  const you = P(YOU, { x: 230, y: 1500, s: 0.85, armR: t < 1.3 ? 1.1 : 0.4, mood: t < hit ? 'happy' : 'shocked', look: 1 });
  if (t < 1.3) { lighter(you.R.x + 10, you.R.y); if (t > 0.6) { ctx.fillStyle = '#fde047'; circle(445 + Math.sin(T * 40) * 4, 1405, 10); } }
  if (t > 1.2 && t < hit) { const k = seg(t, 1.2, hit), rx = lerp(480, 830, k), ry = lerp(1400, 1120, k) - Math.sin(k * Math.PI) * 60;
    ctx.strokeStyle = 'rgba(253,224,71,.8)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(480, 1400); ctx.quadraticCurveTo(650, 1180, rx, ry); ctx.stroke(); ctx.fillStyle = '#fff'; circle(rx, ry, 14); }
  if (t > hit && t < hit + 1.2) { burst(830, 1110, 200, '#f97316', seg(t, hit, hit + 0.8)); pop(seg(t, hit, hit + 0.2), 620, 700, () => rich('BOUM !', 620, 650, 600, 120, { fill: '#facc15' })); }
}

// ---------- version courte et énergique (40 s) ----------
function bigText(t, t0, txt, y, size, hl) { if (t > t0) pop(seg(t, t0, t0 + 0.18), 540, y + size / 2, () => rich(txt, 540, y, 1000, size, { hl: hl || '#facc15' })); }
const SC = [
  { d: 2.6, shake: [0.05], sfx: [[0, 'boom']], draw(t) {   // accroche : on démarre sur l'impact
      fireNight(3.45); burst(830, 1110, 260, '#f97316', 0.35 + t * 0.25); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
      bigText(t, 0.0, 'Ton pétard blesse *ton voisin*…', 230, 92);
      bigText(t, 0.6, '*TA FAUTE* ?', 520, 140, '#ef4444');
      if (t > 1.3) alpha(seg(t, 1.3, 1.5), () => { ctx.fillStyle = '#facc15'; rr(150, 1160, 780, 110, 30); ctx.fill(); rich('Un détail va *tout changer*…', 540, 1188, 740, 52, { stroke: false, fill: '#111', hl: '#b91c1c' }); });
    } },
  { d: 3.9, caps: [[0, 3.9, '31 décembre, *minuit*.']], sfx: [[2.4, 'pop']], draw(t) { fireNight(lerp(0.2, 1.15, seg(t, 0, 3.9))); } },
  { d: 3.5, shake: [1.75], caps: [[0, 1.7, 'La fusée part *de travers*…'], [1.7, 3.5, '*EN PLEIN VISAGE* !']], sfx: [[0.1, 'whoosh'], [1.7, 'boom']], draw(t) { fireNight(lerp(1.2, 3.4, seg(t, 0, 3.5))); } },
  { d: 3.0, caps: [[0, 3, 'Il *porte plainte*.']], sfx: [[0, 'siren', 3], [0.9, 'pop']], draw(t) {
      bgStreet(0, false); night(); poster(660, 980);
      P(NEIGH, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'angry', armR: 2.9, look: -1, talk: true });
      ctx.fillStyle = '#fff'; rr(735, 1035, 70, 50, 12); ctx.fill();
      P(POLICE, { x: 980, y: 1520, s: 0.8, flip: true, mood: 'neutral', look: -1 });
      P(YOU, { x: 260, y: 1500, s: 0.85, mood: 'shocked', sweat: true, look: 1 });
      badge(t, 0.8, 300, '📝 PLAINTE DÉPOSÉE', '#1e3a8a'); policeLights(0.16);
    } },
  { d: 2.5, sfx: [[0, 'boom'], [0.8, 'pop'], [1.1, 'pop']], draw(t) {
      bgDark();
      bigText(t, 0, '*Accident*… ou *ta faute* ?', 300, 100, '#ef4444');
      const pulse = 1 + 0.07 * Math.sin(T * 10);
      pop(seg(t, 0.7, 0.95), 290, 900, () => pill(290, 900, 'OUI', '#16a34a', pulse));
      pop(seg(t, 0.9, 1.15), 790, 900, () => pill(790, 900, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.2, 1.4), () => rich('Réponds en commentaire 👇', 540, 1250, 900, 56));
    } },
  Object.assign(rewindScene(fireNight, 4, 0.9, '23:59', [[660, 980, 150, 170], [430, 1450, 110, 110]], 'On rembobine… regarde *le mur*.'), { d: 4.0 }),
  { d: 4.5, shake: [2.2], caps: [[0, 2.2, 'Pétards *INTERDITS* ce soir-là…'], [2.2, 4.5, '…et tu visais *les immeubles*.']], sfx: [[0.1, 'boom'], [2.2, 'boom']], draw(t) {
      bgDark('#1e293b', '#020617');
      pop(seg(t, 0, 0.25), 540, 700, () => poster(540, 720, 2.3));
      if (t > 2.2) { alpha(seg(t, 2.2, 2.4), () => { ctx.fillStyle = 'rgba(2,6,23,.75)'; ctx.fillRect(0, 0, W, H); mortar(540, 1250, 0.55); ctx.setLineDash([24, 18]); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(600, 1150); ctx.lineTo(900, 780); ctx.stroke(); ctx.setLineDash([]); });
        badge(t, 2.4, 250, 'TIR VERS LES FENÊTRES', '#dc2626'); }
    } },
  Object.assign(lawScene({ cap: 'Jusqu\'à *3 ans* de prison.', code: 'CODE PÉNAL', art: 'Art. 222-19', color: '#b91c1c', cast: 'judge', boom: true, d: 6, boxAt: 2.6,
    text: 'Blesser par *imprudence* (plus de 3\u00a0mois d\'ITT) : *2\u00a0ans* et *30\u00a0000\u00a0€*.', box: 'Interdiction ignorée : *3\u00a0ans* et *45\u00a0000\u00a0€*.' }), { shake: [2.6] }),
  { d: 3.5, caps: [[0, 3.5, 'Et *tu paies tout*.']], sfx: [[0.2, 'cash'], [1.0, 'cash'], [1.8, 'cash']], draw(t) {
      bgDark('#14532d', '#020617');
      ['Soins', 'Opération', 'Salaire perdu'].forEach((s, i) => { if (t > 0.2 + i * 0.8) pop(seg(t, 0.2 + i * 0.8, 0.4 + i * 0.8), 540, 420 + i * 220, () => { ctx.fillStyle = '#fff'; rr(190, 350 + i * 220, 700, 150, 30); ctx.fill(); rich(s + ' : *€€€*', 540, 395 + i * 220, 660, 62, { stroke: false, fill: '#111', hl: '#16a34a' }); }); });
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: 'sad', sweat: true });
    } },
  { d: 5.0, shake: [2.0], caps: [[2.0, 5, 'Ce n\'était *pas un accident*.']], sfx: [[0, 'rewind', 1.9], [2.0, 'boom']], draw(t) {
      bgCourt(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, W, 900);
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: t > 2 ? 'shocked' : 'worried', sweat: true });
      P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: t > 2 ? 2.6 : 1.2 });
      if (t < 2) { const n = Math.floor(t * 3) % 3 + 1; rich('La réponse est' + '.'.repeat(n), 540, 330, 1000, 90); }
      else pop(seg(t, 2, 2.25), 540, 420, () => pill(540, 420, 'OUI', '#dc2626', 1.5, 520));
    } },
  { d: 1.5, sfx: [[0, 'pop']], draw(t) {   // boucle : on revient sur l'image du début
      fireNight(3.45); burst(830, 1110, 260, '#f97316', 0.4); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
      bigText(t, 0, 'T\'aurais dit *quoi* ?', 600, 96);
    } },
];
