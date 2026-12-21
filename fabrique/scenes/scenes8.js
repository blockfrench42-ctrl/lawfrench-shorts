// ---------- coup de feu ----------
const RIVAL = { skin: '#e0ac69', shirt: '#7c3aed', pants: '#1f2937', hair: '#111111', style: 'beard', brow: '#0c0a09' };
function pistol(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#18181b'; rr(-10, -26, 110, 26, 6); ctx.fill();
  ctx.save(); ctx.translate(0, -4); ctx.rotate(0.25); rr(-8, 0, 32, 58, 8); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#3f3f46'; ctx.fillRect(0, -22, 90, 6);
  ctx.restore();
}
function flash(x, y, k) {
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#fde047';
  ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 30 : 80; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.fill();
  ctx.fillStyle = '#fff'; circle(x, y, 22); ctx.restore();
}
function policeLights(k = 0.18) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = Math.floor(T * 4) % 2 ? `rgba(37,99,235,${k})` : `rgba(220,38,38,${k * 0.8})`; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function lying(x) { // la victime au sol
  ctx.save(); ctx.translate(x, 1500); ctx.rotate(-1.5); ctx.translate(-x, -1500);
  P(RIVAL, { x, y: 1500, s: 0.8, mood: 'shocked', armL: 0.4, armR: 0.5 });
  ctx.restore();
}
// la dispute dans la rue : t de 0 à 4
function shoot(t) {
  bgStreet(0, false); night();
  const hit = 2.4, fall = eOut(seg(t, hit + 0.1, hit + 0.6));
  ctx.save(); ctx.translate(820, 1500); ctx.rotate(-fall * 1.5); ctx.translate(-820, -1500);
  const rv = P(RIVAL, { x: 820, y: 1500, s: 0.85, flip: true, mood: t < hit ? 'angry' : 'shocked', talk: t < 1.5, armR: t < 1.5 ? 1.3 + Math.sin(T * 8) * 0.2 : 2.6, armL: t > 1.5 && t < hit ? 2.6 : 0.3, look: -1 });
  ctx.restore();
  const aim = t > 1.4;
  const you = P(YOU, { x: 260, y: 1500, s: 0.85, armR: aim ? 1.57 : 0.2, mood: aim ? 'evil' : 'angry', talk: t < 1.4, look: 1 });
  if (aim) pistol(you.R.x - 10, you.R.y + 10, 0.9);
  if (t > hit && t < hit + 0.15) flash(you.R.x + 100, you.R.y - 2, 1);
  if (t > hit && t < hit + 1.4) pop(seg(t, hit, hit + 0.2), 620, 700, () => rich('PAN !', 620, 650, 600, 120, { fill: '#facc15' }));
  if (t < 1.4) bubble(380, 330, 600, 'Rends-moi mon fric !', 56, rv.head.x, rv.head.y - 110, seg(t, 0.1, 0.4));
  return you;
}
function bigPhone(x, y, s, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#111'; rr(-220, -420, 440, 840, 50); ctx.fill();
  ctx.fillStyle = '#f8fafc'; rr(-200, -400, 400, 800, 36); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-200, -350, 400, 90);
  ctx.fillStyle = '#111'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Max', 0, -305);
  ctx.fillStyle = '#6b7280'; ctx.font = `700 26px ${FONT}`; ctx.fillText('Hier · 22:14', 0, -220);
  ctx.fillStyle = '#e5e7eb'; rr(-180, -180, 300, 90, 30); ctx.fill();
  ctx.fillStyle = '#111'; ctx.font = `700 30px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('Tu me dois 500 €.', -160, -135);
  if (p > 0) { ctx.globalAlpha = clamp(p); ctx.fillStyle = '#2563eb'; rr(-130, -50, 310, 150, 30); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 34px ${FONT}`; ctx.fillText('Demain, tu vas', -110, -2); ctx.fillText('le regretter.', -110, 46); ctx.globalAlpha = 1; }
  ctx.restore();
}

const SC = [
  { // 0 — HOOK
    d: 3.5, sfx: [[0, 'boom']],
    draw(t) {
      shoot(2.5); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H);
      const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
      pop(seg(t, 0.05, 0.4), 540, 380, () => rich('Tu *tires* sur quelqu\'un avec un *pistolet*…', 540 + sh, 260, 980, 84, { hl: '#facc15' }));
      pop(seg(t, 0.8, 1.1), 540, 800, () => rich('Tu risques *QUOI* ?', 540, 740, 1000, 120, { hl: '#ef4444' }));
    }
  },
  { // 1 — la dispute
    d: 5.5, caps: [[0, 2.4, 'Une dispute *dégénère*…'], [2.4, 5.5, '…tu sors un pistolet et tu *tires*.']],
    sfx: [[1.4, 'click'], [2.4, 'boom']],
    draw(t) { shoot(t); }
  },
  { // 2 — la police
    d: 5.5, caps: [[0, 2.7, 'En quelques minutes, la *police* arrive…'], [2.7, 5.5, '…tu es *arrêté* sur place.']],
    sfx: [[0, 'siren', 5.5]],
    draw(t) {
      bgStreet(0, false); night(); lying(860);
      pistol(470, 1490, 0.8, 0.3);
      const px = lerp(1250, 560, eOut(seg(t, 0.4, 2.4)));
      P(YOU, { x: 300, y: 1500, s: 0.85, armL: 2.9, armR: 2.9, mood: 'shocked', sweat: true, look: 1 });
      P(POLICE, { x: px, y: 1500, s: 0.85, flip: true, walk: t < 2.4 ? t * 8 : null, mood: 'angry', armR: 1.57, talk: t > 0.5 && t < 2.7, look: -1 });
      if (t > 0.5 && t < 2.7) bubble(200, 300, 680, 'POLICE ! Mains en l\'air !', 58, px, 1100, seg(t, 0.5, 0.8), { color: '#1e3a8a' });
      if (t > 2.7) pop(seg(t, 2.7, 3.0), 540, 420, () => { ctx.fillStyle = '#1e3a8a'; rr(210, 340, 660, 150, 40); ctx.fill(); rich('🚔 INTERPELLÉ', 540, 380, 620, 66); });
      policeLights();
    }
  },
  { // 3 — garde à vue
    d: 5, caps: [[0, 2.4, '*Garde à vue* : jusqu\'à 48\u00a0h.'], [2.4, 5, 'Toi : « C\'était un *accident* ! »']],
    sfx: [[0.2, 'click'], [2.4, 'pop']],
    draw(t) {
      bgOffice();
      P(POLICE, { x: 780, y: 1330, s: 0.8, flip: true, mood: 'neutral', look: -1 });
      desk(560, 1260, 460);
      const you = P(YOU, { x: 280, y: 1500, s: 0.85, mood: t > 2.4 ? 'worried' : 'sad', sweat: true, talk: t > 2.6, look: 1, armL: t > 2.4 ? 1.2 : 0.15 });
      ctx.fillStyle = '#fff'; rr(80, 230, 300, 150, 30); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = '#dc2626'; ctx.font = `900 80px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(Math.min(48, Math.floor(seg(t, 0, 1.5) * 48))).padStart(2, '0') + ' h', 230, 308);
      if (t > 2.4) bubble(120, 450, 700, 'C\'était un accident !', 60, you.head.x, you.head.y - 110, seg(t, 2.4, 2.7));
    }
  },
  { // 4 — question
    d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']],
    draw(t) {
      bgDark();
      pop(seg(t, 0, 0.3), 540, 330, () => rich('« Un *accident* » : ÇA PASSE ?', 540, 260, 1000, 92, { hl: '#ef4444' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.4, 1.7), 290, 800, () => pill(290, 800, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.5, 1.8), 790, 800, () => pill(790, 800, 'NON', '#dc2626', pulse));
      P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'worried', sweat: true });
      alpha(seg(t, 2.2, 2.5), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
    }
  },
  { // 5 — ON REMBOBINE
    d: 5, caps: [[0, 5, 'On rembobine… *la veille* au soir.']],
    sfx: [[0, 'rewind', 2.6], [3.0, 'boom']],
    draw(t) {
      if (t < 2.6) shoot(lerp(4, 0, eInOut(seg(t, 0, 2.6))));
      else { bgDark('#1e293b', '#020617'); bigPhone(540, 950, 1.1, 1); }
      ctx.fillStyle = 'rgba(30,58,138,.25)'; ctx.fillRect(0, 0, W, H);
      if (t < 2.6) for (let i = 0; i < 6; i++) { const y = (T * 1400 + i * 330) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, y, W, 18 + (i % 3) * 10); }
      ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (t < 2.6 || Math.floor(T * 2) % 2) ctx.fillText(t < 2.6 ? '◀◀ REMBOBINAGE' : 'II PAUSE · LA VEILLE', 60, 190);
      if (t > 3.0) {
        const p = eOut(seg(t, 3.0, 3.4));
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.ellipse(600, 977, 230 * p + 1, 130 * p + 1, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
  },
  { // 6 — le détail
    d: 5.5, caps: [[0, 2.7, 'La veille, tu lui avais écrit…'], [2.7, 5.5, '…et les enquêteurs *lisent tout*.']],
    sfx: [[0.1, 'pop'], [2.9, 'boom']],
    draw(t) {
      bgDark('#1e293b', '#020617');
      bigPhone(540, 900, 1.2, seg(t, 0.6, 1.0));
      if (t > 2.9) pop(seg(t, 2.9, 3.2), 540, 1330, () => {
        ctx.save(); ctx.translate(540, 1330); ctx.rotate(-0.12);
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 12; rr(-330, -80, 660, 160, 20); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PREUVE N°1', 0, 6);
        ctx.restore();
      });
    }
  },
  { // 7 — l'enquête
    d: 6, caps: [[0, 6, 'Les enquêteurs *analysent tout*.']],
    sfx: [[0.1, 'whoosh'], [1.0, 'pop'], [2.0, 'pop'], [3.0, 'pop'], [4.0, 'pop']],
    draw(t) {
      bgCourt();
      P(POLICE, { x: 540, y: 1480, s: 0.7, mood: 'smug' });
      const blue = '#1d4ed8';
      card({
        y: 200, h: 800, color: blue, code: 'L\'ENQUÊTE', art: 'Ce qu\'ils analysent', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          ['🧤 La *poudre* sur tes mains', '🔫 L\'*arme* et les douilles', '📹 Les *caméras* de la rue', '📱 Ton *téléphone*'].forEach((s, i) =>
            alpha(seg(t, 1 + i, 1.3 + i), () => rich(s, x, y + i * 125, w, 50, lawTxt(blue))));
        }
      });
    }
  },
  { // 8 — meurtre / tentative
    d: 6.5, caps: [[0, 6.5, 'Même s\'il survit : *30 ans*.']],
    sfx: [[0.1, 'whoosh'], [3, 'boom']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 260, y: 1480, s: 0.7, mood: t > 3 ? 'shocked' : 'worried', sweat: t > 3, look: 1 });
      P(JUDGE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'angry', look: -1 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 221-1', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Le *meurtre* est puni de *30\u00a0ans* de réclusion criminelle.', x, y, w, 50, lawTxt(red));
          alpha(seg(t, 3, 3.3), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('*Tentative* (art.\u00a0121-5) : la *même peine*.', x, yy + 60, w, 50, lawTxt(red)); });
        }
      });
    }
  },
  { // 9 — assassinat
    d: 6, caps: [[0, 6, 'Avec ton message : *préméditation*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'boom']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: t > 2.8 ? 'shocked' : 'sad', sweat: t > 2.8 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 221-3', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Un meurtre *prémédité*, c\'est un *assassinat*.', x, y, w, 50, lawTxt(red));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('Réclusion criminelle à *perpétuité*.', x, yy + 60, w, 50, lawTxt(red)); });
        }
      });
    }
  },
  { // 10 — verdict
    d: 5, caps: [[0, 2.5, 'Verdict : *NON*, l\'accident ne tient plus.'], [2.5, 5, 'Direction la *cour d\'assises*.']],
    sfx: [[0, 'boom'], [2.5, 'boom']],
    draw(t) {
      bgCourt();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, 900);
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: 'sad' });
      P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: lerp(1.2, 2.6, Math.abs(Math.sin(T * 3))) });
      pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, 'NON !', '#dc2626', 1.15, 460); rich('Les preuves parlent pour toi.', 540, 500, 940, 62); });
      if (t > 2.5) pop(seg(t, 2.5, 2.8), 540, 720, () => { ctx.fillStyle = '#7f1d1d'; rr(190, 640, 700, 160, 40); ctx.fill(); rich('⚖️ Cour d\'assises', 540, 680, 660, 66); });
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
