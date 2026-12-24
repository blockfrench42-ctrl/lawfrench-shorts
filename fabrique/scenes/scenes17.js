// ---------- Tu filmes une bagarre au lieu d'aider (format énergique 40 s) ----------
function recPhone(x, y, s) { // téléphone qui filme
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#111'; rr(-40, -70, 80, 140, 14); ctx.fill(); ctx.fillStyle = '#334155'; rr(-33, -60, 66, 120, 8); ctx.fill();
  if (Math.floor(T * 2) % 2) { ctx.fillStyle = '#ef4444'; circle(-18, -46, 7); }
  ctx.restore();
}
// la bagarre : t de 0 à 4 ; coup à 1.5, la victime tombe ; le témoin filme dès 1.0
function brawl(t) {
  bgStreet(0, false);
  const hit = 1.5, fall = eOut(seg(t, hit, hit + 0.5));
  ctx.save(); ctx.translate(560 - fall * 200, 1500); ctx.rotate(fall * 1.5); ctx.translate(-560, -1500);
  P(PAL, { x: 560, y: 1500, s: 0.85, flip: true, mood: t < hit ? 'angry' : 'shocked', talk: t < hit, armR: t < hit ? 1.2 + Math.sin(T * 8) * 0.2 : 0.3, look: -1 });
  ctx.restore();
  P(RIVAL, { x: 300, y: 1500, s: 0.85, mood: 'angry', armR: t > hit - 0.25 && t < hit + 0.3 ? 1.6 : 0.6, talk: t < hit, look: 1 });
  const film = t > 1.0;
  const you = P(YOU, { x: 900, y: 1500, s: 0.85, flip: true, mood: film ? 'smug' : 'shocked', armR: film ? 2.4 : 0.2, look: -1 });
  if (film) recPhone(you.R.x, you.R.y - 40, 1);
  if (t > hit && t < hit + 1.2) pop(seg(t, hit, hit + 0.2), 430, 700, () => rich('PAF !', 430, 650, 500, 120, { fill: '#facc15' }));
}
function bigText(t, t0, txt, y, size, hl) { if (t > t0) pop(seg(t, t0, t0 + 0.18), 540, y + size / 2, () => rich(txt, 540, y, 1000, size, { hl: hl || '#facc15' })); }

const SC = [
  { d: 2.6, shake: [0.05], sfx: [[0, 'boom']], draw(t) {
      brawl(3.2); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, W, H);
      bigText(t, 0.0, 'Tu *filmes* une bagarre… au lieu d\'*aider*.', 230, 88);
      bigText(t, 0.6, '*PRISON* ?', 560, 140, '#ef4444');
      if (t > 1.3) alpha(seg(t, 1.3, 1.5), () => { ctx.fillStyle = '#facc15'; rr(150, 1160, 780, 110, 30); ctx.fill(); rich('Un détail va *tout changer*…', 540, 1188, 740, 52, { stroke: false, fill: '#111', hl: '#b91c1c' }); });
    } },
  { d: 3.9, shake: [3.0], caps: [[0, 3.9, 'Une *bagarre* éclate dans la rue.']], sfx: [[2.9, 'boom']], draw(t) { brawl(lerp(0, 1.6, t / 3.9)); } },
  { d: 3.5, caps: [[0, 3.5, 'Toi, tu sors ton téléphone… *et tu filmes*.']], sfx: [[0.3, 'click']], draw(t) {
      brawl(lerp(1.6, 3.5, t / 3.5)); badge(t, 0.4, 260, '● REC', '#dc2626');
    } },
  { d: 3.0, caps: [[0, 3, 'Ta vidéo fait le *buzz*.']], sfx: [[0.3, 'ding'], [1.4, 'pop'], [2.2, 'pop']], draw(t) {
      bgDark('#1e293b', '#020617');
      ctx.save(); ctx.translate(540, 820); ctx.scale(1.4, 1.4);
      ctx.fillStyle = '#111'; rr(-200, -380, 400, 760, 46); ctx.fill(); ctx.fillStyle = '#0f172a'; rr(-182, -362, 364, 724, 34); ctx.fill();
      ctx.fillStyle = '#334155'; rr(-160, -300, 320, 400, 20); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 90px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('▶', 0, -100);
      ctx.font = `900 54px ${FONT}`; ctx.fillText(fmt(Math.floor(lerp(120, 100000, eOut(seg(t, 0.2, 2.6))))) + ' vues', 0, 190);
      ctx.restore();
    } },
  { d: 2.5, sfx: [[0, 'boom'], [0.8, 'pop'], [1.1, 'pop']], draw(t) {
      bgDark();
      bigText(t, 0, 'Tu n\'as touché personne… *tu risques quoi* ?', 240, 86, '#ef4444');
      const pulse = 1 + 0.07 * Math.sin(T * 10);
      pop(seg(t, 0.7, 0.95), 290, 900, () => pill(290, 900, 'RIEN', '#16a34a', pulse));
      pop(seg(t, 0.9, 1.15), 790, 900, () => pill(780, 900, 'PRISON', '#dc2626', pulse, 420));
      alpha(seg(t, 1.2, 1.4), () => rich('Réponds en commentaire 👇', 540, 1250, 900, 56));
    } },
  Object.assign(rewindScene(brawl, 4, 2.4, '22:47', [[540, 1450, 240, 120]], 'On rembobine… regarde *la victime*.'), { d: 4.0 }),
  { d: 4.5, shake: [2.2], caps: [[0, 2.2, 'Il était *inconscient*…'], [2.2, 4.5, '…et tu n\'as *pas appelé le 15*.']], sfx: [[0.1, 'boom'], [2.2, 'boom']], draw(t) {
      brawl(4); ctx.fillStyle = 'rgba(2,6,23,.55)'; ctx.fillRect(0, 0, W, H);
      badge(t, 0.2, 260, '😵 INCONSCIENT', '#dc2626');
      badge(t, 2.3, 430, '📞 15 : AUCUN APPEL', '#dc2626');
    } },
  Object.assign(lawScene({ cap: 'Ne pas aider : c\'est un *délit*.', code: 'CODE PÉNAL', art: 'Art. 223-6', color: '#b91c1c', cast: 'judge', boom: true, d: 6, boxAt: 2.6,
    text: 'Ne pas secourir une personne *en péril*, alors que tu pouvais le faire *sans risque* :', box: '*5\u00a0ans* de prison et *75\u00a0000\u00a0€* d\'amende.' }), { shake: [2.6] }),
  { d: 3.5, caps: [[0, 3.5, 'Et *poster* la vidéo, c\'est puni aussi.']], sfx: [[0.3, 'boom']], draw(t) {
      bgDark('#3b0a0a', '#050505');
      pop(seg(t, 0.2, 0.45), 540, 640, () => { ctx.fillStyle = '#fff'; rr(110, 470, 860, 340, 36); ctx.fill(); rich('Diffuser des images de *violences* : jusqu\'à *5 ans* (art.\u00a0222-33-3)', 540, 540, 780, 56, { stroke: false, fill: '#111', hl: '#b91c1c' }); });
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: 'shocked', sweat: true });
    } },
  { d: 5.0, shake: [2.0], caps: [[2.0, 5, 'Un appel au *15* aurait suffi.']], sfx: [[0, 'rewind', 1.9], [2.0, 'boom']], draw(t) {
      bgCourt(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, W, 900);
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: t > 2 ? 'shocked' : 'worried', sweat: true });
      P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: t > 2 ? 2.6 : 1.2 });
      if (t < 2) { const n = Math.floor(t * 3) % 3 + 1; rich('La réponse est' + '.'.repeat(n), 540, 330, 1000, 90); }
      else pop(seg(t, 2, 2.25), 540, 420, () => pill(540, 420, 'PRISON', '#dc2626', 1.4, 560));
    } },
  { d: 1.5, sfx: [[0, 'pop']], draw(t) {
      brawl(3.2); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
      bigText(t, 0, 'Et toi, t\'aurais fait *quoi* ?', 600, 96);
    } },
];
