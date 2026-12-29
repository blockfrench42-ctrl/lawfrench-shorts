// Essai dans la vraie application : npx electron essai.cjs <dossier d'images>
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path'); const out = process.argv.at(-1);
app.commandLine.appendSwitch('use-gl', 'angle'); app.commandLine.appendSwitch('use-angle', 'swiftshader'); app.commandLine.appendSwitch('enable-unsafe-swiftshader'); app.commandLine.appendSwitch('no-sandbox');
process.on('unhandledRejection', e => { console.log('ÉCHEC', e); app.exit(1); });
app.whenReady().then(async () => {
  const pre = path.join(out, 'pre.js'); fs.writeFileSync(pre, `localStorage.clear(); localStorage.setItem('hc-cfg', '${JSON.stringify({ qualite: 'bas', ...JSON.parse(process.env.CFG || '{}') })}')`);
  const f = new BrowserWindow({ width: +process.env.L || 960, height: (+process.env.L || 960) * 9 / 16, useContentSize: true, webPreferences: { backgroundThrottling: false, preload: pre } }); let err = 0;
  f.webContents.on('console-message', (_, n, m) => { if (process.env.TOUT) console.log(m.slice(0, 200)); if (n >= 2 && !/GPU stall|Security Warning|GL Driver/.test(m)) { err++; console.log('CONSOLE', m.slice(0, 600)); } }); f.loadFile('index.html');
  const t0 = Date.now();
  const js = c => f.webContents.executeJavaScript(c); for (let i = 0; i < 180 && !await js('!!window.jeu'); i++) await new Promise(r => setTimeout(r, 500));
  if (!await js('!!window.jeu')) { console.log('ÉCHEC : le jeu ne démarre pas'); return app.exit(1); }
  console.log('prêt', Date.now() - t0, 'ms');
  await js('void(window.requestAnimationFrame=()=>0)');
  const photo = async nom => { const u = await js("jeu.image(); document.querySelector('#vue').toDataURL('image/jpeg',.9)"); fs.writeFileSync(path.join(out, nom + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); };
  const scenes = JSON.parse(process.env.SCENES || '[["menu",""]]'); for (const [nom, code] of scenes) { const t = Date.now(), r = await js(`(()=>{${code}})()`); if (process.env.PAGE) { await js('jeu.image()'); await new Promise(r => setTimeout(r, 1500)); fs.writeFileSync(path.join(out, nom + '.jpg'), (await f.webContents.capturePage()).toJPEG(90)); } else await photo(nom); console.log(nom, Date.now() - t, 'ms', r === undefined ? '' : JSON.stringify(r)); }
  console.log('erreurs', err); app.exit(err ? 1 : 0);
});
