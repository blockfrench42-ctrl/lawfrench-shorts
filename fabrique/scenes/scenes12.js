// ---------- cambrioleur ----------
function bat(x, y, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(18, -230); ctx.quadraticCurveTo(0, -250, -18, -230); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillRect(-9, -10, 18, 30); ctx.restore(); }
function darkRoom() {
  bgLiving(); ctx.fillStyle = 'rgba(15,23,42,.72)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0f172a'; rr(820, 300, 220, 420, 10); ctx.fill(); ctx.fillStyle = '#1e3a8a'; ctx.fillRect(835, 315, 190, 390);
  ctx.fillStyle = '#e2e8f0'; circle(960, 400, 30);
}
// t de 0 à 4 : il fouille (0-1.6), il fuit vers la fenêtre (1.6-2.6), coup dans le dos (2.6), il tombe
function burglary(t) {
  darkRoom(); clockBox(540, 300, '03:12');
  const hit = 2.6, flee = t > 1.6, fall = eOut(seg(t, hit, hit + 0.5));
  const tx = flee ? lerp(640, 700, eOut(seg(t, 1.6, 2.6))) : 640;
  ctx.save(); ctx.translate(tx, 1500); ctx.rotate(fall * 1.4); ctx.translate(-tx, -1500);
  P(THIEF, { x: tx, y: 1500, s: 0.85, flip: !flee, mood: flee ? 'shocked' : 'evil', walk: flee && t < hit ? t * 9 : null, armR: flee ? 0.6 : 1.3, look: flee ? 1 : -1 });
  ctx.restore();
  if (!flee) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(253,224,71,.25)'; ctx.beginPath(); ctx.moveTo(600, 1250); ctx.lineTo(320, 1150); ctx.lineTo(320, 1400); ctx.fill(); ctx.restore(); }
  const yx = t < 1.4 ? 200 : lerp(200, 560, eOut(seg(t, 1.4, hit)));
  const swing = t < hit - 0.1 ? 2.8 : lerp(2.8, 1.2, seg(t, hit - 0.1, hit + 0.1));
  const you = P(YOU, { x: yx, y: 1500, s: 0.85, mood: t < 1.4 ? 'shocked' : 'angry', armR: swing, look: 1, walk: t > 1.4 && t < hit ? t * 8 : null });
  bat(you.R.x, you.R.y, (swing - 1.57) * -1 + 0.2);
  if (t > hit && t < hit + 1.3) pop(seg(t, hit, hit + 0.2), 620, 700, () => rich('BAM !', 620, 650, 600, 120, { fill: '#facc15' }));
}
const SC = [
  hookScene(() => burglary(4), 'Un *cambrioleur* chez toi, la nuit… tu le *frappes*.', '*Légitime défense* ?'),
  { d: 5.5, caps: [[0, 2.6, '3\u00a0h du matin, un *bruit*…'], [2.6, 5.5, '…un *cambrioleur* est dans ton salon.']], sfx: [[0.3, 'click'], [2.6, 'boom']], draw(t) { burglary(lerp(0, 1.4, seg(t, 0, 5.5))); } },
  { d: 5.5, caps: [[0, 2.6, 'Tu prends une *batte*…'], [2.6, 5.5, '…et tu frappes *de toutes tes forces*.']], sfx: [[2.9, 'boom']], draw(t) { burglary(lerp(1.4, 4, seg(t, 0, 5.5))); } },
  { d: 5, caps: [[0, 2.5, 'Il est *gravement blessé*…'], [2.5, 5, '…et toi, tu finis en *garde à vue*.']], sfx: [[0, 'siren', 5], [2.5, 'click']], draw(t) {
      darkRoom();
      ctx.save(); ctx.translate(700, 1500); ctx.rotate(1.4); ctx.translate(-700, -1500); P(THIEF, { x: 700, y: 1500, s: 0.85, mood: 'shocked' }); ctx.restore();
      P(YOU, { x: 300, y: 1500, s: 0.85, mood: 'worried', sweat: true, armL: t > 2.5 ? -0.3 : 0.2, armR: t > 2.5 ? -0.3 : 0.2, look: 1 });
      P(POLICE, { x: 500, y: 1520, s: 0.8, flip: true, mood: 'neutral', look: -1 });
      badge(t, 0.2, 260, '🚑 Dos gravement touché', '#dc2626'); badge(t, 2.5, 440, '🚔 GARDE À VUE', '#1e3a8a');
      policeLights(0.16);
    } },
  questionScene('Chez toi, la nuit : *légitime défense* ?'),
  rewindScene(burglary, 4, 2.3, '03:12', [[690, 1230, 150, 230], [930, 510, 130, 230]], 'On rembobine… regarde *où il allait*.'),
  { d: 5.5, caps: [[0, 2.7, 'Il *s\'enfuyait* vers la fenêtre…'], [2.7, 5.5, '…tu l\'as frappé *dans le dos*.']], sfx: [[0.2, 'whoosh'], [2.7, 'boom']], draw(t) {
      bgDark('#1e293b', '#020617');
      P(THIEF, { x: lerp(300, 700, seg(t, 0, 2.7)), y: 1300, s: 1.0, mood: 'shocked', walk: t * 9, look: 1 });
      alpha(seg(t, 0.2, 0.5), () => { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(760, 640); ctx.lineTo(980, 640); ctx.lineTo(980, 600); ctx.lineTo(1050, 680); ctx.lineTo(980, 760); ctx.lineTo(980, 720); ctx.lineTo(760, 720); ctx.fill(); rich('FUITE', 870, 560, 300, 50, { fill: '#facc15' }); });
      badge(t, 2.7, 250, 'COUP DANS LE DOS', '#dc2626');
    } },
  lawScene({ cap: 'La nuit, chez toi : *légitime défense présumée*…', code: 'CODE PÉNAL', art: 'Art. 122-6', color: '#1d4ed8', d: 6.5, mood: () => 'happy',
    text: 'Est *présumé* en légitime défense celui qui repousse, *de nuit*, une entrée par effraction chez lui.', box: 'Mais la présomption *tombe* s\'il n\'y avait *plus de danger*.' }),
  lawScene({ cap: '…mais il *s\'enfuyait*.', code: 'CODE PÉNAL', art: 'Art. 122-5', color: '#b91c1c',
    text: 'La riposte doit être *nécessaire*, *immédiate* et *proportionnée*.', box: 'Frapper quelqu\'un *qui s\'enfuit* : plus nécessaire.' }),
  lawScene({ cap: 'Une batte, c\'est *une arme*.', code: 'CODE PÉNAL', art: 'Art. 222-12', color: '#b91c1c', cast: 'judge', boom: true,
    text: 'Violences avec *arme* (plus de 8\u00a0jours d\'ITT) : *5\u00a0ans* de prison et *75\u00a0000\u00a0€*.', box: 'Batte, bouteille, couteau : *armes* pour la loi.' }),
  verdictScene('NON !', 'Te protéger : oui. *Te venger* : non.', 'Il fuit ? Laisse-le partir.', '#15803d',
    [[0, 2.5, 'Verdict : *NON*, plus de légitime défense.'], [2.5, 5, 'Appelle le *17*, laisse-le fuir.']]),
  outroScene(),
];
