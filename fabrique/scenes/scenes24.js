// ---------- L'iPhone volé acheté en ligne ----------
function bill(x, y, r = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = '#16a34a'; rr(-46, -24, 92, 48, 6); ctx.fill(); ctx.fillStyle = '#bbf7d0'; circle(0, 0, 14); ctx.restore(); }
// t 0-1.4 : la rencontre ; 1.4-2.4 : l'échange ; 2.4 : la police
function deal(t) {
  bgStreet(0, false); const cop = t > 2.4, run = cop ? (t - 2.4) * 420 : 0;
  const th = P(THIEF, { x: 760 + run, y: 1500, s: 0.88, flip: !cop, mood: cop ? 'shocked' : 'evil', walk: cop ? t * 11 : null, armR: cop ? 0.6 : 1.4, look: -1, talk: t < 1.2 });
  const you = P(YOU, { x: 330, y: 1500, s: 0.88, mood: cop ? 'shocked' : 'happy', sweat: cop, armR: 1.4, look: 1 });
  const k = eInOut(clamp((t - 1.4) / 0.6)); if (!cop) { phone(lerp(th.R.x, you.R.x, k), lerp(th.R.y, you.R.y, k) - 30, 0, 1.5); bill(lerp(you.R.x, th.R.x, k), lerp(you.R.y, th.R.y, k) + 46, 0.1); } else phone(you.R.x, you.R.y - 30, 0, 1.5);
  if (cop) { const c = P(POLICE, { x: lerp(-150, 110, eOut(clamp((t - 2.4) / 0.5))), y: 1520, s: 0.85, mood: 'angry', armR: 1.5, talk: true, look: 1 }); policeLights(0.16); }
}
const SC = energique({
  story: deal, hookAt: 3.4, hook: ['Tu achètes un *iPhone volé* à 150\u00a0€…', '*PRISON* ?'],
  s1: { t: [0, 1.35], cap: 'Un iPhone neuf à *150\u00a0€*. La bonne affaire !', sfx: [[0.6, 'pop']], over(t) { if (t > 0.5) pop(seg(t, 0.5, 0.7), 540, 480, () => { ctx.fillStyle = '#fff'; rr(190, 380, 700, 210, 36); ctx.fill(); rich('📱 iPhone neuf', 540, 405, 660, 54, { stroke: false, fill: '#111' }); rich('*150\u00a0€* — cash', 540, 485, 660, 62, { stroke: false, fill: '#111', hl: '#16a34a' }); }); } },
  s2: { t: [1.4, 3.6], hit: 2.4, caps: ['Tu paies en *liquide*…', '…*POLICE* !'], sfx: [[1.0, 'cash'], [1.8, 'siren', 1.6]] },
  s3: { cap: 'Le téléphone était *volé*.', sfx: [[0.4, 'boom']], draw(t) { bgOffice(); ctx.fillStyle = '#1e3a8a'; rr(90, 330, 380, 130, 16); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 60px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('POLICE', 280, 397); P(POLICE, { x: 790, y: 1340, s: 0.85, flip: true, mood: 'angry', talk: true, look: -1 }); desk(570, 1260, 440); phone(700, 1215, 0.3, 1.3); P(YOU, { x: 280, y: 1500, s: 0.9, mood: 'shocked', sweat: true, look: 1 }); badge(t, 0.4, 540, 'IPHONE VOLÉ', '#dc2626'); } },
  question: 'Ce n\'est pas toi *le voleur*… tu risques quoi ?', answers: ['RIEN', 'PRISON'],
  rewind: { from: 3.6, to: 1.0, label: '18:30', circles: [[650, 1150, 130, 150]], cap: 'On rembobine… regarde *le prix*.' },
  detail: { caps: ['*150\u00a0€* au lieu de 1\u00a0200\u00a0€…', '…et *aucune facture*.'], draw(t) {
    bgDark('#1e293b', '#020617'); phoneMsgs(540, 900, 1.2, 'Vendeur', 'Jeudi · 17:10', [[true, 'Tu as la facture ?'], [false, 'Non. Paye cash,', 'pas de question.']], seg(t, 0.4, 0.7)); badge(t, 2.3, 230, 'TU T\'EN DOUTAIS', '#dc2626'); } },
  law: { cap: 'Acheter du volé, c\'est du *recel*.', code: 'CODE PÉNAL', art: 'Art. 321-1', text: 'Garder un objet en *sachant* qu\'il vient d\'un vol, c\'est du *recel*.', box: 'Jusqu\'à *5\u00a0ans* et *375\u00a0000\u00a0€* d\'amende.' },
  list: { cap: 'Et tu *perds tout*.', items: ['iPhone *saisi*', '150\u00a0€ *perdus*', '*Casier* judiciaire'] },
  answer: 'PRISON', answerCap: 'Trop beau ? *Trop louche*.', loop: 'T\'aurais *acheté* ?',
});
