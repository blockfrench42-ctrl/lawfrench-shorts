// ---------- La gifle au supermarché ----------
const KID = { skin: '#f5d0a9', shirt: '#f97316', pants: '#1d4ed8', hair: '#6b4423', style: 'spiky' };
const LADY = { skin: '#f1c9a5', shirt: '#db2777', pants: '#1f2937', hair: '#7c2d12', style: 'bun' };
function bgShop() {
  ctx.fillStyle = '#e0f2fe'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 480, W, 110); ctx.fillStyle = '#fff'; ctx.font = `900 66px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BONBONS', 540, 537);
  const cols = ['#f472b6', '#60a5fa', '#facc15', '#4ade80', '#c084fc', '#fb923c'];
  for (let r = 0; r < 4; r++) { const y = 620 + r * 190; ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, y + 150, W, 20); for (let i = 0; i < 11; i++) { ctx.fillStyle = cols[(i + r * 2) % 6]; rr(14 + i * 98, y + 30, 78, 120, 10); ctx.fill(); } }
  ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 1390, W, H - 1390);
}
// t 0-1.4 : l'enfant hurle ; 1.4-2.2 : tu craques ; 2.2 : la gifle (suggérée) ; la cliente filme depuis le début
function slap(t) {
  bgShop(); const hit = 2.2;
  const lady = P(LADY, { x: 900, y: 1480, s: 0.78, flip: true, mood: 'shocked', armR: 1.7, look: -1 }); phone(lady.R.x, lady.R.y - 30, 0, 1.1);
  const kid = P(KID, { x: 580, y: 1520, s: 0.58, flip: true, mood: t < hit ? 'angry' : 'sad', talk: t < hit, armL: t < 1.4 ? 2.6 : 0.3, armR: t < 1.4 ? 2.6 : t > hit ? 2.3 : 0.3, look: -1, sweat: t > hit });
  P(YOU, { x: 300, y: 1520, s: 0.9, mood: t < 1.4 ? 'worried' : t < hit + 0.5 ? 'angry' : 'shocked', armR: t < 1.4 ? 0.2 : t < hit ? 2.3 : t < hit + 0.3 ? 1.3 : 0.2, look: 1 });
  if (t < 1.4 && t > 0.3) bubble(330, 270, 600, 'JE VEUX DES BONBONS !', 54, kid.head.x, kid.head.y - 80, seg(t, 0.3, 0.45), { color: '#b91c1c' });
  if (t > hit && t < hit + 0.9) { ctx.save(); ctx.globalAlpha = 1 - seg(t, hit + 0.4, hit + 0.9); pop(seg(t, hit, hit + 0.15), 540, 380, () => rich('CLAC !', 540, 330, 700, 140, { fill: '#facc15' })); ctx.restore(); }
}
const SC = energique({
  story: slap, hookAt: 3.3, hook: ['Tu *gifles ton enfant* au supermarché…', 'LE *DROIT* ?'],
  s1: { t: [0, 1.35], cap: 'Ton enfant hurle *au supermarché*.', sfx: [[0.9, 'pop']] },
  s2: { t: [1.4, 3.3], hit: 2.2, caps: ['Tu craques…', '…*la gifle part* !'] },
  s3: { cap: 'Une cliente *appelle la police*.', sfx: [[0, 'siren', 3], [0.5, 'pop']], draw(t) { slap(3.4); badge(t, 0.3, 280, '📞 POLICE APPELÉE', '#1e3a8a'); policeLights(0.16); } },
  question: 'C\'est *ton enfant*… tu as le droit ?', answers: ['OUI', 'NON'],
  rewind: { from: 3.4, to: 1.6, label: '17:45', circles: [[830, 1190, 150, 170]], cap: 'On rembobine… regarde *la cliente*.' },
  detail: { caps: ['Elle a *tout filmé*…', '…et la *marque* se voit.'], draw(t) { slap(3.4); dim(0.55); badge(t, 0.2, 620, '📹 TOUT EST FILMÉ', '#dc2626'); badge(t, 2.3, 800, 'MARQUE SUR LA JOUE', '#dc2626'); } },
  law: { cap: 'La gifle « éducative » *n\'existe pas*.', code: 'CODE CIVIL', art: 'Art. 371-1', text: 'L\'autorité parentale s\'exerce *sans violences* physiques ou psychologiques.', box: 'Au pénal : jusqu\'à *5\u00a0ans* (art.\u00a0222-13).' },
  list: { cap: 'Ce qui *peut suivre*.', items: ['*Convocation* à la police', '*Stage* parental', '*Signalement*'] },
  answer: 'NON', answerCap: 'Même *une seule* gifle.', loop: 'T\'aurais fait *quoi* ?',
});
