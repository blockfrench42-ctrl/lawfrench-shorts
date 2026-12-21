// ---------- colis ----------
const DRIVER = { skin: '#e0ac69', shirt: '#ca8a04', pants: '#3f3f46', hair: '#2b1d12', style: 'cap' };
const THIEF = { skin: '#f1c27d', shirt: '#1f2937', pants: '#111827', hair: '#111111', style: 'spiky', hood: true };
const SELLER = { skin: '#f5d0a9', shirt: '#7c3aed', pants: '#1f2937', hair: '#78350f', style: 'short', glasses: true };
function bgDoor(open = 0) {
  let g = ctx.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#f3dcc0'); g.addColorStop(1, '#e2b98f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(120,60,20,.12)'; ctx.lineWidth = 4;
  for (let y = 40; y < 1380; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = '#57534e'; rr(340, 600, 400, 790, [20, 20, 0, 0]); ctx.fill();
  if (open > 0) { ctx.fillStyle = '#1c1917'; ctx.fillRect(360, 620, 360, 770); }
  ctx.save(); ctx.translate(360, 0); ctx.scale(1 - 0.75 * open, 1);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(0, 620, 360, 770);
  ctx.strokeStyle = '#5a1f0c'; ctx.lineWidth = 8; ctx.strokeRect(40, 680, 280, 280); ctx.strokeRect(40, 1010, 280, 300);
  ctx.fillStyle = '#facc15'; circle(310, 1010, 16);
  ctx.restore();
  ctx.fillStyle = '#1e293b'; rr(780, 520, 70, 50, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('12', 815, 547);
  ctx.fillStyle = '#e5e7eb'; rr(782, 980, 40, 60, 8); ctx.fill(); ctx.fillStyle = '#9ca3af'; circle(802, 1010, 12);
  ctx.fillStyle = '#fff'; rr(800, 660, 230, 260, 10); ctx.fill(); ctx.fillStyle = '#93c5fd'; ctx.fillRect(815, 675, 200, 230);
  ctx.fillStyle = '#fff'; ctx.fillRect(910, 675, 10, 230);
  ctx.fillStyle = '#9ca3af'; ctx.fillRect(0, 1380, W, H - 1380);
  ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 4; for (let x = 0; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(x, 1380); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.fillStyle = '#78350f'; rr(330, 1385, 420, 46, 10); ctx.fill();
}
function box(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(0, 2, 100, 14); ctx.fill();
  ctx.fillStyle = '#c08a50'; rr(-90, -140, 180, 140, 8); ctx.fill();
  ctx.fillStyle = '#a16c3a'; ctx.fillRect(-90, -140, 180, 22);
  ctx.fillStyle = '#e8c07a'; ctx.fillRect(-14, -140, 28, 140);
  ctx.fillStyle = '#fff'; rr(30, -80, 50, 34, 4); ctx.fill();
  ctx.restore();
}
function notif(p, text) {
  pop(p, 540, 330, () => {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff'; rr(110, 240, 860, 180, 36); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#16a34a'; rr(140, 275, 110, 110, 24); ctx.fill();
    box(195, 360, 0.42);
    ctx.fillStyle = '#6b7280'; ctx.font = `700 34px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('LIVRAISON · maintenant', 280, 278);
    ctx.fillStyle = '#111'; ctx.font = `900 46px ${FONT}`; ctx.fillText(text, 280, 325);
  });
}

const SC = [
  { // 0 — HOOK
    d: 3.5, sfx: [[0, 'boom']],
    draw(t) {
      bgDoor(); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
      const sh = t < 0.6 ? Math.sin(t * 90) * 10 * (1 - t / 0.6) : 0;
      pop(seg(t, 0.05, 0.4), 540, 400, () => rich('COLIS *VOLÉ* 📦', 540 + sh, 300, 1040, 120, { hl: '#facc15' }));
      pop(seg(t, 0.6, 0.9), 540, 640, () => rich('Le vendeur peut refuser de te *rembourser* ?', 540, 560, 960, 76));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.6, 1.9), 290, 1250, () => pill(290, 1250, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.8, 2.1), 790, 1250, () => pill(790, 1250, 'NON', '#dc2626', pulse));
      alpha(seg(t, 1.9, 2.2), () => rich('ou', 540, 1205, 200, 80));
    }
  },
  { // 1 — dépôt
    d: 5.5, caps: [[0, 2.6, 'Le livreur dépose ton colis *devant ta porte*…'], [2.6, 5.5, '…et repart *aussitôt*.']],
    sfx: [[1.6, 'pop'], [2.1, 'ding']],
    draw(t) {
      bgDoor();
      const x = t < 2.8 ? lerp(1250, 760, eOut(seg(t, 0, 1.4))) : lerp(760, 1300, seg(t, 3.0, 4.8));
      const moving = t < 1.4 || t > 3.0;
      const d = P(DRIVER, { x, y: 1470, s: 0.95, flip: t < 2.8, walk: moving ? t * 10 : null, armR: t < 1.6 ? 1.2 : (t < 2.4 ? lerp(1.2, 0.2, seg(t, 1.6, 1.9)) : 0.15), armL: t > 2.0 && t < 2.6 ? 1.6 : 0.15, mood: 'neutral', look: -1 });
      if (t < 1.6) box(d.R.x, d.R.y + 40, 0.9); else box(540, 1410, 0.9);
      if (t > 2.1 && t < 2.8) bubble(500, 700, 340, 'Ding dong !', 54, 800, 990, seg(t, 2.1, 2.3));
    }
  },
  { // 2 — le vol
    d: 5.5, caps: [[0, 2.6, 'Deux minutes plus tard, un passant…'], [2.6, 5.5, '…*prend ton colis* et disparaît.']],
    sfx: [[2.3, 'whoosh']],
    draw(t) {
      bgDoor();
      const x = t < 2.3 ? lerp(-200, 360, eOut(seg(t, 0.2, 1.8))) : lerp(360, -320, seg(t, 2.8, 4.6));
      const th = P(THIEF, { x, y: 1470, s: 0.95, flip: t > 2.6, walk: (t < 1.8 || t > 2.8) ? t * 11 : null, armR: t > 2.1 ? 1.1 : 0.15, mood: 'evil', look: t < 2.3 ? Math.sin(T * 5) : -1 });
      if (t < 2.3) box(540, 1410, 0.9); else box(th.R.x, th.R.y + 40, 0.9);
    }
  },
  { // 3 — « livré »
    d: 5, caps: [[0, 2.5, 'Ton appli affiche : *« Livré »*.'], [2.5, 5, 'Mais devant ta porte… *rien*.']],
    sfx: [[0.2, 'pop'], [2.4, 'boom']],
    draw(t) {
      bgDoor(eOut(seg(t, 1.2, 1.8)));
      const you = P(YOU, { x: 540, y: 1470, s: 1.0, armR: 2.95, mood: t > 2.4 ? 'shocked' : 'happy', sweat: t > 2.4, look: Math.sin(T * 4) });
      phone(you.R.x, you.R.y, 0.2, 0.9);
      notif(seg(t, 0.2, 0.5), 'Ton colis a été livré ✅');
    }
  },
  { // 4 — le vendeur refuse
    d: 5.5, caps: [[0, 3, 'Le vendeur : *« Colis livré »*…'], [3, 5.5, '« …ce n\'est plus *notre problème* ! »']],
    sfx: [[0.3, 'pop'], [3, 'boom']],
    draw(t) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(600, 0); ctx.lineTo(480, H); ctx.lineTo(0, H); ctx.clip(); bgDoor(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.moveTo(600, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(480, H); ctx.clip(); bgOffice(); ctx.restore();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(600, 0); ctx.lineTo(480, H); ctx.stroke();
      const you = P(YOU, { x: 250, y: 1460, s: 0.95, armR: 2.95, mood: t > 3 ? 'angry' : 'worried', look: 1, talk: t > 3.3 });
      phone(you.R.x, you.R.y, 0.2, 0.9);
      const se = P(SELLER, { x: 830, y: 1460, s: 0.95, flip: true, armR: 2.95, mood: 'smug', talk: t > 0.3 && t < 3, look: -1 });
      phone(se.R.x, se.R.y, -0.2, 0.9);
      desk(600, 1220, 480);
      bubble(330, 250, 700, 'Colis livré = plus notre problème !', 58, se.head.x - 30, se.head.y - 120, seg(t, 0.3, 0.6));
      const sp = seg(t, 3, 3.25);
      if (sp > 0) {
        const s = lerp(2.4, 1, eOut(sp));
        ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.22); ctx.scale(s, s); ctx.globalAlpha = sp;
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 18; rr(-330, -100, 660, 200, 20); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.font = `900 140px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('REFUSÉ', 0, 8);
        ctx.restore();
      }
    }
  },
  { // 5 — Il a le droit ?
    d: 3.5, sfx: [[0, 'boom'], [1.5, 'pop'], [2.1, 'pop']],
    draw(t) {
      bgDark();
      pop(seg(t, 0, 0.3), 540, 330, () => rich('IL A LE DROIT ?', 540, 280, 1000, 110, { fill: '#facc15' }));
      pop(seg(t, 0.6, 0.9), 540, 560, () => rich('Refuser de rembourser un colis *jamais reçu* ?', 540, 470, 960, 72));
      const pulse = 1 + 0.05 * Math.sin(T * 8);
      pop(seg(t, 1.6, 1.9), 290, 1000, () => pill(290, 1000, 'OUI', '#16a34a', pulse));
      pop(seg(t, 1.7, 2.0), 790, 1000, () => pill(790, 1000, 'NON', '#dc2626', pulse));
      P(YOU, { x: 540, y: 1640, s: 0.7, mood: 'angry' });
      alpha(seg(t, 2.3, 2.6), () => rich('Réponds en commentaire 👇', 540, 1690, 900, 52));
    }
  },
  { // 6 — Code pénal : vol
    d: 6, caps: [[0, 6, 'Le voleur, lui, risque *gros*.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgCourt();
      P(THIEF, { x: 260, y: 1480, s: 0.7, mood: 'sad', look: 1 });
      P(POLICE, { x: 820, y: 1480, s: 0.75, flip: true, mood: 'angry', armR: 1.3, look: -1 });
      const red = '#b91c1c';
      card({
        y: 200, h: 800, color: red, code: 'CODE PÉNAL', art: 'Art. 311-3', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Le vol est puni de *3\u00a0ans* de prison et *45\u00a0000\u00a0€* d\'amende.', x, y, w, 50, lawTxt(red));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#fef3c7'; rr(x - 20, yy + 30, w + 40, 190, 24); ctx.fill(); rich('Porte *plainte* : elle te servira de *preuve*.', x, yy + 60, w, 48, lawTxt(red)); });
        }
      });
    }
  },
  { // 7 — transfert des risques
    d: 6.5, caps: [[0, 3.2, 'Mais toi, tu n\'as *jamais eu* le colis en main.'], [3.2, 6.5, 'Donc le risque reste sur *le vendeur*.']],
    sfx: [[0.1, 'whoosh'], [3.2, 'pop']],
    draw(t) {
      bgCourt();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: t > 3.2 ? 'happy' : 'worried' });
      const blue = '#1d4ed8';
      card({
        y: 200, h: 820, color: blue, code: 'CODE DE LA CONSOMMATION', art: 'Art. L216-4', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Le risque de perte ou de vol passe au client quand il *prend physiquement* le colis.', x, y, w, 48, lawTxt(blue));
          alpha(seg(t, 3.2, 3.5), () => { ctx.fillStyle = '#dbeafe'; rr(x - 20, yy + 30, w + 40, 200, 24); ctx.fill(); rich('Volé avant que tu le prennes ➜ *pas à tes risques*.', x, yy + 60, w, 48, lawTxt(blue)); });
        }
      });
    }
  },
  { // 8 — responsabilité du vendeur
    d: 6, caps: [[0, 6, 'Et le livreur ? C\'est *au vendeur* d\'en répondre.']],
    sfx: [[0.1, 'whoosh'], [2.8, 'pop']],
    draw(t) {
      bgOffice();
      P(SELLER, { x: 540, y: 1480, s: 0.7, mood: 'worried', sweat: t > 2.8 });
      const blue = '#1d4ed8';
      card({
        y: 200, h: 800, color: blue, code: 'CODE DE LA CONSOMMATION', art: 'Art. L221-15', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          const yy = rich('Le vendeur en ligne est *responsable de plein droit* de la livraison…', x, y, w, 48, lawTxt(blue));
          alpha(seg(t, 2.8, 3.1), () => { ctx.fillStyle = '#dbeafe'; rr(x - 20, yy + 30, w + 40, 170, 24); ctx.fill(); rich('…même si c\'est le *transporteur* qui livre.', x, yy + 60, w, 48, lawTxt(blue)); });
        }
      });
    }
  },
  { // 9 — le bon réflexe
    d: 6, caps: [[0, 6, 'Le bon réflexe : réclame au *vendeur*.']],
    sfx: [[0.1, 'whoosh'], [1.6, 'pop'], [3.0, 'pop'], [4.4, 'pop']],
    draw(t) {
      bgDoor();
      P(YOU, { x: 540, y: 1480, s: 0.7, mood: 'happy', armR: 2.95 });
      const am = '#b45309', ok = lawTxt('#16a34a');
      card({
        y: 190, h: 820, color: am, code: 'LE BON RÉFLEXE', art: 'Réclame !', p: seg(t, 0, 0.5),
        body: (x, y, w) => {
          alpha(seg(t, 1.6, 1.9), () => rich('✔ Écris au *vendeur*, pas au livreur', x, y, w, 46, ok));
          alpha(seg(t, 3.0, 3.3), () => rich('✔ Par mail, puis *lettre recommandée*', x, y + 130, w, 46, ok));
          alpha(seg(t, 4.4, 4.7), () => rich('✔ Exige un *renvoi* ou un *remboursement*', x, y + 260, w, 46, ok));
        }
      });
    }
  },
  { // 10 — Verdict
    d: 5, caps: [[0, 2.6, 'Verdict : *NON*, il n\'a pas le droit.'], [2.6, 5, 'Il doit te *rembourser* ou te *renvoyer* le colis.']],
    sfx: [[0, 'ding'], [1.2, 'cash'], [2.6, 'pop']],
    draw(t) {
      bgOffice();
      const reach = lerp(0.2, 1.45, eOut(seg(t, 0.6, 1.1)));
      const se = P(SELLER, { x: 330, y: 1460, s: 0.9, armR: reach, mood: 'sad' });
      const yo = P(YOU, { x: 760, y: 1460, s: 0.9, flip: true, armR: reach, mood: 'happy' });
      if (t > 0.6) { const p = eInOut(seg(t, 1.2, 1.8)); box(lerp(se.R.x, yo.R.x, p), lerp(se.R.y, yo.R.y, p) + 40, 0.8); }
      pop(seg(t, 0, 0.35), 540, 380, () => { pill(540, 360, 'NON ❌', '#dc2626', 1.15, 560); rich('Il doit payer.', 540, 500, 900, 80); });
      if (t > 2.6) pop(seg(t, 2.6, 2.9), 540, 760, () => {
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 8; rr(110, 650, 860, 210, 30); ctx.fill(); ctx.stroke();
        rich('⚠ Achat *entre particuliers* : ces règles ne s\'appliquent pas.', 540, 685, 800, 44, { stroke: false, fill: '#111', hl: '#b91c1c' });
      });
    }
  },
  { // 11 — Outro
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
      P(DRIVER, { x: 250, y: 1500, s: 0.6, mood: 'happy' });
      P(YOU, { x: 540, y: 1500, s: 0.65, mood: 'happy', armR: 2.6 + 0.3 * Math.sin(T * 8) });
      P(THIEF, { x: 830, y: 1500, s: 0.62, flip: true, mood: 'sad' });
      alpha(seg(t, 1, 1.3), () => rich('Contenu informatif, pas un conseil juridique.', 540, 1580, 900, 32, { w: 700, fill: '#cbd5e1', stroke: false }));
    }
  },
];
