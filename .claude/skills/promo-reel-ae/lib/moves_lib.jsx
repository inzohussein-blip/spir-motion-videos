// moves_lib.jsx - Shared motion-move library (A13 moves from the 12 Pinterest clips, 2026-11-20)
// STATUS: written but NOT yet tested inside After Effects. Run lib/test_moves.jsx when AE is free, fix, then remove this line.
// Use from any build script:
//     #include "~/.claude/skills/promo-reel-ae/lib/moves_lib.jsx"
//     MV.pressRipple(comp, btnLayer, 5.0, {cx:540, cy:1200, color:[0.18,0.9,0.84]});
// Rules: keyframes only (no expressions), colours are passed in by the caller (the reel palette), ES3 syntax, English only (no encoding issues).
// Arabic text: animate per WORD layer, never per letter (letters would disconnect).
// Colours are [r,g,b] 0..1. Times are seconds. Every move returns the layers it made so the caller can name / parent / trim them.
var MV = (function () {
    var M = {};
    var LAST_ERR = [];
    M.errors = function () { return LAST_ERR; };
    function err(where, e) { LAST_ERR.push(where + ": " + e.toString()); }

    // ---------------- keyframe helpers ----------------
    function dims(p) {
        var t = p.propertyValueType;
        if (t === PropertyValueType.TwoD_SPATIAL || t === PropertyValueType.ThreeD_SPATIAL) return 1;
        if (t === PropertyValueType.TwoD) return 2;
        if (t === PropertyValueType.ThreeD) return 3;
        return 1;
    }
    function ea(n, inf) { var a = [], i; for (i = 0; i < n; i++) a.push(new KeyframeEase(0, Math.max(0.1, inf))); return a; }
    function flat(p, k) {
        try {
            var t = p.propertyValueType;
            if (t === PropertyValueType.TwoD_SPATIAL || t === PropertyValueType.ThreeD_SPATIAL) {
                var z = (t === PropertyValueType.ThreeD_SPATIAL) ? [0, 0, 0] : [0, 0];
                p.setSpatialAutoBezierAtKey(k, false); p.setSpatialContinuousAtKey(k, false); p.setSpatialTangentsAtKey(k, z, z);
            }
        } catch (e) {}
    }
    function setE(p, k, inInf, outInf) {
        var n = dims(p), d;
        try { p.setTemporalEaseAtKey(k, ea(n, inInf), ea(n, outInf)); }
        catch (e) { for (d = 1; d <= 3; d++) { try { p.setTemporalEaseAtKey(k, ea(d, inInf), ea(d, outInf)); break; } catch (e2) {} } }
    }
    // key(prop, time, value, inInfluence, outInfluence) - speed 0, default In 100 / Out 33
    function key(p, t, v, inInf, outInf) {
        p.setValueAtTime(t, v);
        var k = p.nearestKeyIndex(t);
        p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
        setE(p, k, inInf === undefined ? 100 : inInf, outInf === undefined ? 33.333 : outInf);
        flat(p, k);
        return k;
    }
    function lin(p, t, v) {
        p.setValueAtTime(t, v);
        var k = p.nearestKeyIndex(t);
        p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
        flat(p, k);
        return k;
    }
    function hold(p, t, v) {
        p.setValueAtTime(t, v);
        var k = p.nearestKeyIndex(t);
        p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
        return k;
    }
    function tr(L, mn) { return L.property("ADBE Transform Group").property(mn); }
    function fxAdd(L, mn) { var f = L.property("ADBE Effect Parade").addProperty(mn); return L.property("ADBE Effect Parade").property(f.name); }
    function pos(L, x, y, z) { return L.threeDLayer ? [x, y, z || 0] : [x, y]; }
    function sc(L, s) { return L.threeDLayer ? [s, s, s] : [s, s]; }
    function rnd(seed) { var s = (seed * 9301 + 49297) % 233280; return s / 233280; }
    M.key = key; M.lin = lin; M.hold = hold; M.tr = tr; M.fxAdd = fxAdd;

    // ---------------- shape builders ----------------
    function newShape(comp, name, x, y) {
        var L = comp.layers.addShape(); L.name = name;
        tr(L, "ADBE Anchor Point").setValue([0, 0]);
        tr(L, "ADBE Position").setValue([x, y]);
        return L;
    }
    function addFillStroke(grp, fill, stroke, sw) {
        var c = grp.property("ADBE Vectors Group");
        if (fill) { var f = c.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue([fill[0], fill[1], fill[2], 1]); }
        if (stroke && sw) {
            var s = c.addProperty("ADBE Vector Graphic - Stroke");
            s.property("ADBE Vector Stroke Color").setValue([stroke[0], stroke[1], stroke[2], 1]);
            s.property("ADBE Vector Stroke Width").setValue(sw);
            try { s.property("ADBE Vector Stroke Line Cap").setValue(2); } catch (e) {}
        }
    }
    // ellipse shape layer centred at (x,y)
    M.ellipse = function (comp, name, x, y, w, h, fill, stroke, sw) {
        var L = newShape(comp, name, x, y);
        var grp = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var e = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([w, h]);
        addFillStroke(grp, fill, stroke, sw);
        return L;
    };
    // polyline shape layer; points relative to the layer position (x,y)
    M.line = function (comp, name, x, y, pts, stroke, sw) {
        var L = newShape(comp, name, x, y);
        var grp = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var p = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Group");
        var s = new Shape(), i, z = [];
        s.vertices = pts; for (i = 0; i < pts.length; i++) z.push([0, 0]);
        s.inTangents = z; s.outTangents = z; s.closed = false;
        p.property("ADBE Vector Shape").setValue(s);
        addFillStroke(grp, null, stroke, sw);
        return L;
    };
    M.rect = function (comp, name, x, y, w, h, fill) {
        var L = newShape(comp, name, x, y);
        var grp = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var r = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
        r.property("ADBE Vector Rect Size").setValue([w, h]);
        addFillStroke(grp, fill, null, 0);
        return L;
    };
    function blurFx(L, amt) { var f = fxAdd(L, "ADBE Gaussian Blur 2"); f.property("ADBE Gaussian Blur 2-0001").setValue(amt); return f.property("ADBE Gaussian Blur 2-0001"); }
    M.blurFx = blurFx;

    // ---------------- 1. press ripple (clip 5) ----------------
    // target: layer that gets pressed (scale 100 baseline). o: cx, cy (ring centre), color, r0 (button half size, default 90), rings (3)
    M.pressRipple = function (comp, target, t, o) {
        var made = [];
        try {
            o = o || {};
            var s = tr(target, "ADBE Scale");
            key(s, t, sc(target, 100)); key(s, t + 0.17, sc(target, 94), 100, 33); key(s, t + 0.37, sc(target, 103), 100, 33); key(s, t + 0.57, sc(target, 100), 100, 33);
            var n = o.rings || 3, i, r0 = o.r0 || 90;
            for (i = 0; i < n; i++) {
                var R = M.ellipse(comp, "press ring " + (i + 1), o.cx, o.cy, r0 * 2, r0 * 2, null, o.color, 4);
                var t0 = t + 0.17 + i * 0.13;
                R.inPoint = t0 - 0.02; R.outPoint = t0 + 0.7;
                key(tr(R, "ADBE Scale"), t0, [20, 20]); key(tr(R, "ADBE Scale"), t0 + 0.6, [260, 260], 100, 33);
                key(tr(R, "ADBE Opacity"), t0, 100); key(tr(R, "ADBE Opacity"), t0 + 0.6, 0, 100, 33);
                made.push(R);
            }
        } catch (e) { err("pressRipple", e); }
        return made;
    };

    // ---------------- 2. pendulum rope swap (clip 2) ----------------
    // o: px,py (pivot at top), len, t0, angles [-32,32,-32,...] (first = start angle), swingDur (0.66), holdDur (0.13), color (rope), ballColor, ballR (22), ropeW (3)
    // returns {rope, ball, hits:[times the ball reaches each extreme]} - use hits to change the text (the wipe edge follows the ball)
    M.pendulum = function (comp, o) {
        var out = { rope: null, ball: null, hits: [] };
        try {
            var sd = o.swingDur || 0.66, hd = (o.holdDur === undefined) ? 0.13 : o.holdDur;
            var rope = M.line(comp, "rope", o.px, o.py, [[0, 0], [0, o.len]], o.color, o.ropeW || 3);
            var ball = M.ellipse(comp, "ball", o.px, o.py + o.len, (o.ballR || 22) * 2, (o.ballR || 22) * 2, o.ballColor);
            ball.motionBlur = true; rope.motionBlur = true;
            ball.setParentWithJump(rope); // parent BEFORE keying the rope so the ball sits at the rope end
            var rot = tr(rope, "ADBE Rotate Z"), i, t = o.t0;
            key(rot, t, o.angles[0], 60, 60); out.hits.push(t);
            for (i = 1; i < o.angles.length; i++) {
                t += sd; key(rot, t, o.angles[i], 60, 60); out.hits.push(t);
                key(rot, t + hd, o.angles[i], 60, 60); t += hd;
            }
            out.rope = rope; out.ball = ball;
        } catch (e) { err("pendulum", e); }
        return out;
    };

    // ---------------- 3. ball along a path that draws its line (clip 6) ----------------
    // o: pts [[x,y],...] absolute comp coords, t0, speed (px/s, default 1400), color (line), ballColor, ballR (18), lineW (4)
    M.ballPath = function (comp, o) {
        var out = { ball: null, line: null, times: [] };
        try {
            var pts = o.pts, n = pts.length, i, cum = [0], sp = o.speed || 1400;
            for (i = 1; i < n; i++) cum.push(cum[i - 1] + Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2)));
            var total = cum[n - 1];
            var rel = []; for (i = 0; i < n; i++) rel.push([pts[i][0], pts[i][1]]);
            var line = M.line(comp, "path line", 0, 0, rel, o.color, o.lineW || 4);
            var grp = line.property("ADBE Root Vectors Group").property(1);
            var trim = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Filter - Trim");
            var te = trim.property("ADBE Vector Trim End");
            var ball = M.ellipse(comp, "path ball", 0, 0, (o.ballR || 18) * 2, (o.ballR || 18) * 2, o.ballColor);
            ball.motionBlur = true;
            var bp = tr(ball, "ADBE Position");
            for (i = 0; i < n; i++) {
                var tt = o.t0 + cum[i] / sp; out.times.push(tt);
                lin(bp, tt, [pts[i][0], pts[i][1]]);
                lin(te, tt, total > 0 ? (cum[i] / total) * 100 : 100);
            }
            out.ball = ball; out.line = line;
        } catch (e) { err("ballPath", e); }
        return out;
    };

    // ---------------- 4. falling object with a real bounce (clip 10) ----------------
    // L: layer (put its anchor point at its bottom edge for a nice squash). o: t, y0 (start y), y1 (floor y), fall (seconds, default 0.4)
    M.fallBounce = function (L, o) {
        try {
            var p = tr(L, "ADBE Position"), x = p.value[0], z = L.threeDLayer ? p.value[2] : 0;
            var H = Math.abs(o.y1 - o.y0), d = o.fall || 0.4, b1 = d * 0.55, b2 = b1 * 0.6, t = o.t;
            function pv(y) { return L.threeDLayer ? [x, y, z] : [x, y]; }
            key(p, t, pv(o.y0), 33, 90);
            key(p, t + d, pv(o.y1), 16.7, 16.7);
            key(p, t + d + b1, pv(o.y1 - 0.28 * H), 90, 90);
            key(p, t + d + 2 * b1, pv(o.y1), 16.7, 16.7);
            key(p, t + d + 2 * b1 + b2, pv(o.y1 - 0.09 * H), 90, 90);
            key(p, t + d + 2 * b1 + 2 * b2, pv(o.y1), 16.7, 16.7);
            var s = tr(L, "ADBE Scale"), imp = [t + d, t + d + 2 * b1, t + d + 2 * b1 + 2 * b2], k, amt = [1, 0.5, 0.25];
            for (k = 0; k < 3; k++) {
                var sx = 100 + 12 * amt[k], sy = 100 - 14 * amt[k];
                key(s, imp[k] - 0.03, sc(L, 100)); key(s, imp[k] + 0.04, L.threeDLayer ? [sx, sy, 100] : [sx, sy], 100, 33); key(s, imp[k] + 0.14, sc(L, 100), 100, 33);
            }
        } catch (e) { err("fallBounce", e); }
        return L;
    };

    // ---------------- 5. scene falls / slides away, the next scene is already underneath (clips 8, 9, 6) ----------------
    // outL / inL: arrays of layers (scene contents). dy: distance (default 1920). Out layers move by -dy, in layers arrive from +dy.
    M.slideScene = function (outL, inL, t, dur, dy) {
        try {
            dy = (dy === undefined) ? 1920 : dy; var i, p, v;
            for (i = 0; i < outL.length; i++) { p = tr(outL[i], "ADBE Position"); v = p.value; key(p, t, v, 100, 70); key(p, t + dur, pos(outL[i], v[0], v[1] - dy, v[2]), 20, 70); }
            for (i = 0; i < inL.length; i++) { p = tr(inL[i], "ADBE Position"); v = p.value; key(p, t, pos(inL[i], v[0], v[1] + dy, v[2]), 100, 70); key(p, t + dur, v, 100, 33); }
        } catch (e) { err("slideScene", e); }
    };

    // ---------------- 6. icon zoom + spin + swap (clip 1) ----------------
    // A = current face, B = next face (both at the same spot). o: zoomDur (0.45), spinDur (0.8)
    M.iconSpin = function (A, B, t, o) {
        try {
            o = o || {}; var zd = o.zoomDur || 0.45, sd = o.spinDur || 0.8, i, L, base;
            A.threeDLayer = true; B.threeDLayer = true;
            var faces = [A, B];
            for (i = 0; i < 2; i++) {
                L = faces[i]; base = tr(L, "ADBE Scale").value[0];
                key(tr(L, "ADBE Scale"), t, sc(L, base * 0.25));
                key(tr(L, "ADBE Scale"), t + zd * 0.7, sc(L, base * 1.05), 100, 33);
                key(tr(L, "ADBE Scale"), t + zd, sc(L, base), 100, 33);
                var bl = blurFx(L, 20); key(bl, t, 20); key(bl, t + zd, 0, 100, 33);
            }
            var rya = tr(A, "ADBE Rotate Y"), ryb = tr(B, "ADBE Rotate Y");
            var ts = t + zd, tm = ts + sd / 2;
            key(rya, ts, 0, 33, 100); key(rya, tm, 90, 100, 33);
            key(ryb, ts, -90, 33, 100); key(ryb, tm, -90, 33, 100); key(ryb, ts + sd, 0, 100, 33);
            hold(tr(A, "ADBE Opacity"), t, 100); hold(tr(A, "ADBE Opacity"), tm, 0);
            hold(tr(B, "ADBE Opacity"), t, 0); hold(tr(B, "ADBE Opacity"), tm, 100);
        } catch (e) { err("iconSpin", e); }
    };

    // ---------------- 7. text scatter + regroup (clip 11) - word layers only for Arabic ----------------
    // layers: array of (word) layers already at their final positions. o: cx, cy (gather point), t, stagger (0.03), dur (0.5),
    // mode "in" (gather point -> place) or "out" (place -> gather point)
    M.scatter = function (layers, o) {
        try {
            var i, L, p, fp, st = (o.stagger === undefined) ? 0.03 : o.stagger, d = o.dur || 0.5, t0, gp, rot, s, op, bl;
            for (i = 0; i < layers.length; i++) {
                L = layers[i]; p = tr(L, "ADBE Position"); fp = p.value; gp = pos(L, o.cx, o.cy, fp[2]);
                t0 = o.t + i * st; rot = tr(L, "ADBE Rotate Z"); s = tr(L, "ADBE Scale"); op = tr(L, "ADBE Opacity");
                var spin = (rnd(i + 3) > 0.5 ? 1 : -1) * (120 + rnd(i + 9) * 240);
                bl = blurFx(L, 0);
                if (o.mode === "out") {
                    key(p, t0, fp, 33, 80); key(p, t0 + d, gp, 20, 33);
                    key(rot, t0, 0, 33, 80); key(rot, t0 + d, spin, 20, 33);
                    key(s, t0, sc(L, 100), 33, 80); key(s, t0 + d, sc(L, 30), 20, 33);
                    key(op, t0 + d * 0.7, 100); key(op, t0 + d, 0, 100, 33);
                    key(bl, t0, 0, 33, 80); key(bl, t0 + d, 12, 20, 33);
                } else {
                    key(p, t0, gp, 33, 33); key(p, t0 + d, fp, 100, 33);
                    key(rot, t0, spin, 33, 33); key(rot, t0 + d, 0, 100, 33);
                    key(s, t0, sc(L, 30), 33, 33); key(s, t0 + d, sc(L, 100), 100, 33);
                    key(op, t0, 0); key(op, t0 + 0.1, 100, 100, 33);
                    key(bl, t0, 12, 33, 33); key(bl, t0 + d, 0, 100, 33);
                }
            }
        } catch (e) { err("scatter", e); }
    };

    // ---------------- 8. camera hops between positions (clip 12) ----------------
    // cam: camera layer. list: [{t, pos:[x,y,z], poi:[x,y,z] (optional), rotZ (optional)}] arrival times. o.dur = hop length (default 0.2)
    M.hop = function (cam, list, o) {
        try {
            var d = (o && o.dur) || 0.2, i, prev = null, pp = tr(cam, "ADBE Position"), pi = null, rz = tr(cam, "ADBE Rotate Z");
            try { pi = cam.property("ADBE Transform Group").property("ADBE Point of Interest"); } catch (e1) {}
            for (i = 0; i < list.length; i++) {
                var c = list[i];
                if (prev) {
                    key(pp, c.t - d, prev.pos, 100, 20);
                    if (pi && prev.poi) key(pi, c.t - d, prev.poi, 100, 20);
                    if (prev.rotZ !== undefined) key(rz, c.t - d, prev.rotZ, 100, 20);
                }
                key(pp, c.t, c.pos, 100, 20);
                if (pi && c.poi) key(pi, c.t, c.poi, 100, 20);
                if (c.rotZ !== undefined) key(rz, c.t, c.rotZ, 100, 20);
                prev = c;
            }
        } catch (e) { err("hop", e); }
    };

    // ---------------- 9. edge tint glows that change with the object (clip 4) ----------------
    // o: color (a palette colour), t, opacity (35), fade (0.33). returns {top, bottom}. Later: MV.tintTo(res, t2, newColor)
    M.tint = function (comp, o) {
        var res = { top: null, bottom: null };
        try {
            var W = comp.width, H = comp.height, names = ["tint top", "tint bottom"], ys = [-150, H + 150], i, L, arr = [];
            for (i = 0; i < 2; i++) {
                L = M.ellipse(comp, names[i], W / 2, ys[i], W * 1.5, H * 0.5, o.color);
                blurFx(L, 260); L.blendingMode = BlendingMode.SCREEN;
                key(tr(L, "ADBE Opacity"), o.t, 0); key(tr(L, "ADBE Opacity"), o.t + (o.fade || 0.33), o.opacity || 35, 100, 33);
                arr.push(L);
            }
            res.top = arr[0]; res.bottom = arr[1];
        } catch (e) { err("tint", e); }
        return res;
    };
    M.tintTo = function (res, t, newColor, dur) {
        try {
            var arr = [res.top, res.bottom], i, f, cur;
            for (i = 0; i < 2; i++) {
                f = arr[i].property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color");
                cur = f.value;
                lin(f, t, cur); lin(f, t + (dur || 0.33), [newColor[0], newColor[1], newColor[2], 1]);
            }
        } catch (e) { err("tintTo", e); }
    };

    // ---------------- 10. eye follows a moving dot (clip 7) ----------------
    // pupil: layer. c: [cx,cy] eye centre, R: eye radius, targets: [{t,x,y}] dot positions every ~3-4 frames. max offset = R*0.35
    M.eyeFollow = function (pupil, c, R, targets) {
        try {
            var p = tr(pupil, "ADBE Position"), i, dx, dy, dist, k;
            for (i = 0; i < targets.length; i++) {
                dx = targets[i].x - c[0]; dy = targets[i].y - c[1]; dist = Math.sqrt(dx * dx + dy * dy);
                k = dist > 0 ? Math.min(1, dist / (R * 3)) * R * 0.35 / dist : 0;
                key(p, targets[i].t, [c[0] + dx * k, c[1] + dy * k], 60, 33);
            }
        } catch (e) { err("eyeFollow", e); }
    };
    // blink: squash the eye layer in Y (anchor at its centre)
    M.blink = function (eye, t) {
        try { var s = tr(eye, "ADBE Scale"); var b = s.value[0]; key(s, t, [b, b]); key(s, t + 0.08, [b, b * 0.08], 100, 33); key(s, t + 0.2, [b, b], 100, 33); } catch (e) { err("blink", e); }
    };

    // ---------------- 11. star zoom match cut (clip 8) ----------------
    M.starZoom = function (L, t, dur, toScale) {
        try { var s = tr(L, "ADBE Scale"), b = s.value[0]; key(s, t, sc(L, b), 33, 40); key(s, t + (dur || 0.6), sc(L, toScale || 1600), 100, 33); } catch (e) { err("starZoom", e); }
    };

    // ---------------- 12. flash + background colour swap (clip 8 impact) ----------------
    M.flash = function (comp, t, color, peak, dur) {
        var L = null;
        try {
            L = comp.layers.addSolid(color || [1, 1, 1], "flash", comp.width, comp.height, 1, comp.duration); L.moveToBeginning();
            var o = tr(L, "ADBE Opacity"); key(o, t, 0); key(o, t + 0.05, peak || 100, 100, 33); key(o, t + (dur || 0.15), 0, 100, 33);
        } catch (e) { err("flash", e); }
        return L;
    };
    // bgSolid: a solid; adds a Fill effect and keys the colour A -> B
    M.bgSwap = function (bgSolid, t, dur, colA, colB) {
        try {
            var f = fxAdd(bgSolid, "ADBE Fill"), c = f.property("ADBE Fill-0002");
            lin(c, t, [colA[0], colA[1], colA[2], 1]); lin(c, t + (dur || 0.2), [colB[0], colB[1], colB[2], 1]);
        } catch (e) { err("bgSwap", e); }
    };

    // ---------------- 13. exploded view and reassemble (clip 3) ----------------
    // layers: parts (made 3D). o: t, dur (0.6), holdDur (0.5), spread (600)
    M.explode = function (layers, o) {
        try {
            var i, L, p, base, sp = o.spread || 600, d = o.dur || 0.6, h = (o.holdDur === undefined) ? 0.5 : o.holdDur, off, rz, r, t0;
            for (i = 0; i < layers.length; i++) {
                L = layers[i]; L.threeDLayer = true; p = tr(L, "ADBE Position"); base = p.value;
                off = [base[0] + (rnd(i + 1) - 0.5) * sp, base[1] + (rnd(i + 21) - 0.5) * sp, (base[2] || 0) + (rnd(i + 41) - 0.5) * sp];
                t0 = o.t + i * 0.03;
                key(p, t0, base, 33, 40); key(p, t0 + d, off, 100, 33); key(p, t0 + d + h, off, 33, 33); key(p, t0 + d * 2 + h, base, 100, 33);
                rz = tr(L, "ADBE Rotate Z"); r = (rnd(i + 61) - 0.5) * 120;
                key(rz, t0, 0, 33, 40); key(rz, t0 + d, r, 100, 33); key(rz, t0 + d + h, r, 33, 33); key(rz, t0 + d * 2 + h, 0, 100, 33);
            }
        } catch (e) { err("explode", e); }
    };

    return M;
})();
