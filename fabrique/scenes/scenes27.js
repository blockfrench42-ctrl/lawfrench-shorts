// ---------- Partir du restaurant sans payer ----------
const WAITER = { skin: '#d9a066', shirt: '#f8fafc', pants: '#111827', hair: '#111111', style: 'short', tie: true };
function bgResto() {
  let g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#7f1d1d'); g.addColorStop(1, '#991b1b'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fef3c7'; rr(250, 520, 580, 130, 20); ctx.fill(); ctx.fillStyle = '#7f1d1d'; ctx.font = `900 62px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RESTAURANT', 540, 588);
  ctx.fillStyle = '#0f172a'; ctx.fillRect(840, 780, 210, 610); ctx.fillStyle = '#1e40af'; ctx.fillRect(858, 798, 174, 592); // sortie
  for (const x of [180, 540]) { const l = ctx.createRadialGradient(x, 760, 5, x, 820, 260); l.addColorStop(0, 'rgba(253,224,71,.5)'); l.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = l; ctx.fillRect(x - 260, 640, 520, 500); ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(x - 50, 770); ctx.lineTo(x + 50, 770); ctx.lineTo(x + 22, 715); ctx.lineTo(x - 22, 715); ctx.fill(); }
  ctx.fillStyle = '#451a03'; ctx.fillRect(0, 1390, W, H - 1390);
}
function table(x, y, full) { ctx.fillStyle = '#fff'; rr(x - 170, y - 20, 340, 36, 10); ctx.fill(); ctx.fillStyle = '#e5e7eb'; ctx.fillRect(x - 14, y + 16, 28, 150); if (full) { ctx.fillStyle = '#cbd5e1'; for (const d of [-90, 20]) { ell(x + d, y - 26, 64, 13); ctx.fill(); } ctx.fillStyle = '#b45309'; ell(x - 90, y - 42, 42, 22); ctx.fill(); ctx.fillStyle = '#dc2626'; ell(x + 20, y - 40, 38, 18); ctx.fill(); } }
// t 0-1.4 : tu te régales ; 1.4-2.4 : tu vérifies ; 2.4 : tu files
function dash(t) {
  bgResto(); const go = t > 2.4;
  const wx = go ? lerp(120, 480, eOut(clamp((t - 2.6) / 0.9))) : 120;
  P(WAITER, { x: wx, y: 1480, s: 0.82, mood: go ? 'angry' : t > 1.4 ? 'neutral' : 'happy', armR: go ? 2.4 : 0.3, talk: go, walk: go ? t * 10 : null, look: 1 });
  table(500, 1330, true);
  P(YOU, { x: go ? lerp(720, 960, eOut(clamp((t - 2.4) / 1.0))) : 720, y: 1500, s: 0.86, flip: !go, mood: t < 1.4 ? 'happy' : 'evil', armR: t < 1.4 ? 1.8 + Math.sin(T * 7) * 0.4 : go ? 1.2 : 0.3, walk: go ? t * 13 : null, look: go ? 1 : -1 });
  if (go && t < 3.9) bubble(60, 330, 560, 'ET L\'ADDITION ?!', 58, wx, 1040, seg(t, 2.5, 2.65), { color: '#b91c1c' });
}
const SC = energique({
  story: dash, hookAt: 4.0, hook: ['Tu pars du resto *sans payer*…', '*PRISON* ?'],
  s1: { t: [0, 1.35], cap: 'Entrée, plat, dessert : *tu te régales*.', sfx: [[0.8, 'pop']] },
  s2: { t: [1.4, 3.6], hit: 2.4, caps: ['L\'addition arrive…', '…et *tu files* !'], sfx: [[0.6, 'ding']] },
  s3: { cap: 'La police te *retrouve*.', sfx: [[0, 'siren', 3], [0.5, 'pop']], draw(t) { bgStreet(0, false); car(820, 1600, 0.75, '#1e3a8a', { flip: true }); P(YOU, { x: 330, y: 1500, s: 0.9, mood: 'shocked', sweat: true, look: 1 }); P(POLICE, { x: 620, y: 1510, s: 0.88, flip: true, mood: 'angry', armR: 1.5, talk: true, look: -1 }); badge(t, 0.4, 330, 'ADDITION : 86\u00a0€', '#dc2626'); policeLights(0.18); } },
  question: 'C\'est *juste un repas*… tu risques quoi ?', answers: ['VAISSELLE', 'PRISON'],
  rewind: { from: 3.6, to: 0.8, label: '20:04', circles: [[720, 1330, 120, 130]], cap: 'On rembobine… regarde *ta poche*.' },
  detail: { caps: ['Ton portefeuille était *vide*…', '…*avant* de commander.'], draw(t) {
    bgDark('#1e293b', '#020617'); pop(seg(t, 0, 0.25), 540, 850, () => { ctx.fillStyle = '#78350f'; rr(230, 690, 620, 380, 40); ctx.fill(); ctx.fillStyle = '#92400e'; rr(230, 850, 620, 220, 40); ctx.fill(); ctx.fillStyle = '#1c1917'; rr(262, 745, 556, 105, 16); ctx.fill(); rich('0,00\u00a0€', 540, 912, 560, 90); }); badge(t, 2.3, 230, 'TU LE SAVAIS DÉJÀ', '#dc2626'); } },
  law: { cap: 'Ça s\'appelle *la filouterie*.', code: 'CODE PÉNAL', art: 'Art. 313-5', text: 'Se faire servir en sachant qu\'on *ne peut pas* ou qu\'on *ne veut pas* payer :', box: '*6\u00a0mois* de prison et *7\u00a0500\u00a0€*.' },
  list: { cap: 'Le repas *le plus cher* de ta vie.', items: ['L\'*addition* à payer', 'Une *amende*', '*Casier* judiciaire'] },
  answer: 'PRISON', answerCap: 'Carte oubliée ? *Préviens*.', loop: 'T\'as déjà *fait ça* ?',
});
