// ---------- Le patron appelle pendant les vacances ----------
const BOSS = { skin: '#eec39a', shirt: '#334155', pants: '#111827', hair: '#57534e', style: 'bald', tie: true };
function bgBeach() {
  let g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#bae6fd'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fde047'; circle(860, 520, 95);
  ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 980, W, 260); ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6; i++) { rr((i * 230 + T * 60) % 1300 - 160, 1030 + (i % 3) * 60, 140, 8, 4); ctx.fill(); }
  ctx.fillStyle = '#fcd34d'; ctx.fillRect(0, 1230, W, H - 1230); ctx.fillStyle = '#7c2d12'; ctx.fillRect(108, 860, 18, 560); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(117, 880, 210, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(117, 880, 210, Math.PI * 1.33, Math.PI * 1.66); ctx.lineTo(117, 880); ctx.fill();
}
function appel(t, t0, n) { const s = Math.sin(T * 45) * 7; pop(seg(t, t0, t0 + 0.2), 540, 560, () => { ctx.fillStyle = '#0f172a'; rr(150 + s, 420, 780, 270, 50); ctx.fill(); rich('📞 LE PATRON', 540 + s, 455, 740, 72, { stroke: false }); rich(n, 540 + s, 575, 740, 56, { stroke: false, hl: '#f87171' }); }); }
// t 0-1.4 : la plage ; 1.4-2.4 : le téléphone sonne ; 2.4 : le patron s'énerve
function vacances(t) {
  bgBeach(); const y = P(YOU, { x: 560, y: 1500, s: 0.95, mood: t < 1.4 ? 'happy' : t < 2.4 ? 'neutral' : 'shocked', armR: t < 1.4 ? 1.6 : 1.5, look: 1 });
  if (t < 1.4) { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(y.R.x - 28, y.R.y - 80); ctx.lineTo(y.R.x + 28, y.R.y - 80); ctx.lineTo(y.R.x + 16, y.R.y); ctx.lineTo(y.R.x - 16, y.R.y); ctx.fill(); } else phone(y.R.x + 12, y.R.y - 30, 0.1, 1.5);
  if (t > 1.4 && t < 2.4) appel(t, 1.4, 'Appel entrant…');
  if (t >= 2.4 && t < 3.9) bubble(90, 330, 900, 'Réponds ou t\'es viré !', 74, y.R.x, y.R.y - 80, seg(t, 2.4, 2.55), { color: '#b91c1c' });
}
const SC = energique({
  story: vacances, hookAt: 4, hook: ['Ton patron appelle *en vacances*…', 'TU *RÉPONDS* ?'],
  s1: { t: [0, 1.35], cap: 'Enfin *en vacances*.', sfx: [[0.6, 'pop']] },
  s2: { t: [1.45, 3.7], hit: 2.4, caps: ['Ton *patron* appelle…', '…et il te *menace* !'], sfx: [[0.1, 'ding'], [0.6, 'ding'], [1.1, 'ding']] },
  s3: { cap: 'Tu ignores. Il *insiste*.', sfx: [[0.2, 'ding'], [0.9, 'ding'], [1.6, 'ding'], [2.3, 'ding']], draw(t) { bgOffice(); ctx.fillStyle = '#7c2d12'; rr(20, 330, 440, 170, 12); ctx.fill(); rich('BUREAU', 240, 385, 400, 48); P(BOSS, { x: 540, y: 1500, s: 1.0, mood: 'angry', armR: 2.2 + Math.sin(T * 14) * 0.3, talk: true }); appel(t, 0.1, `*${Math.min(17, 3 + Math.floor(t * 6))}* appels manqués`); } },
  question: 'Tu es *obligé* de répondre ?', answers: ['OUI', 'NON'],
  rewind: { from: 3.6, to: 0.4, label: 'JOUR 1', circles: [[560, 1200, 260, 380]], cap: 'On rembobine… *il avait signé*.' },
  detail: { caps: ['Tes congés étaient *validés*…', '…et *signés* par lui.'], draw(t) {
    bgDark('#1e3a8a', '#020617'); pop(seg(t, 0, 0.25), 540, 830, () => { ctx.fillStyle = '#fff'; rr(200, 420, 680, 760, 24); ctx.fill(); rich('DEMANDE DE CONGÉS', 540, 465, 640, 52, { stroke: false, fill: '#111' }); rich('du 28 déc. au 4 janv.', 540, 620, 620, 52, { stroke: false, fill: '#374151' }); ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i <= 60 * clamp((t - 0.4) / 1.4); i++) ctx.lineTo(330 + i * 7, 1060 + Math.sin(i * 0.75) * (34 - i * 0.4)); ctx.stroke(); });
    if (t > 2.2) pop(seg(t, 2.2, 2.4), 540, 850, () => { ctx.save(); ctx.translate(540, 850); ctx.rotate(-0.12); ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 14; rr(-250, -75, 500, 150, 20); ctx.stroke(); rich('*VALIDÉ*', 0, -48, 480, 96, { stroke: false, hl: '#16a34a' }); ctx.restore(); }); } },
  law: { cap: 'Tu as le *droit de déconnecter*.', code: 'CODE DU TRAVAIL', art: 'Art. L2242-17', text: 'Le *droit à la déconnexion* protège ton *repos* et tes *congés*.', box: 'Ne pas répondre : *pas une faute*.' },
  list: { cap: 'Il *insiste* ? Protège-toi.', items: ['*Garde* les messages', 'Réponds *à ton retour*', 'Viré ? *Prud\'hommes*'] },
  answer: 'NON', answerCap: 'En congés, *tu coupes*.', loop: 'Ton patron t\'a déjà *fait ça* ?',
});
