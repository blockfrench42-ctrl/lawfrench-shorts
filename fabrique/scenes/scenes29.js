// ---------- Cadeau de Noël : le magasin doit rembourser ? ----------
function bgShop() {
  let g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#0f766e'); g.addColorStop(1, '#115e59'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let r = 0; r < 3; r++) { ctx.fillStyle = '#134e4a'; ctx.fillRect(40, 700 + r * 200, 1000, 22); for (let i = 0; i < 7; i++) { ctx.fillStyle = ['#f97316', '#eab308', '#e11d48', '#8b5cf6'][(i + r) % 4]; rr(70 + i * 138, 600 + r * 200, 96, 100, 14); ctx.fill(); } }
  ctx.fillStyle = '#3f3f46'; ctx.fillRect(0, 1390, W, H - 1390);
}
function pull(x, y, s) { // le pull moche
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.moveTo(-70, -90); ctx.lineTo(-170, -30); ctx.lineTo(-140, 40); ctx.lineTo(-92, 10); ctx.lineTo(-92, 130); ctx.lineTo(92, 130); ctx.lineTo(92, 10); ctx.lineTo(140, 40); ctx.lineTo(170, -30); ctx.lineTo(70, -90); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { circle(-75 + i * 30, 95, 8); circle(-75 + i * 30, -45, 8); } ctx.font = `100px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🎅', 0, 28); ctx.restore();
}
// t 0-1.4 : tu ouvres le cadeau ; 1.4-2.4 : tu vas au magasin ; 2.4 : le vendeur refuse
function cadeau(t) {
  if (t < 1.4) { bgLiving(); P(YOU, { x: 540, y: 1500, s: 0.95, mood: t < 0.6 ? 'happy' : 'shocked', armR: 1.3, look: 1 }); if (t < 0.6) { ctx.fillStyle = '#dc2626'; rr(400, 960, 280, 220, 18); ctx.fill(); ctx.fillStyle = '#facc15'; ctx.fillRect(520, 960, 40, 220); ctx.fillRect(400, 1050, 280, 36); } else pop(seg(t, 0.6, 0.75), 540, 1080, () => pull(540, 1080, 1.35)); return; }
  bgShop(); const no = t > 2.4;
  P(SELLER, { x: 800, y: 1480, s: 0.9, flip: true, mood: no ? 'smug' : 'neutral', armR: no ? 2.5 : 0.3, talk: no, look: -1 });
  const y = P(YOU, { x: 290, y: 1500, s: 0.9, mood: no ? 'angry' : 'neutral', armR: 1.5, look: 1 }); pull(y.R.x + 40, y.R.y + 10, 0.8);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(560, 1300, 520, 200);
  if (no && t < 3.9) bubble(420, 330, 600, 'Désolé, pas de remboursement.', 56, 800, 960, seg(t, 2.4, 2.55), { color: '#b91c1c' });
}
const SC = energique({
  story: cadeau, hookAt: 1.0, hook: ['Ton *cadeau de Noël* est nul…', '*REMBOURSÉ* ?'],
  s1: { t: [0, 1.35], cap: 'Tata t\'offre *un pull horrible*.', sfx: [[1.7, 'pop']] },
  s2: { t: [1.45, 3.7], hit: 2.4, caps: ['Tu le *rapportes* au magasin…', '…le vendeur dit *non* !'], sfx: [[0.3, 'ding']] },
  s3: { cap: 'Tu as pourtant *le ticket*.', sfx: [[0.3, 'pop'], [0.9, 'pop']], draw(t) { bgShop(); P(YOU, { x: 540, y: 1500, s: 0.95, mood: 'angry', armR: 2.4, talk: true }); badge(t, 0.3, 330, 'TICKET : OK', '#16a34a'); badge(t, 0.9, 490, 'ÉTIQUETTE : OK', '#16a34a'); } },
  question: 'Le magasin est *obligé* de rembourser ?', answers: ['OUI', 'NON'],
  rewind: { from: 3.6, to: 1.6, label: '26 DÉC.', circles: [[800, 1000, 190, 330]], cap: 'On rembobine… *où* a-t-il été acheté ?' },
  detail: { caps: ['Tata l\'a acheté *en magasin*…', '…pas *sur internet*.'], draw(t) {
    bgDark('#134e4a', '#020617'); pop(seg(t, 0, 0.25), 540, 830, () => { ctx.fillStyle = '#fff'; rr(260, 420, 560, 760, 20); ctx.fill(); rich('TICKET', 540, 460, 500, 70, { stroke: false, fill: '#111' }); rich('Pull « Père Noël »', 540, 610, 500, 44, { stroke: false, fill: '#374151' }); rich('39,90\u00a0€', 540, 720, 500, 90, { stroke: false, fill: '#111' }); rich('*ACHAT EN BOUTIQUE*', 540, 930, 520, 46, { stroke: false, hl: '#b91c1c' }); }); badge(t, 2.3, 230, 'ÇA CHANGE TOUT', '#dc2626'); } },
  law: { cap: 'Les 14 jours, c\'est *pour internet*.', code: 'CODE DE LA CONSOMMATION', art: 'Art. L221-18', text: '*14 jours* pour changer d\'avis, mais seulement pour un achat *à distance*.', box: 'En magasin : *aucune obligation*.' },
  list: { cap: 'Il te reste *3 solutions*.', items: ['Demander un *avoir*', 'Pull *défectueux* : garantie', 'Le *revendre*'] },
  answer: 'NON', answerCap: 'Regarde *au dos du ticket*.', loop: 'Ton *pire cadeau* ?',
});
