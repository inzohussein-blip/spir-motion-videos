// palette_check.js - checks that a reel video uses only the allowed colours (the "2-3 colours only" rule).
// Usage (PowerShell):  node palette_check.js "<video.mp4>" [accentHueDegrees=174] [tolerance=28]
// It samples 1 frame per second with ffmpeg, buckets every saturated pixel by hue and prints how much of the picture is
// outside the accent hue. Neutrals (dark charcoal / off-white / greys) are always allowed. Exit code 1 = something to fix.
var cp = require("child_process");
var video = process.argv[2];
var accent = parseFloat(process.argv[3] || "174");
var tol = parseFloat(process.argv[4] || "28");
if (!video) { console.log("usage: node palette_check.js video.mp4 [accentHue] [tolerance]"); process.exit(2); }
var W = 54, H = 96;
var ff = process.env.FFMPEG || "ffmpeg";
var r = cp.spawnSync(ff, ["-v", "error", "-i", video, "-vf", "fps=1,scale=" + W + ":" + H, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1024 * 1024 * 512 });
if (r.status !== 0) { console.log("ffmpeg failed: " + String(r.stderr)); process.exit(2); }
var buf = r.stdout, fsz = W * H * 3, frames = Math.floor(buf.length / fsz);
function hsv(R, G, B) {
    R /= 255; G /= 255; B /= 255;
    var mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn, h = 0;
    if (d > 0) {
        if (mx === R) h = ((G - B) / d) % 6; else if (mx === G) h = (B - R) / d + 2; else h = (R - G) / d + 4;
        h *= 60; if (h < 0) h += 360;
    }
    return { h: h, s: mx === 0 ? 0 : d / mx, v: mx };
}
function hueDist(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
var bad = [], worst = 0, total = 0, perFrame = [];
for (var f = 0; f < frames; f++) {
    var off = f * fsz, out = 0, n = W * H, buckets = {};
    for (var i = 0; i < n; i++) {
        var c = hsv(buf[off + i * 3], buf[off + i * 3 + 1], buf[off + i * 3 + 2]);
        if (c.s < 0.28 || c.v < 0.18) continue; // neutral or near black: allowed
        if (hueDist(c.h, accent) > tol) { out++; var b = Math.round(c.h / 30) * 30 % 360; buckets[b] = (buckets[b] || 0) + 1; }
    }
    var pct = out / n * 100; total += pct; if (pct > worst) worst = pct;
    if (pct > 4) { var top = "", best = 0, k; for (k in buckets) { if (buckets[k] > best) { best = buckets[k]; top = k; } } bad.push("second " + f + ": " + pct.toFixed(1) + "% off-palette (main stray hue ~" + top + " deg)"); }
}
console.log("frames checked: " + frames + " | accent hue " + accent + " +-" + tol + " | average off-palette " + (total / Math.max(1, frames)).toFixed(2) + "% | worst " + worst.toFixed(1) + "%");
if (bad.length) { console.log("PROBLEM seconds (more than 4% of the picture in another colour):"); for (var j = 0; j < bad.length && j < 40; j++) console.log("  " + bad[j]); process.exit(1); }
console.log("OK: the video stays inside the palette.");
