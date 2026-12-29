// ---------- Manger au supermarché avant de payer ----------
const VIGILE = { skin: '#eec39a', shirt: '#0f172a', pants: '#111827', hair: '#57534e', style: 'short', tie: true };
function chips(x, y, s, rot = 0, vide = false) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, vide ? s * 0.62 : s); ctx.fillStyle = vide ? '#a16207' : '#eab308'; ctx.beginPath(); ctx.moveTo(-75, -105); for (let i = 0; i <= 10; i++) ctx.lineTo(-75 + i * 15, -105 + (i % 2) * 12); ctx.lineTo(68, 0); ctx.lineTo(75, 105); ctx.lineTo(-75, 105); ctx.lineTo(-68, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#dc2626'; ell(0, 0, 58, 36); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CHIPS', 0, 2); ctx.restore(); }
function bgRayon() {
  let g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#e2e8f0'); g.addColorStop(1, '#94a3b8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 470, W, 100); ctx.fillStyle = '#fff'; ctx.font = `900 60px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RAYON APÉRO', 540, 524);
  for (let r = 0; r < 4; r++) { ctx.fillStyle = '#475569'; ctx.fillRect(0, 760 + r * 200, W, 20); for (let i = 0; i < 9; i++) { ctx.fillStyle = ['#eab308', '#22c55e', '#f97316', '#3b82f6', '#ec4899'][(i * 2 + r) % 5]; rr(12 + i * 120, 625 + r * 200, 96, 135, 12); ctx.fill(); } }
  ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 1390, W, H - 1390);
}
// t 0-1.4 : tu manges ; 1.4-2.4 : tu caches le paquet vide ; 2.4 : le vigile
function grignote(t) {
  bgRayon(); const vu = t > 2.4;
  const y = P(YOU, { x: 380, y: 1500, s: 0.95, mood: t < 1.4 ? 'happy' : vu ? 'shocked' : 'evil', armR: t < 1.4 ? 1.7 + Math.sin(T * 9) * 0.3 : t < 2.0 ? 1.5 : 0.3, talk: t < 1.4, sweat: vu, look: 1 });
  if (t < 1.9) chips(y.R.x + 20, y.R.y - 50, 1, 0.1, t > 1.4); else chips(640, 1090, 0.8, 1.2, true);
  if (vu) { const v = lerp(1250, 850, eOut(clamp((t - 2.4) / 0.35))); P(VIGILE, { x: v, y: 1500, s: 1.02, flip: true, mood: 'angry', armR: 1.5, talk: true, look: -1 }); if (t < 3.9) bubble(330, 600, 690, 'Suivez-moi.', 76, 850, 900, seg(t, 2.5, 2.65), { color: '#b91c1c' }); }
}
const SC = energique({
  story: grignote, hookAt: 1.0, hook: ['Tu manges *avant de payer*…', 'C\'EST UN *VOL* ?'],
  s1: { t: [0, 1.35], cap: 'Une petite *faim* en faisant les courses.', sfx: [[0.6, 'crackle', 0.6], [2, 'crackle', 0.6]] },
  s2: { t: [1.45, 3.7], hit: 2.4, caps: ['Le paquet est *vide*…', '…le *vigile* t\'arrête !'], sfx: [[0.8, 'pop']] },
  s3: { cap: 'Direction *le petit bureau*.', sfx: [[0.4, 'pop'], [1.2, 'pop']], draw(t) { bgOffice(); ctx.fillStyle = '#7c2d12'; rr(20, 330, 440, 170, 12); ctx.fill(); rich('SÉCURITÉ', 240, 385, 400, 44); P(VIGILE, { x: 780, y: 1500, s: 1.0, flip: true, mood: 'angry', armR: 1.4, talk: true, look: -1 }); P(YOU, { x: 300, y: 1500, s: 0.9, mood: 'worried', sweat: true, look: 1 }); badge(t, 0.4, 540, 'PAQUET : 2,50\u00a0€', '#dc2626'); } },
  question: 'Pour *des chips*… c\'est un *vol* ?', answers: ['NON', 'OUI'],
  rewind: { from: 3.6, to: 1.95, label: 'CAMÉRA 4', circles: [[640, 1090, 130, 120]], cap: 'On rembobine… *regarde le rayon*.' },
  detail: { caps: ['Tu as *caché* le paquet vide…', '…au lieu de *le garder*.'], draw(t) {
    bgRayon(); dim(0.35); chips(540, 960, 2.6, 0.25, true); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 16; ell(540, 960, 290 + 14 * Math.sin(T * 8), 250); ctx.stroke(); badge(t, 2.3, 330, 'IMPAYÉ ET CACHÉ', '#dc2626'); } },
  law: { cap: 'Tout se joue sur *ton intention*.', code: 'CODE PÉNAL', art: 'Art. 311-1 et 311-3', text: 'Prendre *sans intention de payer*, même 2,50\u00a0€, c\'est un *vol*.', box: 'Jusqu\'à *3\u00a0ans* et *45\u00a0000\u00a0€*.' },
  list: { cap: 'Un apéro *très cher*.', items: ['Le paquet *à payer*', 'Une *amende*', '*Interdit* de magasin ?'] },
  answer: 'OUI', answerCap: 'Garde le paquet et *paie-le*.', loop: 'Tu l\'as déjà *fait* ?',
});
