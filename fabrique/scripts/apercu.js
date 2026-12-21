const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/short8/coup-de-feu-short.html');
  const times = [2, 6.5, 12, 17.5];
  const fs=require('fs');
  for (const t of times) { const d = await p.evaluate(t => { renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.6); }, t); fs.writeFileSync(`i_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  console.log('errors:', errs, 'TOTAL', await p.evaluate(() => TOTAL));
  await b.close();
})();
