// ---------- Un laxatif dans le verre ----------
function glass(x, y, s = 1, tint = '#fb923c') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.moveTo(-32, -90); ctx.lineTo(32, -90); ctx.lineTo(24, 0); ctx.lineTo(-24, 0); ctx.fill(); ctx.fillStyle = tint; ctx.beginPath(); ctx.moveTo(-29, -62); ctx.lineTo(29, -62); ctx.lineTo(23, -4); ctx.lineTo(-23, -4); ctx.fill(); ctx.restore(); }
// t 0-1.3 : tu verses ; 1.3-2.4 : il boit ; 2.4 : il s'écroule
function prank(t) {
  bgLiving(); ctx.fillStyle = 'rgba(30,27,75,.4)'; ctx.fillRect(0, 0, W, H); if (t < 2.4) disco();
  const drink = t > 1.3 && t < 2.4, fall = eOut(seg(t, 2.4, 2.9));
  ctx.save(); ctx.translate(700 - fall * 330, 1500); ctx.rotate(fall * 1.5); ctx.translate(-700, -1500);
  const pal = P(PAL, { x: 700, y: 1500, s: 0.88, flip: true, mood: t < 2.2 ? 'happy' : 'shocked', armR: drink ? 2.3 : 0.3, look: t < 1.3 ? 1 : -1 }); if (drink) glass(pal.R.x, pal.R.y + 20, 1);
  ctx.restore();
  const you = P(YOU, { x: 260, y: 1500, s: 0.88, mood: t < 2.5 ? 'evil' : 'shocked', sweat: t > 2.6, armR: t < 1.3 ? 1.25 : 0.3, look: 1 });
  if (t < 1.3) { ctx.fillStyle = '#78350f'; rr(400, 1390, 160, 24, 8); ctx.fill(); ctx.fillRect(415, 1410, 14, 80); ctx.fillRect(531, 1410, 14, 80); glass(480, 1390, 1);
    ctx.fillStyle = '#fff'; rr(you.R.x - 10, you.R.y - 40, 44, 56, 8); ctx.fill(); ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 8; i++) circle(470 + (i * 7) % 24, 1235 + ((T * 260 + i * 22) % 85), 5); }
  if (t > 2.4 && t < 3.5) pop(seg(t, 2.4, 2.6), 620, 700, () => rich('BOUM !', 620, 650, 600, 120, { fill: '#facc15' }));
}
const SC = energique({
  story: prank, hookAt: 3.6, hook: ['Un *laxatif* dans le verre de ton pote…', '*PRISON* ?'],
  s1: { t: [0, 1.25], cap: 'En soirée, un *laxatif* dans son verre.', sfx: [[0.6, 'pop']] },
  s2: { t: [1.3, 3.6], hit: 2.4, caps: ['Il boit tout…', '…et il *s\'écroule* !'] },
  s3: { cap: 'Direction *les urgences*.', sfx: [[0, 'siren', 3], [0.5, 'pop']], draw(t) { prank(4); badge(t, 0.3, 300, '🚑 URGENCES', '#dc2626'); policeLights(0.2); } },
  question: 'C\'était *pour rigoler*… tu risques quoi ?', answers: ['RIEN', 'PRISON'],
  rewind: { from: 3.8, to: 0.9, label: '22:10', circles: [[480, 1350, 100, 120], [700, 1130, 140, 150]], cap: 'On rembobine… regarde *ton pote*.' },
  detail: { caps: ['Il t\'avait dit : *cœur fragile*…', '…et tu l\'as fait *quand même*.'], draw(t) {
    bgDark('#1e293b', '#020617'); phoneMsgs(540, 900, 1.2, 'Max', 'Samedi · 18:02', [[true, 'Ce soir on boit !'], [false, 'Doucement, j\'ai', 'le cœur fragile']], seg(t, 0.4, 0.7)); badge(t, 2.3, 230, 'TU LE SAVAIS', '#dc2626'); } },
  law: { cap: 'Une blague ? Non : *un délit*.', code: 'CODE PÉNAL', art: 'Art. 222-15', text: 'Faire avaler une *substance nuisible* est puni comme des *violences volontaires*.', box: 'Plus de 8 jours d\'ITT : *3\u00a0ans* et *45\u00a0000\u00a0€*.' },
  list: { cap: 'Et *tu paies tout*.', items: ['Ses *soins*', 'Son *arrêt de travail*', 'Son *préjudice*'] },
  answer: 'PRISON', answerCap: 'Une blague *peut tuer*.', loop: 'T\'aurais *ri*, toi ?',
});
