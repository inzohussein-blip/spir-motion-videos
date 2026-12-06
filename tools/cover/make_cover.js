// Render a video cover from a JSON config, check it, and attach it to the mp4.
// Usage: node tools/cover/make_cover.js projects/<slug>/cover.json
// Writes videos/covers/<name>.jpg (+ <name>-grid.jpg, the 4:5 crop the profile grid shows)
// and, if "video" is set, embeds the cover into that mp4 as its thumbnail (attached_pic).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

(async () => {
  const cfgPath = path.resolve(process.argv[2]);
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const base = path.dirname(cfgPath);
  const abs = p => 'file://' + path.resolve(base, p);
  const cover = { ...cfg, image: abs(cfg.image), fonts: cfg.fonts.map(f => ({ ...f, url: abs(f.url) })) };
  const root = path.resolve(__dirname, '../..');
  const outDir = path.join(root, 'videos/covers'); fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, cfg.name + '.jpg');

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'cover.html'));
  await page.evaluate(c => { window.COVER = c; }, cover);
  const box = await page.evaluate(() => window.build());
  await page.screenshot({ path: out, type: 'jpeg', quality: 92 });
  await browser.close();

  // gate: hook and brand bug inside the 4:5 grid-safe band (y 285–1635)
  const inside = ([a, b]) => a >= 285 && b <= 1635;
  const problems = [];
  if (!inside(box.hook)) problems.push(`hook ${box.hook} outside 285–1635`);
  if (cfg.brand && !inside(box.bug)) problems.push(`brand ${box.bug} outside 285–1635`);
  const words = ((cfg.line1 || '') + ' ' + (cfg.line2 || '')).trim().split(/\s+/).length;
  if (words > 7) problems.push(`hook has ${words} words (max 7)`);

  // 4:5 grid preview
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-vf', 'crop=1080:1350:0:285', '-q:v', '3', path.join(outDir, cfg.name + '-grid.jpg')]);

  // embed as mp4 thumbnail
  if (cfg.video) {
    const vid = path.resolve(root, cfg.video), tmp = vid.replace(/\.mp4$/, '.tmp.mp4');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', vid, '-i', out, '-map', '0:V:0', '-map', '0:a:0', '-map', '1', '-c', 'copy', // 0:V skips old covers, so re-runs replace instead of stacking
      '-disposition:v:1', 'attached_pic', '-movflags', '+faststart', tmp]);
    fs.renameSync(tmp, vid);
  }
  console.log(JSON.stringify({ cover: path.relative(root, out), box, words, problems }, null, 1));
  if (problems.length) process.exit(1);
})();
