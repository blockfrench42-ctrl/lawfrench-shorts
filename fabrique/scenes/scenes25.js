// ---------- L'outrage au policier ----------
// t 0-1.4 : contrôle ; 1.4-2.4 : tu t'énerves ; 2.4 : l'insulte
function insult(t) {
  bgStreet(0, false); car(880, 1330, 0.55, '#1e3a8a', { flip: true });
  const hit = 2.4, cuffed = t > 3.6;
  const cop = P(POLICE, { x: 760, y: 1500, s: 0.92, flip: true, mood: t < hit ? 'neutral' : 'angry', armR: t < 1.4 ? 1.3 : t > hit + 0.4 ? 1.5 : 0.2, talk: t < 1.2, look: -1 });
  ctx.fillStyle = '#111'; rr(735, 1235, 44, 54, 8); ctx.fill(); ctx.fillStyle = Math.floor(T * 3) % 2 ? '#ef4444' : '#7f1d1d'; circle(757, 1262, 11); // caméra-piéton
  const you = P(YOU, { x: 300, y: 1500, s: 0.92, mood: t < 1.4 ? 'neutral' : cuffed ? 'shocked' : 'angry', armR: t < 1.4 ? 0.2 : 2.2 + Math.sin(T * 12) * 0.2, armL: t < 1.4 ? 0.2 : 0.8, talk: t > 1.6 && !cuffed, look: 1, sweat: cuffed });
  if (t < 1.3 && t > 0.2) bubble(360, 420, 620, 'Vos papiers, s\'il vous plaît.', 54, cop.head.x, cop.head.y - 110, seg(t, 0.2, 0.35), { color: '#1e3a8a' });
  if (t > hit && t < 4) bubble(70, 380, 640, 'ESPÈCE DE #@%&* !!', 66, you.head.x, you.head.y - 120, seg(t, hit, hit + 0.12), { color: '#b91c1c' });
}
const SC = energique({
  story: insult, hookAt: 4.1, hook: ['Tu *insultes* un policier…', '*PRISON* ?'],
  s1: { t: [0, 1.25], cap: 'Simple contrôle *dans la rue*.', sfx: [[0.6, 'pop']] },
  s2: { t: [1.4, 3.4], hit: 2.4, caps: ['Tu *t\'énerves*…', '…et *l\'insulte part* !'] },
  s3: { cap: 'Tu finis en *garde à vue*.', sfx: [[0, 'siren', 3], [0.5, 'click']], draw(t) { insult(4.2); badge(t, 0.3, 380, '🚔 GARDE À VUE', '#1e3a8a'); policeLights(0.2); } },
  question: 'Ce ne sont que *des mots*… tu risques quoi ?', answers: ['AMENDE', 'PRISON'],
  rewind: { from: 3.4, to: 1.35, label: '15:12', circles: [[757, 1262, 90, 90]], cap: 'On rembobine… regarde *son torse*.' },
  detail: { caps: ['Il portait *une caméra*…', '…tout est *enregistré*.'], draw(t) {
    ctx.save(); ctx.translate(540, 900); ctx.scale(2.1, 2.1); ctx.translate(-757, -1230); insult(1.35); ctx.restore(); dim(0.25); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(540, 967, 150, 0, Math.PI * 2); ctx.stroke(); badge(t, 0.2, 230, '● CAMÉRA-PIÉTON', '#dc2626'); badge(t, 2.3, 400, 'IMAGE + SON', '#dc2626'); } },
  law: { cap: 'Ça s\'appelle *un outrage*.', code: 'CODE PÉNAL', art: 'Art. 433-5', text: 'Insulter un policier *en service* : jusqu\'à *1\u00a0an* de prison et *15\u00a0000\u00a0€*.', box: 'En groupe : *2\u00a0ans* et *30\u00a0000\u00a0€*.' },
  list: { cap: 'Et ce n\'est pas *tout*.', items: ['*Garde à vue*', '*Dommages* au policier', '*Casier* judiciaire'] },
  answer: 'PRISON', answerCap: 'Reste calme, *conteste après*.', loop: 'T\'aurais *gardé ton calme* ?',
});
