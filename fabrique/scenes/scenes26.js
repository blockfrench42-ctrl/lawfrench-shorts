// ---------- La photo intime d'une ex ----------
const EXG = { skin: '#f1c9a5', shirt: '#db2777', pants: '#1f2937', hair: '#7c2d12', style: 'bun' };
function blurPic(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#334155'; rr(-130, -130, 260, 260, 20); ctx.fill(); ['#64748b', '#94a3b8', '#475569', '#7c8798'].forEach((c, i) => { ctx.fillStyle = c; for (let j = 0; j < 8; j++) ctx.fillRect(-120 + ((i * 3 + j * 5) % 8) * 30, -120 + ((i * 5 + j * 3) % 8) * 30, 30, 30); }); rich('🔒 PRIVÉ', 0, -28, 260, 44); ctx.restore(); } // image privée : jamais montrée
// t 0-1.3 : la rupture ; 1.3-2.4 : tu rumines, téléphone en main ; 2.4 : tu publies
function revenge(t) {
  bgLiving(); ctx.fillStyle = 'rgba(30,27,75,.35)'; ctx.fillRect(0, 0, W, H);
  if (t < 1.4) P(EXG, { x: 760 + Math.max(0, t - 0.6) * 500, y: 1500, s: 0.86, mood: 'sad', walk: t > 0.6 ? t * 9 : null, look: 1 });
  const you = P(YOU, { x: 360, y: 1500, s: 0.92, mood: t < 1.3 ? 'sad' : 'evil', armR: t > 1.3 ? 1.5 : 0.2, look: 1 });
  if (t > 1.3) phone(you.R.x + 12, you.R.y - 30, 0.1, 1.5);
  if (t > 2.4) { pop(seg(t, 2.4, 2.6), 740, 720, () => blurPic(740, 700, 1.25)); for (let i = 0; i < 7; i++) { const y = (T * 380 + i * 190) % 900; ctx.globalAlpha = 1 - y / 900; rich(['👁️', '💬', '🔁'][i % 3], 620 + (i * 71) % 330, 1150 - y, 100, 60, { stroke: false }); ctx.globalAlpha = 1; } }
}
const SC = energique({
  story: revenge, hookAt: 3.2, hook: ['Tu publies une *photo intime* de ton ex…', '*PRISON* ?'],
  s1: { t: [0, 1.35], cap: 'Elle te quitte. *Tu veux te venger*.', sfx: [[0.8, 'pop']] },
  s2: { t: [1.4, 3.6], hit: 2.4, caps: ['Tu ouvres *tes photos*…', '…et *tu publies* !'], sfx: [[2.3, 'pop'], [2.8, 'pop']] },
  s3: { cap: 'Elle *porte plainte*.', sfx: [[0.3, 'boom']], draw(t) { bgOffice(); ctx.fillStyle = '#1e3a8a'; rr(90, 330, 380, 130, 16); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 60px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('POLICE', 280, 397); P(POLICE, { x: 790, y: 1340, s: 0.85, flip: true, mood: 'neutral', look: -1 }); desk(570, 1260, 440); P(EXG, { x: 290, y: 1500, s: 0.88, mood: 'sad', talk: true, look: 1 }); badge(t, 0.4, 540, '📝 PLAINTE DÉPOSÉE', '#1e3a8a'); } },
  question: 'La photo était *sur ton téléphone*… tu risques quoi ?', answers: ['RIEN', 'PRISON'],
  rewind: { from: 3.6, to: 2.0, label: '3 MOIS AVANT', circles: [[610, 1130, 120, 140]], cap: 'On rembobine… regarde *ses messages*.' },
  detail: { caps: ['Elle te l\'avait *envoyée elle-même*…', '…mais *juste pour toi*.'], draw(t) {
    bgDark('#1e293b', '#020617'); phoneMsgs(540, 900, 1.2, 'Léa', 'Samedi · 22:40', [[false, '📷 Photo privée'], [false, 'C\'est juste pour', 'toi, promis ?'], [true, 'Promis.']], seg(t, 0.6, 0.9)); badge(t, 2.3, 230, 'AUCUN ACCORD', '#dc2626'); } },
  law: { cap: 'Son accord pour toi, *pas pour les autres*.', code: 'CODE PÉNAL', art: 'Art. 226-2-1', text: 'Diffuser une image *intime* sans l\'accord de la personne, même si elle l\'a *envoyée elle-même* :', box: '*2\u00a0ans* de prison et *60\u00a0000\u00a0€*.' },
  list: { cap: 'Et ce n\'est pas *tout*.', items: ['Photo *à supprimer*', '*Dommages* à payer', '*Casier* judiciaire'] },
  answer: 'PRISON', answerCap: 'Victime ? *Appelle le 3018*.', loop: 'Tu *savais* ça ?',
});
