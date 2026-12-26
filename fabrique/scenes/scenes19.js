// ---------- La banque te vire 10 000 € par erreur ----------
function tvBox(x, y, k) { pop(k, x, y - 90, () => { ctx.fillStyle = '#111827'; rr(x - 130, y - 190, 260, 160, 10); ctx.fill(); ctx.fillStyle = '#38bdf8'; ctx.fillRect(x - 118, y - 178, 236, 136); ctx.fillStyle = '#111827'; ctx.fillRect(x - 40, y - 30, 80, 20); }); }
// t 0-1.2 : la notification ; 1.2-2.4 : tu souris ; 2.4+ : tu dépenses
function bank(t) {
  bgLiving();
  const spend = t > 2.4;
  const you = P(YOU, { x: 420, y: 1500, s: 0.95, mood: t < 0.6 ? 'neutral' : t < 1.4 ? 'shocked' : 'happy', armR: spend ? 2.6 + Math.sin(T * 9) * 0.3 : 1.5, armL: spend ? 2.6 : 0.2, look: 1 });
  phone(you.R.x + 14, you.R.y - 30, 0.1, 1.5);
  if (t > 0.5 && !spend) pop(seg(t, 0.5, 0.7), 540, 760, () => { ctx.fillStyle = '#fff'; rr(170, 680, 740, 160, 36); ctx.fill(); rich('🏦 Virement reçu', 540, 700, 700, 46, { stroke: false, fill: '#475569' }); rich('*+ 10\u00a0000\u00a0€*', 540, 758, 700, 66, { stroke: false, hl: '#16a34a' }); });
  if (spend) { tvBox(820, 1500, seg(t, 2.4, 2.6)); pop(seg(t, 2.7, 2.9), 690, 1560, () => box(690, 1600, 1)); pop(seg(t, 3.0, 3.2), 900, 1600, () => box(900, 1640, 1.15));
    ctx.fillStyle = '#16a34a'; for (let i = 0; i < 9; i++) { const y = (T * 420 + i * 230) % 1300; ctx.save(); ctx.translate((i * 137) % 1040 + 20, y + 150); ctx.rotate(T * 2 + i); rr(-44, -22, 88, 44, 6); ctx.fill(); ctx.restore(); } }
}
const SC = energique({
  story: bank, hookAt: 3.3, hook: ['La banque te vire *10\u00a0000\u00a0€* par erreur…', 'TU *GARDES* ?'],
  s1: { t: [0, 1.6], cap: 'Ta banque te vire *10\u00a0000\u00a0€* par erreur.', sfx: [[1.2, 'cash']] },
  s2: { t: [1.6, 3.8], hit: 2.4, caps: ['Tu ne dis rien…', '…et tu *dépenses tout* !'], sfx: [[2.3, 'cash'], [2.8, 'cash']] },
  s3: { cap: 'La banque *réclame l\'argent*.', sfx: [[0.3, 'pop']], draw(t) {
    bgOffice(); ctx.fillStyle = '#1e3a8a'; rr(90, 330, 380, 130, 16); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 60px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BANQUE', 280, 397);
    const bk = P(INSURER, { x: 790, y: 1340, s: 0.85, flip: true, mood: 'angry', talk: true, look: -1 }); desk(570, 1260, 440);
    P(YOU, { x: 280, y: 1500, s: 0.9, mood: 'shocked', sweat: true, look: 1 }); bubble(330, 520, 660, 'Rendez l\'argent !', 58, bk.head.x, bk.head.y - 110, seg(t, 0.3, 0.55), { color: '#b91c1c' }); } },
  question: 'C\'est *leur* erreur… tu peux garder l\'argent ?', answers: ['OUI', 'NON'],
  rewind: { from: 3.6, to: 1.0, label: 'JOUR 1', circles: [[660, 1120, 110, 130]], cap: 'On rembobine… regarde *ton téléphone*.' },
  detail: { caps: ['Ta banque t\'avait *prévenu*…', '…et tu as *ignoré le message*.'], draw(t) {
    bgDark('#1e293b', '#020617'); phoneMsgs(540, 900, 1.2, 'Ma banque', 'Lundi · 09:12', [[false, 'Erreur de', 'virement.'], [false, 'Merci de ne pas', 'utiliser la somme.']], seg(t, 0.4, 0.7)); badge(t, 2.3, 230, 'MESSAGE LU', '#dc2626'); } },
  law: { cap: 'L\'argent reçu par erreur, *ça se rend*.', code: 'CODE CIVIL', art: 'Art. 1302-1', text: 'Celui qui reçoit *par erreur* ce qui ne lui est pas dû doit le *restituer*.', box: 'De mauvaise foi, tu dois aussi *les intérêts*.' },
  list: { cap: 'L\'addition est *salée*.', items: ['*10\u00a0000\u00a0€* à rendre', '*+ les intérêts*', '*5 ans* pour te réclamer'] },
  answer: 'NON', answerCap: 'Même si c\'est *leur erreur*.', loop: 'T\'aurais dit *quoi* ?',
});
