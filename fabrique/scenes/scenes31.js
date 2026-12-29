// ---------- Prendre la carte bancaire de sa mère ----------
const MAMAN = { skin: '#f5d0a9', shirt: '#be185d', pants: '#1f2937', hair: '#6b4423', style: 'bun' };
function cb(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#1d4ed8'; rr(-120, -75, 240, 150, 18); ctx.fill(); ctx.fillStyle = '#facc15'; rr(-95, -35, 48, 38, 6); ctx.fill(); ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { rr(-95 + i * 50, 25, 36, 10, 4); ctx.fill(); } ctx.restore(); }
// t 0-1.4 : tu prends la carte dans le sac ; 1.4-2.4 : tu paies ; 2.4 : elle arrive
function carteMaman(t) {
  bgLiving(); const caught = t > 2.4;
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(560, 1290, 480, 30); ctx.fillRect(600, 1320, 26, 180); ctx.fillRect(980, 1320, 26, 180); ctx.strokeStyle = '#9f1239'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(700, 1170, 56, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#e11d48'; rr(610, 1165, 180, 130, 26); ctx.fill();
  if (caught) P(MAMAN, { x: lerp(1200, 860, eOut(clamp((t - 2.4) / 0.35))), y: 1500, s: 0.95, flip: true, mood: 'angry', armR: 1.5, talk: true, look: -1 });
  const y = P(YOU, { x: 340, y: 1500, s: 0.92, mood: t < 1.4 ? 'evil' : caught ? 'shocked' : 'happy', armR: t < 0.8 ? 1.25 : 1.6, sweat: caught, look: 1 });
  if (t > 0.8) cb(y.R.x + 30, y.R.y - 40, 0.85, 0.15);
  if (t > 1.5 && t < 2.4) pop(seg(t, 1.5, 1.7), 540, 480, () => { ctx.fillStyle = '#fff'; rr(170, 400, 740, 170, 36); ctx.fill(); rich('Console de jeux', 540, 418, 700, 46, { stroke: false, fill: '#475569' }); rich('*300\u00a0€ payés*', 540, 478, 700, 64, { stroke: false, hl: '#16a34a' }); });
  if (caught && t < 3.9) bubble(180, 330, 870, 'C\'est quoi ces 300\u00a0€ ?!', 64, 860, 930, seg(t, 2.55, 2.7), { color: '#b91c1c' });
}
const SC = energique({
  story: carteMaman, hookAt: 1.1, hook: ['Tu prends la *carte de ta mère*…', 'C\'EST UN *VOL* ?'],
  s1: { t: [0, 1.35], cap: 'Son sac est *ouvert*…', sfx: [[2.3, 'pop']] },
  s2: { t: [1.5, 3.7], hit: 2.4, caps: ['300\u00a0€, *la console* est à toi…', '…elle voit *le débit* !'], sfx: [[0.3, 'cash']] },
  s3: { cap: 'Elle menace de *porter plainte*.', sfx: [[0.4, 'pop'], [1.2, 'pop']], draw(t) { bgLiving(); P(MAMAN, { x: 760, y: 1500, s: 1.0, flip: true, mood: 'angry', armR: 2.2, talk: true, look: -1 }); P(YOU, { x: 300, y: 1500, s: 0.9, mood: 'worried', sweat: true, look: 1 }); badge(t, 0.4, 330, 'DÉBIT : − 300\u00a0€', '#dc2626'); badge(t, 1.2, 490, 'SA PROPRE MÈRE', '#7c3aed'); } },
  question: 'C\'est *ta mère*… tu peux être *puni* ?', answers: ['NON', 'OUI'],
  rewind: { from: 3.6, to: 0.9, label: 'LE SAC', circles: [[520, 1190, 170, 150]], cap: 'On rembobine… *qu\'as-tu pris* ?' },
  detail: { caps: ['Pas un billet : sa *carte*.', 'Et ça *change tout*.'], draw(t) {
    bgDark('#4c0519', '#020617'); pop(seg(t, 0, 0.25), 300, 760, () => { ctx.fillStyle = '#16a34a'; rr(110, 670, 380, 190, 16); ctx.fill(); rich('50\u00a0€', 300, 715, 360, 90); }); pop(seg(t, 0.4, 0.65), 780, 760, () => cb(780, 760, 1.55));
    if (t > 2.2) { pop(seg(t, 2.2, 2.4), 300, 960, () => rich('PAS DE *PROCÈS*', 300, 920, 440, 58, { hl: '#4ade80' })); pop(seg(t, 2.4, 2.6), 780, 960, () => rich('PROCÈS *POSSIBLE*', 780, 920, 440, 58, { hl: '#f87171' })); } } },
  law: { cap: 'En famille, il y a *une exception*.', code: 'CODE PÉNAL', art: 'Art. 311-12', text: 'Voler ses parents n\'est *pas poursuivi*… *sauf* un moyen de paiement.', box: 'Vol : jusqu\'à *3\u00a0ans* et *45\u00a0000\u00a0€*.' },
  list: { cap: 'Même *en famille*, ça coûte.', items: ['*Plainte* possible', '*300\u00a0€* à rendre', 'La *confiance* perdue'] },
  answer: 'OUI', answerCap: 'Sa carte, *tu demandes*.', loop: 'T\'as déjà *fait ça* ?',
});
