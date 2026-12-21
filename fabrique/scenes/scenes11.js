// ---------- voiture prêtée ----------
const NEIGH = { skin: '#e0ac69', shirt: '#0891b2', pants: '#1f2937', hair: '#3f2a1d', style: 'short', glasses: true };
const KEV = { skin: '#f1c27d', shirt: '#be123c', pants: '#1f2937', hair: '#111827', style: 'cap' };
function keys(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#d4d4d8'; ctx.fillRect(14, -6, 50, 12); ctx.fillRect(50, 4, 8, 14); ctx.fillStyle = '#111'; rr(-30, 18, 40, 50, 10); ctx.fill(); ctx.restore(); }
// soirée : tu donnes les clés (t 0 à 3)
function lendKeys(t) {
  bgLiving(); ctx.fillStyle = 'rgba(30,27,75,.4)'; ctx.fillRect(0, 0, W, H);
  const give = t > 1.5;
  const kev = P(KEV, { x: 760, y: 1500, s: 0.9, flip: true, mood: 'happy', armR: give ? 1.4 : 0.3, look: -1, bob: Math.sin(T * 5) * 5 });
  bottle(kev.L.x, kev.L.y, -0.2);
  const you = P(YOU, { x: 300, y: 1500, s: 0.9, mood: 'happy', armR: give ? 1.4 : 0.2, look: 1 });
  keys(give ? lerp(you.R.x, kev.R.x, eOut(seg(t, 1.5, 2.3))) : you.R.x, (give ? lerp(you.R.y, kev.R.y, eOut(seg(t, 1.5, 2.3))) : you.R.y) - 10, 1);
}
// la route de nuit : t de 0 à 4 (choc à 2.4)
function roadCrash(t) {
  const hit = 2.4;
  bgStreet(t < hit ? t * 500 : hit * 500, false); night();
  const cx = t < hit ? 1400 - t * 330 : 1400 - hit * 330;
  const fall = eOut(seg(t, hit, hit + 0.5));
  ctx.save(); ctx.translate(560, 1500); ctx.rotate(-fall * 1.5); ctx.translate(-560, -1500);
  P(NEIGH, { x: 560, y: 1500, s: 0.75, mood: t < hit - 0.4 ? 'neutral' : 'shocked', look: 1, walk: t < hit - 0.4 ? t * 6 : null });
  ctx.restore();
  car(cx, 1560, 0.85, '#7c3aed', { driver: KEV, flip: true });
  if (t > hit && t < hit + 1.4) pop(seg(t, hit, hit + 0.2), 540, 700, () => rich('BOUM !', 540, 650, 600, 120, { fill: '#facc15' }));
}
const SC = [
  hookScene(() => roadCrash(3.95), 'Tu prêtes ta voiture… ton pote *tue quelqu\'un*.', 'Et *toi*, tu risques quoi ?'),
  { d: 5.5, caps: [[0, 2.6, 'Fin de soirée, ton pote veut *rentrer*…'], [2.6, 5.5, '…tu lui prêtes *ta voiture*.']], sfx: [[2.2, 'click']], draw(t) {
      lendKeys(lerp(0, 3, seg(t, 0, 5.5)));
      if (t < 2.6) bubble(300, 330, 620, 'Tu me prêtes ta caisse ?', 54, 760, 1060, seg(t, 0.2, 0.5));
    } },
  { d: 5.5, caps: [[0, 2.6, 'Sur la route, il ne voit pas *le piéton*…'], [2.6, 5.5, '…et le *percute*.']], sfx: [[0, 'scoot', 2.4], [2.2, 'brake'], [2.6, 'boom']], draw(t) { roadCrash(lerp(0, 4, seg(t, 0, 5.5))); } },
  { d: 5, caps: [[0, 2.5, 'Le piéton *meurt*.'], [2.5, 5, 'La police remonte… *jusqu\'à toi*.']], sfx: [[0, 'siren', 5], [2.5, 'ding']], draw(t) {
      bgStreet(0, false); night();
      car(800, 1560, 0.85, '#7c3aed', { flip: true });
      P(POLICE, { x: 330, y: 1520, s: 0.85, mood: 'neutral', look: 1, armR: t > 2.5 ? 1.4 : 0.2 });
      if (t > 2.5) { ctx.fillStyle = '#fff'; rr(430, 1160, 260, 70, 12); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#111'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AB-123-CD', 560, 1196); }
      badge(t, 2.7, 300, '🔎 Propriétaire : TOI', '#1e3a8a');
      policeLights(0.16);
    } },
  questionScene('Ce n\'est pas *toi* qui conduisais… tu risques quelque chose ?'),
  rewindScene(lendKeys, 3, 0.6, 'LA SOIRÉE', [[760, 1180, 130, 150], [770, 1330, 90, 110]], 'On rembobine… regarde *ton pote*.'),
  { d: 5.5, caps: [[0, 2.7, 'Il t\'avait dit : *plus de permis*…'], [2.7, 5.5, '…et il avait *bu toute la soirée*.']], sfx: [[0.3, 'pop'], [2.9, 'boom']], draw(t) {
      bgDark('#1e293b', '#020617');
      phoneMsgs(540, 880, 1.15, 'Kev', 'Samedi · 18:40', [[false, 'Ce soir je viens', 'en bus'], [false, 'Mon permis a été', 'suspendu 😅']], seg(t, 0.3, 0.7));
      badge(t, 2.9, 250, '🍺 + 🚫 permis', '#dc2626');
    } },
  lawScene({ cap: 'Tu savais : tu es *complice*.', code: 'CODE PÉNAL', art: 'Art. 121-7', color: '#b91c1c', cast: 'judge', boom: true, d: 6.5, boxAt: 3,
    text: 'Aider quelqu\'un à commettre une infraction *en connaissance de cause*, c\'est être *complice*.', box: 'Le complice est puni *comme l\'auteur*.' }),
  lawScene({ cap: 'Et sa mort peut t\'être *reprochée*.', code: 'CODE PÉNAL', art: 'Art. 121-3', color: '#b91c1c',
    text: 'Celui qui a *créé la situation* par une faute caractérisée peut répondre d\'un *homicide involontaire*.', box: 'Prêter tes clés à un conducteur *ivre et sans permis*.' }),
  lawScene({ cap: 'Et ton assurance peut se *retourner* contre toi.', code: 'ASSURANCE', art: 'Qui paie ?', color: '#1d4ed8',
    text: 'La victime sera *indemnisée*. Mais l\'assureur peut ensuite *te réclamer* l\'argent.', box: 'Parfois des *centaines de milliers d\'euros*.' }),
  verdictScene('OUI', 'Tu n\'as pas conduit… mais *tu as prêté*.', 'Pas de permis = pas de clés', '#15803d',
    [[0, 2.5, 'Verdict : *OUI*, tu risques gros.'], [2.5, 5, 'Ne prête *jamais* tes clés comme ça.']]),
  outroScene(),
];
