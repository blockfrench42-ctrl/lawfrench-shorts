// node shotN.js page.html prefix t1 t2 ...
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [page, pre, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + page);
  for (const t of ts.map(Number)) { const d = await p.evaluate(t => { renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.6); }, t); fs.writeFileSync(`${pre}_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  console.log('errors:', errs, 'TOTAL', await p.evaluate(() => TOTAL)); await b.close(); })();
