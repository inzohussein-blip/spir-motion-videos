// Render a video cover from a JSON config, check it, and attach it to the mp4.
// Usage: node tools/cover/make_cover.js projects/<slug>/cover.json
// Writes videos/covers/<name>.jpg (+ <name>-grid.jpg, the 4:5 crop the profile grid shows)
// and, if "video" is set, opens that mp4 with the cover (held introSeconds, default 0.5) and embeds it as the thumbnail (attached_pic).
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

  // the cover opens the video: it is held for introSeconds before the first frame (audio shifted by the same
  // amount), and it is also embedded as the mp4 thumbnail (attached_pic).
  // Re-runs never stack: the clean video is kept as projects/<slug>/build/<name>.master.mp4, and the output is
  // tagged comment=cover-intro:<s>. A tagged video with no master has its old intro trimmed off first.
  let intro = null;
  if (cfg.video) {
    const D = cfg.introSeconds ?? 0.5;
    const vid = path.resolve(root, cfg.video), tmp = vid.replace(/\.mp4$/, '.tmp.mp4');
    const master = path.join(base, 'build', path.basename(vid, '.mp4') + '.master.mp4');
    fs.mkdirSync(path.dirname(master), { recursive: true });
    const tag = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format_tags=comment', '-of', 'default=nw=1:nk=1', vid]).toString().trim();
    const old = /^cover-intro:([\d.]+)$/.exec(tag);
    if (!old) fs.copyFileSync(vid, master);                       // a fresh export: it is the clean master
    else if (!fs.existsSync(master))                              // tagged, master lost: cut the old intro off
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', vid, '-map', '0:V:0', '-map', '0:a:0', '-vf', `trim=start=${old[1]},setpts=PTS-STARTPTS`,
        '-af', `atrim=start=${old[1]},asetpts=PTS-STARTPTS`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', master]);
    const fps = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'default=nw=1:nk=1', master]).toString().trim();
    const ms = Math.round(D * 1000);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-framerate', fps, '-t', String(D), '-i', out, '-i', master, '-i', out,
      '-filter_complex', `[0:v]scale=1080:1920,setsar=1,format=yuv420p[c];[1:V:0]setsar=1,format=yuv420p[m];[c][m]concat=n=2:v=1:a=0[v];[1:a:0]adelay=${ms}:all=1[a]`,
      '-map', '[v]', '-map', '[a]', '-map', '2', '-c:v:0', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', fps,
      '-c:v:1', 'copy', '-disposition:v:1', 'attached_pic', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100',
      '-metadata', `comment=cover-intro:${D}`, '-movflags', '+faststart', tmp]);
    fs.renameSync(tmp, vid);
    intro = { seconds: D, master: path.relative(root, master) };
  }
  console.log(JSON.stringify({ cover: path.relative(root, out), intro, box, words, problems }, null, 1));
  if (problems.length) process.exit(1);
})();
