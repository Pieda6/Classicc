const { chromium } = require('playwright');
const { spawn } = require('child_process');
(async () => {
  const [,, out, fps='30', dsf='0.5', q='85', t0='0', t1='35'] = process.argv;
  const b = await chromium.launch({ args: ['--disable-gpu-vsync'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: +dsf });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html'); await p.evaluate(() => window.ready);
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-',
    '-c:v','libx264','-preset', +dsf>=2?'medium':'veryfast','-crf', +dsf>=2?'14':'20','-pix_fmt','yuv420p','-profile:v','high','-movflags','+faststart', out], { stdio: ['pipe','inherit','inherit'] });
  const n = Math.round((+t1 - +t0) * +fps); const st = Date.now();
  for (let i = 0; i < n; i++) {
    const t = +t0 + i / +fps;
    await p.evaluate(t => render(t), t);
    const buf = await p.screenshot({ type: 'jpeg', quality: +q });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n} ${((Date.now()-st)/1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  console.log('done', ((Date.now()-st)/1000).toFixed(0)+'s');
})();
