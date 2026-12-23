const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2]);
  await p.waitForFunction(() => document.getElementById('vstat').textContent.includes('✅'), null, { timeout: 15000 });
  // ---- audio : rendu hors ligne du mix complet (musique + bruitages + voix) ----
  const wavB64 = await p.evaluate(async () => {
    const SR = 44100, len = Math.ceil((TOTAL + 0.5) * SR);
    const off = new OfflineAudioContext(2, len, SR);
    const vb = voiceBuf;
    AC = off;
    master = off.createGain(); master.gain.value = 0.85; master.connect(off.destination);
    sfxBus = off.createGain(); sfxBus.gain.value = 0.6; sfxBus.connect(master);
    musBus = off.createGain(); musBus.gain.value = 0.5; musBus.connect(master);
    NB = off.createBuffer(1, SR * 2, SR); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    voiceGain = null; voiceBuf = vb;
    scheduleAll(0);
    const buf = await off.startRendering();
    const n = buf.length, out = new DataView(new ArrayBuffer(44 + n * 4));
    const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
    out.setUint32(24, SR, true); out.setUint32(28, SR * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * 4, true);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    for (let i = 0; i < n; i++) { out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    let s = ''; const u = new Uint8Array(out.buffer); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  });
  fs.writeFileSync('mix.wav', Buffer.from(wavB64, 'base64'));
  // ---- vidéo : 30 images/s ----
  const TOTAL = await p.evaluate(() => TOTAL), FPS = 30, N = Math.round(TOTAL * FPS);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', 'mix.wav',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
    process.argv[3]], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) {
    const data = await p.evaluate(t => { renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, i / FPS);
    if (!ff.stdin.write(Buffer.from(data.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('frames', N, 'errors', errs);
  await b.close();
})();
