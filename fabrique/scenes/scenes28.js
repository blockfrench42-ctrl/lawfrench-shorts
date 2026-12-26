// ---------- Prêter son compte bancaire ----------
function euros(x, y, w, h, seed = 0) { ctx.fillStyle = '#16a34a'; for (let i = 0; i < 8; i++) { const yy = (T * 460 + i * h / 8 + seed) % h; ctx.save(); ctx.translate(x + (i * 97) % w, y + yy); ctx.rotate(T * 2 + i); rr(-40, -20, 80, 40, 6); ctx.fill(); ctx.restore(); } }
// t 0-1.4 : la proposition ; 1.4-2.4 : tu acceptes ; 2.4 : 8 000 € tombent
function mule(t) {
  bgStreet(0, false); const rain = t > 2.4;
  const r = P(RIVAL, { x: 780, y: 1500, s: 0.9, flip: true, mood: 'evil', armR: t < 1.4 ? 1.3 : 0.3, talk: t < 1.2, look: -1 });
  const you = P(YOU, { x: 320, y: 1500, s: 0.9, mood: t < 1.4 ? 'neutral' : t < 2.4 ? 'happy' : 'shocked', armR: t > 1.4 ? 1.5 : 0.2, look: 1 });
  if (t > 1.4) phone(you.R.x + 12, you.R.y - 30, 0.1, 1.5);
  if (t > 0.2 && t < 1.4) bubble(330, 380, 680, 'Prête-moi ton compte, je te file 200\u00a0€.', 52, r.head.x, r.head.y - 110, seg(t, 0.2, 0.35));
  if (rain) { euros(60, 200, 960, 1200); pop(seg(t, 2.4, 2.6), 540, 760, () => { ctx.fillStyle = '#fff'; rr(170, 680, 740, 160, 36); ctx.fill(); rich('🏦 Virement reçu', 540, 700, 700, 46, { stroke: false, fill: '#475569' }); rich('*+ 8\u00a0000\u00a0€*', 540, 758, 700, 66, { stroke: false, hl: '#16a34a' }); }); }
}
const SC = energique({
  story: mule, hookAt: 3.2, hook: ['Tu *prêtes ton compte* pour 200\u00a0€…', '*PRISON* ?'],
  s1: { t: [0, 1.35], cap: 'Un pote veut *ton compte bancaire*.', sfx: [[0.6, 'pop']] },
  s2: { t: [1.45, 3.6], hit: 2.4, caps: ['200\u00a0€ faciles, *tu dis oui*…', '…*8\u00a0000\u00a0€* arrivent !'], sfx: [[1.8, 'cash'], [2.4, 'cash']] },
  s3: { cap: 'La police frappe *chez toi*.', sfx: [[0, 'siren', 3], [0.5, 'boom']], draw(t) { bgDoor(1); P(YOU, { x: 540, y: 1480, s: 0.85, mood: 'shocked', sweat: true, look: 1 }); P(POLICE, { x: 860, y: 1540, s: 0.92, flip: true, mood: 'angry', armR: 1.4, talk: true, look: -1 }); badge(t, 0.4, 330, '🚔 POLICE, OUVREZ !', '#1e3a8a'); policeLights(0.2); } },
  question: 'Tu as juste *rendu service*… tu risques quoi ?', answers: ['RIEN', 'PRISON'],
  rewind: { from: 3.6, to: 2.55, label: 'LE VIREMENT', circles: [[540, 760, 400, 130]], cap: 'On rembobine… *d\'où vient l\'argent* ?' },
  detail: { caps: ['C\'était l\'argent d\'une *mamie*…', '…victime d\'une *arnaque*.'], draw(t) {
    bgKitchen(); P(MAMIE, { x: 540, y: 1500, s: 0.95, mood: 'sad', armR: 1.4 }); badge(t, 0.2, 640, '− 8\u00a0000\u00a0€', '#dc2626'); badge(t, 2.3, 810, 'FAUX CONSEILLER', '#dc2626'); } },
  law: { cap: 'Tu deviens *une mule*.', code: 'CODE PÉNAL', art: 'Art. 324-1', text: 'Aider à *cacher ou déplacer* l\'argent d\'un délit, c\'est du *blanchiment*.', box: 'Jusqu\'à *5\u00a0ans* et *375\u00a0000\u00a0€*.' },
  list: { cap: 'Pour *200\u00a0€*, tu perds tout.', items: ['*8\u00a0000\u00a0€* à rembourser', 'Compte *fermé*', '*Casier* judiciaire'] },
  answer: 'PRISON', answerCap: 'Ton compte, *c\'est toi*.', loop: 'T\'aurais dit *oui* ?',
});
