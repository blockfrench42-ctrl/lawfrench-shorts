// ---------- La fausse alerte à la bombe ----------
const MATE = { skin: '#8d5524', shirt: '#eab308', pants: '#1f2937', hair: '#111111', style: 'short' };
function bgClass(red) {
  let g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#fef3c7'); g.addColorStop(1, '#fde68a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#78350f'; rr(110, 480, 860, 440, 14); ctx.fill(); ctx.fillStyle = '#14532d'; ctx.fillRect(130, 500, 820, 400);
  ctx.fillStyle = '#fff'; ctx.font = `900 74px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CONTRÔLE', 540, 610); ctx.fillText('DE MATHS', 540, 700); ctx.font = `700 44px ${FONT}`; ctx.fillText('x² + 3x − 10 = 0', 540, 810);
  ctx.fillStyle = '#b45309'; ctx.fillRect(0, 1390, W, H - 1390);
  if (red && Math.floor(T * 5) % 2) { ctx.fillStyle = 'rgba(220,38,38,.35)'; ctx.fillRect(0, 0, W, H); }
}
// t 0-1.3 : tu paniques ; 1.3-2.4 : tu envoies le message ; 2.4 : l'alarme, tout le monde court
function alertFake(t) {
  const on = t > 2.4; bgClass(on); const run = on ? (t - 2.4) * 260 : 0;
  P(INSURER, { x: 880 + run, y: 1450, s: 0.8, flip: !on, mood: on ? 'shocked' : 'neutral', walk: on ? t * 10 : null, armR: on ? 2.6 : 0.3, look: -1 });
  P(MATE, { x: 640 + run, y: 1500, s: 0.8, mood: on ? 'shocked' : 'neutral', walk: on ? t * 11 : null, armL: on ? 2.6 : 0.2, armR: on ? 2.6 : 0.2, look: 1 });
  const you = P(YOU, { x: 270, y: 1500, s: 0.9, mood: t < 1.3 ? 'worried' : 'evil', sweat: t < 1.3, armR: t > 1.3 ? 1.5 : 0.2, look: 1 });
  if (t > 1.3) phone(you.R.x + 10, you.R.y - 26, 0.1, 1.4);
  if (on && t < 3.6) pop(seg(t, 2.4, 2.6), 540, 330, () => rich('🚨 ALERTE !', 540, 280, 900, 120, { fill: '#ef4444' }));
}
const SC = energique({
  story: alertFake, hookAt: 3.65, hook: ['Fausse *alerte à la bombe* au lycée…', '*PRISON* ?'],
  s1: { t: [0, 1.3], cap: 'Contrôle de maths. *Tu n\'as rien révisé*.', sfx: [[1.0, 'pop']] },
  s2: { t: [1.35, 3.5], hit: 2.4, caps: ['Tu envoies *un message*…', '…*TOUT LE MONDE DEHORS* !'], sfx: [[1.8, 'siren', 1.6]] },
  s3: { cap: 'Police, démineurs, *lycée évacué*.', sfx: [[0, 'siren', 3], [0.5, 'pop']], draw(t) {
    bgStreet(0, false); car(790, 1600, 0.8, '#1e3a8a', { flip: true }); P(POLICE, { x: 520, y: 1510, s: 0.9, mood: 'angry', armR: 2.6, talk: true }); P(MATE, { x: 220, y: 1500, s: 0.8, mood: 'worried', look: 1 }); badge(t, 0.3, 300, '800 ÉLÈVES ÉVACUÉS', '#dc2626'); policeLights(0.2); } },
  question: 'C\'était *une blague*… tu risques quoi ?', answers: ['UNE COLLE', 'PRISON'],
  rewind: { from: 3.4, to: 1.7, label: '08:55', circles: [[480, 1150, 110, 130]], cap: 'On rembobine… regarde *ton téléphone*.' },
  detail: { caps: ['Le message vient de *ton téléphone*…', '…et la police *t\'a retrouvé*.'], draw(t) {
    bgDark('#1e293b', '#020617'); phoneMsgs(540, 900, 1.2, 'Numéro du lycée', 'Lundi · 08:55', [[true, 'Fausse alerte', 'envoyée ✓✓']], seg(t, 0.3, 0.6)); badge(t, 2.3, 230, '🚔 IDENTIFIÉ', '#dc2626'); } },
  law: { cap: 'Une fausse alerte, *c\'est un délit*.', code: 'CODE PÉNAL', art: 'Art. 322-14', text: 'Faire croire à une *fausse bombe* : jusqu\'à *2\u00a0ans* de prison et *30\u00a0000\u00a0€*.', box: 'Mineur ? Peine réduite, mais *jugé quand même*.' },
  list: { cap: 'Et ça peut *aller plus loin*.', items: ['*Exclu* du lycée', '*Casier* judiciaire', 'Tes parents *paient*'] },
  answer: 'PRISON', answerCap: 'Un zéro coûtait *moins cher*.', loop: 'T\'aurais dit *quoi* ?',
});
