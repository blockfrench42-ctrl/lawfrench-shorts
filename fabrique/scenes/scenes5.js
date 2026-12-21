// ---------- légitime défense ----------
const DRUNK = { skin: '#e8a87c', shirt: '#65a30d', pants: '#44403c', hair: '#3f2a1d', style: 'spiky' };
function night() {
  ctx.fillStyle = 'rgba(15,23,42,.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1f2937'; ctx.fillRect(892, 700, 16, 640); rr(850, 680, 100, 30, 10); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(900, 720, 10, 900, 1100, 600); g.addColorStop(0, 'rgba(253,224,71,.5)'); g.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function bottle(x, y, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#166534'; rr(-18, -90, 36, 90, 10); ctx.fill(); rr(-8, -125, 16, 40, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(-12, -80, 7, 60, 3); ctx.fill();
  ctx.restore();
}
// la scène de la bousculade, réutilisée pour le retour en arrière
function fight(t, withBottle = false) {
  const hit = 2.6;
  bgStreet(0, false); night();
  const fall = eOut(seg(t, hit, hit + 0.6));
  const dx = t < hit ? lerp(1150, 650, eOut(seg(t, 0.3, 2.3))) + Math.sin(T * 6) * 12 : 650 + 60 * fall;
  const dy = 1500;
  ctx.save(); ctx.translate(dx, dy); ctx.rotate(fall * 1.5); ctx.translate(-dx, -dy);
  const wave = Math.sin(T * 9) * 0.25;
  const dr = P(DRUNK, { x: dx, y: dy, s: 0.9, flip: true, walk: t < 2.3 ? t * 8 : null, mood: t < hit ? 'angry' : 'shocked', talk: t < hit, armR: withBottle ? 2.9 : 0.5 + wave, armL: 0.4 - wave, look: -1 });
  if (withBottle) bottle(dr.R.x, dr.R.y, 0.4);
  ctx.restore();
  const push = t > hit - 0.4 && t < hit + 0.6;
  P(YOU, { x: 330, y: 1500, s: 0.9, armR: push ? 1.6 : 0.2, armL: push ? -1.3 : 0.15, mood: t < hit - 0.4 ? 'worried' : (t < hit + 0.6 ? 'angry' : 'shocked'), look: 1 });
  if (t > hit && t < hit + 1.2) pop(seg(t, hit + 0.5, hit + 0.7), 900, 1300, () => rich('BOUM', 900, 1260, 400, 80, { fill: '#facc15' }));
  return dr;
}

const SC = [
  { // 0 — HOOK
    d: 3.5, sfx: [[0, 'boom']],
    draw(t) {
      fight(4); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, W, H);
      const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
      pop(seg(t, 0.05, 0.4), 540, 380, () => rich('Tu *pousses* un homme ivre… il *meurt*.', 540 + sh, 280, 980, 86, { hl: '#facc15' }));
      pop(seg(t, 0.7, 1.0), 540, 640, () => rich('*PRISON* ?', 540, 600, 960, 120, { hl: '#ef4444' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.6, 1.9), 290, 1000, () => pill(290, 1000, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.8, 2.1), 790, 1000, () => pill(790, 1000, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.9, 2.2), () => rich('ou', 540, 955, 200, 80));
    }
  },
  { // 1 — il fonce sur toi
    d: 5.5, caps: [[0, 2.6, 'Tu rentres de soirée…'], [2.6, 5.5, '…un *homme ivre* fonce sur toi en hurlant.']],
    sfx: [[2.4, 'pop']],
    draw(t) {
      const ft = lerp(0, 2.15, seg(t, 0.5, 5.5));
      const dr = fight(ft);
      bubble(470, 420, 560, 'HÉ TOI !! T\'AS UN PROBLÈME ?!', 56, dr.head.x - 30, dr.head.y - 100, seg(t, 2.4, 2.7), { color: '#b91c1c' });
    }
  },
  { // 2 — la poussée
    d: 5.5, caps: [[0, 2.6, 'Tu le *pousses*… il tombe…'], [2.6, 5.5, '…et sa tête heurte le *trottoir*.']],
    sfx: [[0.45, 'whoosh'], [1.15, 'boom']],
    draw(t) { fight(2.15 + t); }
  },
  { // 3 — il ne se relève pas
    d: 5, caps: [[0, 2.5, 'Il ne se relèvera *jamais*.'], [2.5, 5, 'Pour toi : *légitime défense*.']],
    sfx: [[0, 'siren', 5]],
    draw(t) {
      fight(8);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = Math.floor(T * 4) % 2 ? 'rgba(37,99,235,.25)' : 'rgba(220,38,38,.2)'; ctx.fillRect(0, 0, W, H);
      ctx.restore();
      bubble(120, 420, 700, 'C\'était de la légitime défense !', 58, 330, 940, seg(t, 2.5, 2.8));
    }
  },
  { // 4 — question
    d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']],
    draw(t) {
      bgDark();
      pop(seg(t, 0, 0.3), 540, 330, () => rich('TU VAS EN *PRISON* ?', 540, 280, 1000, 96, { hl: '#ef4444' }));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.4, 1.7), 290, 800, () => pill(290, 800, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.5, 1.8), 790, 800, () => pill(790, 800, 'NON', '#dc2626', pulse));
      P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'worried', sweat: true });
      alpha(seg(t, 2.2, 2.5), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
    }
  },
  { // 5 — ON REMBOBINE
    d: 5, caps: [[0, 5, 'On rembobine… regarde bien *ses mains*.']],
    sfx: [[0, 'rewind', 2.6], [3.0, 'boom']],
    draw(t) {
      const ct = t < 2.6 ? lerp(4.5, 2.0, eInOut(seg(t, 0, 2.6))) : 2.0;
      const dr = fight(ct);
      ctx.fillStyle = 'rgba(30,58,138,.25)'; ctx.fillRect(0, 0, W, H);
      if (t < 2.6) for (let i = 0; i < 6; i++) { const y = (T * 1400 + i * 330) % H; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, y, W, 18 + (i % 3) * 10); }
      ctx.fillStyle = '#fff'; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (t < 2.6 || Math.floor(T * 2) % 2) ctx.fillText(t < 2.6 ? '◀◀ REMBOBINAGE' : 'II PAUSE', 60, 190);
      if (t > 3.0) {
        const p = eOut(seg(t, 3.0, 3.4));
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
        for (const h of [dr.R, dr.L]) { ctx.beginPath(); ctx.arc(h.x, h.y, 75 * p + 1, 0, Math.PI * 2); ctx.stroke(); }
      }
    }
  },
  { // 6 — le détail
    d: 5.5, caps: [[0, 2.7, 'Ses mains sont *vides*.'], [2.7, 5.5, 'Il criait… mais il ne t\'*attaquait pas*.']],
    sfx: [[0.1, 'pop'], [2.7, 'boom']],
    draw(t) {
      bgDark('#1e293b', '#020617');
      P(DRUNK, { x: 540, y: 1500, s: 1.1, mood: 'angry', talk: true, armR: 0.9, armL: 0.9 });
      pop(seg(t, 0.2, 0.5), 540, 330, () => rich('AUCUNE ARME', 540, 280, 1000, 96, { fill: '#facc15' }));
      pop(seg(t, 2.7, 3.0), 540, 480, () => rich('AUCUN COUP', 540, 430, 1000, 96, { fill: '#facc15' }));
    }
  },
  { // 7 — légitime défense
    d: 6, caps: [[0, 6, 'Pas d\'attaque = *pas de légitime défense*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 260, y: 1480, s: 0.7, mood: 'worried', look: 1 });
      P(JUDGE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'neutral', look: -1 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 122-5', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Légitime défense : une riposte *immédiate*, *nécessaire* et *proportionnée* à une *attaque*.', x, y, w, 48, lawTxt(red));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#fef3c7'; rr(x - 20, yy + 30, w + 40, 160, 24); ctx.fill(); rich('Des cris ≠ une *attaque*.', x, yy + 60, w, 52, lawTxt(red)); });
        }
      });
    }
  },
  { // 8 — violences mortelles
    d: 6.5, caps: [[0, 6.5, 'Même *sans vouloir* le tuer.']],
    sfx: [[0.1, 'whoosh'], [3, 'boom']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: t > 3 ? 'shocked' : 'sad', sweat: t > 3 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 222-7', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Violences ayant entraîné la mort *sans intention* de la donner :', x, y, w, 48, lawTxt(red));
          alpha(seg(t, 3, 3.3), () => { ctx.fillStyle = '#fee2e2'; rr(x - 20, yy + 30, w + 40, 180, 24); ctx.fill(); rich('jusqu\'à *15\u00a0ans* de réclusion criminelle.', x, yy + 60, w, 50, lawTxt(red)); });
        }
      });
    }
  },
  { // 9 — et s'il avait une bouteille ?
    d: 6, caps: [[0, 3, 'Mais s\'il avait levé *une bouteille* sur toi…'], [3, 6, '…ta poussée pouvait être *de la légitime défense*.']],
    sfx: [[0.1, 'whoosh'], [3, 'ding']],
    draw(t) {
      fight(2.2, true);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, W, H);
      pop(seg(t, 0.1, 0.4), 540, 330, () => rich('ET SI…', 540, 260, 1000, 110, { fill: '#facc15' }));
      if (t > 3) pop(seg(t, 3, 3.3), 540, 560, () => { ctx.fillStyle = '#16a34a'; rr(140, 470, 800, 170, 40); ctx.fill(); rich('LÉGITIME DÉFENSE ✓', 540, 520, 760, 64); });
    }
  },
  { // 10 — verdict
    d: 5, caps: [[0, 2.5, 'Verdict : *OUI*, tu risques la prison.'], [2.5, 5, 'Devant le juge, *chaque seconde* compte.']],
    sfx: [[0, 'boom'], [2.5, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 330, y: 1500, s: 0.85, mood: 'sad' });
      P(JUDGE, { x: 760, y: 1500, s: 0.85, flip: true, mood: 'neutral', armR: lerp(1.2, 2.6, Math.abs(Math.sin(T * 3))) });
      pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, 'OUI', '#dc2626', 1.15, 460); rich('Ce n\'était pas de la légitime défense.', 540, 500, 940, 62); });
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
