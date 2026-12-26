// ---------- Le garage piégé ----------
const KID = { skin: '#f5d0a9', shirt: '#22c55e', pants: '#1d4ed8', hair: '#92400e', style: 'spiky' };
const SHADOW = { skin: '#0b1120', shirt: '#0b1120', pants: '#0b1120', hair: '#0b1120', brow: '#0b1120', style: 'spiky' };
function clackTrap(x, y, shut) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#64748b'; ell(0, 0, 90, 14); ctx.fill(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 12; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * (shut ? 8 : 48), -10, 44, Math.PI, 0); ctx.stroke(); } ctx.restore(); }
function ball(x, y) { ctx.fillStyle = '#f97316'; circle(x, y, 38); ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 38, y); ctx.lineTo(x + 38, y); ctx.moveTo(x, y - 38); ctx.lineTo(x, y + 38); ctx.stroke(); }
function garageIn() {
  let g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#334155'); g.addColorStop(1, '#1e293b'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fde68a'; ctx.fillRect(700, 620, 330, 770); ctx.fillStyle = '#7dd3fc'; ctx.fillRect(720, 640, 290, 500); ctx.fillStyle = '#4ade80'; ctx.fillRect(720, 1140, 290, 250); // porte ouverte sur le jardin
  ctx.fillStyle = '#78350f'; ctx.fillRect(60, 760, 480, 24); ctx.fillRect(60, 980, 480, 24); ['#ef4444', '#3b82f6', '#facc15', '#a3a3a3'].forEach((c, i) => { ctx.fillStyle = c; rr(90 + i * 112, 670, 76, 90, 10); ctx.fill(); rr(100 + i * 105, 900, 60, 80, 10); ctx.fill(); });
  ctx.fillStyle = '#475569'; ctx.fillRect(0, 1390, W, H - 1390);
}
// t 0-1.3 : tu poses le piège ; 1.4-2.6 : une ombre entre ; 2.6 : clac
let KNOWN = false;
function trapped(t) {
  garageIn(); ball(200, 1430);
  const hit = 2.6, who = KNOWN ? KID : SHADOW, fall = eOut(seg(t, hit, hit + 0.5));
  if (t < 1.4) P(YOU, { x: 270, y: 1470, s: 0.9, mood: 'evil', armR: 1.0, look: 1 });
  else { const x = lerp(960, 560, eOut(seg(t, 1.4, hit))); ctx.save(); ctx.translate(x, 1470); ctx.rotate(-fall * 1.3); ctx.translate(-x, -1470); P(who, { x, y: 1470, s: 0.62, flip: true, walk: t < hit ? t * 9 : null, mood: t < hit ? 'neutral' : 'shocked', armR: t > hit ? 2.6 : 0.3, look: -1 }); ctx.restore(); }
  clackTrap(520, 1480, t > hit);
  if (t > hit && t < hit + 1.1) pop(seg(t, hit, hit + 0.18), 540, 480, () => rich('CLAC !', 540, 430, 700, 140, { fill: '#facc15' }));
}
const SC = energique({
  story: trapped, hookAt: 3.8, hook: ['Tu *pièges ton garage* contre les voleurs…', '*TA FAUTE* ?'],
  s1: { t: [0, 1.3], cap: 'Marre des voleurs : tu *pièges ton garage*.', sfx: [[1.5, 'click']] },
  s2: { t: [1.4, 3.6], hit: 2.6, caps: ['Une ombre entre…', '…*CLAC* !'] },
  s3: { cap: 'Il est *gravement blessé*.', sfx: [[0, 'siren', 3], [0.5, 'pop']], draw(t) { trapped(4); P(YOU, { x: 860, y: 1500, s: 0.85, flip: true, mood: 'shocked', sweat: true, look: -1 }); badge(t, 0.3, 300, '🚑 JAMBE CASSÉE', '#dc2626'); policeLights(0.18); } },
  question: 'Il est entré *chez toi*… ta faute ?', answers: ['OUI', 'NON'],
  rewind: { from: 3.8, to: 2.1, label: '16:20', circles: [[200, 1430, 90, 90]], cap: 'On rembobine… regarde *par terre*.' },
  detail: { caps: ['Ce n\'était *pas un voleur*…', '…c\'était *le fils du voisin*.'], draw(t) {
    garageIn(); ball(330, 1420); P(t < 2.2 ? SHADOW : KID, { x: 620, y: 1470, s: 0.85, flip: true, mood: 'sad', armR: 1.2, look: -1 }); badge(t, 2.3, 280, 'IL CHERCHAIT SON BALLON', '#dc2626'); } },
  law: { cap: 'Un piège frappe *n\'importe qui*.', code: 'CODE PÉNAL', art: 'Art. 222-12', text: 'Un piège peut être jugé comme des *violences volontaires* et *préméditées*.', box: 'Plus de 8 jours d\'ITT : *5\u00a0ans* et *75\u00a0000\u00a0€*.' },
  list: { cap: 'Et *tu paies tout*.', items: ['Ses *soins*', 'Sa *rééducation*', 'Son *préjudice*'] },
  answer: 'OUI', answerCap: 'Une alarme, oui. *Un piège, non*.', loop: 'T\'aurais dit *quoi* ?',
});
KNOWN = false;
