// ---------- soirée cocaïne ----------
const PAL = { skin: '#f1c27d', shirt: '#ea580c', pants: '#1f2937', hair: '#facc15', style: 'spiky' };
function sachet(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(-28, -40, 56, 70, 8); ctx.fill();
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ef4444'; ctx.fillRect(-28, -40, 56, 8);
  ctx.restore();
}
function clockBox(x, y, txt, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#111827'; rr(-110, -55, 220, 110, 18); ctx.fill();
  ctx.fillStyle = '#4ade80'; ctx.font = `900 72px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4);
  ctx.restore();
}
const hhmm = m => '0' + Math.floor(m / 60) + ':' + String(Math.floor(m % 60)).padStart(2, '0');
function disco() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cols = ['rgba(236,72,153,.22)', 'rgba(59,130,246,.22)', 'rgba(34,197,94,.2)'];
  for (let i = 0; i < 3; i++) { const a = T * 1.3 + i * 2.1, x = 540 + Math.cos(a) * 380, y = 700 + Math.sin(a * 1.4) * 300; const g = ctx.createRadialGradient(x, y, 10, x, y, 420); g.addColorStop(0, cols[i]); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
// la soirée : t de 0 à 4 (malaise à 3.0, horloge 00:58 → 01:14)
function party(t) {
  bgLiving(); ctx.fillStyle = 'rgba(30,27,75,.45)'; ctx.fillRect(0, 0, W, H);
  clockBox(630, 330, hhmm(58 + t * 4));
  ctx.fillStyle = '#78350f'; rr(450, 1390, 180, 24, 8); ctx.fill(); ctx.fillRect(465, 1410, 14, 60); ctx.fillRect(601, 1410, 14, 60);
  sachet(540, 1380, 0.9);
  const hit = 3.0, fall = eOut(seg(t, hit, hit + 0.5)), dance = t < hit;
  ctx.save(); ctx.translate(760, 1500); ctx.rotate(fall * 1.5); ctx.translate(-760, -1500);
  P(PAL, { x: 760, y: 1500, s: 0.85, flip: true, mood: t < 2.4 ? 'happy' : 'worried', armR: dance ? 2.5 + Math.sin(T * 7) * 0.3 : 0.4, armL: dance ? 2.5 + Math.cos(T * 7) * 0.3 : 0.3, bob: dance ? Math.abs(Math.sin(T * 7)) * -16 : 0, sweat: t > 2.4 && t < hit, look: -1 });
  ctx.restore();
  P(YOU, { x: 280, y: 1500, s: 0.85, mood: t < hit + 0.3 ? 'happy' : 'shocked', armR: t < hit ? 2.5 + Math.sin(T * 7 + 1) * 0.3 : 1.2, armL: t < hit ? 2.4 : 0.2, bob: t < hit ? Math.abs(Math.sin(T * 7 + 1)) * -16 : 0, look: 1, sweat: t > hit + 0.3 });
  if (t < hit) { disco(); ctx.fillStyle = '#fff'; ctx.font = `900 70px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('♪', 200 + (T * 90) % 300, 860 - (T * 120) % 200); ctx.fillText('♫', 900 - (T * 70) % 260, 900 - (T * 100) % 220); }
}
function phoneChat(x, y, s, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#111'; rr(-220, -420, 440, 840, 50); ctx.fill();
  ctx.fillStyle = '#f8fafc'; rr(-200, -400, 400, 800, 36); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-200, -350, 400, 90);
  ctx.fillStyle = '#111'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Vendeur 🚫', 0, -305);
  ctx.fillStyle = '#6b7280'; ctx.font = `700 26px ${FONT}`; ctx.fillText('Samedi · 21:32', 0, -220);
  if (p > 0) { ctx.globalAlpha = clamp(p); ctx.fillStyle = '#2563eb'; rr(-150, -170, 330, 150, 30); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('J\'en prends', -125, -122); ctx.fillText('pour nous 2 🤫', -125, -72); ctx.globalAlpha = 1; }
  ctx.restore();
}

const SC = [
  { // 0 — HOOK
    d: 3.5, sfx: [[0, 'boom']],
    draw(t) {
      party(3.8); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H);
      const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
      pop(seg(t, 0.05, 0.4), 540, 380, () => rich('Ton pote *meurt* après une soirée *cocaïne*…', 540 + sh, 250, 980, 84, { hl: '#facc15' }));
      pop(seg(t, 0.8, 1.1), 540, 760, () => rich('Et *toi*, tu risques *QUOI* ?', 540, 700, 1000, 96, { hl: '#ef4444' }));
    }
  },
  { // 1 — la soirée
    d: 5.5, caps: [[0, 2.6, 'Soirée chez un ami…'], [2.6, 5.5, '…c\'est *toi* qui as ramené la *cocaïne*.']],
    sfx: [[2.6, 'pop']],
    draw(t) {
      party(lerp(0, 1.6, seg(t, 0, 5.5)));
      if (t > 2.6) { const p = eOut(seg(t, 2.6, 3.0)); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(540, 1370, 80 * p + 1, 0, Math.PI * 2); ctx.stroke(); }
    }
  },
  { // 2 — le malaise
    d: 5.5, caps: [[0, 2.8, 'Vers 1\u00a0h, ton pote fait un *malaise*…'], [2.8, 5.5, '…il ne se *réveille* pas.']],
    sfx: [[3.1, 'boom']],
    draw(t) { party(lerp(1.8, 4, seg(t, 0, 5.5))); }
  },
  { // 3 — secours et police
    d: 5, caps: [[0, 2.4, 'Les *secours* arrivent, puis la *police*…'], [2.4, 5, '…une *enquête* est ouverte sur sa mort.']],
    sfx: [[0, 'siren', 5]],
    draw(t) {
      party(4);
      P(POLICE, { x: 980, y: 1520, s: 0.8, flip: true, mood: 'neutral', look: -1 });
      pop(seg(t, 0.2, 0.5), 540, 330, () => { ctx.fillStyle = '#fff'; rr(300, 260, 480, 130, 40); ctx.fill(); rich('🚑 SAMU', 540, 290, 460, 62, { fill: '#dc2626', stroke: false }); });
      if (t > 2.4) pop(seg(t, 2.4, 2.7), 540, 520, () => { ctx.fillStyle = '#1e3a8a'; rr(240, 450, 600, 130, 40); ctx.fill(); rich('🔎 ENQUÊTE', 540, 480, 560, 62); });
      policeLights(0.2);
    }
  },
  { // 4 — question
    d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']],
    draw(t) {
      bgDark();
      pop(seg(t, 0, 0.3), 540, 330, () => rich('Tu as juste *partagé*… tu risques quelque chose ?', 540, 220, 1000, 80, { hl: '#ef4444' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.4, 1.7), 290, 800, () => pill(290, 800, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.5, 1.8), 790, 800, () => pill(790, 800, 'NON', '#dc2626', pulse));
      P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'worried', sweat: true });
      alpha(seg(t, 2.2, 2.5), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
    }
  },
  { // 5 — ON REMBOBINE
    d: 5, caps: [[0, 5, 'On rembobine… regarde *l\'heure*.']],
    sfx: [[0, 'rewind', 2.6], [3.0, 'boom']],
    draw(t) {
      party(t < 2.6 ? lerp(4, 3.0, eInOut(seg(t, 0, 2.6))) : 3.0);
      ctx.fillStyle = 'rgba(30,58,138,.25)'; ctx.fillRect(0, 0, W, H);
      if (t < 2.6) for (let i = 0; i < 6; i++) { const y = (T * 1400 + i * 330) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, y, W, 18 + (i % 3) * 10); }
      ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (t < 2.6 || Math.floor(T * 2) % 2) ctx.fillText(t < 2.6 ? '◀◀ REMBOBINAGE' : 'II PAUSE · 01:10', 60, 190);
      if (t > 3.0) {
        const p = eOut(seg(t, 3.0, 3.4));
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.ellipse(630, 330, 170 * p + 1, 100 * p + 1, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
  },
  { // 6 — le détail
    d: 5.5, caps: [[0, 2.7, 'Ton message : « *pour nous 2* »…'], [2.7, 5.5, '…et *40 min* avant d\'appeler les secours.']],
    sfx: [[0.1, 'pop'], [2.7, 'boom']],
    draw(t) {
      bgDark('#1e293b', '#020617');
      if (t < 2.7) phoneChat(540, 880, 1.15, seg(t, 0.3, 0.7));
      else {
        pop(seg(t, 2.7, 3.0), 540, 600, () => { rich('Malaise', 540, 420, 600, 56, { fill: '#cbd5e1' }); clockBox(540, 600, '01:10', 1.6); });
        alpha(seg(t, 3.1, 3.3), () => rich('⬇', 540, 760, 200, 90));
        pop(seg(t, 3.3, 3.6), 540, 1000, () => { rich('Appel au 15', 540, 860, 600, 56, { fill: '#cbd5e1' }); clockBox(540, 1040, '01:50', 1.6); });
        if (t > 3.9) pop(seg(t, 3.9, 4.2), 540, 1300, () => { ctx.fillStyle = '#dc2626'; rr(240, 1230, 600, 140, 40); ctx.fill(); rich('40 MIN PERDUES', 540, 1265, 560, 64); });
      }
    }
  },
  { // 7 — l'enquête
    d: 6, caps: [[0, 6, 'L\'enquête *remonte tout*.']],
    sfx: [[0.1, 'whoosh'], [1.0, 'pop'], [2.0, 'pop'], [3.0, 'pop'], [4.0, 'pop']],
    draw(t) {
      bgCourt();
      P(POLICE, { x: 540, y: 1480, s: 0.7, mood: 'neutral' });
      const blue = '#1d4ed8';
      card({
        y: 200, h: 800, color: blue, code: 'L\'ENQUÊTE', art: 'Ce qu\'ils analysent', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          ['🩺 L\'*autopsie*', '🧪 Les *analyses* toxicologiques', '📱 Ton *téléphone*', '🗣️ Les *témoins* de la soirée'].forEach((s, i) =>
            alpha(seg(t, 1 + i, 1.3 + i), () => rich(s, x, y + i * 125, w, 50, lawTxt(blue))));
        }
      });
    }
  },
  { // 8 — acheter / partager
    d: 6.5, caps: [[0, 6.5, 'Même *gratuit*, partager c\'est *céder*.']],
    sfx: [[0.1, 'whoosh'], [3, 'boom']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 260, y: 1480, s: 0.7, mood: t > 3 ? 'shocked' : 'worried', sweat: t > 3, look: 1 });
      P(JUDGE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'angry', look: -1 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 222-37', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('*Acheter* de la drogue : jusqu\'à *10\u00a0ans* de prison.', x, y, w, 50, lawTxt(red));
          alpha(seg(t, 3, 3.3), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('La *partager* (art.\u00a0222-39) : jusqu\'à *5\u00a0ans*.', x, yy + 60, w, 50, lawTxt(red)); });
        }
      });
    }
  },
  { // 9 — sa mort
    d: 6, caps: [[0, 6, 'Sa mort peut t\'être *reprochée*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'boom']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: t > 2.8 ? 'shocked' : 'sad', sweat: t > 2.8 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 221-6', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('*Homicide involontaire* : *3\u00a0ans* de prison et *45\u00a0000\u00a0€* d\'amende.', x, y, w, 48, lawTxt(red));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('40\u00a0min sans appeler : *non-assistance* (art.\u00a0223-6).', x, yy + 60, w, 46, lawTxt(red)); });
        }
      });
    }
  },
  { // 10 — verdict
    d: 5, caps: [[0, 2.5, 'Verdict : *OUI*, tu risques gros.'], [2.5, 5, 'Malaise ? Appelle le *15* tout de suite.']],
    sfx: [[0, 'boom'], [2.5, 'pop']],
    draw(t) {
      bgCourt();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, 900);
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: 'sad' });
      P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: lerp(1.2, 2.6, Math.abs(Math.sin(T * 3))) });
      pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, 'OUI', '#dc2626', 1.15, 460); rich('« Juste partager », ça n\'existe pas.', 540, 500, 940, 60); });
      if (t > 2.5) pop(seg(t, 2.5, 2.8), 540, 720, () => { ctx.fillStyle = '#16a34a'; rr(190, 640, 700, 160, 40); ctx.fill(); rich('📞 Malaise = 15', 540, 680, 660, 66); });
    }
  },
  { // 11 — outro
    d: 3.5, sfx: [[0, 'whoosh'], [0.6, 'ding']],
    draw(t) {
      bgDark('#1e3a8a', '#020617');
      scalesIcon(540, 300, 1.3, '#facc15');
      pop(seg(t, 0, 0.3), 540, 560, () => rich('Tu le savais ?', 540, 500, 1000, 100));
      pop(seg(t, 0.5, 0.8), 540, 760, () => {
        const s = 1 + 0.05 * Math.sin(T * 7);
        ctx.save(); ctx.translate(540, 760); ctx.scale(s, s);
        ctx.fillStyle = '#dc2626'; rr(-330, -85, 660, 170, 85); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONNE-TOI', 0, 6);
        ctx.restore();
      });
      alpha(seg(t, 0.8, 1.1), () => rich('pour d\'autres histoires de *droit*', 540, 900, 900, 56));
      P(YOU, { x: 400, y: 1500, s: 0.65, mood: 'happy', armR: 2.6 + 0.3 * Math.sin(T * 8) });
      P(JUDGE, { x: 700, y: 1500, s: 0.62, flip: true, mood: 'smug' });
      alpha(seg(t, 1, 1.3), () => rich('Besoin d\'aide : Drogues Info Service 0\u00a0800\u00a023\u00a013\u00a013 (gratuit)', 540, 1580, 960, 34, { fill: '#e2e8f0', stroke: false }));
      alpha(seg(t, 1, 1.3), () => rich('Contenu informatif, pas un conseil juridique.', 540, 1680, 900, 30, { w: 700, fill: '#cbd5e1', stroke: false }));
    }
  },
];
