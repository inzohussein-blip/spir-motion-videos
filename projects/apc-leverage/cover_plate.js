// Cover plate: the lever lifting the block (small amount moves a big deal), no type, from the video itself.
// Output: img/cover-plate.jpg
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.addInitScript(t => { window.TIMING = t; }, JSON.parse(fs.readFileSync(path.join(__dirname, 'timing.json'), 'utf8')));
  await p.route('http://scene.local/**', r => { const f = path.join(__dirname, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!f.startsWith(__dirname) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await p.goto('http://scene.local/scene.html'); await p.evaluate(() => window.ready);
  await p.evaluate(() => { window.render(5.4); document.getElementById('ui').style.visibility = 'hidden'; });
  await p.screenshot({ path: path.join(__dirname, 'img/cover-plate.jpg'), type: 'jpeg', quality: 95 }); await b.close();
})();
