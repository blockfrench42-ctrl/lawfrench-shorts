// ---------- sans permis pour sauver un ami ----------
// t de 0 à 3 : ton ami s'effondre (1.2), tu paniques ; ton téléphone dépasse de ta poche
function malaise(t) {
  bgLiving();
  const fall = eOut(seg(t, 1.2, 1.7));
  ctx.save(); ctx.translate(620, 1500); ctx.rotate(fall * 1.45); ctx.translate(-620, -1500);
  P(PAL, { x: 620, y: 1500, s: 0.85, flip: true, mood: t < 0.9 ? 'happy' : 'worried', armR: t > 0.9 && t < 1.3 ? 2.4 : 0.3, look: -1, talk: t < 0.9 });
  ctx.restore();
  const you = P(YOU, { x: 300, y: 1500, s: 0.85, mood: t < 1.3 ? 'happy' : 'shocked', sweat: t > 1.3, armR: t > 1.5 ? 2.6 : 0.2, armL: t > 1.5 ? 2.6 : 0.15, look: 1 });
  phone(you.head.x + 45, you.head.y + 330, 0.2, 0.8);
}
const SC = [
  hookScene(() => malaise(3), 'Ton ami fait un *malaise*… tu prends le volant *sans permis*.', 'Tu risques *QUOI* ?'),
  { d: 5.5, caps: [[0, 2.6, 'Chez toi, ton ami *s\'effondre*…'], [2.6, 5.5, '…il ne répond *plus*.']], sfx: [[2.0, 'boom']], draw(t) {
      malaise(lerp(0.3, 3, seg(t, 0, 5.5)));
      if (t > 3) bubble(80, 300, 620, 'Réponds-moi !!', 62, 300, 1100, seg(t, 3, 3.3), { color: '#b91c1c' });
    } },
  { d: 5.5, caps: [[0, 2.6, 'Tu n\'as *pas le permis*…'], [2.6, 5.5, '…mais tu fonces vers *l\'hôpital*.']], sfx: [[0, 'scoot', 5.5]], draw(t) {
      bgStreet(T * 900, false);
      car(540 + Math.sin(T * 30) * 3, 1560, 0.9, '#0d9488', { driver: YOU, flip: true });
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 8; for (let i = 0; i < 4; i++) { const y = 1260 + i * 60; ctx.beginPath(); ctx.moveTo(880 + i * 20, y); ctx.lineTo(1040, y); ctx.stroke(); }
      badge(t, 0.3, 260, '🚫 SANS PERMIS', '#dc2626'); badge(t, 2.6, 440, '🏥 Hôpital : 12 min', '#1e3a8a');
    } },
  { d: 5, caps: [[0, 5, 'Contrôle de *police*.']], sfx: [[0, 'siren', 2.5], [0.4, 'brake']], draw(t) {
      bgStreet(0, false);
      car(720, 1560, 0.9, '#0d9488', { driver: YOU, flip: true });
      P(POLICE, { x: 230, y: 1520, s: 0.85, mood: 'neutral', armR: 2.8, look: 1 });
      bubble(80, 300, 700, 'Permis, s\'il vous plaît.', 58, 230, 1100, seg(t, 0.5, 0.8), { color: '#1e3a8a' });
      if (t > 2.6) badge(t, 2.6, 520, '🚫 Pas de permis', '#dc2626');
      policeLights(0.12);
    } },
  questionScene('Tu voulais *le sauver*… tu risques quelque chose ?'),
  rewindScene(malaise, 3, 1.6, 'CHEZ TOI', [[345, 1300, 90, 110]], 'On rembobine… regarde *ta poche*.'),
  { d: 5.5, caps: [[0, 2.7, 'Ton *téléphone* était là…'], [2.7, 5.5, '…le *SAMU* pouvait venir en 10 min.']], sfx: [[0.1, 'pop'], [2.7, 'boom']], draw(t) {
      bgDark('#1e293b', '#020617');
      pop(seg(t, 0, 0.35), 540, 850, () => { ctx.save(); ctx.translate(540, 880); ctx.scale(1.15, 1.15);
        ctx.fillStyle = '#111'; rr(-220, -420, 440, 840, 50); ctx.fill(); ctx.fillStyle = '#f8fafc'; rr(-200, -400, 400, 800, 36); ctx.fill();
        ctx.fillStyle = '#111'; ctx.font = `900 130px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('15', 0, -230);
        for (let i = 0; i < 9; i++) { ctx.fillStyle = '#e5e7eb'; circle(-110 + (i % 3) * 110, -60 + Math.floor(i / 3) * 110, 42); ctx.fillStyle = '#111'; ctx.font = `800 40px ${FONT}`; ctx.fillText(String(i + 1), -110 + (i % 3) * 110, -58 + Math.floor(i / 3) * 110); }
        ctx.fillStyle = '#16a34a'; circle(0, 300, 56); ctx.fillStyle = '#fff'; ctx.font = `900 40px ${FONT}`; ctx.fillText('📞', 0, 302);
        ctx.restore(); });
      badge(t, 2.9, 250, '🚑 SAMU : 10 MIN', '#16a34a');
    } },
  lawScene({ cap: 'Sans permis : c\'est un *délit*.', code: 'CODE DE LA ROUTE', art: 'Art. L221-2', color: '#b91c1c', cast: 'judge', boom: true, d: 6.5, boxAt: 3,
    text: 'Conduire *sans permis* : jusqu\'à *1\u00a0an* de prison et *15\u00a0000\u00a0€* d\'amende.', box: 'Ou une amende forfaitaire de *800\u00a0€*.' }),
  lawScene({ cap: 'L\'excuse de *l\'urgence*… sous condition.', code: 'CODE PÉNAL', art: 'Art. 122-7', color: '#1d4ed8',
    text: 'Pas de responsabilité pour un acte *nécessaire* face à un *danger actuel*…', box: '…sauf s\'il existait *un autre moyen* : le *15*.' }),
  lawScene({ cap: 'Le *bon réflexe*.', code: 'MALAISE : QUOI FAIRE ?', art: 'Les règles', color: '#15803d', cast: 'police',
    list: ['1. Appeler le *15* (ou le *112*)', '2. Suivre les *consignes* du médecin', '3. Faire les *gestes de secours*', '4. Ne jamais *improviser* au volant'] }),
  verdictScene('OUI', 'Le juge peut être *indulgent*… mais pas sûr.', 'Malaise = 15, pas le volant', '#15803d',
    [[0, 2.5, 'Verdict : *OUI*, tu risques des poursuites.'], [2.5, 5, 'D\'abord, appelle le *15*.']]),
  outroScene(),
];
