// ---------- scooter ----------
const MAMIE = { skin: '#f1c9a5', shirt: '#db2777', pants: '#6b21a8', hair: '#e5e7eb', brow: '#9ca3af', style: 'bun', glasses: true };
const RIDER = Object.assign({}, YOU, { style: 'helmet' });
const ROADSPEED = 900; // px/s de défilement quand tu roules
function bgStreet(scroll = 0, sign = true) {
  let g = ctx.createLinearGradient(0, 0, 0, 1250); g.addColorStop(0, '#7dd3fc'); g.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const bx = -((scroll * 0.4) % 360);
  for (let i = -1; i < 5; i++) {
    const x = bx + i * 360, hgt = 520 + ((i + 10) * 137 % 3) * 120;
    ctx.fillStyle = ['#fca5a5', '#fde68a', '#c4b5fd', '#a7f3d0'][(i + 8) % 4]; ctx.fillRect(x, 1250 - hgt, 340, hgt);
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    for (let wy = 1250 - hgt + 50; wy < 1180; wy += 130) for (let wx = x + 40; wx < x + 300; wx += 110) ctx.fillRect(wx, wy, 60, 80);
  }
  ctx.fillStyle = '#d1d5db'; ctx.fillRect(0, 1250, W, 90);
  ctx.fillStyle = '#9ca3af'; ctx.fillRect(0, 1330, W, 12);
  ctx.fillStyle = '#374151'; ctx.fillRect(0, 1340, W, 240);
  ctx.fillStyle = '#f8fafc'; const dx = -(scroll % 240);
  for (let x = dx; x < W; x += 240) ctx.fillRect(x, 1450, 130, 14);
  ctx.fillStyle = '#d1d5db'; ctx.fillRect(0, 1580, W, H - 1580);
  if (sign) zone30(880 - (scroll % 2400), 1270, 1);
}
function zone30(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#6b7280'; ctx.fillRect(-8, -420, 16, 420);
  ctx.fillStyle = '#fff'; rr(-90, -560, 180, 240, 16); ctx.fill(); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#dc2626'; circle(0, -470, 72); ctx.fillStyle = '#fff'; circle(0, -470, 54);
  ctx.fillStyle = '#111'; ctx.font = `900 62px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('30', 0, -466);
  ctx.font = `900 40px ${FONT}`; ctx.fillText('ZONE', 0, -360);
  ctx.restore();
}
function scooter(x, y, s, rider, opt = {}) {
  if (rider) P(RIDER, { x: x - 10 * s, y: y - 30 * s, s: 0.78 * s, armR: 1.75, armL: 1.75, mood: opt.mood || 'neutral', look: 1 });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const wx of [-150, 150]) { ctx.fillStyle = '#111'; circle(wx, -48, 48); ctx.fillStyle = '#9ca3af'; circle(wx, -48, 22); }
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.moveTo(-210, -120); ctx.quadraticCurveTo(-200, -230, -60, -215); ctx.lineTo(-40, -110); ctx.lineTo(-190, -80); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0284c7'; rr(-80, -120, 210, 34, 12); ctx.fill();
  ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.moveTo(110, -90); ctx.lineTo(180, -90); ctx.lineTo(150, -330); ctx.lineTo(110, -330); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#111'; rr(-190, -250, 150, 34, 16); ctx.fill();
  ctx.strokeStyle = '#111'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(80, -345); ctx.lineTo(165, -345); ctx.stroke();
  ctx.fillStyle = '#fde68a'; circle(175, -290, 18);
  ctx.restore();
}
function speedo(x, y, r, val) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#0b1120'; circle(0, 0, r); ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, Math.PI * 2); ctx.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  ctx.strokeStyle = '#334155'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, a0, a1); ctx.stroke();
  ctx.strokeStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, a0 + (a1 - a0) * 30 / 80, a1); ctx.stroke();
  const a = a0 + (a1 - a0) * clamp(val / 80);
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${r * 0.42}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(Math.round(val), 0, r * 0.45);
  ctx.font = `700 ${r * 0.16}px ${FONT}`; ctx.fillText('km/h', 0, r * 0.75);
  ctx.restore();
}
// la scène de l'accident, réutilisée pour le retour en arrière
function crash(t) {
  const hit = 2.0, stop = clamp((t - hit) / 0.5);
  const scroll = t < hit ? t * ROADSPEED : hit * ROADSPEED + ROADSPEED * 0.5 * (1 - Math.pow(1 - stop, 2)) * 0.5;
  bgStreet(scroll + 900);
  const mx = lerp(1150, 560, eInOut(seg(t, 0.4, 2.0))) - (t > hit ? 40 * stop : 0);
  const my = lerp(1330, 1480, eInOut(seg(t, 1.2, 1.9)));
  const fall = eOut(seg(t, hit, hit + 0.45));
  ctx.save(); ctx.translate(mx, my); ctx.rotate(fall * 1.45); ctx.translate(-mx, -my);
  P(MAMIE, { x: mx, y: my, s: 0.8, flip: true, walk: t < 1.9 ? t * 10 : null, mood: t < hit ? 'neutral' : 'shocked', look: -1, armL: t > hit ? 2.4 : 0.2, armR: t > hit ? 2.4 : 0.2 });
  ctx.restore();
  ctx.save(); ctx.translate(330, 1500); ctx.rotate(-0.12 * stop); ctx.translate(-330, -1500);
  scooter(330, 1500, 1, true, { mood: t > hit - 0.3 ? 'shocked' : 'neutral' });
  ctx.restore();
  return t < hit ? 50 : lerp(50, 0, stop);
}

const SC = [
  { // 0 — HOOK
    d: 3.5, sfx: [[0, 'boom']],
    draw(t) {
      crash(1.9); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, W, H);
      const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
      pop(seg(t, 0.05, 0.4), 540, 380, () => rich('Une mamie *saute* devant ton scooter…', 540 + sh, 280, 980, 88, { hl: '#facc15' }));
      pop(seg(t, 0.7, 1.0), 540, 640, () => rich('C\'est *TA* faute ?', 540, 600, 960, 110));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.6, 1.9), 290, 1000, () => pill(290, 1000, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.8, 2.1), 790, 1000, () => pill(790, 1000, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.9, 2.2), () => rich('ou', 540, 955, 200, 80));
    }
  },
  { // 1 — balade
    d: 5.5, caps: [[0, 5.5, 'Tu rentres chez toi en *scooter*…']],
    sfx: [[0, 'scoot', 5.5]],
    draw(t) {
      bgStreet(t * ROADSPEED);
      scooter(330, 1500 + Math.sin(T * 20) * 3, 1, true, { mood: 'happy' });
    }
  },
  { // 2 — l'accident
    d: 5.5, caps: [[0, 2.6, 'D\'un coup, une mamie *descend du trottoir*…'], [2.6, 5.5, '…*impossible* de l\'éviter.']],
    sfx: [[0, 'scoot', 2], [1.7, 'brake'], [2.0, 'boom']],
    draw(t) {
      crash(t);
      if (t > 2.0 && t < 3.0) pop(seg(t, 2.0, 2.2), 540, 1000, () => rich('BAM !', 540, 950, 900, 130, { fill: '#facc15' }));
    }
  },
  { // 3 — « c'est sa faute »
    d: 5, caps: [[0, 5, 'Pour toi, c\'est clair : *c\'est sa faute*.']],
    sfx: [[0, 'siren', 5]],
    draw(t) {
      crash(3);
      const you = P(YOU, { x: 560, y: 1560, s: 0.85, mood: 'angry', armR: 1.5, armL: 0.2, talk: t > 0.5 && t < 2.5, look: 1 });
      bubble(160, 330, 760, 'Elle s\'est jetée devant moi !', 62, you.head.x, you.head.y - 110, seg(t, 0.5, 0.8));
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = Math.floor(T * 4) % 2 ? 'rgba(37,99,235,.22)' : 'rgba(220,38,38,.18)'; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  },
  { // 4 — question
    d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']],
    draw(t) {
      bgDark();
      pop(seg(t, 0, 0.3), 540, 330, () => rich('TU NE PAIES *RIEN* ?', 540, 280, 1000, 100, { hl: '#facc15' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.4, 1.7), 290, 800, () => pill(290, 800, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.5, 1.8), 790, 800, () => pill(790, 800, 'NON', '#dc2626', pulse));
      P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'worried', sweat: true });
      alpha(seg(t, 2.2, 2.5), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
    }
  },
  { // 5 — ON REMBOBINE
    d: 5, caps: [[0, 5, 'On rembobine… un *détail* change tout.']],
    sfx: [[0, 'rewind', 2.6], [3.0, 'boom']],
    draw(t) {
      const ct = t < 2.6 ? lerp(3, 0.9, eInOut(seg(t, 0, 2.6))) : 0.9; // l'accident à l'envers, puis arrêt sur image
      crash(ct);
      // effet cassette : teinte, lignes, bandes
      ctx.fillStyle = 'rgba(30,58,138,.25)'; ctx.fillRect(0, 0, W, H);
      if (t < 2.6) for (let i = 0; i < 6; i++) { const y = (T * 1400 + i * 330) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, y, W, 18 + (i % 3) * 10); }
      ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (t < 2.6 || Math.floor(T * 2) % 2) ctx.fillText(t < 2.6 ? '◀◀ REMBOBINAGE' : 'II PAUSE', 60, 190);
      if (t > 3.0) { // on entoure le panneau et le compteur
        const p = eOut(seg(t, 3.0, 3.4));
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.ellipse(880, 830, 150 * p + 1, 190 * p + 1, 0, 0, Math.PI * 2); ctx.stroke();
        speedo(300, 700, 150 * p + 1, 50);
        ctx.beginPath(); ctx.arc(300, 700, 170 * p + 1, 0, Math.PI * 2); ctx.stroke();
      }
    }
  },
  { // 6 — le détail
    d: 5.5, caps: [[0, 2.7, 'Ici, c\'est une *zone 30*…'], [2.7, 5.5, '…et toi, tu roulais à *50*.']],
    sfx: [[0.1, 'pop'], [2.7, 'boom']],
    draw(t) {
      bgDark('#1e293b', '#020617');
      pop(seg(t, 0, 0.35), 330, 900, () => zone30(330, 1300, 1.6));
      pop(seg(t, 2.7, 3.0), 780, 760, () => speedo(780, 760, 220, 50));
      if (t > 3.1) pop(seg(t, 3.1, 3.4), 540, 1220, () => rich('+20 km/h', 540, 1180, 900, 100, { fill: '#ef4444' }));
    }
  },
  { // 7 — pénal
    d: 6, caps: [[0, 6, 'Au pénal, ta vitesse = *une faute*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 260, y: 1480, s: 0.7, mood: 'sad', look: 1 });
      P(JUDGE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'angry', look: -1 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 121-3', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Pas besoin de vouloir blesser : une *imprudence* suffit.', x, y, w, 50, lawTxt(red));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#fef3c7'; rr(x - 20, yy + 30, w + 40, 190, 24); ctx.fill(); rich('Excès de vitesse ➜ poursuites pour *blessures involontaires*.', x, yy + 60, w, 46, lawTxt(red)); });
        }
      });
    }
  },
  { // 8 — loi Badinter
    d: 6.5, caps: [[0, 3, 'Et la victime ? La loi protège *les piétons*.'], [3, 6.5, 'Elle a *78 ans* : indemnisée *à 100 %*.']],
    sfx: [[0.1, 'whoosh'], [3, 'pop']],
    draw(t) {
      bgCourt();
      P(MAMIE, { x: 540, y: 1480, s: 0.7, mood: t > 3 ? 'happy' : 'worried' });
      if (t > 3) pop(seg(t, 3, 3.3), 700, 1040, () => { ctx.fillStyle = '#f97316'; rr(620, 1000, 200, 80, 40); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('78 ans', 720, 1042); });
      const blue = '#1d4ed8';
      card({
        y: 190, h: 790, color: blue, code: 'LOI BADINTER (1985)', art: 'Art. 3', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Un piéton blessé est indemnisé, même s\'il a fait *une faute*.', x, y, w, 48, lawTxt(blue));
          alpha(seg(t, 3, 3.3), () => { ctx.fillStyle = '#dbeafe'; rr(x - 20, yy + 30, w + 40, 230, 24); ctx.fill(); rich('Plus de *70 ans* ➜ *toujours* indemnisée, sauf si elle a *voulu* l\'accident.', x, yy + 60, w, 44, lawTxt(blue)); });
        }
      });
    }
  },
  { // 9 — assurance
    d: 6, caps: [[0, 3, 'C\'est *ton assurance* qui paie ses soins…'], [3, 6, '…et toi, tu prends *un malus*.']],
    sfx: [[0.1, 'whoosh'], [3, 'boom']],
    draw(t) {
      bgOffice();
      P(INSURER, { x: 540, y: 1480, s: 0.7, mood: 'smug' });
      const green = '#047857';
      card({
        y: 200, h: 780, color: green, code: 'CODE DES ASSURANCES', art: 'Art. L211-1', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('L\'assurance de ton scooter est *obligatoire* : elle paie les dommages de la victime.', x, y, w, 48, lawTxt(green));
          alpha(seg(t, 3, 3.3), () => { ctx.fillStyle = '#dcfce7'; rr(x - 20, yy + 30, w + 40, 160, 24); ctx.fill(); rich('Toi ➜ *malus* sur ton contrat.', x, yy + 60, w, 50, lawTxt(green)); });
        }
      });
    }
  },
  { // 10 — verdict
    d: 5, caps: [[0, 2.5, 'Verdict : *NON*, tu ne t\'en sors pas.'], [2.5, 5, 'Même à *30*, elle aurait été indemnisée.']],
    sfx: [[0, 'ding'], [2.5, 'pop']],
    draw(t) {
      bgStreet(0, false); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: 'sad' });
      P(MAMIE, { x: 760, y: 1500, s: 0.8, flip: true, mood: 'happy' });
      pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, 'NON !', '#dc2626', 1.15, 560); rich('Ce n\'est pas si simple.', 540, 500, 900, 70); });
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
      P(MAMIE, { x: 300, y: 1500, s: 0.6, mood: 'happy' });
      P(YOU, { x: 560, y: 1500, s: 0.65, mood: 'happy', armR: 2.6 + 0.3 * Math.sin(T * 8) });
      P(JUDGE, { x: 830, y: 1500, s: 0.62, flip: true, mood: 'smug' });
      alpha(seg(t, 1, 1.3), () => rich('Contenu informatif, pas un conseil juridique.', 540, 1580, 900, 32, { w: 700, fill: '#cbd5e1', stroke: false }));
    }
  },
];
