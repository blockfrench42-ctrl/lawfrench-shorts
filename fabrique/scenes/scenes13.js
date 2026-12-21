// ---------- voleur plaqué ----------
let CAMVIEW = false;
const LADY = { skin: '#f5d0a9', shirt: '#db2777', pants: '#1f2937', hair: '#7c2d12', style: 'bun' };
function shopFront() {
  bgStreet(0, false);
  ctx.fillStyle = '#f1f5f9'; ctx.fillRect(60, 640, 520, 610); ctx.fillStyle = '#16a34a'; ctx.fillRect(40, 600, 560, 110);
  ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SUPÉRETTE', 320, 657);
  ctx.fillStyle = '#93c5fd'; ctx.fillRect(100, 760, 200, 300); ctx.fillStyle = '#334155'; ctx.fillRect(340, 760, 200, 490);
  camPole(980, true);
}
function handbag(x, y) { ctx.fillStyle = '#9d174d'; rr(x - 30, y - 10, 60, 50, 10); ctx.fill(); ctx.strokeStyle = '#9d174d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y - 10, 20, Math.PI, 0); ctx.stroke(); }
// t de 0 à 4 : il s'enfuit (0-1.4), plaquage (1.4), il se rend (1.9), coup de pied (2.8)
function tackle(t) {
  shopFront();
  const hit = 1.4, kick = 2.8, fall = eOut(seg(t, hit, hit + 0.4));
  const tx = t < hit ? lerp(440, 620, seg(t, 0, hit)) : 620;
  ctx.save(); ctx.translate(tx, 1500); ctx.rotate(-fall * 1.5); ctx.translate(-tx, -1500);
  const th = P(THIEF, { x: tx, y: 1500, s: 0.8, mood: t < hit ? 'evil' : 'shocked', walk: t < hit ? t * 10 : null, armL: t > 1.9 ? 2.9 : 0.5, armR: t > 1.9 ? 2.9 : 0.6, look: 1 });
  if (t < 1.9) handbag(th.R.x, th.R.y + 20);
  ctx.restore();
  if (t > 1.9) handbag(420, 1500);
  const yx = t < hit ? lerp(1000, 720, seg(t, 0.4, hit)) : 760;
  P(YOU, { x: yx, y: 1500, s: 0.85, flip: true, mood: t > kick - 0.2 ? 'angry' : 'shocked', armR: t < hit ? 1.6 : 1.0, look: -1, walk: t > 0.4 && t < hit ? t * 9 : null, bob: t > kick && t < kick + 0.3 ? -30 : 0 });
  if (t > 1.9 && t < kick && !CAMVIEW) bubble(80, 300, 640, 'Stop, j\'abandonne !', 56, 500, 1380, seg(t, 1.9, 2.2));
  if (t > kick && t < kick + 1.2) pop(seg(t, kick, kick + 0.2), 520, 700, () => rich('PAF !', 520, 650, 500, 120, { fill: '#facc15' }));
}
const SC = [
  hookScene(() => tackle(4), 'Tu *plaques un voleur* au sol…', '*Héros* ou *prison* ?'),
  { d: 5.5, caps: [[0, 2.6, 'Un voleur sort *en courant*…'], [2.6, 5.5, '…avec le *sac* d\'une dame.']], sfx: [[0.2, 'whoosh']], draw(t) {
      shopFront();
      const k = seg(t, 0, 5.5), tx = lerp(380, 600, k);
      const th = P(THIEF, { x: tx, y: 1500, s: 0.8, mood: 'evil', walk: T * 10, look: 1 }); handbag(th.R.x, th.R.y + 20);
      P(LADY, { x: 220, y: 1500, s: 0.8, mood: 'shocked', armR: 2.7, talk: true, look: 1 });
      bubble(60, 300, 560, 'Au voleur !!', 60, 220, 1100, seg(t, 0.4, 0.7), { color: '#b91c1c' });
      P(YOU, { x: 920, y: 1500, s: 0.85, flip: true, mood: t > 2.6 ? 'angry' : 'neutral', look: -1 });
    } },
  { d: 5.5, caps: [[0, 2.6, 'Tu le *plaques* au sol…'], [2.6, 5.5, '…les gens *applaudissent*.']], sfx: [[1.0, 'boom'], [2.6, 'ding']], draw(t) {
      tackle(lerp(0.7, 2.4, seg(t, 0, 5.5)));
      if (t > 2.6) alpha(seg(t, 2.6, 2.9), () => rich('👏 👏 👏', 540, 420, 600, 90, { stroke: false }));
    } },
  { d: 5, caps: [[0, 2.5, 'La *police* arrive…'], [2.5, 5, '…et t\'embarque *toi aussi*.']], sfx: [[0, 'siren', 5], [2.5, 'boom']], draw(t) {
      shopFront();
      ctx.save(); ctx.translate(620, 1500); ctx.rotate(-1.5); ctx.translate(-620, -1500); P(THIEF, { x: 620, y: 1500, s: 0.8, mood: 'sad' }); ctx.restore();
      P(POLICE, { x: 860, y: 1520, s: 0.85, flip: true, mood: t > 2.5 ? 'angry' : 'neutral', look: -1, armR: t > 2.5 ? 1.5 : 0.2 });
      P(YOU, { x: 660, y: 1500, s: 0.85, mood: t > 2.5 ? 'shocked' : 'happy', sweat: t > 2.5, look: 1 });
      if (t > 2.5) bubble(100, 300, 700, 'Vous aussi, suivez-nous.', 56, 860, 1080, seg(t, 2.5, 2.8), { color: '#1e3a8a' });
      policeLights(0.14);
    } },
  questionScene('Tu as *arrêté un voleur*… tu risques quelque chose ?'),
  rewindScene(tackle, 4, 2.75, '14:32', [[1010, 850, 110, 100], [500, 1430, 220, 120]], 'On rembobine… regarde *la caméra*.'),
  { d: 5.5, caps: [[0, 2.7, 'Il était *déjà maîtrisé*…'], [2.7, 5.5, '…et tu lui as mis *un coup de pied*.']], sfx: [[0.1, 'pop'], [2.7, 'boom']], draw(t) {
      bgDark('#1e293b', '#020617');
      ctx.save(); ctx.beginPath(); rr(90, 480, 900, 760, 24); ctx.clip(); ctx.translate(90, 480); ctx.scale(900 / W, 760 / 1300); ctx.translate(0, -560);
      CAMVIEW = true; tackle(t < 2.7 ? 2.4 : 3.0); CAMVIEW = false; ctx.restore();
      ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 8; rr(90, 480, 900, 760, 24); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('CAMÉRA 2 · 14:32', 100, 420);
      if (Math.floor(T * 2) % 2) { ctx.fillStyle = '#ef4444'; circle(880, 445, 14); ctx.fillText('REC', 900, 420); }
      badge(t, 2.9, 250, 'COUP DE PIED FILMÉ', '#dc2626');
    } },
  lawScene({ cap: 'Arrêter un voleur : *tu as le droit*…', code: 'PROCÉDURE PÉNALE', art: 'Art. 73', color: '#1d4ed8', mood: () => 'happy', d: 6.5,
    text: 'En cas de *flagrant délit*, toute personne peut *appréhender* l\'auteur et le conduire à la police.', box: 'Avec la force *strictement nécessaire*.' }),
  lawScene({ cap: '…mais le coup de trop, *non*.', code: 'CODE PÉNAL', art: 'Art. 222-11', color: '#b91c1c', cast: 'judge', boom: true,
    text: 'Frapper quelqu\'un *déjà maîtrisé*, ce sont des *violences volontaires*.', box: 'Plus de 8\u00a0jours d\'ITT : *3\u00a0ans* et *45\u00a0000\u00a0€*.' }),
  lawScene({ cap: 'Le *bon réflexe*.', code: 'CE QU\'IL FAUT FAIRE', art: 'Les règles', color: '#15803d', cast: 'police',
    list: ['1. Le *retenir* sans frapper', '2. Appeler le *17*', '3. Attendre la *police*', '4. Donner ton *témoignage*'] }),
  verdictScene('OUI', 'Héros pour l\'arrestation… *pas pour le coup*.', 'Retenir : oui. Frapper : non.', '#15803d',
    [[0, 2.5, 'Verdict : *OUI*, tu risques des poursuites.'], [2.5, 5, 'Un seul coup de trop *suffit*.']]),
  outroScene(),
];
