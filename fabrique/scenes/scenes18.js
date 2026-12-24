// ---------- Tu fuis un contrôle de police à scooter (format énergique 40 s) ----------
// t de 0 à 4 : le policier fait signe (0-1.4), tu accélères et tu passes (1.4-2.6), la voiture de police te poursuit (2.6+)
function flee(t) {
  const sp = t < 1.4 ? 0.4 : lerp(0.4, 1.6, clamp((t - 1.4) / 0.8));
  bgStreet(T * ROADSPEED * sp, false);
  const px = t < 1.4 ? 860 : 860 - (t - 1.4) * ROADSPEED * sp;
  if (px > -200) P(POLICE, { x: px, y: 1500, s: 0.8, flip: true, mood: t < 1.4 ? 'neutral' : 'angry', armR: 2.8, talk: t > 1.2, look: -1 });
  const sx = 420, sy = 1580, bob = Math.sin(T * 30) * 3;
  P(PAL, { x: sx - 150, y: sy - 40 + bob, s: 0.62, mood: t > 1.4 ? 'shocked' : 'happy', armL: 0.4, armR: 1.2, look: 1 });
  scooter(sx, sy + bob, 0.85, true, { mood: t > 1.4 ? 'evil' : 'neutral' });
  if (t > 2.6) { const cx = lerp(-500, -120, eOut(clamp((t - 2.6) / 1.2))); car(cx, 1600, 0.7, '#1e3a8a', { driver: POLICE });
    ctx.fillStyle = '#fff'; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('POLICE', cx, 1505); policeLights(0.14); }
  speedo(900, 380, 130, t < 1.4 ? 30 : lerp(30, 95, clamp((t - 1.4) / 1.5)));
}
function bigText(t, t0, txt, y, size, hl) { if (t > t0) pop(seg(t, t0, t0 + 0.18), 540, y + size / 2, () => rich(txt, 540, y, 1000, size, { hl: hl || '#facc15' })); }

const SC = [
  { d: 2.6, shake: [0.05], sfx: [[0, 'boom'], [0, 'siren', 2.6]], draw(t) {
      flee(3.3); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, W, H);
      bigText(t, 0.0, 'Tu *fuis* un contrôle de police…', 240, 90);
      bigText(t, 0.6, '*PRISON* ?', 560, 140, '#ef4444');
      if (t > 1.3) alpha(seg(t, 1.3, 1.5), () => { ctx.fillStyle = '#facc15'; rr(150, 1060, 780, 110, 30); ctx.fill(); rich('Un détail va *tout changer*…', 540, 1088, 740, 52, { stroke: false, fill: '#111', hl: '#b91c1c' }); });
    } },
  { d: 3.9, caps: [[0, 3.9, 'Contrôle de police : *on te fait signe*.']], sfx: [[0, 'scoot', 3.9], [1.5, 'click']], draw(t) {
      flee(lerp(0, 1.35, t / 3.9));
      if (t > 1.2) bubble(140, 620, 600, 'STOP ! Contrôle !', 60, 860, 1100, seg(t, 1.2, 1.5), { color: '#1e3a8a' });
    } },
  { d: 3.5, shake: [0.6], caps: [[0, 1.6, 'Tu *accélères*…'], [1.6, 3.5, '…et tu prends *la fuite* !']], sfx: [[0, 'scoot', 3.5], [0.6, 'boom'], [1.8, 'siren', 1.7]], draw(t) { flee(lerp(1.4, 3.8, t / 3.5)); } },
  { d: 3.0, caps: [[0, 3, 'La police *te rattrape*.']], sfx: [[0, 'brake'], [0.8, 'boom']], draw(t) {
      bgStreet(0, false);
      P(PAL, { x: 270, y: 1520, s: 0.62, mood: 'worried', look: 1 }); scooter(420, 1580, 0.85, true, { mood: 'shocked' });
      car(880, 1600, 0.7, '#1e3a8a', { flip: true }); P(POLICE, { x: 700, y: 1520, s: 0.85, flip: true, mood: 'angry', armR: 1.5, look: -1 });
      badge(t, 0.8, 300, '🚔 INTERPELLÉ', '#1e3a8a'); policeLights(0.16);
    } },
  { d: 2.5, sfx: [[0, 'boom'], [0.8, 'pop'], [1.1, 'pop']], draw(t) {
      bgDark();
      bigText(t, 0, 'C\'était juste un contrôle… *tu risques quoi* ?', 240, 84, '#ef4444');
      const pulse = 1 + 0.07 * Math.sin(T * 10);
      pop(seg(t, 0.7, 0.95), 540, 800, () => pill(540, 800, 'AMENDE', '#16a34a', pulse, 520));
      pop(seg(t, 0.9, 1.15), 540, 1020, () => pill(540, 1020, 'PRISON', '#dc2626', pulse, 520));
      alpha(seg(t, 1.2, 1.4), () => rich('Réponds en commentaire 👇', 540, 1200, 900, 56));
    } },
  Object.assign(rewindScene(flee, 3.8, 1.0, '17:32', [[270, 1150, 130, 150]], 'On rembobine… regarde *ton passager*.'), { d: 4.0 }),
  { d: 4.5, shake: [2.2], caps: [[0, 2.2, 'Ton passager a *15 ans*…'], [2.2, 4.5, '…et il n\'a *pas de casque*.']], sfx: [[0.1, 'boom'], [2.2, 'boom']], draw(t) {
      flee(1.0); ctx.fillStyle = 'rgba(2,6,23,.55)'; ctx.fillRect(0, 0, W, H);
      badge(t, 0.2, 620, '🧒 MINEUR : 15 ANS', '#dc2626');
      badge(t, 2.3, 790, '⛑️ SANS CASQUE', '#dc2626');
    } },
  Object.assign(lawScene({ cap: 'Fuir un contrôle : c\'est un *délit*.', code: 'CODE DE LA ROUTE', art: 'Art. L233-1', color: '#b91c1c', cast: 'judge', boom: true, d: 6, boxAt: 2.6,
    text: 'Refuser de s\'arrêter quand la police l\'ordonne : *2\u00a0ans* de prison et *15\u00a0000\u00a0€*.', box: 'En mettant quelqu\'un *en danger* : jusqu\'à *5\u00a0ans* (art. L233-1-1).' }), { shake: [2.6] }),
  { d: 3.5, caps: [[0, 3.5, 'Et ce n\'est pas *tout*.']], sfx: [[0.2, 'pop'], [1.0, 'pop'], [1.8, 'pop']], draw(t) {
      bgDark('#3b0a0a', '#050505');
      ['Permis suspendu', 'Scooter confisquable', 'Amende pour le casque'].forEach((s, i) => { if (t > 0.2 + i * 0.8) pop(seg(t, 0.2 + i * 0.8, 0.4 + i * 0.8), 540, 420 + i * 220, () => { ctx.fillStyle = '#fff'; rr(150, 350 + i * 220, 780, 150, 30); ctx.fill(); rich(s, 540, 395 + i * 220, 740, 58, { stroke: false, fill: '#111', hl: '#b91c1c' }); }); });
    } },
  { d: 5.0, shake: [2.0], caps: [[2.0, 5, 'Un contrôle, ça ne se *fuit* pas.']], sfx: [[0, 'rewind', 1.9], [2.0, 'boom']], draw(t) {
      bgCourt(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, W, 900);
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: t > 2 ? 'shocked' : 'worried', sweat: true });
      P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: t > 2 ? 2.6 : 1.2 });
      if (t < 2) { const n = Math.floor(t * 3) % 3 + 1; rich('La réponse est' + '.'.repeat(n), 540, 330, 1000, 90); }
      else pop(seg(t, 2, 2.25), 540, 420, () => pill(540, 420, 'PRISON', '#dc2626', 1.4, 560));
    } },
  { d: 1.5, sfx: [[0, 'pop']], draw(t) {
      flee(3.3); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
      bigText(t, 0, 'Tu te serais *arrêté* ?', 600, 92);
    } },
];
