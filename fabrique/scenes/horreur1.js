// ---------- Horreur : « Maman » m'écrit à 3h07 (39 s, une seule scène) ----------
const UI = "Inter, 'Helvetica Neue', system-ui, sans-serif";
const MSG = [ // [moment, moi ?, texte ou 'PHOTO']
  [0.5, 0, 'Tu dors ?'], [2.6, 1, 'Non. J\'entends du bruit dans le couloir.'], [5.2, 0, 'C\'est moi. J\'ai oublié mes clés.'], [7.4, 0, 'Ouvre-moi.'],
  [9.4, 1, 'Ok, j\'arrive.'], [11.4, 0, 'Vite. J\'ai froid.'], [19.4, 0, 'Pourquoi tu t\'arrêtes ?'], [21.8, 0, 'Je vois tes pieds sous la porte.'],
  [24.2, 1, 'Vous êtes qui ???'], [27.6, 0, 'Je ne suis plus derrière la porte.'], [30.6, 0, 'PHOTO'],
];
const PAPA = [14.0, 19.0], NOIR = 34.2, CRI = 36.6, FIN = 37.5;
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
function corridor(x, y, w, h) { // la photo : toi, de dos, face à la porte
  ctx.save(); rr(x, y, w, h, 34); ctx.clip(); ctx.fillStyle = '#05070a'; ctx.fillRect(x, y, w, h);
  const cx = x + w / 2, dy = y + h * 0.2, dw = w * 0.34, dh = h * 0.5;
  ctx.fillStyle = '#0d1218'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx - w * 0.27, dy - 20); ctx.lineTo(cx - w * 0.27, dy + dh); ctx.lineTo(x, y + h); ctx.fill();
  ctx.fillStyle = '#0a0e13'; ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(cx + w * 0.27, dy - 20); ctx.lineTo(cx + w * 0.27, dy + dh); ctx.lineTo(x + w, y + h); ctx.fill();
  ctx.fillStyle = '#1b2026'; ctx.fillRect(cx - dw / 2, dy, dw, dh); ctx.strokeStyle = '#2b323b'; ctx.lineWidth = 4; ctx.strokeRect(cx - dw / 2 + 16, dy + 18, dw - 32, dh * 0.4); ctx.strokeRect(cx - dw / 2 + 16, dy + dh * 0.52, dw - 32, dh * 0.4);
  ctx.fillStyle = '#fef3c7'; ctx.fillRect(cx - dw / 2, dy + dh - 5, dw, 6);
  const g = ctx.createRadialGradient(cx, y + h * 0.55, 10, cx, y + h * 0.55, w * 0.45); g.addColorStop(0, 'rgba(147,197,253,.45)'); g.addColorStop(1, 'rgba(147,197,253,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#020305'; circle(cx, y + h * 0.5, w * 0.1); rr(cx - w * 0.17, y + h * 0.6, w * 0.34, h * 0.5, 50); ctx.fill();
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(255,255,255,${rnd(i + Math.floor(T * 12)) * 0.10})`; ctx.fillRect(x + rnd(i * 3.1 + Math.floor(T * 12)) * w, y + rnd(i * 7.7) * h, 4, 4); }
  ctx.restore();
}
function shape(m) { ctx.font = `600 50px ${UI}`; if (m[2] === 'PHOTO') return { w: 560, h: 640 }; const L = wrapPlain(m[2], 640); return { L, w: Math.max(...L.map(l => ctx.measureText(l).width)) + 76, h: L.length * 64 + 52 }; }
function sms(t) {
  const peur = clamp((t - 14) / 18);
  ctx.fillStyle = '#0b0d12'; ctx.fillRect(0, 0, W, H);
  // fil de discussion, calé en bas, qui remonte à chaque message
  const seen = MSG.filter(m => t >= m[0]), next = MSG.find(m => t < m[0] && !m[1] && t > m[0] - 1.3 && !(t > PAPA[0] && t < PAPA[1])), typing = next && t > next[0] - 1.3;
  let y = 1500 - (typing ? 116 : 0);
  if (typing) { ctx.fillStyle = '#262a33'; rr(60, 1500 - 92, 170, 92, 46); ctx.fill(); for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(229,231,235,${0.35 + 0.6 * Math.max(0, Math.sin(T * 9 - i))})`; circle(108 + i * 38, 1500 - 46, 11); } }
  for (let i = seen.length - 1; i >= 0 && y > 200; i--) {
    const m = seen[i], s = shape(m), p = eOut(clamp((t - m[0]) / 0.22)); y -= (s.h + 26) * p; const x = m[1] ? W - 60 - s.w : 60;
    ctx.save(); ctx.globalAlpha = p; ctx.translate(x + (m[1] ? s.w : 0), y + s.h); ctx.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p); ctx.translate(-(x + (m[1] ? s.w : 0)), -(y + s.h));
    if (m[2] === 'PHOTO') corridor(x, y, s.w, s.h); else { ctx.fillStyle = m[1] ? '#2563eb' : (m[0] > 19 ? '#3a1518' : '#262a33'); rr(x, y, s.w, s.h, 44); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `600 50px ${UI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; s.L.forEach((l, k) => ctx.fillText(l, x + 38, y + 58 + k * 64)); }
    ctx.restore();
  }
  // en-tête
  ctx.fillStyle = '#12151c'; ctx.fillRect(0, 0, W, 330); ctx.fillStyle = '#23262f'; ctx.fillRect(0, 328, W, 3);
  ctx.fillStyle = '#fff'; ctx.font = `700 42px ${UI}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(t < 20 ? '03:07' : '03:08', 60, 70);
  const bat = Math.max(1, Math.round(lerp(4, 0.6, t / NOIR))); ctx.textAlign = 'right'; ctx.fillStyle = '#ef4444'; ctx.fillText(bat + ' %', 930, 70); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5; rr(948, 50, 66, 38, 9); ctx.stroke(); ctx.fillRect(955, 57, 5 + bat * 3, 24);
  ctx.fillStyle = '#db2777'; circle(120, 220, 58); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `800 60px ${UI}`; ctx.fillText('M', 120, 224);
  ctx.textAlign = 'left'; ctx.font = `800 56px ${UI}`; ctx.fillText('Maman ❤️', 210, 200); ctx.font = `500 36px ${UI}`; ctx.fillStyle = '#22c55e'; ctx.fillText('en ligne', 210, 256);
  // champ de saisie : on voit la réponse s'écrire
  ctx.fillStyle = '#12151c'; ctx.fillRect(0, 1540, W, H - 1540); ctx.fillStyle = '#23262f'; rr(60, 1580, 830, 100, 50); ctx.fill(); ctx.fillStyle = '#2563eb'; circle(970, 1630, 50); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(955, 1605); ctx.lineTo(998, 1630); ctx.lineTo(955, 1655); ctx.fill();
  const mine = MSG.find(m => m[1] && t < m[0] && t > m[0] - 1.2); ctx.font = `500 42px ${UI}`; ctx.fillStyle = mine ? '#fff' : '#6b7280'; if (mine) { const n = Math.floor(mine[2].length * clamp((t - mine[0] + 1.2) / 1.0)); let s = mine[2].slice(0, n); while (ctx.measureText(s).width > 740) s = s.slice(1); ctx.fillText(s + (Math.floor(T * 4) % 2 ? '|' : ''), 105, 1632); } else ctx.fillText('Message', 105, 1632);
  // la notification de papa
  if (t > PAPA[0] && t < PAPA[1]) { const p = eOut(clamp((t - PAPA[0]) / 0.3)) * (1 - eIn3(clamp((t - PAPA[1] + 0.3) / 0.3))), by = lerp(-360, 380, p);
    ctx.fillStyle = `rgba(0,0,0,${0.62 * p})`; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 50; ctx.fillStyle = '#f3f4f6'; rr(50, by, 980, 400, 50); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#1d4ed8'; circle(130, by + 82, 46); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `800 48px ${UI}`; ctx.fillText('P', 130, by + 86); ctx.textAlign = 'left'; ctx.fillStyle = '#111'; ctx.font = `800 50px ${UI}`; ctx.fillText('Papa', 200, by + 84); ctx.font = `500 34px ${UI}`; ctx.fillStyle = '#6b7280'; ctx.fillText('maintenant', 800, by + 84);
    ctx.fillStyle = '#111'; ctx.font = `600 50px ${UI}`; wrapPlain('Je suis à l\'hôpital avec maman. On lui a volé son téléphone ce soir.', 880).forEach((l, k) => ctx.fillText(l, 95, by + 180 + k * 66)); }
  // ambiance : assombrissement, rouge, scintillement
  const v = ctx.createRadialGradient(540, 960, 500 - 180 * peur, 540, 960, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(${Math.round(70 * peur)},0,0,${0.45 + 0.45 * peur})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (t > 24 && rnd(Math.floor(T * 15)) > 0.86) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H); }
}
const eIn3 = x => x * x * x;
function pale(k, open) { // le visage : sort de l'ombre, asymétrique, à moitié caché par les cheveux
  ctx.save(); ctx.scale(k, k); ctx.filter = 'blur(2.5px)';
  let g = ctx.createRadialGradient(-40, 60, 20, 0, 0, 300); g.addColorStop(0, '#b9b2a6'); g.addColorStop(0.45, '#7d786f'); g.addColorStop(0.8, '#2b2927'); g.addColorStop(1, '#060606'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, -290); ctx.bezierCurveTo(190, -290, 215, -60, 170, 70); ctx.bezierCurveTo(145, 190, 80, 330 + 60 * open, 0, 340 + 70 * open); ctx.bezierCurveTo(-80, 330 + 60 * open, -150, 190, -172, 70); ctx.bezierCurveTo(-215, -60, -190, -290, 0, -290); ctx.fill();
  for (const [ex, ey, er] of [[-78, -62, 66], [84, -50, 74]]) { g = ctx.createRadialGradient(ex, ey, 6, ex, ey, er); g.addColorStop(0, '#000'); g.addColorStop(0.62, '#050303'); g.addColorStop(1, 'rgba(5,3,3,0)'); ctx.fillStyle = g; ell(ex, ey, er, er * 1.08); ctx.fill(); } // orbites
  g = ctx.createLinearGradient(0, -20, 0, 90); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(34, 78); ctx.lineTo(-26, 82); ctx.fill();
  for (const c of [-1, 1]) { g = ctx.createRadialGradient(c * 130, 120, 5, c * 130, 120, 95); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ell(c * 130, 120, 95, 110); ctx.fill(); } // joues creuses
  const mh = 16 + 118 * open; ctx.fillStyle = '#050101'; ctx.beginPath(); ctx.moveTo(-118, 168); ctx.quadraticCurveTo(0, 196, 122, 158); ctx.quadraticCurveTo(70, 190 + mh * 1.5, 4, 192 + mh * 1.45); ctx.quadraticCurveTo(-70, 190 + mh * 1.5, -118, 168); ctx.fill(); // sourire trop large
  ctx.filter = 'blur(1.2px)'; ctx.fillStyle = '#8f8871'; for (let i = 0; i < 13; i++) { const x = -102 + i * 17, u = 1 - Math.pow((x + 2) / 118, 2); ctx.beginPath(); ctx.moveTo(x - 7, 176 + 10 * u); ctx.lineTo(x + 7, 176 + 10 * u); ctx.lineTo(x + (rnd(i) - 0.5) * 6, 176 + 10 * u + (10 + 26 * open) * (0.6 + rnd(i + 4) * 0.6) * Math.max(0.25, u)); ctx.fill(); }
  ctx.fillStyle = '#e8f0ff'; ctx.shadowColor = '#cfe0ff'; ctx.shadowBlur = 26; circle(-76, -58, 6 + 3 * open); circle(82, -46, 7 + 3 * open); ctx.shadowBlur = 0;
  ctx.filter = 'blur(1px)'; ctx.strokeStyle = '#020202'; for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x0 = side * rnd(i) * 120, x1 = side * (70 + rnd(i + 50) * 190); ctx.lineWidth = 5 + rnd(i + 9) * 13; ctx.beginPath(); ctx.moveTo(x0, -300); ctx.bezierCurveTo(side * 170, -240, x1 + side * 40, 40, x1 + (rnd(i + 20) - 0.5) * 60, 420 + rnd(i + 30) * 160); ctx.stroke(); }
  for (let i = 0; i < 6; i++) { ctx.lineWidth = 3 + rnd(i) * 4; ctx.beginPath(); ctx.moveTo(-60 + i * 22, -290); ctx.quadraticCurveTo(-30 + i * 24, -60, -70 + i * 34, 260 + rnd(i) * 120); ctx.stroke(); }
  ctx.filter = 'none'; ctx.restore();
}
function ending(t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < CRI) { const p = clamp((t - NOIR - 0.4) / 1.6); // ton reflet dans l'écran noir… et quelqu'un derrière
    ctx.globalAlpha = 0.30 * p; const g = ctx.createRadialGradient(540, 1040, 40, 540, 1040, 520); g.addColorStop(0, '#64748b'); g.addColorStop(1, '#000'); ctx.fillStyle = g; ell(540, 1040, 230, 300); ctx.fill(); rr(180, 1380, 720, 700, 220); ctx.fill(); ctx.globalAlpha = 1;
    if (t < NOIR + 0.8) { ctx.globalAlpha = 1 - seg(t, NOIR + 0.5, NOIR + 0.8); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 10; rr(430, 880, 200, 110, 20); ctx.stroke(); ctx.fillStyle = '#ef4444'; rr(640, 915, 14, 40, 6); ctx.fill(); rr(444, 894, 20, 82, 8); ctx.fill(); ctx.globalAlpha = 1; }
    const q = clamp((t - NOIR - 1.1) / 1.2); ctx.globalAlpha = 0.72 * q; ctx.save(); ctx.translate(790, 780 - 40 * q); pale(0.72, 0); ctx.restore(); ctx.globalAlpha = 1;
  } else if (t < FIN) { const k = (t - CRI) / (FIN - CRI), n = Math.floor(T * 30); ctx.fillStyle = n % 5 < 1 ? '#5b0d0d' : '#000'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540 + (rnd(n) - 0.5) * 90, 900 + (rnd(n + 9) - 0.5) * 90); ctx.rotate((rnd(n + 3) - 0.5) * 0.25); pale(1.7 + 1.5 * eOut(clamp(k * 1.6)), 1); ctx.restore(); for (let i = 0; i < 400; i++) { ctx.fillStyle = `rgba(255,255,255,${rnd(i + n) * 0.13})`; ctx.fillRect(rnd(i * 3.3 + n) * W, rnd(i * 5.1 + n) * H, 6, 6); } if (n % 7 === 3) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } }
  else alpha(seg(t, FIN + 0.25, FIN + 0.6), () => rich('Et toi, tu as *fermé ta porte* ?', 540, 800, 900, 84, { hl: '#ef4444' }));
}
const SC = [{ d: 40, fixe: true, sfx: [], draw(t) {
    if (t < NOIR) { sms(t); if (t < 2.4) alpha(1 - seg(t, 2.1, 2.4), () => { ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, 560, W, 420); rich('Ne lis pas ça', 540, 600, 1000, 110); rich('*TOUT SEUL* LA NUIT', 540, 770, 1040, 88, { hl: '#ef4444' }); }); } else ending(t);
  },
  musique(t0) {
    const out = sfxBus, G = () => { const g = AC.createGain(); g.connect(out); return g; };
    const tone = (type, f0, at, dur, peak, f1) => { const o = osc(type, t0 + at, dur), g = G(); o.frequency.setValueAtTime(f0, t0 + at); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + at + dur); env(g, t0 + at, 0.01, peak, dur); o.connect(g); };
    // nappe grave qui monte jusqu'au noir
    for (const [f, d] of [[41, 0], [43.5, 0], [61.7, 0], [92, 14], [97.5, 14], [130, 24]]) { const o = osc('sawtooth', t0 + d, NOIR - d), l = AC.createBiquadFilter(), g = G(); l.type = 'lowpass'; l.frequency.setValueAtTime(120, t0 + d); l.frequency.linearRampToValueAtTime(520, t0 + NOIR); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + d); g.gain.linearRampToValueAtTime(0.05, t0 + d + 3); g.gain.linearRampToValueAtTime(0.15, t0 + NOIR - 0.05); g.gain.linearRampToValueAtTime(0.0001, t0 + NOIR); o.connect(l).connect(g); }
    { const s = noise(t0, NOIR), f = AC.createBiquadFilter(), g = G(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(260, t0); f.frequency.linearRampToValueAtTime(700, t0 + NOIR); g.gain.setValueAtTime(0.05, t0); g.gain.linearRampToValueAtTime(0.16, t0 + NOIR - 0.05); g.gain.linearRampToValueAtTime(0.0001, t0 + NOIR); s.connect(f).connect(g); }
    for (const m of MSG) { if (m[1]) { tone('sine', 520, m[0], 0.14, 0.3, 880); for (let i = 0; i < 9; i++) { const s = noise(t0 + m[0] - 1.15 + i * 0.115, 0.03), f = AC.createBiquadFilter(), g = G(); f.type = 'highpass'; f.frequency.value = 2500; env(g, t0 + m[0] - 1.15 + i * 0.115, 0.002, 0.22, 0.025); s.connect(f).connect(g); } } else { const low = m[0] > 19 ? 0.5 : 1; tone('sine', 1046 * low, m[0], 0.28, 0.4); tone('sine', 1396 * low, m[0] + 0.1, 0.4, 0.35); } }
    tone('triangle', 784, PAPA[0], 0.3, 0.45); tone('triangle', 1175, PAPA[0] + 0.14, 0.5, 0.45);
    for (const a of [8.4, 8.75, 9.1, 12.7, 12.95, 13.2]) { tone('sine', 130, a, 0.16, 0.85, 55); const s = noise(t0 + a, 0.06), f = AC.createBiquadFilter(), g = G(); f.type = 'lowpass'; f.frequency.value = 700; env(g, t0 + a, 0.002, 0.7, 0.05); s.connect(f).connect(g); } // on frappe
    for (let a = 15.5, gap = 1.0; a < NOIR - 0.3; a += gap, gap = Math.max(0.46, gap * 0.965)) { tone('sine', 62, a, 0.14, 0.9, 38); tone('sine', 56, a + 0.2, 0.14, 0.6, 36); }
    tone('sine', 300, NOIR, 0.25, 0.4, 60);
    { const s = noise(t0 + NOIR + 0.9, 1.4), f = AC.createBiquadFilter(), g = G(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2; g.gain.setValueAtTime(0.0001, t0 + NOIR + 0.9); g.gain.linearRampToValueAtTime(0.13, t0 + NOIR + 1.7); g.gain.linearRampToValueAtTime(0.0001, t0 + NOIR + 2.3); s.connect(f).connect(g); } // un souffle
    for (const f of [640, 690, 905, 1280]) { const o = osc('sawtooth', t0 + CRI, 0.85), g = G(); o.frequency.setValueAtTime(f * 0.7, t0 + CRI); o.frequency.linearRampToValueAtTime(f * 1.35, t0 + CRI + 0.15); o.frequency.linearRampToValueAtTime(f * 0.9, t0 + CRI + 0.85); env(g, t0 + CRI, 0.02, 0.24, 0.85); o.connect(g); }
    { const s = noise(t0 + CRI, 0.8), g = G(); env(g, t0 + CRI, 0.01, 0.4, 0.8); s.connect(g); } tone('sine', 90, CRI, 0.8, 0.9, 32);
  } }];
