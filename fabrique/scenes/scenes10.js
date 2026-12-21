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
const SC = [
  hookScene(() => fireNight(3.6), 'Ton *pétard* du 31 blesse ton *voisin*…', 'C\'est *TA* faute ?'),
  { d: 5.5, caps: [[0, 2.6, '31 décembre, *minuit*…'], [2.6, 5.5, '…tu allumes un *mortier* d\'artifice.']], sfx: [[3.5, 'pop']], draw(t) { fireNight(lerp(0, 1.15, seg(t, 0, 5.5))); } },
  { d: 5.5, caps: [[0, 2.6, 'La fusée part *de travers*…'], [2.6, 5.5, '…et touche ton voisin *au visage*.']], sfx: [[0.3, 'whoosh'], [2.6, 'boom']], draw(t) { fireNight(lerp(1.2, 4, seg(t, 0, 5.5))); } },
  { d: 5, caps: [[0, 2.5, 'Il est blessé *à l\'œil*…'], [2.5, 5, '…et il *porte plainte*.']], sfx: [[0, 'siren', 5], [2.5, 'pop']], draw(t) {
      bgStreet(0, false); night(); poster(660, 980);
      P(NEIGH, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'sad', armR: 2.9, look: -1 });
      ctx.fillStyle = '#fff'; rr(735, 1035, 70, 50, 12); ctx.fill();
      P(POLICE, { x: 980, y: 1520, s: 0.8, flip: true, mood: 'neutral', look: -1 });
      P(YOU, { x: 260, y: 1500, s: 0.85, mood: 'worried', sweat: true, look: 1 });
      badge(t, 0.2, 260, '🚑 Urgences : œil touché', '#dc2626'); badge(t, 2.5, 440, '📝 PLAINTE DÉPOSÉE', '#1e3a8a');
      policeLights(0.16);
    } },
  questionScene('C\'était un *accident*… tu risques quelque chose ?'),
  rewindScene(fireNight, 4, 0.9, '23:59', [[660, 980, 150, 170], [430, 1450, 110, 110]], 'On rembobine… regarde *le mur*.'),
  { d: 5.5, caps: [[0, 2.7, 'Pétards *interdits* ce soir-là…'], [2.7, 5.5, '…et ton tube visait *les immeubles*.']], sfx: [[0.1, 'pop'], [2.7, 'boom']], draw(t) {
      bgDark('#1e293b', '#020617');
      pop(seg(t, 0, 0.35), 540, 700, () => poster(540, 720, 2.3));
      if (t > 2.7) { alpha(seg(t, 2.7, 3.0), () => { ctx.fillStyle = 'rgba(2,6,23,.75)'; ctx.fillRect(0, 0, W, H); mortar(540, 1250, 0.55); ctx.setLineDash([24, 18]); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(600, 1150); ctx.lineTo(900, 780); ctx.stroke(); ctx.setLineDash([]); });
        badge(t, 3.2, 250, 'TIR VERS LES FENÊTRES', '#dc2626'); }
    } },
  lawScene({ cap: 'Une imprudence peut coûter *très cher*.', code: 'CODE PÉNAL', art: 'Art. 222-19', color: '#b91c1c', cast: 'judge', boom: true, d: 6.5, boxAt: 3,
    text: 'Blesser par *imprudence* (plus de 3\u00a0mois d\'ITT) : *2\u00a0ans* et *30\u00a0000\u00a0€*.', box: 'Interdiction ignorée : *3\u00a0ans* et *45\u00a0000\u00a0€*.' }),
  lawScene({ cap: 'Et c\'est *toi* qui paies.', code: 'CODE CIVIL', art: 'Art. 1240', color: '#1d4ed8',
    text: 'Celui qui cause un *dommage* à autrui doit le *réparer*.', box: 'Soins, opération, salaire perdu : *tout est pour toi*.' }),
  lawScene({ cap: 'Les bons réflexes du *31*.', code: 'AVANT DE TIRER', art: 'Les règles', color: '#15803d', cast: 'police',
    list: ['1. Lis l\'*arrêté* de ta préfecture', '2. Certains artifices : *interdits aux mineurs*', '3. Jamais vers *les gens* ni les fenêtres', '4. Tube *bien droit* et calé'] }),
  verdictScene('OUI', 'Pas un accident : une *imprudence*.', '⚖️ Vérifie l\'arrêté de ta ville', '#15803d',
    [[0, 2.5, 'Verdict : *OUI*, tu es responsable.'], [2.5, 5, 'Ce n\'était pas un *accident*.']]),
  outroScene(),
];
