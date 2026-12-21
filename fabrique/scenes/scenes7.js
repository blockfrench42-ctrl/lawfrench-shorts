// ---------- locataire / serrure ----------
const TENANT = { skin: '#c68642', shirt: '#0d9488', pants: '#1f2937', hair: '#111111', style: 'short' };
function mailbox(x, y, s = 1, name = 'LEROY') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#475569'; rr(-95, -75, 190, 150, 14); ctx.fill();
  ctx.fillStyle = '#1e293b'; rr(-60, -50, 120, 14, 7); ctx.fill();
  ctx.fillStyle = '#fff'; rr(-75, 5, 150, 48, 6); ctx.fill();
  ctx.fillStyle = '#111'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, 0, 31, 140);
  ctx.restore();
}
function insideStuff() { // l'intérieur de l'appart vu par la porte ouverte
  const g = ctx.createRadialGradient(600, 820, 10, 600, 820, 300); g.addColorStop(0, 'rgba(253,224,71,.45)'); g.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = g; ctx.fillRect(455, 625, 265, 760);
  ctx.fillStyle = '#fff'; rr(490, 700, 110, 90, 6); ctx.fill(); ctx.fillStyle = '#60a5fa'; ctx.fillRect(500, 710, 90, 70);
  ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.moveTo(505, 780); ctx.lineTo(540, 735); ctx.lineTo(585, 780); ctx.fill();
  ctx.fillStyle = '#78350f'; ctx.fillRect(650, 720, 30, 10);
  ctx.fillStyle = '#dc2626'; rr(640, 730, 60, 170, 18); ctx.fill();
  ctx.fillStyle = '#0d9488'; rr(475, 1180, 230, 120, 24); ctx.fill(); ctx.fillStyle = '#115e59'; rr(475, 1150, 60, 150, 20); ctx.fill();
  ctx.fillStyle = '#a16207'; rr(660, 1260, 40, 60, 6); ctx.fill(); ctx.fillStyle = '#22c55e'; circle(680, 1235, 34);
}
function newLock(shine) {
  ctx.fillStyle = '#d4d4d8'; rr(640, 950, 56, 120, 12); ctx.fill(); ctx.strokeStyle = '#71717a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#18181b'; circle(668, 990, 10); ctx.fillRect(664, 990, 8, 26);
  if (shine) { ctx.fillStyle = `rgba(255,255,255,${0.6 + 0.4 * Math.sin(T * 9)})`; for (const [dx, dy] of [[-30, -20], [40, 10], [-20, 90]]) { ctx.save(); ctx.translate(668 + dx, 990 + dy); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -14, 8, 28); ctx.fillRect(-14, -4, 28, 8); ctx.restore(); } }
}
function drill(x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#f59e0b'; rr(-20, -40, 110, 50, 12); ctx.fill(); rr(-10, -10, 36, 70, 8); ctx.fill();
  ctx.fillStyle = '#111'; ctx.fillRect(-40, -22, 24, 12); ctx.fillStyle = '#9ca3af'; ctx.fillRect(-70, -19, 32, 6);
  ctx.restore();
}
// devant la porte : t de 0 à 4 (porte ouverte, tu changes la serrure, porte fermée)
function door(t) {
  const open = t < 2.5 ? 1 : 1 - seg(t, 2.5, 2.8);
  bgDoor(open);
  if (open > 0.95) insideStuff();
  mailbox(170, 1080);
  if (t > 2.8) newLock(t > 3);
  const you = P(YOU, { x: 860, y: 1500, s: 0.85, flip: true, armR: 1.5, mood: 'smug', look: -1, bob: t < 2.4 ? Math.sin(T * 40) * 3 : 0 });
  if (t < 2.8) drill(you.R.x, you.R.y);
}

const SC = [
  { // 0 — HOOK
    d: 3.5, sfx: [[0, 'boom']],
    draw(t) {
      door(4); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H);
      const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
      pop(seg(t, 0.05, 0.4), 540, 380, () => rich('Ton locataire ne paie plus… tu *changes la serrure*.', 540 + sh, 250, 980, 80, { hl: '#facc15' }));
      pop(seg(t, 0.7, 1.0), 540, 680, () => rich('*TU AS LE DROIT* ?', 540, 640, 1000, 100, { hl: '#ef4444' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.6, 1.9), 290, 1020, () => pill(290, 1020, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.8, 2.1), 790, 1020, () => pill(790, 1020, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.9, 2.2), () => rich('ou', 540, 975, 200, 80));
    }
  },
  { // 1 — loyers impayés
    d: 5.5, caps: [[0, 2.8, 'Ton locataire ne paie plus depuis *3 mois*…'], [2.8, 5.5, '…et il *refuse de partir*.']],
    sfx: [[0.3, 'pop'], [2.8, 'pop']],
    draw(t) {
      bgDoor(1); insideStuff(); mailbox(170, 1080);
      const ten = P(TENANT, { x: 560, y: 1500, s: 0.9, mood: t > 2.8 ? 'smug' : 'neutral', armL: 0.6, armR: 0.6, talk: t > 3 });
      const you = P(YOU, { x: 880, y: 1500, s: 0.9, flip: true, mood: 'angry', armR: 1.3, talk: t < 2.8, look: -1 });
      if (t < 2.8) bubble(330, 300, 680, '3 mois de loyer impayé !', 58, you.head.x, you.head.y - 110, seg(t, 0.3, 0.6), { color: '#b91c1c' });
      else bubble(140, 300, 640, 'Je pars pas. 🤷', 60, ten.head.x, ten.head.y - 110, seg(t, 2.8, 3.1));
    }
  },
  { // 2 — la serrure
    d: 5.5, caps: [[0, 2.7, 'Pendant qu\'il travaille…'], [2.7, 5.5, '…tu *changes la serrure*.']],
    sfx: [[0.2, 'drill', 2.2], [3.1, 'click'], [3.3, 'ding']],
    draw(t) { door(lerp(0, 4, seg(t, 0, 5.5))); }
  },
  { // 3 — le soir
    d: 5, caps: [[0, 2.4, 'Le soir, *sa clé ne marche plus*.'], [2.4, 5, 'Il appelle la *police*.']],
    sfx: [[0.6, 'click'], [1.0, 'boom'], [2.6, 'ding']],
    draw(t) {
      bgDoor(0); mailbox(170, 1080); newLock(false);
      ctx.fillStyle = 'rgba(234,88,12,.18)'; ctx.fillRect(0, 0, W, H);
      const ten = P(TENANT, { x: 700, y: 1500, s: 0.9, flip: true, mood: t > 1 ? 'shocked' : 'neutral', sweat: t > 1, armR: t < 2.4 ? 1.4 : 2.7, look: -1 });
      if (t < 2.4) { ctx.fillStyle = '#facc15'; ctx.fillRect(ten.R.x - 30, ten.R.y - 6, 40, 12); circle(ten.R.x + 14, ten.R.y, 16); }
      else phone(ten.R.x, ten.R.y - 20, 0.2, 1.1);
      if (t > 1 && t < 2.4) pop(seg(t, 1, 1.2), 668, 1010, () => rich('✖', 668, 950, 300, 140, { fill: '#ef4444' }));
      if (t > 2.4) bubble(80, 300, 640, 'Allô, la police ?!', 60, ten.head.x, ten.head.y - 110, seg(t, 2.4, 2.7));
    }
  },
  { // 4 — question
    d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']],
    draw(t) {
      bgDark();
      pop(seg(t, 0, 0.3), 540, 330, () => rich('TU AS *LE DROIT* ?', 540, 280, 1000, 100, { hl: '#ef4444' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.4, 1.7), 290, 800, () => pill(290, 800, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.5, 1.8), 790, 800, () => pill(790, 800, 'NON', '#dc2626', pulse));
      P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'worried', sweat: true });
      alpha(seg(t, 2.2, 2.5), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
    }
  },
  { // 5 — ON REMBOBINE
    d: 5, caps: [[0, 5, 'On rembobine… regarde bien *la porte*.']],
    sfx: [[0, 'rewind', 2.6], [3.0, 'boom']],
    draw(t) {
      door(t < 2.6 ? lerp(4, 1.2, eInOut(seg(t, 0, 2.6))) : 1.2);
      ctx.fillStyle = 'rgba(30,58,138,.25)'; ctx.fillRect(0, 0, W, H);
      if (t < 2.6) for (let i = 0; i < 6; i++) { const y = (T * 1400 + i * 330) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, y, W, 18 + (i % 3) * 10); }
      ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (t < 2.6 || Math.floor(T * 2) % 2) ctx.fillText(t < 2.6 ? '◀◀ REMBOBINAGE' : 'II PAUSE · 10:12', 60, 190);
      if (t > 3.0) {
        const p = eOut(seg(t, 3.0, 3.4));
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.arc(170, 1080, 130 * p + 1, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(590, 960, 170 * p + 1, 360 * p + 1, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
  },
  { // 6 — le détail
    d: 5.5, caps: [[0, 2.7, 'Son *nom* est sur la boîte aux lettres…'], [2.7, 5.5, '…ses *affaires* sont dedans.']],
    sfx: [[0.1, 'pop'], [2.7, 'boom']],
    draw(t) {
      bgDark('#1e293b', '#020617');
      pop(seg(t, 0, 0.35), 300, 650, () => mailbox(300, 650, 2.4));
      if (t > 2.7) pop(seg(t, 2.7, 3.0), 600, 1100, () => {
        ctx.save(); ctx.translate(600, 1150); ctx.scale(1.25, 1.25); ctx.translate(-590, -1000);
        ctx.fillStyle = '#fff'; rr(440, 610, 300, 790, 14); ctx.fill(); ctx.fillStyle = '#1c1917'; ctx.fillRect(455, 625, 270, 760);
        insideStuff(); ctx.restore();
      });
      if (t > 4) alpha(seg(t, 4, 4.3), () => { ctx.fillStyle = '#dc2626'; rr(90, 330, 900, 130, 30); ctx.fill(); rich('C\'est encore *SON* domicile', 540, 360, 860, 62, { hl: '#facc15' }); });
    }
  },
  { // 7 — décision de justice
    d: 6, caps: [[0, 6, 'Expulser ? Seulement avec un *jugement*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: 'worried' });
      const blue = '#1d4ed8';
      card({
        y: 200, h: 780, color: blue, code: 'PROCÉDURES CIVILES D\'EXÉCUTION', art: 'Art. L411-1', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('On ne peut expulser quelqu\'un de chez lui qu\'avec une *décision de justice*.', x, y, w, 50, lawTxt(blue));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#dbeafe'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('Même s\'il ne paie *plus rien*.', x, yy + 60, w, 50, lawTxt(blue)); });
        }
      });
    }
  },
  { // 8 — le délit
    d: 6.5, caps: [[0, 6.5, 'Changer la serrure ? C\'est un *délit*.']],
    sfx: [[0.1, 'whoosh'], [3, 'boom']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 260, y: 1480, s: 0.7, mood: t > 3 ? 'shocked' : 'worried', sweat: t > 3, look: 1 });
      P(JUDGE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'angry', look: -1 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 226-4-2', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Forcer quelqu\'un à quitter *le lieu qu\'il habite*, sans passer par la justice :', x, y, w, 46, lawTxt(red));
          alpha(seg(t, 3, 3.3), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('*3\u00a0ans* de prison et *30\u00a0000\u00a0€* d\'amende.', x, yy + 60, w, 50, lawTxt(red)); });
        }
      });
    }
  },
  { // 9 — la bonne méthode
    d: 6, caps: [[0, 6, 'La bonne méthode : passer par le *juge*.']],
    sfx: [[0.1, 'whoosh'], [1.2, 'pop'], [2.6, 'pop'], [4.0, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: 'happy' });
      const green = '#15803d';
      card({
        y: 200, h: 800, color: green, code: 'LA BONNE MÉTHODE', art: '3 étapes', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const steps = ['1. *Commandement de payer*', '2. Le *juge* ordonne l\'expulsion', '3. Un *commissaire de justice* l\'exécute'];
          steps.forEach((s, i) => alpha(seg(t, 1.2 + i * 1.4, 1.5 + i * 1.4), () => rich(s, x, y + i * 150, w, 50, lawTxt(green))));
        }
      });
    }
  },
  { // 10 — verdict
    d: 5, caps: [[0, 2.5, 'Verdict : *NON*, tu n\'as pas le droit.'], [2.5, 5, 'C\'est *toi* qui risques la prison.']],
    sfx: [[0, 'boom'], [2.5, 'pop']],
    draw(t) {
      bgCourt();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, 900);
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: t > 2.5 ? 'shocked' : 'sad', sweat: t > 2.5 });
      P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: lerp(1.2, 2.6, Math.abs(Math.sin(T * 3))) });
      pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, 'NON !', '#dc2626', 1.15, 460); rich('Ton appart : oui. Ta justice : non.', 540, 500, 940, 62); });
      if (t > 2.5) pop(seg(t, 2.5, 2.8), 540, 720, () => { ctx.fillStyle = '#16a34a'; rr(190, 640, 700, 160, 40); ctx.fill(); rich('⚖️ Passe par le juge', 540, 680, 660, 66); });
    }
  },
  { // 11 — outro
    d: 3.5, sfx: [[0, 'whoosh'], [0.6, 'ding']],
    draw(t) {
      bgDark('#1e3a8a', '#020617');
      scalesIcon(540, 300, 1.3, '#facc15');
      pop(seg(t, 0, 0.3), 540, 560, () => rich('Tu le savais ?', 540, 500, 1000, 100));
      pop(seg(t, 0.5, 0.8), 540, 760, () => {
        const s = 1 + 0.05 * Math.sin(T * 7);
        ctx.save(); ctx.translate(540, 760); ctx.scale(s, s);
        ctx.fillStyle = '#dc2626'; rr(-330, -85, 660, 170, 85); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONNE-TOI', 0, 6);
        ctx.restore();
      });
      alpha(seg(t, 0.8, 1.1), () => rich('pour d\'autres histoires de *droit*', 540, 900, 900, 56));
      P(YOU, { x: 400, y: 1500, s: 0.65, mood: 'happy', armR: 2.6 + 0.3 * Math.sin(T * 8) });
      P(JUDGE, { x: 700, y: 1500, s: 0.62, flip: true, mood: 'smug' });
      alpha(seg(t, 1, 1.3), () => rich('Contenu informatif, pas un conseil juridique.', 540, 1580, 900, 32, { w: 700, fill: '#cbd5e1', stroke: false }));
    }
  },
];
