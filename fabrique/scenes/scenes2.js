// ---------- parking ----------
const OWNER = { skin: '#8d5524', shirt: '#16a34a', pants: '#1f2937', hair: '#111111', style: 'short' };
const POLICE = { skin: '#f1c27d', shirt: '#1e3a8a', pants: '#111827', hair: '#3f2a1d', style: 'cap' };
function car(x, y, s, color, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(0, 4, 330, 22); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-200, -185); ctx.lineTo(-130, -310); ctx.lineTo(110, -310); ctx.lineTo(200, -185); ctx.closePath(); ctx.fill();
  rr(-320, -195, 640, 135, [40, 60, 30, 30]); ctx.fill();
  ctx.fillStyle = '#bfdbfe';
  ctx.beginPath(); ctx.moveTo(-175, -195); ctx.lineTo(-120, -292); ctx.lineTo(-15, -292); ctx.lineTo(-15, -195); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(5, -195); ctx.lineTo(5, -292); ctx.lineTo(100, -292); ctx.lineTo(172, -195); ctx.closePath(); ctx.fill();
  if (o.driver) { // tête du conducteur
    ctx.fillStyle = o.driver.skin; circle(70, -235, 36);
    ctx.fillStyle = o.driver.hair; ctx.beginPath(); ctx.ellipse(70, -250, 38, 24, 0, Math.PI, 2 * Math.PI); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.25)'; rr(-300, -175, 600, 14, 7); ctx.fill();
  ctx.strokeStyle = shade(color, -25); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-5, -195); ctx.lineTo(-5, -70); ctx.stroke();
  ctx.fillStyle = '#e5e7eb'; rr(30, -160, 44, 10, 5); ctx.fill(); rr(-150, -160, 44, 10, 5); ctx.fill();
  ctx.fillStyle = '#fde047'; rr(296, -160, 24, 34, 8); ctx.fill();
  ctx.fillStyle = '#dc2626'; rr(-322, -165, 22, 40, 8); ctx.fill();
  for (const wx of [-200, 200]) { ctx.fillStyle = '#111'; circle(wx, -60, 62); ctx.fillStyle = '#9ca3af'; circle(wx, -60, 34); ctx.fillStyle = '#374151'; circle(wx, -60, 10); }
  if (o.scratch > 0) {
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
    const n = Math.max(2, Math.round(12 * o.scratch));
    for (let i = 0; i <= n; i++) { const px = -310 + i * 20, py = -120 + (i % 2 ? -10 : 8); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-305, -100); ctx.lineTo(-305 + 200 * o.scratch, -92); ctx.stroke();
  }
  if (o.note) { ctx.save(); ctx.translate(140, -215); ctx.rotate(0.25); ctx.fillStyle = '#fef9c3'; ctx.fillRect(-34, -26, 68, 52); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-24, -12 + k * 12); ctx.lineTo(24, -12 + k * 12); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
function bgParking() {
  let g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#60a5fa'); g.addColorStop(1, '#dbeafe');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff'; ell(220, 260, 110, 40); ctx.fill(); ell(300, 240, 80, 40); ctx.fill(); ell(820, 330, 120, 38); ctx.fill();
  ctx.fillStyle = '#e5e7eb'; ctx.fillRect(0, 560, W, 560);
  ctx.fillStyle = '#d1d5db'; for (let x = 40; x < W; x += 260) ctx.fillRect(x, 760, 200, 260);
  ctx.fillStyle = '#93c5fd'; for (let x = 50; x < W; x += 260) ctx.fillRect(x, 770, 180, 240);
  ctx.fillStyle = '#dc2626'; rr(190, 600, 700, 110, 18); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `900 70px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SUPERMARCHÉ', 540, 658);
  ctx.fillStyle = '#4b5563'; ctx.fillRect(0, 1120, W, H - 1120);
  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10;
  for (let x = -60; x < W + 200; x += 300) { ctx.beginPath(); ctx.moveTo(x, 1130); ctx.lineTo(x - 120, H); ctx.stroke(); }
}
function camPole(x, rec) {
  ctx.fillStyle = '#6b7280'; ctx.fillRect(x - 10, 860, 20, 560);
  ctx.save(); ctx.translate(x, 860); ctx.rotate(0.35);
  ctx.fillStyle = '#e5e7eb'; rr(-20, -40, 130, 60, 12); ctx.fill();
  ctx.fillStyle = '#111'; circle(110, -10, 22);
  if (rec && Math.floor(T * 2) % 2) { ctx.fillStyle = '#ef4444'; circle(5, -25, 9); }
  ctx.restore();
}
function letter(p, title, lines, x0, y0) { // vole jusqu'à la main puis s'ouvre
  const ip = p;
  if (ip > 0) pop(ip, 540, 620, () => {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#fff'; rr(150, 200, 780, 720, 24); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#1e3a8a'; rr(150, 200, 780, 130, [24, 24, 0, 0]); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `900 72px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 540, 268);
    ctx.textAlign = 'left';
    lines.forEach(([txt, sz, col], i) => { ctx.fillStyle = col; ctx.font = `900 ${sz}px ${FONT}`; ctx.fillText(txt, 200, 400 + i * 95); });
  });
}
const lawTxt = (color) => ({ align: 'left', stroke: false, fill: '#1f2937', hl: color });

const SC = [
  { // 0 — HOOK
    d: 3.5, sfx: [[0, 'boom']],
    draw(t) {
      bgParking(); car(560, 1440, 1.1, '#dc2626', { scratch: 1 });
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
      const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
      pop(seg(t, 0.05, 0.4), 540, 400, () => rich('*2\u00a0ANS* DE PRISON', 540 + sh, 330, 1040, 130, { hl: '#facc15' }));
      pop(seg(t, 0.6, 0.9), 540, 640, () => rich('…pour une simple *rayure* ?!', 540, 600, 960, 86));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.6, 1.9), 290, 1250, () => pill(290, 1250, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.8, 2.1), 790, 1250, () => pill(790, 1250, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.9, 2.2), () => rich('ou', 540, 1205, 200, 80));
    }
  },
  { // 1 — l'accrochage
    d: 5.5, caps: [[0, 2.6, 'Tu te gares au *supermarché*…'], [2.6, 5.5, '…et tu rayes la voiture *d\'à côté*.']],
    sfx: [[2.4, 'boom'], [2.4, 'click'], [2.5, 'click']],
    draw(t) {
      bgParking(); camPole(120, true);
      const sh = t > 2.4 && t < 2.9 ? Math.sin(T * 80) * 8 : 0;
      car(740 + sh * 0.5, 1440, 0.9, '#dc2626', { scratch: seg(t, 2.4, 2.9) });
      car(lerp(-420, 170, eOut(seg(t, 0.2, 2.4))) + sh, 1440, 0.9, '#2563eb', { driver: YOU });
      if (t > 2.4 && t < 3.6) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + T * 4, r = 40 + 80 * seg(t, 2.4, 3); ctx.fillStyle = `rgba(253,224,71,${1 - seg(t, 2.4, 3.4)})`; circle(455 + Math.cos(a) * r, 1330 + Math.sin(a) * r * 0.6, 8); }
        ctx.restore();
        pop(seg(t, 2.4, 2.65), 470, 1080, () => rich('SCRIIITCH !', 470, 1030, 900, 90, { fill: '#facc15' }));
      }
    }
  },
  { // 2 — personne ne t'a vu
    d: 5.5, caps: [[0, 2.8, 'Tu regardes autour de toi… *personne*.'], [2.8, 5.5, 'Alors tu repars *discrètement*.']],
    sfx: [[3.6, 'whoosh']],
    draw(t) {
      bgParking(); camPole(120, true);
      car(740, 1440, 0.9, '#dc2626', { scratch: 1 });
      const cx = lerp(170, -520, eInOut(seg(t, 3.6, 5.2)));
      car(cx, 1440, 0.9, '#2563eb', { driver: t > 3.4 ? YOU : null });
      alpha(1 - seg(t, 3.1, 3.4), () => {
        const you = P(YOU, { x: 560, y: 1520, s: 0.9, look: Math.sin(T * 5), mood: t < 2.6 ? 'worried' : 'evil' });
        bubble(300, 380, 560, 'Personne ne m\'a vu…', 60, you.head.x, you.head.y - 110, seg(t, 1.0, 1.3));
      });
    }
  },
  { // 3 — découverte + caméra
    d: 5.5, caps: [[0, 2.8, 'Le propriétaire découvre la *rayure*.'], [2.8, 5.5, 'Mais la *caméra* du parking a tout filmé.']],
    sfx: [[1.5, 'pop'], [2.8, 'whoosh']],
    draw(t) {
      bgParking(); camPole(120, true);
      car(740, 1440, 0.9, '#dc2626', { scratch: 1 });
      const ox = lerp(1250, 900, eOut(seg(t, 0, 1.3)));
      const ow = P(OWNER, { x: ox, y: 1520, s: 0.95, flip: true, walk: t < 1.3 ? t * 10 : null, mood: t > 1.3 ? 'angry' : 'neutral', armL: t > 1.4 ? 2.6 : 0.15, armR: t > 1.4 ? 2.6 : 0.15, talk: t > 1.5, look: -1 });
      bubble(430, 330, 600, 'QUI A FAIT ÇA ?!', 70, ow.head.x - 40, ow.head.y - 110, seg(t, 1.5, 1.8), { color: '#b91c1c' });
      pop(seg(t, 2.8, 3.1), 540, 480, () => {
        ctx.fillStyle = '#0a0a0a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; rr(130, 230, 820, 520, 24); ctx.fill(); ctx.stroke();
        ctx.save(); rr(140, 240, 800, 500, 18); ctx.clip();
        ctx.filter = 'grayscale(1) contrast(1.2)';
        ctx.fillStyle = '#374151'; ctx.fillRect(140, 240, 800, 500);
        car(540, 700, 0.9, '#2563eb', { driver: YOU });
        ctx.filter = 'none';
        ctx.fillStyle = '#fff'; rr(420, 600, 240, 60, 8); ctx.fill(); ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#111'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AB-123-CD', 540, 632);
        ctx.restore();
        ctx.fillStyle = '#ef4444'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        if (Math.floor(T * 2) % 2) { circle(180, 285, 14); }
        ctx.fillText('REC  14:32', 205, 264);
      });
    }
  },
  { // 4 — la convocation
    d: 5, caps: [[0, 5, 'Quelques jours plus tard : *convocation* au commissariat.']],
    sfx: [[0.4, 'whoosh'], [1.6, 'pop'], [2.0, 'boom']],
    draw(t) {
      bgLiving();
      const shocked = t > 2.0;
      const you = P(YOU, { x: 540, y: 1450, s: 1.15, armR: lerp(0.15, 2.1, eOut(seg(t, 0.7, 1.1))), armL: shocked ? 2.7 : 0.15, mood: shocked ? 'shocked' : 'neutral', sweat: shocked, look: 0.6 });
      const p = eInOut(seg(t, 0.4, 1.2));
      if (t < 1.7) {
        const ex = lerp(1250, you.R.x, p), ey = lerp(400, you.R.y - 30, p);
        ctx.save(); ctx.translate(ex, ey); ctx.rotate((1 - p) * 4);
        ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 4; rr(-90, -58, 180, 116, 10); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-90, -58); ctx.lineTo(0, 10); ctx.lineTo(90, -58); ctx.stroke();
        ctx.fillStyle = '#1e3a8a'; circle(0, 10, 16); ctx.restore();
      }
      letter(seg(t, 1.6, 2.0), 'CONVOCATION', [['Commissariat de police', 44, '#374151'], ['Motif :', 44, '#374151'], ['DÉLIT DE FUITE', 76, '#dc2626'], ['Véhicule AB-123-CD', 40, '#6b7280']]);
    }
  },
  { // 5 — Normal ?
    d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']],
    draw(t) {
      bgDark();
      pop(seg(t, 0, 0.3), 540, 330, () => rich('UN DÉLIT…', 540, 280, 1000, 100));
      pop(seg(t, 0.5, 0.8), 540, 520, () => rich('…pour une simple *rayure* ?', 540, 460, 960, 84));
      pop(seg(t, 1.4, 1.7), 540, 820, () => rich('NORMAL ?', 540, 760, 1000, 140, { fill: '#facc15' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 2.0, 2.3), 290, 1080, () => pill(290, 1080, 'OUI', '#16a34a', pulse));
      pop(seg(t, 2.1, 2.4), 790, 1080, () => pill(790, 1080, 'NON', '#dc2626', pulse));
      P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'worried', sweat: true });
      alpha(seg(t, 2.4, 2.7), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
    }
  },
  { // 6 — Code pénal
    d: 6, caps: [[0, 6, 'Partir sans rien laisser = *délit de fuite*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 260, y: 1480, s: 0.7, mood: 'sad', look: 1 });
      P(POLICE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'angry', armR: 1.3, look: -1 });
      const red = '#b91c1c';
      card({
        y: 200, h: 830, color: red, code: 'CODE PÉNAL', art: 'Art. 434-10', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          let yy = rich('Ne pas s\'arrêter après un accident pour *échapper à sa responsabilité* :', x, y, w, 48, lawTxt(red));
          yy = rich('*2\u00a0ans* de prison et *30\u00a0000\u00a0€* d\'amende.', x, yy + 14, w, 50, lawTxt(red));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#fef3c7'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('Même pour de *simples dégâts matériels*.', x, yy + 60, w, 46, lawTxt(red)); });
        }
      });
    }
  },
  { // 7 — Permis
    d: 6, caps: [[0, 3, 'Et ce n\'est pas tout…'], [3, 6, 'Ton *permis* trinque aussi.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'boom']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: t > 2.8 ? 'shocked' : 'worried', sweat: t > 2.8 });
      const vio = '#6d28d9';
      card({
        y: 200, h: 800, color: vio, code: 'CODE DE LA ROUTE', art: 'Art. L231-2', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('En plus : *suspension du permis* jusqu\'à *5\u00a0ans*, voire *annulation*.', x, y, w, 50, lawTxt(vio));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#ede9fe'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('Et *6\u00a0points* en moins sur ton permis.', x, yy + 60, w, 50, lawTxt(vio)); });
        }
      });
    }
  },
  { // 8 — Le bon réflexe
    d: 6.5, caps: [[0, 6.5, 'Le bon réflexe : *un mot* sous l\'essuie-glace.']],
    sfx: [[0.1, 'whoosh'], [2.2, 'pop'], [3.8, 'pop']],
    draw(t) {
      bgParking();
      car(540, 1460, 0.8, '#dc2626', { scratch: 1, note: t > 1 });
      const am = '#b45309';
      card({
        y: 170, h: 830, color: am, code: 'LE BON RÉFLEXE', art: 'Laisse un mot !', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Sans volonté d\'*échapper à ta responsabilité*, pas de délit de fuite.', x, y, w, 46, lawTxt(am));
          alpha(seg(t, 2.2, 2.5), () => rich('✔ Ton *nom*, ton *numéro*, ta *plaque*', x, yy + 40, w, 44, lawTxt('#16a34a')));
          alpha(seg(t, 3.8, 4.1), () => rich('✔ Une *photo* du mot sur le pare-brise', x, yy + 160, w, 44, lawTxt('#16a34a')));
        }
      });
    }
  },
  { // 9 — Assurance
    d: 6, caps: [[0, 3, 'Ton *assurance* paie la réparation…'], [3, 6, '…contre un *malus*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgOffice();
      P(INSURER, { x: 540, y: 1480, s: 0.7, mood: 'smug' });
      const green = '#047857';
      card({
        y: 200, h: 820, color: green, code: 'CODE DES ASSURANCES', art: 'Art. L211-1', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('L\'assurance auto est *obligatoire* : elle paie les dégâts que tu causes *aux autres*.', x, y, w, 48, lawTxt(green));
          alpha(seg(t, 2.8, 3.1), () => {
            ctx.fillStyle = '#dcfce7'; rr(x - 20, yy + 30, w + 40, 200, 24); ctx.fill();
            const y2 = rich('Le prix : un *malus de 25\u00a0%*.', x, yy + 60, w, 50, lawTxt(green));
            rich('(Code des assurances, art. A121-1)', x, y2 + 4, w, 30, { align: 'left', stroke: false, fill: '#6b7280', w: 700 });
          });
        }
      });
    }
  },
  { // 10 — Verdict
    d: 5, caps: [[0, 2.5, 'Verdict : *OUI*, c\'est un délit.'], [2.5, 5, 'Alors laisse *toujours* un mot.']],
    sfx: [[0, 'ding'], [1.2, 'pop']],
    draw(t) {
      bgParking();
      car(540, 1300, 0.6, '#dc2626', { scratch: 1, note: true });
      const reach = lerp(0.2, 1.45, eOut(seg(t, 0.8, 1.3)));
      P(YOU, { x: 330, y: 1500, s: 0.85, armR: reach, mood: 'happy' });
      P(OWNER, { x: 750, y: 1500, s: 0.85, flip: true, armR: reach, mood: t > 1.3 ? 'happy' : 'neutral' });
      pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, 'OUI ✅', '#16a34a', 1.15, 560); rich('C\'est un délit de fuite.', 540, 500, 900, 74); });
    }
  },
  { // 11 — Outro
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
      P(OWNER, { x: 250, y: 1500, s: 0.6, mood: 'happy' });
      P(YOU, { x: 540, y: 1500, s: 0.65, mood: 'happy', armR: 2.6 + 0.3 * Math.sin(T * 8) });
      P(POLICE, { x: 830, y: 1500, s: 0.62, flip: true, mood: 'smug' });
      alpha(seg(t, 1, 1.3), () => rich('Contenu informatif, pas un conseil juridique.', 540, 1580, 900, 32, { w: 700, fill: '#cbd5e1', stroke: false }));
    }
  },
];
