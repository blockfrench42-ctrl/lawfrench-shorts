// ---------- mort de froid ----------
function snowfall(k = 1) {
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 70 * k; i++) {
    const x = ((i * 157) % W + Math.sin(T * 1.5 + i) * 25 + W) % W, y = (T * (90 + (i % 5) * 25) + i * 97) % H;
    circle(x, y, 4 + (i % 3) * 2);
  }
}
function snowGround() {
  const g = ctx.createLinearGradient(0, 1380, 0, H); g.addColorStop(0, '#f8fafc'); g.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = g; ctx.fillRect(0, 1380, W, H - 1380);
}
function thermo(x, y, s = 1, label = '-8°C') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#fff'; rr(-40, -190, 80, 260, 30); ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#e5e7eb'; rr(-10, -170, 20, 200, 10); ctx.fill();
  ctx.fillStyle = '#2563eb'; rr(-10, -20, 20, 50, 10); ctx.fill(); circle(0, 40, 22);
  ctx.fillStyle = '#1e3a8a'; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(label, 0, 80);
  ctx.restore();
}
// dehors, la nuit : t de 0 à 6 (porte ouverte, il sort, porte fermée, il s'effondre, tu regardes par la fenêtre)
function outside(t) {
  bgDoor(t < 2.4 ? 1 : 1 - seg(t, 2.4, 2.7));
  snowGround(); night(); snowfall(1);
  thermo(170, 900, 0.9);
  if (t > 4.3) { // ton visage à la fenêtre
    ctx.fillStyle = YOU.skin; circle(915, 800, 55);
    ctx.fillStyle = YOU.hair; ctx.beginPath(); ctx.ellipse(915, 780, 58, 36, 0, Math.PI, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = '#111'; circle(895, 805, 7); circle(935, 805, 7);
  }
  const fall = eOut(seg(t, 3.8, 4.3));
  const dx = t < 3.8 ? lerp(560, 960, eOut(seg(t, 0.6, 3.6))) + Math.sin(T * 6) * 14 : 960;
  ctx.save(); ctx.translate(dx, 1500); ctx.rotate(-fall * 1.5); ctx.translate(-dx, -1500);
  P(DRUNK, { x: dx, y: 1500, s: 0.8, walk: t < 3.6 ? t * 7 : null, mood: t < 3.8 ? 'sad' : 'shocked', armR: 0.5, armL: 0.4 });
  ctx.restore();
  if (t < 2.5) P(YOU, { x: 480, y: 1500, s: 0.85, armR: t > 0.3 && t < 1.2 ? 1.6 : 0.2, mood: 'angry', look: 1 });
  if (t > 2.6 && t < 3.4) pop(seg(t, 2.6, 2.8), 540, 560, () => rich('CLAC !', 540, 520, 600, 90, { fill: '#facc15' }));
}

const SC = [
  { // 0 — HOOK
    d: 3.5, sfx: [[0, 'boom']],
    draw(t) {
      outside(5); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, W, H);
      const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
      pop(seg(t, 0.05, 0.4), 540, 380, () => rich('Tu *mets dehors* un homme ivre… on le retrouve *mort*.', 540 + sh, 250, 980, 80, { hl: '#facc15' }));
      pop(seg(t, 0.7, 1.0), 540, 680, () => rich('*PRISON* ?', 540, 640, 960, 120, { hl: '#ef4444' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.6, 1.9), 290, 1020, () => pill(290, 1020, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.8, 2.1), 790, 1020, () => pill(790, 1020, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.9, 2.2), () => rich('ou', 540, 975, 200, 80));
    }
  },
  { // 1 — l'invité ivre
    d: 5.5, caps: [[0, 2.7, 'Un invité *ivre* refuse de partir…'], [2.7, 5.5, '…alors tu le *mets dehors*.']],
    sfx: [[2.7, 'pop']],
    draw(t) {
      bgLiving();
      const dr = P(DRUNK, { x: 720, y: 1470, s: 0.95, flip: true, armR: 2.6 + Math.sin(T * 5) * 0.2, mood: 'happy', talk: t < 2.7, bob: Math.sin(T * 6) * 8 });
      bottle(dr.R.x, dr.R.y, -0.3);
      const you = P(YOU, { x: 300, y: 1470, s: 0.95, armR: t > 2.7 ? 1.6 : 0.2, mood: t > 2.7 ? 'angry' : 'worried', talk: t > 2.9, look: 1 });
      if (t < 2.7) bubble(500, 380, 520, '♪ Encore un verre ! ♪', 54, dr.head.x, dr.head.y - 110, seg(t, 0.3, 0.6));
      else bubble(80, 380, 560, 'DEHORS ! Rentre chez toi !', 56, you.head.x, you.head.y - 110, seg(t, 2.7, 3.0), { color: '#b91c1c' });
    }
  },
  { // 2 — porte fermée
    d: 5.5, caps: [[0, 2.6, 'Tu fermes la porte…'], [2.6, 5.5, '…pour toi, *problème réglé*.']],
    sfx: [[2.6, 'boom']],
    draw(t) { outside(lerp(0, 3.3, seg(t, 0, 5.5))); }
  },
  { // 3 — le lendemain
    d: 5, caps: [[0, 2, 'Le lendemain matin…'], [2, 5, '…on le retrouve *mort de froid* devant chez toi.']],
    sfx: [[0, 'siren', 5]],
    draw(t) {
      bgDoor(); snowGround();
      ctx.fillStyle = '#f8fafc'; ell(760, 1450, 260, 60); ctx.fill(); ell(700, 1420, 160, 50); ctx.fill(); // amas de neige
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(460, 1330); ctx.lineTo(1080, 1300); ctx.stroke();
      ctx.fillStyle = '#111'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; for (let x = 520; x < 1060; x += 160) ctx.fillText('POLICE', x, 1316 - (x - 460) * 0.05);
      P(POLICE, { x: 920, y: 1520, s: 0.85, flip: true, mood: 'sad', look: -1 });
      P(YOU, { x: 270, y: 1520, s: 0.85, mood: t > 2 ? 'shocked' : 'worried', sweat: t > 2, look: 1 });
      snowfall(0.4);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = Math.floor(T * 4) % 2 ? 'rgba(37,99,235,.18)' : 'rgba(220,38,38,.14)'; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  },
  { // 4 — question
    d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']],
    draw(t) {
      bgDark();
      pop(seg(t, 0, 0.3), 540, 330, () => rich('C\'EST *TA* FAUTE ?', 540, 280, 1000, 100, { hl: '#ef4444' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.4, 1.7), 290, 800, () => pill(290, 800, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.5, 1.8), 790, 800, () => pill(790, 800, 'NON', '#dc2626', pulse));
      P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'worried', sweat: true });
      alpha(seg(t, 2.2, 2.5), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
    }
  },
  { // 5 — ON REMBOBINE
    d: 5, caps: [[0, 5, 'On rembobine… ce que tu *n\'as pas* raconté.']],
    sfx: [[0, 'rewind', 2.6], [3.0, 'boom']],
    draw(t) {
      outside(t < 2.6 ? lerp(6, 4.8, eInOut(seg(t, 0, 2.6))) : 4.8);
      ctx.fillStyle = 'rgba(30,58,138,.25)'; ctx.fillRect(0, 0, W, H);
      if (t < 2.6) for (let i = 0; i < 6; i++) { const y = (T * 1400 + i * 330) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, y, W, 18 + (i % 3) * 10); }
      ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (t < 2.6 || Math.floor(T * 2) % 2) ctx.fillText(t < 2.6 ? '◀◀ REMBOBINAGE' : 'II PAUSE · 23:47', 60, 190);
      if (t > 3.0) {
        const p = eOut(seg(t, 3.0, 3.4));
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.ellipse(170, 870, 90 * p + 1, 170 * p + 1, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(915, 800, 100 * p + 1, 0, Math.PI * 2); ctx.stroke();
      }
    }
  },
  { // 6 — le détail
    d: 5.5, caps: [[0, 2.7, 'Il faisait *−8\u00a0°C*…'], [2.7, 5.5, '…et tu l\'as *vu tomber* par la fenêtre.']],
    sfx: [[0.1, 'pop'], [2.7, 'boom']],
    draw(t) {
      bgDark('#1e293b', '#020617'); snowfall(0.6);
      pop(seg(t, 0, 0.35), 330, 900, () => thermo(330, 1000, 2.2));
      if (t > 2.7) pop(seg(t, 2.7, 3.0), 780, 760, () => {
        ctx.fillStyle = '#fff'; rr(600, 560, 360, 400, 14); ctx.fill(); ctx.fillStyle = '#1e3a8a'; ctx.fillRect(620, 580, 320, 360);
        ctx.fillStyle = '#fff'; ctx.fillRect(772, 580, 16, 360);
        ctx.fillStyle = YOU.skin; circle(780, 780, 90); ctx.fillStyle = YOU.hair; ctx.beginPath(); ctx.ellipse(780, 745, 94, 58, 0, Math.PI, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = '#111'; circle(748, 790, 11); circle(812, 790, 11);
        rich('👀', 780, 980, 300, 90, { stroke: false });
      });
    }
  },
  { // 7 — ton droit
    d: 6, caps: [[0, 6, 'Le mettre dehors ? *Ton droit.*']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: 'happy' });
      const blue = '#1d4ed8';
      card({
        y: 200, h: 780, color: blue, code: 'CODE CIVIL', art: 'Art. 544', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Le propriétaire dispose de son bien *comme il l\'entend*.', x, y, w, 50, lawTxt(blue));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#dbeafe'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('Chez toi, tu peux *faire sortir* qui tu veux.', x, yy + 60, w, 48, lawTxt(blue)); });
        }
      });
    }
  },
  { // 8 — non-assistance
    d: 6.5, caps: [[0, 6.5, 'Le laisser dans la neige ? *Non-assistance*.']],
    sfx: [[0.1, 'whoosh'], [3, 'boom']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 260, y: 1480, s: 0.7, mood: t > 3 ? 'shocked' : 'worried', sweat: t > 3, look: 1 });
      P(JUDGE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'angry', look: -1 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 223-6', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Ne pas secourir une personne *en péril*, alors que tu pouvais le faire *sans risque* :', x, y, w, 46, lawTxt(red));
          alpha(seg(t, 3, 3.3), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('*5\u00a0ans* de prison et *75\u00a0000\u00a0€* d\'amende.', x, yy + 60, w, 50, lawTxt(red)); });
        }
      });
    }
  },
  { // 9 — homicide involontaire
    d: 6, caps: [[0, 6, 'Et sa mort peut t\'être *reprochée*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: 'sad' });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 221-6', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Homicide involontaire : *3\u00a0ans* de prison et *45\u00a0000\u00a0€* d\'amende.', x, y, w, 50, lawTxt(red));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#fef3c7'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('Si ta *négligence* a contribué à sa mort.', x, yy + 60, w, 48, lawTxt(red)); });
        }
      });
    }
  },
  { // 10 — verdict
    d: 5, caps: [[0, 2.5, 'Verdict : *OUI*, tu risques la prison.'], [2.5, 5, 'Un simple *appel aux secours* aurait suffi.']],
    sfx: [[0, 'boom'], [2.5, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: 'sad' });
      P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: lerp(1.2, 2.6, Math.abs(Math.sin(T * 3))) });
      pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, 'OUI', '#dc2626', 1.15, 460); rich('Le virer : oui. L\'abandonner : non.', 540, 500, 940, 62); });
      if (t > 2.5) pop(seg(t, 2.5, 2.8), 540, 720, () => { ctx.fillStyle = '#16a34a'; rr(240, 640, 600, 160, 40); ctx.fill(); rich('📞 15 ou 112', 540, 680, 560, 70); });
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
      alpha(seg(t, 1, 1.3), () => rich('Contenu informatif, pas un conseil juridique.', 540, 1580, 900, 32, { w: 700, fill: '#cbd5e1', stroke: false }));
    }
  },
];
