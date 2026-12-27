// ---------- « Tu préfères ? » : 5 choix, chrono, réponse en 5 lettres (33 s) ----------
const Q = [ // [emoji, texte A, emoji, texte B]
  ['📅', 'Savoir *QUAND* tu vas mourir', '💀', 'Savoir *COMMENT* tu vas mourir'],
  ['🧠', 'Lire dans *les pensées*', '👻', 'Devenir *invisible*'],
  ['💰', '*1 million* d\'euros maintenant', '⏪', 'Revenir *10 ans* en arrière'],
  ['📵', 'Plus jamais de *téléphone*', '🍕', 'Plus jamais ton *plat préféré*'],
  ['💔', 'Être aimé *sans jamais aimer*', '🥀', 'Aimer *sans jamais être aimé*'],
];
const DQ = 5.7, LIRE = 2.7, CH = 2.6;
const TONS = [['#e11d48', '#2563eb'], ['#7c3aed', '#0d9488'], ['#ea580c', '#0369a1'], ['#c026d3', '#15803d'], ['#991b1b', '#1e1b4b']];
function moitie(y0, y1, col, emoji, txt, lettre, t, dir, k) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip(); const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, shade(col, 12)); g.addColorStop(1, shade(col, -22)); ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
  ctx.fillStyle = 'rgba(255,255,255,.055)'; for (let i = -4; i < 14; i++) { ctx.save(); ctx.translate(((i * 160 + T * 70 * dir) % 2400), y0); ctx.transform(1, 0, -0.5, 1, 0, 0); ctx.fillRect(0, 0, 70, y1 - y0); ctx.restore(); }
  const cy = (y0 + y1) / 2 + (dir < 0 ? 40 : 0), dx = (1 - eOut(k)) * 1100 * dir, a = Math.sin(T * 5 + dir) * 0.06;
  ctx.translate(dx, 0); ctx.save(); ctx.translate(540, cy - 130); ctx.rotate(a); ctx.scale(1 + 0.05 * Math.sin(T * 6), 1 + 0.05 * Math.sin(T * 6)); ctx.font = `230px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(emoji, 0, 0); ctx.restore();
  rich(txt, 540, cy + 40, 900, 78, { hl: '#fde047' });
  ctx.fillStyle = '#fff'; circle(120, cy - 170, 62); ctx.fillStyle = shade(col, -10); ctx.font = `900 76px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lettre, 120, cy - 165); ctx.restore();
}
function chrono(t) { // « OU », puis 3-2-1
  const run = t > LIRE, left = clamp(1 - (t - LIRE) / CH), n = Math.ceil(left * 3), beat = run ? 1 + 0.16 * (1 - ((left * 3) % 1 === 0 ? 1 : (1 - (left * 3) % 1))) : 1;
  ctx.save(); ctx.translate(540, 860); ctx.scale(beat, beat); ctx.fillStyle = '#0b0b10'; circle(0, 0, 118); ctx.lineWidth = 18; ctx.strokeStyle = '#3f3f46'; ctx.beginPath(); ctx.arc(0, 0, 104, 0, Math.PI * 2); ctx.stroke();
  if (run && left > 0) { ctx.strokeStyle = n === 1 ? '#ef4444' : '#fde047'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 104, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.font = `900 ${run ? 120 : 84}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(run ? String(Math.max(1, n)) : 'OU', 0, 6); ctx.restore();
}
const FINQ = Q.length * DQ;
const SC = [{ d: 33, fixe: true, sfx: [], draw(t) {
    if (t < FINQ) {
      const i = Math.floor(t / DQ), u = t - i * DQ, q = Q[i], k0 = i === 0 ? 1 : clamp(u / 0.3); // la 1re question est là dès la 1re image
      moitie(0, 860, TONS[i][0], q[0], q[1], 'A', u, -1, k0); moitie(860, H, TONS[i][1], q[2], q[3], 'B', u, 1, i === 0 ? 1 : clamp((u - 0.12) / 0.3)); ctx.fillStyle = '#0b0b10'; ctx.fillRect(0, 852, W, 16); chrono(u);
      ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(290, 70, 500, 92, 46); ctx.fill(); rich(i === 4 ? '*LA PLUS DURE*' : `TU PRÉFÈRES *${i + 1}/5*`, 540, 88, 480, 44, { stroke: false, hl: '#fde047' });
      if (u > DQ - 0.16) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (u - DQ + 0.16) / 0.16})`; ctx.fillRect(0, 0, W, H); }
    } else { const u = t - FINQ; const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#7c3aed'); g.addColorStop(1, '#db2777'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      pop(seg(u, 0, 0.25), 540, 480, () => rich('Écris tes *5 lettres*', 540, 380, 1000, 104)); 'ABBAB'.split('').forEach((c, i) => { const a = 0.4 + i * 0.16; if (u > a) pop(seg(u, a, a + 0.18), 180 + i * 180, 800, () => { ctx.fillStyle = c === 'A' ? '#e11d48' : '#2563eb'; rr(105 + i * 180, 725, 150, 150, 30); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 100px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c, 180 + i * 180, 806); }); });
      alpha(seg(u, 1.4, 1.6), () => { rich('en commentaire 👇', 540, 960, 900, 76); rich('Quelqu\'un a *les mêmes que toi* ?', 540, 1150, 940, 64); }); }
  },
  musique(t0) {
    const out = sfxBus, tone = (type, f, at, dur, peak, f1) => { const o = osc(type, t0 + at, dur), g = AC.createGain(); o.frequency.setValueAtTime(f, t0 + at); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + at + dur); env(g, t0 + at, 0.006, peak, dur); o.connect(g).connect(out); };
    const beat = 60 / 124, bass = [98, 98, 116.5, 87.3];
    for (let b = 0; b * beat < 32.4; b++) { const at = b * beat; tone('sine', 130, at, 0.18, 0.34, 45); if (b % 2) { const s = noise(t0 + at, 0.1), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'highpass'; f.frequency.value = 1800; env(g, t0 + at, 0.002, 0.1, 0.09); s.connect(f).connect(g).connect(out); } tone('triangle', bass[(b >> 2) % 4], at + beat / 2, 0.2, 0.2); if (b % 4 === 3) tone('square', bass[(b >> 2) % 4] * 4, at + beat / 2, 0.1, 0.03); }
    for (let i = 0; i < Q.length; i++) { if (i) SFX.whoosh(t0 + i * DQ - 0.1); for (let n = 0; n < 3; n++) tone('square', n === 2 ? 990 : 660, i * DQ + LIRE + n * CH / 3, 0.09, 0.16); SFX.ding(t0 + i * DQ + LIRE + CH); }
    SFX.boom(t0 + FINQ); for (let i = 0; i < 5; i++) SFX.pop(t0 + FINQ + 0.4 + i * 0.16);
  } }];
