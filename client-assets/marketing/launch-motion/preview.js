const { chromium } = require('playwright');
(async () => {
  const [,, out, ...times] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html'); await p.evaluate(() => window.ready);
  for (const t of times) { await p.evaluate(t => render(+t), t); await p.screenshot({ path: `${out}/t${String(t).padStart(5,'0')}.jpg`, quality: 80 }); }
  await b.close();
})();
