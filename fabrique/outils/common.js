// ---------- scènes génériques (accroche, question, rembobinage, cartes de loi, verdict, fin) ----------
function hookScene(bg, l1, l2) {
  return { d: 3.5, sfx: [[0, 'boom']], draw(t) {
    bg(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H);
    const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
    pop(seg(t, 0.05, 0.4), 540, 380, () => rich(l1, 540 + sh, 250, 980, 84, { hl: '#facc15' }));
    pop(seg(t, 0.8, 1.1), 540, 760, () => rich(l2, 540, 700, 1000, 96, { hl: '#ef4444' }));
  } };
}
function questionScene(txt) {
  return { d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']], draw(t) {
    bgDark();
    pop(seg(t, 0, 0.3), 540, 330, () => rich(txt, 540, 220, 1000, 78, { hl: '#ef4444' }));
    const pulse = 1 + 0.05 * Math.sin(T * 8);
    pop(seg(t, 1.4, 1.7), 290, 800, () => pill(290, 800, 'OUI', '#16a34a', pulse));
    pop(seg(t, 1.5, 1.8), 790, 800, () => pill(790, 800, 'NON', '#dc2626', pulse));
    P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'worried', sweat: true });
    alpha(seg(t, 2.2, 2.5), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
  } };
}
// circles : [[x, y, rx, ry], ...]
function rewindScene(drawAt, from, to, label, circles, cap) {
  return { d: 5, caps: [[0, 5, cap]], sfx: [[0, 'rewind', 2.6], [3.0, 'boom']], draw(t) {
    drawAt(t < 2.6 ? lerp(from, to, eInOut(seg(t, 0, 2.6))) : to);
    ctx.fillStyle = 'rgba(30,58,138,.25)'; ctx.fillRect(0, 0, W, H);
    if (t < 2.6) for (let i = 0; i < 6; i++) { const y = (T * 1400 + i * 330) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, y, W, 18 + (i % 3) * 10); }
    ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    if (t < 2.6 || Math.floor(T * 2) % 2) ctx.fillText(t < 2.6 ? '◀◀ REMBOBINAGE' : 'II PAUSE · ' + label, 60, 190);
    if (t > 3.0) { const p = eOut(seg(t, 3.0, 3.4)); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
      for (const [x, y, rx, ry] of circles) { ctx.beginPath(); ctx.ellipse(x, y, rx * p + 1, ry * p + 1, 0, 0, Math.PI * 2); ctx.stroke(); } }
  } };
}
// o : { cap, code, art, color, text, box, boxAt, cast: 'you' | 'judge' | 'police', mood }
function lawScene(o) {
  const d = o.d || 6, bAt = o.boxAt || 2.8;
  return { d, caps: [[0, d, o.cap]], sfx: [[0.1, 'whoosh'], [bAt, o.boom ? 'boom' : 'pop']], draw(t) {
    bgCourt();
    if (o.cast === 'judge') { P(YOU, { x: 260, y: 1480, s: 0.7, mood: t > bAt ? 'shocked' : 'worried', sweat: t > bAt, look: 1 }); P(JUDGE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'angry', look: -1 }); }
    else if (o.cast === 'police') P(POLICE, { x: 540, y: 1480, s: 0.7, mood: 'neutral' });
    else P(YOU, { x: 540, y: 1480, s: 0.7, mood: o.mood ? o.mood(t) : (t > bAt ? 'shocked' : 'worried'), sweat: t > bAt && !o.mood });
    const c = o.color, light = c === '#b91c1c' ? '#fee2e2' : c === '#15803d' ? '#dcfce7' : '#dbeafe';
    card({ y: 200, h: 800, color: c, code: o.code, art: o.art, p: seg(t, 0, 0.5), body: (x, y, w) => {
      if (o.list) { o.list.forEach((s, i) => alpha(seg(t, 1 + i, 1.3 + i), () => rich(s, x, y + i * 125, w, 50, lawTxt(c)))); return; }
      const yy = rich(o.text, x, y, w, 48, lawTxt(c));
      if (o.box) alpha(seg(t, bAt, bAt + 0.3), () => { ctx.fillStyle = light; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich(o.box, x, yy + 60, w, 46, lawTxt(c)); });
    } });
  } };
}
function verdictScene(pillTxt, line, boxTxt, boxColor, caps) {
  return { d: 5, caps, sfx: [[0, 'boom'], [2.5, 'pop']], draw(t) {
    bgCourt(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, 900);
    P(YOU, { x: 330, y: 1500, s: 0.85, mood: 'sad' });
    P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: lerp(1.2, 2.6, Math.abs(Math.sin(T * 3))) });
    pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, pillTxt, '#dc2626', 1.15, 460); rich(line, 540, 500, 940, 58); });
    if (t > 2.5) pop(seg(t, 2.5, 2.8), 540, 720, () => { ctx.fillStyle = boxColor; rr(140, 640, 800, 160, 40); ctx.fill(); rich(boxTxt, 540, 688, 780, 52); });
  } };
}
function outroScene(extra) {
  return { d: 3.5, sfx: [[0, 'whoosh'], [0.6, 'ding']], draw(t) {
    bgDark('#1e3a8a', '#020617'); scalesIcon(540, 300, 1.3, '#facc15');
    pop(seg(t, 0, 0.3), 540, 560, () => rich('Tu le savais ?', 540, 500, 1000, 100));
    pop(seg(t, 0.5, 0.8), 540, 760, () => { const s = 1 + 0.05 * Math.sin(T * 7); ctx.save(); ctx.translate(540, 760); ctx.scale(s, s);
      ctx.fillStyle = '#dc2626'; rr(-330, -85, 660, 170, 85); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONNE-TOI', 0, 6); ctx.restore(); });
    alpha(seg(t, 0.8, 1.1), () => rich('pour d\'autres histoires de *droit*', 540, 900, 900, 56));
    P(YOU, { x: 400, y: 1500, s: 0.65, mood: 'happy', armR: 2.6 + 0.3 * Math.sin(T * 8) });
    P(JUDGE, { x: 700, y: 1500, s: 0.62, flip: true, mood: 'smug' });
    if (extra) alpha(seg(t, 1, 1.3), () => rich(extra, 540, 1580, 960, 34, { fill: '#e2e8f0', stroke: false }));
    alpha(seg(t, 1, 1.3), () => rich('Contenu informatif, pas un conseil juridique.', 540, 1680, 900, 30, { w: 700, fill: '#cbd5e1', stroke: false }));
  } };
}
// téléphone avec messages : msgs = [[moi?, 'ligne1', 'ligne2'], ...]
function phoneMsgs(x, y, s, title, time, msgs, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#111'; rr(-220, -420, 440, 840, 50); ctx.fill(); ctx.fillStyle = '#f8fafc'; rr(-200, -400, 400, 800, 36); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-200, -350, 400, 90);
  ctx.fillStyle = '#111'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 0, -305);
  ctx.fillStyle = '#6b7280'; ctx.font = `700 26px ${FONT}`; ctx.fillText(time, 0, -220);
  let yy = -180;
  msgs.forEach(([me, ...lines], i) => {
    const a = i === msgs.length - 1 ? clamp(p) : 1; if (a <= 0) return; ctx.globalAlpha = a;
    const h = 40 + lines.length * 46, bx = me ? -130 : -180;
    ctx.fillStyle = me ? '#2563eb' : '#e5e7eb'; rr(bx, yy, 310, h, 28); ctx.fill();
    ctx.fillStyle = me ? '#fff' : '#111'; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'left';
    lines.forEach((l, k) => ctx.fillText(l, bx + 22, yy + 42 + k * 46));
    yy += h + 24; ctx.globalAlpha = 1;
  });
  ctx.restore();
}
function badge(t, t0, y, txt, color) { if (t > t0) pop(seg(t, t0, t0 + 0.3), 540, y + 65, () => { ctx.fillStyle = color; rr(170, y, 740, 130, 40); ctx.fill(); rich(txt, 540, y + 36, 720, 52); }); }
// ---------- short énergique de 40 s en 11 scènes, décrit par un seul objet (exemples : scenes19.js à scenes23.js) ----------
function bigText(t, t0, txt, y, size, hl) { if (t > t0) pop(seg(t, t0, t0 + 0.18), 540, y + size / 2, () => rich(txt, 540, y, 1000, size, { hl: hl || '#facc15' })); }
const dim = a => { ctx.fillStyle = `rgba(2,6,23,${a})`; ctx.fillRect(0, 0, W, H); };
function energique(o) {
  const st = o.story, pw = s => Math.max(360, s.length * 84 + 60), hook = o.hookAt;
  return [
    { d: 2.6, shake: [0.05], sfx: [[0, 'boom']], draw(t) {
      st(hook + t * 0.1); dim(0.45); bigText(t, -1, o.hook[0], 230, 88); bigText(t, 0.6, o.hook[1], 580, 120, '#ef4444');
      if (t > 1.3) alpha(seg(t, 1.3, 1.5), () => { ctx.fillStyle = '#facc15'; rr(150, 1160, 780, 110, 30); ctx.fill(); rich('Un détail va *tout changer*…', 540, 1188, 740, 52, { stroke: false, fill: '#111', hl: '#b91c1c' }); });
    } },
    { d: 3.9, caps: [[0, 3.9, o.s1.cap]], sfx: o.s1.sfx || [], draw(t) { st(lerp(o.s1.t[0], o.s1.t[1], t / 3.9)); if (o.s1.over) o.s1.over(t); } },
    { d: 3.5, shake: [1.7], caps: [[0, 1.7, o.s2.caps[0]], [1.7, 3.5, o.s2.caps[1]]], sfx: [[1.7, 'boom'], ...(o.s2.sfx || [])], draw(t) { // le choc tombe toujours à 1,7 s
      st(t < 1.7 ? lerp(o.s2.t[0], o.s2.hit, t / 1.7) : lerp(o.s2.hit, o.s2.t[1], (t - 1.7) / 1.8)); } },
    { d: 3.0, caps: [[0, 3, o.s3.cap]], sfx: o.s3.sfx || [], draw: o.s3.draw },
    { d: 2.5, sfx: [[0, 'boom'], [0.8, 'pop'], [1.1, 'pop']], draw(t) {
      bgDark(); bigText(t, -1, o.question, 240, 84, '#ef4444'); const k = 1 + 0.06 * Math.sin(T * 10), [a, b] = o.answers;
      pop(seg(t, 0.6, 0.85), 540, 800, () => pill(540, 800, a, '#16a34a', k, pw(a))); pop(seg(t, 0.8, 1.05), 540, 1020, () => pill(540, 1020, b, '#dc2626', k, pw(b)));
      alpha(seg(t, 1.1, 1.3), () => rich('Réponds en commentaire 👇', 540, 1210, 900, 56));
    } },
    Object.assign(rewindScene(st, o.rewind.from, o.rewind.to, o.rewind.label, o.rewind.circles, o.rewind.cap), { d: 4.0 }),
    { d: 4.5, shake: [2.2], caps: [[0, 2.2, o.detail.caps[0]], [2.2, 4.5, o.detail.caps[1]]], sfx: [[0.1, 'boom'], [2.2, 'boom']], draw: o.detail.draw },
    Object.assign(lawScene(Object.assign({ color: '#b91c1c', cast: 'judge', boom: true, d: 6, boxAt: 2.6 }, o.law)), { shake: [2.6] }),
    { d: 3.5, caps: [[0, 3.5, o.list.cap]], sfx: [[0.2, 'pop'], [1.0, 'pop'], [1.8, 'pop']], draw(t) {
      bgDark('#3b0a0a', '#050505'); P(YOU, { x: 540, y: 1480, s: 0.6, mood: 'shocked', sweat: true });
      o.list.items.forEach((s, i) => { const a = 0.2 + i * 0.8; if (t > a) pop(seg(t, a, a + 0.2), 540, 325 + i * 190, () => { ctx.fillStyle = '#fff'; rr(130, 255 + i * 190, 820, 140, 30); ctx.fill(); rich(s, 540, 295 + i * 190, 780, 56, { stroke: false, fill: '#111', hl: '#b91c1c' }); }); });
    } },
    { d: 5.0, shake: [2.0], caps: [[2.0, 5, o.answerCap]], sfx: [[0, 'rewind', 1.9], [2.0, 'boom']], draw(t) {
      bgCourt(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, W, 900);
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: t > 2 ? 'shocked' : 'worried', sweat: true }); P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: t > 2 ? 2.6 : 1.2 });
      if (t < 2) rich('La réponse est' + '.'.repeat(Math.floor(t * 3) % 3 + 1), 540, 330, 1000, 90); else pop(seg(t, 2, 2.25), 540, 420, () => pill(540, 420, o.answer, '#dc2626', 1.4, pw(o.answer)));
    } },
    { d: 1.5, sfx: [[0, 'pop']], draw(t) { st(hook); dim(0.45); bigText(t, -1, o.loop, 600, 92); } },
  ];
}
