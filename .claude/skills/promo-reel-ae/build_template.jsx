// build_template.jsx - copy of the approved Max TV Pro v2 build (build_maxtv_v2.jsx). Colours are still the OLD red/orange: replace them with the cyan palette from STYLE.md before use.
// build_maxtv_v2.jsx - Max TV Pro promo reel (CV piece) - v2 (editor notes round 1)
// Everything is keyframes on layers + a real 3D camera on nulls, so you can edit any move.
// Run: File > Scripts > Run Script File (close the MCP Bridge window first). One Ctrl+Z undoes everything.
// Re-running removes the previous v1 build. The project is NOT saved by this script.
(function () {
    var ROOT = (typeof MAXTV_ROOT !== "undefined" && MAXTV_ROOT) ? MAXTV_ROOT : new File($.fileName).parent.fsName;
    var CUT = ROOT + "/cutouts/";
    var SFXDIR = ROOT + "/sfx";
    var LOG = [];
    function log(m) { LOG.push(m); }

    var W = 1080, H = 1920, FPS = 30, DUR = 32.5;
    var ZOOM = 2000;
    // scene centres in the 3D world (top-left of each 1080x1920 scene)
    var CEN = [[0, 0], [1700, 0], [1700, 2300], [3400, 2300]];

    var C_BG = [0.039, 0.039, 0.039];
    var C_W = [0.96, 0.96, 0.96];
    var C_GREY = [0.54, 0.54, 0.54];
    var C_RED = [1.0, 0.114, 0.18];
    var C_ORANGE = [0.992, 0.349, 0.102];
    var C_PILL = [0.08, 0.08, 0.08];

    // ---------------- keyframe helpers ----------------
    function dims(p) {
        var t = p.propertyValueType;
        if (t === PropertyValueType.TwoD_SPATIAL || t === PropertyValueType.ThreeD_SPATIAL) return 1;
        if (t === PropertyValueType.TwoD) return 2;
        if (t === PropertyValueType.ThreeD) return 3;
        return 1;
    }
    function ea(n, inf) { var a = []; for (var i = 0; i < n; i++) a.push(new KeyframeEase(0, Math.max(0.1, Math.min(100, inf)))); return a; }
    function flat(p, k) {
        try {
            var t = p.propertyValueType;
            if (t === PropertyValueType.TwoD_SPATIAL || t === PropertyValueType.ThreeD_SPATIAL) {
                var z = (t === PropertyValueType.ThreeD_SPATIAL) ? [0, 0, 0] : [0, 0];
                p.setSpatialAutoBezierAtKey(k, false); p.setSpatialContinuousAtKey(k, false); p.setSpatialTangentsAtKey(k, z, z);
            }
        } catch (e) {}
    }
    function key(p, t, v, inInf, outInf) {
        p.setValueAtTime(t, v);
        var k = p.nearestKeyIndex(t);
        p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
        p.setTemporalEaseAtKey(k, ea(dims(p), inInf === undefined ? 100 : inInf), ea(dims(p), outInf === undefined ? 33.333 : outInf));
        flat(p, k);
        return k;
    }
    function holdKey(p, t, v) {
        p.setValueAtTime(t, v);
        var k = p.nearestKeyIndex(t);
        p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
    }
    // two keys: out influence of the first, in influence of the second (default 33 -> 100)
    function anim(p, t0, v0, t1, v1, outInf, inInf) {
        if (outInf === undefined) outInf = 33.333;
        if (inInf === undefined) inInf = 100;
        key(p, t0, v0, 33.333, outInf);
        key(p, t1, v1, inInf, 33.333);
        var k0 = p.nearestKeyIndex(t0);
        p.setTemporalEaseAtKey(k0, p.keyInTemporalEase(k0), ea(dims(p), outInf));
    }
    function tr(L, mn) { return L.property("ADBE Transform Group").property(mn); }
    function fx(L, mn) { return L.property("ADBE Effect Parade").addProperty(mn); }
    function importFile(path) {
        var f = new File(path);
        if (!f.exists) { log("missing: " + path); return null; }
        return app.project.importFile(new ImportOptions(f));
    }
    function findFont(style) {
        var fams = ["The Year of The Camel", "The Year of the Camel", "TheYearofTheCamel"];
        try {
            for (var i = 0; i < fams.length; i++) {
                var fl = app.fonts.getFontsByFamilyNameAndStyleName(fams[i], style);
                if (fl && fl.length) return fl[0].postScriptName;
            }
        } catch (e) { log("font lookup: " + e.toString()); }
        return "TheYearofTheCamel-" + style;
    }

    app.beginUndoGroup("Build Max TV Pro v2");
    try {
        for (var ri = app.project.numItems; ri >= 1; ri--) { var rit = app.project.item(ri); if (rit instanceof FolderItem && (rit.name === "MaxTV v1 assets" || rit.name === "MaxTV v2 assets")) rit.remove(); }
        var F_BOLD = findFont("ExtraBold"), F_LIGHT = findFont("Light");
        // accent font for the hook word ("اللحظة" in a different font): Graphic School (FodaKufi broke Arabic shaping in AE)
        var F_ACCENT = F_BOLD;
        try {
            var allF = app.fonts.allFonts, best = null;
            for (var fa = 0; fa < allF.length; fa++) for (var fb = 0; fb < allF[fa].length; fb++) {
                var ff = allF[fa][fb];
                if (/graphic\s*school/i.test(ff.familyName) || /graphicschool/i.test(ff.postScriptName)) {
                    var nm = (ff.familyName + " " + ff.styleName + " " + ff.postScriptName).toLowerCase();
                    var sc = (nm.indexOf("extra") >= 0 ? 2 : 0) + (nm.indexOf("italic") >= 0 ? 2 : 0) + (nm.indexOf("premium") >= 0 ? 1 : 0);
                    if (!best || sc > best[0]) best = [sc, ff.postScriptName];
                }
            }
            if (best) F_ACCENT = best[1];
        } catch (e) { log("accent font: " + e); }
        log("accent font: " + F_ACCENT);
        log("fonts: " + F_BOLD + " | " + F_LIGHT);

        var folder = app.project.items.addFolder("MaxTV v2 assets");
        var comp = app.project.items.addComp("Max TV Pro - ريل v2", W, H, 1, DUR, FPS);
        comp.parentFolder = folder;
        comp.bgColor = C_BG; comp.motionBlur = true;
        comp.shutterAngle = 180;
        comp.resolutionFactor = [2, 2];

        var A = {};
        var files = { dots: "00_dots.png", glowR: "00_glow_red.png", glowO: "00_glow_orange.png", glowP: "00_glow_peach.png",
            iqd: "01_iqd_fan.png", dollar: "02_dollar_burn.png", phone: "03_phone.png", logo: "04_maxtv_logo_c.png",
            tvbg: "08_tv_bg.jpg", cafe: "05_cafe.png", stadium: "06_stadium.png", tvscreen: "06b_tv_screen.png", spinner: "07_spinner.mp4",
            ucl: "10_ucl.png", uel: "11_uel.png", laliga: "12_laliga.png", seriea: "13_seriea.png", ligue1: "14_ligue1.png" };
        for (var k in files) { var it = importFile(CUT + files[k]); if (it) { it.parentFolder = folder; A[k] = it; } }
        if (A.spinner) { try { A.spinner.mainSource.loop = 3; } catch (e) {} }

        // ---------------- background ----------------
        var bg = comp.layers.addSolid(C_BG, "BG أسود", W, H, 1, DUR);
        bg.source.parentFolder = folder;

        // ---------------- camera rig: Camera <- shake <- push <- travel ----------------
        var travel = comp.layers.addNull(DUR); travel.name = "CAM 1 - التنقل بين المشاهد"; travel.threeDLayer = true;
        tr(travel, "ADBE Anchor Point").setValue([0, 0, 0]);
        var push = comp.layers.addNull(DUR); push.name = "CAM 2 - الزوم ان والزوم اوت"; push.threeDLayer = true;
        tr(push, "ADBE Anchor Point").setValue([0, 0, 0]);
        var shake = comp.layers.addNull(DUR); shake.name = "CAM 3 - هزة التقطيع"; shake.threeDLayer = true;
        tr(shake, "ADBE Anchor Point").setValue([0, 0, 0]);
        var cam = comp.layers.addCamera("الكاميرا", [W / 2, H / 2]);
        cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
        cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(ZOOM);
        push.parent = travel; shake.parent = push; cam.parent = shake;
        tr(push, "ADBE Position").setValue([0, 0, 0]);
        tr(shake, "ADBE Position").setValue([0, 0, 0]);
        tr(cam, "ADBE Position").setValue([0, 0, -ZOOM]);
        travel.label = 9; push.label = 9; shake.label = 9; cam.label = 9;

        function C(i) { return [CEN[i][0] + W / 2, CEN[i][1] + H / 2, 0]; }
        function P(i, x, y, z) { return [CEN[i][0] + x, CEN[i][1] + y, z || 0]; }

        // groups -> one precomp each at the end
        var GN = ["مشهد 1 - البث يوكع", "مشهد 2 - الأسعار الخيالية", "مشهد 3 - تخسر فلوسك", "مشهد 4-6 - الحل والموبايل والملعب",
            "نصوص مشهد 1 (2D)", "نصوص مشهد 6 (2D)", "اللوغو بالنهاية (2D)"];
        var GL = [[], [], [], [], [], [], []];
        var G3D = [true, true, true, true, false, false, false];
        var GLABEL = [1, 2, 3, 4, 5, 6, 7];
        function reg(g, L) { GL[g].push(L); L.label = GLABEL[g]; return L; }

        var CUES = [];
        function cue(t, f, db, off, len) { CUES.push([t, f, db, off || 0, len || 0]); }
        var TYPE_OFF = [0.4, 2.1, 3.9, 5.6, 7.8, 9.7, 1.2, 3.0, 4.7, 6.6];
        var TYPEi = 0;
        function cueType(t) { cue(t - 0.03, "typewriter_fast.wav", -12, TYPE_OFF[TYPEi++ % TYPE_OFF.length], 0.45); }
        var HLi = 0;
        function cueHL(t) { HLi = (HLi % 5) + 1; cue(t - 0.07, "highlighter_" + HLi + ".wav", -1, 0, 0); }

        function addBlur(L) {
            var b = fx(L, "ADBE Box Blur2");
            try { b.property("ADBE Box Blur2-0004").setValue(1); } catch (e) {}
            return b.property("ADBE Box Blur2-0001");
        }
        function newText(str, font, size, color, d3) {
            var L = comp.layers.addText(str);
            var tp = L.property("ADBE Text Properties").property("ADBE Text Document");
            var td = tp.value;
            try { td.resetCharStyle(); td.resetParagraphStyle(); } catch (e) {}
            td.font = font; td.fontSize = size; td.applyFill = true; td.applyStroke = false; td.fillColor = color;
            td.tracking = 0;
            td.justification = ParagraphJustification.CENTER_JUSTIFY;
            try { td.direction = ParagraphDirection.DIRECTION_RIGHT_TO_LEFT; } catch (e) {}
            try { td.composerEngine = ComposerEngine.UNIVERSAL_TYPE_ENGINE; } catch (e) {}
            tp.setValue(td);
            L.threeDLayer = !!d3;
            return L;
        }
        // position helper: d3 -> world of scene si, else screen
        function POS(si, x, y, z) { return (si < 0) ? [x, y] : P(si, x, y, z || 0); }

        // word by word line (RTL). words: [[text, "b"|"l"|"r"|"w"], ...]; si<0 = 2D screen text
        function line(g, si, words, x, y, size, t, stagger, opts) {
            opts = opts || {};
            var Ls = [], ws = [], xs = [], total = 0, gap = size * 0.28;
            for (var i = 0; i < words.length; i++) {
                var st = words[i][1];
                var font = (st === "l" || st === "w") ? F_LIGHT : F_BOLD;
                var col = (st === "r") ? C_RED : ((st === "l") ? C_GREY : C_W);
                var L = newText(words[i][0], font, size, col, si >= 0);
                L.name = (opts.tag || "نص") + " - " + words[i][0];
                var r = L.sourceRectAtTime(0, false);
                tr(L, "ADBE Anchor Point").setValue(si >= 0 ? [r.left + r.width / 2, -size * 0.33, 0] : [r.left + r.width / 2, -size * 0.33]);
                Ls.push(L); ws.push(r.width); total += r.width;
            }
            total += gap * (words.length - 1);
            var xr = x + total / 2;
            for (var j = 0; j < Ls.length; j++) {
                var L2 = Ls[j], cx = xr - ws[j] / 2; xr -= ws[j] + gap; xs.push(cx);
                var tj = t + j * (stagger === undefined ? 0.13 : stagger);
                var pos = POS(si, cx, y, opts.z), pos0 = POS(si, cx, y + 26, opts.z);
                anim(tr(L2, "ADBE Position"), tj, pos0, tj + 0.4, pos, 12, 100);
                anim(tr(L2, "ADBE Opacity"), tj, 0, tj + 0.25, 100, 33, 80);
                var bl = addBlur(L2);
                anim(bl, tj, 16, tj + 0.4, 0, 12, 100);
                L2.inPoint = Math.max(0, tj - 0.05);
                if (opts.out !== undefined) {
                    var to = opts.out + j * 0.03;
                    anim(tr(L2, "ADBE Opacity"), to, 100, to + 0.3, 0, 40, 70);
                    anim(bl, to, 0, to + 0.3, 18, 40, 70);
                    var pp = tr(L2, "ADBE Position");
                    anim(pp, to, pos, to + 0.35, POS(si, cx, y - 40, opts.z), 40, 70);
                    L2.outPoint = Math.min(DUR, to + 0.4);
                }
                reg(g, L2);
            }
            if (opts.cue !== false) cueType(t);
            return { Ls: Ls, ws: ws, xs: xs, w: total, x: x, y: y, size: size };
        }
        // single big title (focus pull-in)
        function title(g, si, str, x, y, size, color, t, opts) {
            opts = opts || {};
            var L = newText(str, opts.font || F_BOLD, size, color || C_W, si >= 0);
            L.name = (opts.tag || "عنوان") + " - " + str;
            var r = L.sourceRectAtTime(0, false);
            tr(L, "ADBE Anchor Point").setValue(si >= 0 ? [r.left + r.width / 2, r.top + r.height / 2, 0] : [r.left + r.width / 2, r.top + r.height / 2]);
            var pos = POS(si, x, y, opts.z);
            tr(L, "ADBE Position").setValue(pos);
            var bl = addBlur(L);
            var s0 = opts.from || 150;
            anim(tr(L, "ADBE Scale"), t, si >= 0 ? [s0, s0, 100] : [s0, s0], t + 0.5, si >= 0 ? [100, 100, 100] : [100, 100], 10, 100);
            anim(tr(L, "ADBE Opacity"), t, 0, t + 0.3, 100, 33, 80);
            anim(bl, t, 30, t + 0.5, 0, 10, 100);
            L.inPoint = Math.max(0, t - 0.05);
            if (opts.out !== undefined) {
                anim(tr(L, "ADBE Opacity"), opts.out, 100, opts.out + 0.3, 0, 40, 70);
                anim(bl, opts.out, 0, opts.out + 0.3, 22, 40, 70);
                L.outPoint = Math.min(DUR, opts.out + 0.4);
            }
            reg(g, L);
            return { L: L, w: r.width, h: r.height, x: x, y: y, bl: bl };
        }
        // shape helpers
        function shapeLayer(g, name, d3) {
            var S = comp.layers.addShape(); S.name = name; S.threeDLayer = !!d3;
            reg(g, S); return S;
        }
        function group(S, nm) {
            var gg = S.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
            if (nm) gg.name = nm;
            return gg.property("ADBE Vectors Group");
        }
        function rect(v, w, h, round, pos) {
            var rc = v.addProperty("ADBE Vector Shape - Rect");
            rc.property("ADBE Vector Rect Size").setValue([w, h]);
            rc.property("ADBE Vector Rect Roundness").setValue(round || 0);
            if (pos) rc.property("ADBE Vector Rect Position").setValue(pos);
            return rc;
        }
        function fill(v, col, op) { var f = v.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(col); if (op !== undefined) f.property("ADBE Vector Fill Opacity").setValue(op); return f; }
        function stroke(v, col, w) { var s = v.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue(col); s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Line Cap").setValue(2); s.property("ADBE Vector Stroke Line Join").setValue(2); return s; }
        function pathProp(v, verts, inT, outT, closed) {
            var p = v.addProperty("ADBE Vector Shape - Group"); var sh = new Shape();
            sh.vertices = verts; sh.inTangents = inT || zeros(verts.length); sh.outTangents = outT || zeros(verts.length); sh.closed = !!closed;
            p.property("ADBE Vector Shape").setValue(sh); return p;
        }
        function zeros(n) { var a = []; for (var i = 0; i < n; i++) a.push([0, 0]); return a; }
        function trim(v) { return v.addProperty("ADBE Vector Filter - Trim"); }

        // red box behind a word, grows right -> left (Arabic reading direction)
        function boxBehind(g, si, word, wd, t, col) {
            var size = wd.size, idx = -1;
            for (var i = 0; i < wd.Ls.length; i++) if (wd.Ls[i].name.indexOf(word) >= 0) { idx = i; break; }
            if (idx < 0) return null;
            var bw = wd.ws[idx] + size * 0.5, bh = size * 1.25, cx = wd.xs[idx], cy = wd.y - size * 0.02;
            var S = shapeLayer(g, "بوكس أحمر ورا - " + word, si >= 0);
            var v = group(S); rect(v, bw, bh, 12, [-bw / 2, 0]); fill(v, col || C_RED);
            tr(S, "ADBE Position").setValue(POS(si, cx + bw / 2, cy, 2));
            anim(tr(S, "ADBE Scale"), t, si >= 0 ? [0, 100, 100] : [0, 100], t + 0.4, si >= 0 ? [100, 100, 100] : [100, 100], 10, 100);
            S.moveAfter(wd.Ls[idx]);
            S.inPoint = Math.max(0, t - 0.05);
            var wo = wd.Ls[idx].outPoint;
            if (wo < DUR - 0.01) { anim(tr(S, "ADBE Opacity"), wo - 0.4, 100, wo - 0.1, 0, 40, 70); S.outPoint = wo; }
            cueHL(t);
            return S;
        }
        // glitch: quick hold-key jitter on position + opacity flicker
        function glitch(L, t, base, d3) {
            var p = tr(L, "ADBE Position"), o = tr(L, "ADBE Opacity");
            var offs = [[14, 0], [-10, 4], [8, -3], [-4, 0], [0, 0]];
            holdKey(p, t + 0.42, base);
            for (var i = 0; i < offs.length; i++) {
                var v = d3 ? [base[0] + offs[i][0], base[1] + offs[i][1], base[2]] : [base[0] + offs[i][0], base[1] + offs[i][1]];
                holdKey(p, t + 0.45 + i * 0.033, v);
            }
            holdKey(o, t + 0.5, 30); holdKey(o, t + 0.533, 100); holdKey(o, t + 0.6, 55); holdKey(o, t + 0.633, 100);
        }
        // red thread with a glowing white head (two trims with the same keys)
        function thread(g, si, name, verts, inT, outT, t0, t1, opts) {
            opts = opts || {};
            var S = shapeLayer(g, "الخيط الأحمر - " + name, si >= 0);
            var v1 = group(S, "الخط");
            pathProp(v1, verts, inT, outT, false); stroke(v1, C_RED, opts.w || 7);
            var tm1 = trim(v1);
            anim(tm1.property("ADBE Vector Trim End"), t0, 0, t1, 100, opts.o || 30, opts.i || 90);
            if (opts.erase) anim(tm1.property("ADBE Vector Trim Start"), opts.erase[0], 0, opts.erase[1], 100, 40, 80);
            var v2 = group(S, "النقطة البيضاء");
            pathProp(v2, verts, inT, outT, false); stroke(v2, C_W, (opts.w || 7) * 2.4);
            var tm2 = trim(v2);
            anim(tm2.property("ADBE Vector Trim End"), t0, 0, t1, 100, opts.o || 30, opts.i || 90);
            anim(tm2.property("ADBE Vector Trim Start"), t0, 0, t1, 99.2, opts.o || 30, opts.i || 90);
            var gl = fx(S, "ADBE Glo2");
            try { gl.property("ADBE Glo2-0003").setValue(18); gl.property("ADBE Glo2-0004").setValue(0.8); } catch (e) {}
            tr(S, "ADBE Position").setValue(POS(si, 0, 0, opts.z || 0));
            S.inPoint = Math.max(0, t0 - 0.05);
            return S;
        }
        function imageLayer(g, item, name, d3) {
            var L = comp.layers.add(item); L.name = name; L.threeDLayer = !!d3; L.motionBlur = true;
            reg(g, L); return L;
        }
        function dropShadow(L, op, dist, soft) {
            var ds = fx(L, "ADBE Drop Shadow");
            ds.property(1).setValue([0, 0, 0]); ds.property(2).setValue(op || 70);
            ds.property(3).setValue(160); ds.property(4).setValue(dist || 30); ds.property(5).setValue(soft || 60);
        }
        function glowBlob(g, si, item, x, y, z, size, op, t0) {
            var L = imageLayer(g, item, "توهج خلف البطل", true);
            var sc = size / 512 * 100;
            tr(L, "ADBE Position").setValue(P(si, x, y, z));
            tr(L, "ADBE Scale").setValue([sc, sc, 100]);
            anim(tr(L, "ADBE Opacity"), t0, 0, t0 + 0.6, op, 33, 90);
            L.motionBlur = false;
            return L;
        }
        function dotsPlane(g, si) {
            if (!A.dots) return;
            var L = imageLayer(g, A.dots, "شبكة النقاط - خلفية", true);
            tr(L, "ADBE Position").setValue(P(si, W / 2, H / 2, 700));
            tr(L, "ADBE Scale").setValue([115, 115, 100]);
            tr(L, "ADBE Opacity").setValue(14);
            L.motionBlur = false;
        }
        // corner props: thin line with dots + plus sign, half out of frame, slowly drifting
        function cornerProps(g, si, t0, t1) {
            var S = shapeLayer(g, "إكسسوار الزوايا", true);
            var v = group(S, "خط بنقاط");
            pathProp(v, [[0, 0], [300, 0]]); stroke(v, C_GREY, 3);
            var tm = trim(v); anim(tm.property("ADBE Vector Trim End"), t0, 0, t0 + 0.6, 100, 25, 90);
            var v2 = group(S, "نقطة 1"); var e1 = v2.addProperty("ADBE Vector Shape - Ellipse"); e1.property("ADBE Vector Ellipse Size").setValue([14, 14]); fill(v2, C_GREY);
            var v3 = group(S, "نقطة 2"); var e2 = v3.addProperty("ADBE Vector Shape - Ellipse"); e2.property("ADBE Vector Ellipse Size").setValue([14, 14]); e2.property("ADBE Vector Ellipse Position").setValue([300, 0]); fill(v3, C_RED);
            var v4 = group(S, "علامة +"); pathProp(v4, [[700, -40], [700, 40]]); stroke(v4, C_GREY, 4);
            var v5 = group(S, "علامة + 2"); pathProp(v5, [[660, 0], [740, 0]]); stroke(v5, C_GREY, 4);
            tr(S, "ADBE Position").setValue(P(si, 90, 230, -60));
            anim(tr(S, "ADBE Opacity"), t0, 0, t0 + 0.4, 80, 33, 90);
            anim(tr(S, "ADBE Rotate Z"), t0, -3, t1, 3, 20, 20);
            var S2 = shapeLayer(g, "إكسسوار الزاوية - قوس", true);
            var v6 = group(S2); pathProp(v6, [[0, 90], [0, 0], [90, 0]]); stroke(v6, C_GREY, 4);
            tr(S2, "ADBE Position").setValue(P(si, 880, 1500, -40));
            tr(S2, "ADBE Rotate Z").setValue(90);
            anim(tr(S2, "ADBE Opacity"), t0 + 0.2, 0, t0 + 0.6, 70, 33, 90);
            anim(tr(S2, "ADBE Scale"), t0 + 0.2, [70, 70, 100], t1, [100, 100, 100], 20, 20);
        }

        // ================= CAMERA KEYS (v2) =================
        var tp = tr(travel, "ADBE Position");
        key(tp, 0, C(0), 100, 33);
        anim(tp, 6.30, C(0), 7.90, C(1), 30, 100);       // calm glide to scene 2 (fast start, long soft landing)
        anim(tp, 9.75, C(1), 11.30, C(2), 30, 100);      // calm tilt down to scene 3 (follow the thread)
        anim(tp, 13.55, C(2), 15.10, C(3), 30, 100);     // calm glide to the solution (no flash)
        var pp = tr(push, "ADBE Position");
        var PK = [
            [0.0, [0, 0, -120], 100, 15],
            [3.15, [0, 60, 330], 70, 70],         // slow push on the words (immersion)
            [3.85, [0, 0, -60], 75, 33],          // pull back when the stream stops
            [6.30, [0, 0, 120], 60, 30],
            [7.90, [0, 0, -60], 100, 33],
            [8.60, [0, 80, 150], 100, 33],        // light zoom on the money
            [9.75, [0, 0, -40], 90, 30],
            [11.30, [0, 0, 0], 100, 20],
            [13.55, [0, 0, 120], 40, 30],
            [15.10, [0, 0, -80], 100, 30],
            [15.70, [0, 0, 0], 80, 33],
            [16.70, [0, 60, 120], 60, 10],
            [17.20, [0, -80, 480], 100, 20],      // punch-in on the phone (Max TV Pro) - light
            [19.50, [0, -80, 530], 40, 40],
            [20.50, [0, 60, -260], 100, 20],      // pull back for the league logos
            [23.25, [0, 40, -180], 30, 40],
            [25.30, [0, 160, 1290], 100, 33],     // one smooth zoom: the phone screen fills the frame = inside the stadium (no image swap)
            [27.30, [0, 160, 1340], 30, 40],
            [28.60, [0, 60, -100], 100, 20],      // pull back: your screen = the stadium
            [29.40, [0, 60, 40], 60, 33]
        ];
        for (var q = 0; q < PK.length; q++) key(pp, PK[q][0], PK[q][1], PK[q][2], PK[q][3]);
        var shp = tr(shake, "ADBE Position");
        holdKey(shp, 0, [0, 0, 0]);
        var SHK = [[4.30, [12, -6, 0]], [4.333, [-9, 5, 0]], [4.366, [6, 3, 0]], [4.40, [0, 0, 0]], [5.90, [-14, 7, 0]], [5.933, [10, -6, 0]], [5.966, [-5, 3, 0]], [6.00, [0, 0, 0]]];
        for (var sk = 0; sk < SHK.length; sk++) holdKey(shp, SHK[sk][0], SHK[sk][1]);

        // dim + leave helper (the stream "stops": words lose light, then go)
        function freezeOut(Ls, tDim, tOut) {
            for (var i = 0; i < Ls.length; i++) {
                var L = Ls[i], o = tr(L, "ADBE Opacity");
                anim(o, tDim, 100, tDim + 0.25, 28, 30, 90);
                anim(o, tOut, 28, tOut + 0.3, 0, 40, 70);
                L.outPoint = Math.min(DUR, tOut + 0.35);
            }
        }

        // ================= SCENE 1 (0 - 6.6): البث يوكع - text only =================
        dotsPlane(0, 0);
        // background: the match on a TV, black & white, soft blur, far behind the words
        if (A.tvbg) {
            var tvbg = imageLayer(0, A.tvbg, "م1 خلفية التلفزيون (أبيض وأسود + بلور)", true);
            tvbg.motionBlur = false;
            tr(tvbg, "ADBE Position").setValue(P(0, 560, 1440, 300));
            anim(tr(tvbg, "ADBE Scale"), 0, [300, 300, 100], 6.7, [318, 318, 100], 20, 20);
            var tvo = tr(tvbg, "ADBE Opacity");
            anim(tvo, 0, 0, 0.7, 48, 33, 90);
            anim(tvo, 3.3, 48, 3.6, 30, 30, 90);
            var tvT = fx(tvbg, "ADBE Tint"); tvT.property(3).setValue(100);
            var tvBC = fx(tvbg, "ADBE Brightness & Contrast 2"); tvBC.property(1).setValue(-20); tvBC.property(2).setValue(10);
            var tvBl = addBlur(tvbg);
            anim(tvBl, 0, 10, 3.3, 8, 20, 20);
            anim(tvBl, 3.3, 8, 3.6, 22, 30, 90);
        }
        glowBlob(0, 0, A.glowR, 540, 980, 150, 1400, 30, 0.0);
        var s1a = line(0, 0, [["كل", "l"], ["ما", "l"], ["تريد", "l"]], 540, 650, 64, 0.08, 0.2, { tag: "م1" });
        var s1b = line(0, 0, [["تباوع", "b"], ["مباراة", "b"], ["فريقك", "b"]], 540, 800, 112, 0.75, 0.27, { tag: "م1", cue: false });
        var s1c = line(0, 0, [["وتندمج", "b"], ["ويا", "w"]], 540, 990, 82, 1.65, 0.5, { tag: "م1", cue: false });
        var s1d = title(0, 0, "اللحظة", 540, 1160, 190, C_RED, 2.55, { tag: "م1", from: 150, font: F_ACCENT });
        // signature move on the key word: 3D turn-in + white box wiping in behind it (right -> left)
        anim(tr(s1d.L, "ADBE Rotate Y"), 2.55, 75, 3.0, 0, 15, 100);
        anim(tr(s1d.L, "ADBE Rotate Z"), 2.55, -6, 3.05, 0, 15, 100);
        var lbw = s1d.w + 90, lbh = s1d.h + 50;
        var lbox = shapeLayer(0, "م1 بوكس أسود ورا اللحظة", true);
        var lbv = group(lbox); rect(lbv, lbw, lbh, 16, [-lbw / 2, 0]); fill(lbv, [0.02, 0.02, 0.02]);
        tr(lbox, "ADBE Position").setValue(P(0, 540 + lbw / 2, 1160, 4));
        anim(tr(lbox, "ADBE Scale"), 2.78, [0, 100, 100], 3.15, [100, 100, 100], 15, 100);
        lbox.moveAfter(s1d.L); lbox.inPoint = 2.74;
        cueHL(2.78);
        cueType(1.65);
        freezeOut(s1a.Ls.concat(s1b.Ls).concat(s1c.Ls).concat([s1d.L, lbox]), 3.3, 4.0);
        var spin = imageLayer(0, A.spinner, "م1 علامة التقطيع (فيديو التقطيع)", true);
        spin.blendingMode = BlendingMode.SCREEN; spin.motionBlur = false;
        spin.startTime = 3.3; spin.inPoint = 3.3; spin.outPoint = 7.2;
        tr(spin, "ADBE Position").setValue(P(0, 540, 900, -150));
        anim(tr(spin, "ADBE Scale"), 3.3, [150, 150, 100], 3.6, [250, 250, 100], 10, 100);
        anim(tr(spin, "ADBE Opacity"), 3.3, 0, 3.45, 100, 33, 80);
        var w1 = line(0, 0, [["يوكع", "b"], ["البث", "b"]], 540, 1260, 104, 4.27, 0.2, { tag: "م1", out: 6.42 });
        glitch(w1.Ls[0], 4.3, P(0, w1.xs[0], 1260, 0), true); glitch(w1.Ls[1], 4.5, P(0, w1.xs[1], 1260, 0), true);
        var w2 = title(0, 0, "تقطيع", 540, 1420, 150, C_RED, 5.88, { tag: "م1", out: 6.45, from: 130 });
        glitch(w2.L, 5.5, P(0, 540, 1420, 0), true);
        cue(5.88, "shutter_3.wav", -8);
        thread(0, 0, "تحت تقطيع ويطلع لليسار", [[760, 1530], [320, 1530], [-600, 1500]], null, null, 6.0, 6.6, { o: 40, i: 60 });

        // ================= SCENE 2 (6.6 - 10.2): الأسعار الخيالية =================
        dotsPlane(1, 1);
        glowBlob(1, 1, A.glowR, 540, 1080, 120, 1100, 35, 6.9);
        thread(1, 1, "يلف ورا الفلوس", [[1250, 1260], [540, 1180], [-60, 860]], [[0, 0], [300, 60], [180, 120]], [[-260, -40], [-300, -60], [0, 0]], 6.75, 7.5, { z: 40 });
        // the money: flies in once, then stays (slow drift) until the camera leaves for scene 3
        var iqd = imageLayer(1, A.iqd, "م2 فلوس الاشتراك 25 ألف", true);
        var is = 560 / 1400 * 100;
        var iqdP = tr(iqd, "ADBE Position"), iqdR = tr(iqd, "ADBE Rotate Y"), iqdZ = tr(iqd, "ADBE Rotate Z");
        anim(iqdP, 6.95, P(1, 960, 1400, 0), 7.5, P(1, 540, 1045, 0), 32, 100);
        key(iqdR, 6.95, 70, 33, 32); key(iqdR, 7.5, -8, 70, 50); key(iqdR, 7.8, 0, 100, 33);
        key(iqdZ, 6.95, 14, 33, 32); key(iqdZ, 7.5, -3, 100, 20); key(iqdZ, 10.6, 1.5, 20, 33);
        anim(tr(iqd, "ADBE Scale"), 7.5, [is, is, 100], 10.6, [is * 1.04, is * 1.04, 100], 20, 20);
        anim(tr(iqd, "ADBE Opacity"), 6.95, 0, 7.15, 100, 33, 80);
        dropShadow(iqd, 75, 40, 90);
        cue(6.95, "paper_move.wav", -6);
        line(1, 1, [["وأسعار", "b"], ["الاشتراكات", "b"]], 540, 370, 88, 6.85, 0.16, { tag: "م2" });
        var l22 = line(1, 1, [["الخيالية", "b"]], 540, 520, 128, 7.45, 0.1, { tag: "م2", cue: false });
        boxBehind(1, 1, "الخيالية", l22, 7.7);
        line(1, 1, [["تخليك", "l"], ["تعوف", "l"]], 540, 1410, 58, 8.55, 0.14, { tag: "م2" });
        line(1, 1, [["اللعبة", "b"], ["كلها", "r"]], 540, 1500, 96, 9.0, 0.2, { tag: "م2", cue: false });
        // price pill: 25 -> 50 -> 100 ألف, calm steps, holds on 100 ألف (Source Text keys, editable)
        var pill = shapeLayer(1, "م2 پل سعر الاشتراك", true);
        var pv = group(pill); rect(pv, 420, 120, 60); fill(pv, C_PILL); stroke(pv, [0.25, 0.25, 0.25], 3);
        tr(pill, "ADBE Position").setValue(P(1, 540, 700, -80));
        var plS = tr(pill, "ADBE Scale");
        key(plS, 7.8, [0, 0, 100], 33, 10); key(plS, 8.05, [108, 108, 100], 60, 40); key(plS, 8.2, [100, 100, 100], 100, 33);
        key(plS, 8.6, [100, 100, 100], 33, 40); key(plS, 8.7, [105, 105, 100], 60, 40); key(plS, 8.85, [100, 100, 100], 100, 33);
        key(plS, 9.2, [100, 100, 100], 33, 40); key(plS, 9.3, [108, 108, 100], 60, 40); key(plS, 9.48, [100, 100, 100], 100, 33);
        var plab = newText("سعر الاشتراك", F_LIGHT, 30, C_GREY, true); plab.name = "م2 پل - العنوان"; reg(1, plab);
        var plr = plab.sourceRectAtTime(0, false); tr(plab, "ADBE Anchor Point").setValue([plr.left + plr.width / 2, plr.top + plr.height / 2, 0]);
        plab.setParentWithJump(pill); tr(plab, "ADBE Position").setValue([0, -26, -1]);
        var pval = newText("25 ألف", F_BOLD, 54, C_W, true); pval.name = "م2 پل - السعر (Source Text keys)"; reg(1, pval);
        pval.setParentWithJump(pill); tr(pval, "ADBE Position").setValue([0, 36, -1]);
        var stp = pval.property("ADBE Text Properties").property("ADBE Text Document");
        var vals = [[8.0, "25 ألف", C_W], [8.6, "50 ألف", C_W], [9.2, "100 ألف", C_RED]];
        for (var vv = 0; vv < vals.length; vv++) {
            var td2 = stp.value; td2.text = vals[vv][1]; td2.fillColor = vals[vv][2]; stp.setValueAtTime(vals[vv][0], td2);
        }
        for (var kk = 1; kk <= stp.numKeys; kk++) stp.setInterpolationTypeAtKey(kk, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
        cueType(8.0); cueType(8.6); cueHL(9.2);
        cue(9.75, "whoosh_page.mp3", -9);

        // ================= SCENE 3 (10.2 - 14.0): تخسر فلوسك - clean =================
        dotsPlane(2, 2);
        glowBlob(2, 2, A.glowO, 540, 760, 120, 900, 30, 10.3);
        thread(2, 2, "ينزل ويصير خيط الدولار", [[540, -700], [540, 520]], null, null, 9.85, 10.55, { o: 50, i: 90 });
        var hang = comp.layers.addNull(DUR); hang.name = "م3 نقطة تعليق الدولار (دوّرها للمرجحة)"; hang.threeDLayer = true; reg(2, hang);
        tr(hang, "ADBE Anchor Point").setValue([0, 0, 0]);
        anim(tr(hang, "ADBE Position"), 10.2, P(2, 540, -300, 0), 10.75, P(2, 540, 520, 0), 20, 100);
        var hr = tr(hang, "ADBE Rotate Z");
        var SW = [[10.2, 16], [10.9, -8], [11.6, 4.5], [12.3, -2], [13.0, 0.8], [13.6, 0]];
        for (var s3 = 0; s3 < SW.length; s3++) key(hr, SW[s3][0], SW[s3][1], 40, 40);
        var str3 = shapeLayer(2, "م3 خيط الدولار القصير", true);
        var sv3 = group(str3); pathProp(sv3, [[0, 0], [0, 120]]); stroke(sv3, C_RED, 7);
        str3.setParentWithJump(hang); tr(str3, "ADBE Position").setValue([0, 0, 0]);
        var dol = imageLayer(2, A.dollar, "م3 الدولار يحترگ", true);
        var dsc = 600 / 1470 * 100;
        tr(dol, "ADBE Anchor Point").setValue([600, 230, 0]);
        dol.setParentWithJump(hang); tr(dol, "ADBE Position").setValue([0, 120, 0]); tr(dol, "ADBE Scale").setValue([dsc, dsc, 100]);
        dropShadow(dol, 70, 35, 80);
        cue(10.25, "paper_shift.wav", -6);
        line(2, 2, [["بس", "l"], ["مو", "l"], ["معقولة", "l"]], 540, 300, 60, 10.5, 0.15, { tag: "م3" });
        line(2, 2, [["تظل", "b"], ["تدور", "b"]], 540, 410, 100, 11.0, 0.2, { tag: "م3", cue: false });
        line(2, 2, [["وتخسر", "b"], ["فلوسك", "r"]], 540, 1130, 92, 11.55, 0.22, { tag: "م3" });
        line(2, 2, [["على", "l"], ["منصات", "l"], ["تعبانة", "b"]], 540, 1240, 56, 12.3, 0.15, { tag: "م3", cue: false });
        // pills: come into view early, then settle down smoothly (no strings, clean row)
        var PL3 = [["تقطيع", 12.0], ["جودة ضعيفة", 12.25], ["سعر غالي", 12.5]];
        var pTxt = [], pW = [], pTot = 0, pGap = 22;
        for (var pi = 0; pi < PL3.length; pi++) {
            var ptx = newText(PL3[pi][0], F_BOLD, 42, C_W, true); ptx.name = "م3 پل - " + PL3[pi][0]; reg(2, ptx);
            var ptr = ptx.sourceRectAtTime(0, false); tr(ptx, "ADBE Anchor Point").setValue([ptr.left + ptr.width / 2, ptr.top + ptr.height / 2, 0]);
            pTxt.push(ptx); pW.push(ptr.width + 120); pTot += ptr.width + 120;
        }
        pTot += pGap * (PL3.length - 1);
        var pxr = 540 + pTot / 2;
        for (var pj = 0; pj < PL3.length; pj++) {
            var pcx = pxr - pW[pj] / 2; pxr -= pW[pj] + pGap;
            var pt = PL3[pj][1];
            var pn = comp.layers.addNull(DUR); pn.name = "م3 پل " + (pj + 1) + " - الحركة"; pn.threeDLayer = true; reg(2, pn);
            tr(pn, "ADBE Anchor Point").setValue([0, 0, 0]);
            anim(tr(pn, "ADBE Position"), pt, P(2, pcx, 1230, -40), pt + 0.7, P(2, pcx, 1400, -40), 25, 100);
            anim(tr(pn, "ADBE Rotate Z"), pt, (pj % 2) ? -7 : 7, pt + 0.8, 0, 25, 100);
            var ps = shapeLayer(2, "م3 پل - " + PL3[pj][0] + " (الشكل)", true);
            var psv = group(ps, "الپل"); rect(psv, pW[pj], 100, 50); fill(psv, C_PILL); stroke(psv, [0.3, 0.3, 0.3], 3);
            var xx = -pW[pj] / 2 + 44;
            var psx = group(ps, "علامة X حمرة"); pathProp(psx, [[xx - 14, -14], [xx + 14, 14]]); pathProp(psx, [[xx + 14, -14], [xx - 14, 14]]); stroke(psx, C_RED, 7);
            var xt = trim(psx); anim(xt.property("ADBE Vector Trim End"), pt + 0.65, 0, pt + 0.9, 100, 20, 90);
            ps.setParentWithJump(pn); tr(ps, "ADBE Position").setValue([0, 0, 0]);
            pTxt[pj].moveBefore(ps);
            pTxt[pj].setParentWithJump(pn); tr(pTxt[pj], "ADBE Position").setValue([22, 0, -2]);
            anim(tr(ps, "ADBE Opacity"), pt, 0, pt + 0.3, 100, 33, 80);
            anim(tr(pTxt[pj], "ADBE Opacity"), pt + 0.05, 0, pt + 0.35, 100, 33, 80);
            pn.inPoint = pt - 0.05; ps.inPoint = pt - 0.05; pTxt[pj].inPoint = pt - 0.05;
            cue(pt, ["paper_turn.wav", "paper_turn2.wav", "paper_move.wav"][pj], -7);
        }
        cue(13.55, "whoosh_simple.mp3", -9);

        // ================= SCENES 4-6 (14.0 - 29.6): الحل + الموبايل + الملعب =================
        var g4 = 3;
        dotsPlane(g4, 3);
        var glow4 = glowBlob(g4, 3, A.glowR, 540, 1120, 150, 1500, 50, 15.4);
        var sol = shapeLayer(g4, "م4 پل الحل (يكبر ويصير الشاشة)", true);
        var solv = group(sol); rect(solv, 30, 30, 80); fill(solv, C_RED);
        var ramp = fx(sol, "ADBE Ramp");
        try { ramp.property(1).setValue([-700, 0]); ramp.property(2).setValue([1, 0.114, 0.18]); ramp.property(3).setValue([700, 0]); ramp.property(4).setValue([0.992, 0.349, 0.102]); } catch (e) { log("ramp " + e); }
        tr(sol, "ADBE Position").setValue(P(3, 540, 760, -10));
        var solr = sol.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Shape - Rect");
        var solS = solr.property("ADBE Vector Rect Size"), solRo = solr.property("ADBE Vector Rect Roundness");
        key(solS, 14.3, [30, 30], 33, 30); key(solS, 14.8, [560, 160], 100, 40); key(solS, 15.0, [560, 160], 40, 40);
        key(solS, 15.5, [1500, 2400], 100, 40); key(solS, 15.6, [1500, 2400], 40, 35); key(solS, 16.15, [520, 120], 100, 33);
        key(solRo, 15.0, 80, 33, 40); key(solRo, 15.5, 0, 100, 40); key(solRo, 15.6, 0, 40, 35); key(solRo, 16.15, 60, 100, 33);
        anim(tr(sol, "ADBE Position"), 15.6, P(3, 540, 760, -10), 16.15, P(3, 540, 290, -10), 35, 100);
        sol.inPoint = 14.28; sol.outPoint = 21.0;
        anim(tr(sol, "ADBE Opacity"), 14.3, 0, 14.6, 100, 33, 100);
        anim(tr(sol, "ADBE Opacity"), 20.3, 100, 20.9, 0, 30, 100);
        cue(14.3, "whoosh_velocity.mp3", -9); cue(14.75, "whoosh_page.mp3", -10);
        title(g4, 3, "الحل", 540, 770, 120, C_W, 14.45, { tag: "م4", out: 15.45, from: 70, z: -12 });
        line(g4, 3, [["الأضمن", "b"]], 540, 1010, 140, 14.9, 0.1, { tag: "م4", out: 15.45, z: -12 });
        var solLab = newText("الحل الأضمن", F_BOLD, 50, C_W, true); solLab.name = "م4 پل الحل - النص"; reg(g4, solLab);
        var slr = solLab.sourceRectAtTime(0, false); tr(solLab, "ADBE Anchor Point").setValue([slr.left + slr.width / 2, slr.top + slr.height / 2, 0]);
        tr(solLab, "ADBE Position").setValue(P(3, 540, 290, -14));
        anim(tr(solLab, "ADBE Opacity"), 16.0, 0, 16.35, 100, 33, 100); anim(tr(solLab, "ADBE Opacity"), 20.3, 100, 20.9, 0, 30, 100);
        solLab.inPoint = 15.95; solLab.outPoint = 21.0;
        line(g4, 3, [["والأصفى", "b"], ["صار", "w"], ["يمك", "r"]], 540, 440, 76, 15.7, 0.18, { tag: "م4", out: 16.85 });

        var ph = imageLayer(g4, A.phone, "م4 الموبايل", true);
        tr(ph, "ADBE Anchor Point").setValue([736, 646, 0]);
        tr(ph, "ADBE Scale").setValue([86, 86, 100]);
        var phP = tr(ph, "ADBE Position"), phRY = tr(ph, "ADBE Rotate Y"), phRZ = tr(ph, "ADBE Rotate Z");
        anim(phP, 15.45, P(3, 1060, 1900, 0), 16.05, P(3, 540, 1120, 0), 32, 100);
        key(phRY, 15.45, 70, 33, 32); key(phRY, 16.05, -8, 70, 50); key(phRY, 16.4, 0, 100, 33);
        key(phRZ, 15.45, 16, 33, 32); key(phRZ, 16.05, -4, 100, 20); key(phRZ, 16.7, 0, 60, 33);
        anim(tr(ph, "ADBE Opacity"), 15.45, 0, 15.6, 100, 33, 80);
        dropShadow(ph, 80, 30, 80);
        ph.inPoint = 15.4;
        cue(15.42, "whoosh_simple.mp3", -9);
        var scr = shapeLayer(g4, "م4 شاشة الموبايل السودة", true);
        var scv = group(scr); rect(scv, 466, 1006, 70); fill(scv, [0.055, 0.055, 0.06]);
        scr.setParentWithJump(ph); tr(scr, "ADBE Position").setValue([736, 646, -1]); scr.inPoint = 15.4;
        var scrGlow = imageLayer(g4, A.glowR, "م4 توهج داخل الشاشة", true); scrGlow.motionBlur = false;
        scrGlow.setParentWithJump(ph); tr(scrGlow, "ADBE Position").setValue([736, 760, -2]); tr(scrGlow, "ADBE Scale").setValue([95, 140, 100]);
        anim(tr(scrGlow, "ADBE Opacity"), 16.0, 0, 16.6, 45, 33, 90); scrGlow.inPoint = 15.9;
        var logo = imageLayer(g4, A.logo, "م4 لوغو Max TV Pro على الشاشة", true);
        logo.blendingMode = BlendingMode.SCREEN;
        logo.setParentWithJump(ph); tr(logo, "ADBE Position").setValue([736, 600, -4]);
        var lgS = tr(logo, "ADBE Scale");
        key(lgS, 16.85, [0, 0, 100], 33, 10); key(lgS, 17.15, [68, 68, 100], 60, 40); key(lgS, 17.32, [62, 62, 100], 100, 33);
        logo.inPoint = 16.83;
        var sweep = fx(logo, "CC Light Sweep");
        try { anim(sweep.property(1), 19.6, [-200, 100], 20.25, [900, 500], 30, 70); } catch (e) { log("sweep " + e); }
        var ring = shapeLayer(g4, "م4 الخيط يلف حوالين اللوغو", true);
        var rgv = group(ring); var rge = rgv.addProperty("ADBE Vector Shape - Ellipse"); rge.property("ADBE Vector Ellipse Size").setValue([470, 470]);
        stroke(rgv, C_RED, 8); var rgt = trim(rgv); rgt.property("ADBE Vector Trim Offset").setValue(-90);
        anim(rgt.property("ADBE Vector Trim End"), 16.95, 0, 17.6, 100, 25, 90);
        var rgl = fx(ring, "ADBE Glo2"); try { rgl.property("ADBE Glo2-0003").setValue(20); } catch (e) {}
        ring.setParentWithJump(ph); tr(ring, "ADBE Position").setValue([736, 600, -5]); ring.inPoint = 16.9;
        anim(tr(ring, "ADBE Opacity"), 23.0, 100, 23.4, 0, 40, 70);
        cue(16.75, "whoosh_epic.mp3", -12, 0.25); cueHL(16.95);
        var live = shapeLayer(g4, "م4 پل بث مباشر", true);
        var lvv = group(live, "الپل"); rect(lvv, 330, 96, 48); fill(lvv, C_RED);
        var lvd = group(live, "نقطة LIVE"); var lde = lvd.addProperty("ADBE Vector Shape - Ellipse"); lde.property("ADBE Vector Ellipse Size").setValue([24, 24]); lde.property("ADBE Vector Ellipse Position").setValue([118, 0]); fill(lvd, C_W);
        var ldo = lvd.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Opacity");
        for (var bl8 = 0; bl8 < 6; bl8++) { key(ldo, 18.0 + bl8 * 0.5, 100, 50, 50); key(ldo, 18.25 + bl8 * 0.5, 20, 50, 50); }
        tr(live, "ADBE Position").setValue(P(3, 540, 470, -40));
        key(tr(live, "ADBE Scale"), 17.85, [0, 0, 100], 33, 10); key(tr(live, "ADBE Scale"), 18.1, [110, 110, 100], 60, 40); key(tr(live, "ADBE Scale"), 18.25, [100, 100, 100], 100, 33);
        anim(tr(live, "ADBE Opacity"), 20.3, 100, 20.9, 0, 30, 100);
        live.inPoint = 17.83; live.outPoint = 21.0;
        var lvt = newText("بث مباشر", F_BOLD, 44, C_W, true); lvt.name = "م4 پل بث مباشر - النص"; reg(g4, lvt);
        var lvr = lvt.sourceRectAtTime(0, false); tr(lvt, "ADBE Anchor Point").setValue([lvr.left + lvr.width / 2, lvr.top + lvr.height / 2, 0]);
        lvt.setParentWithJump(live); tr(lvt, "ADBE Position").setValue([-22, 0, -1]); lvt.inPoint = 17.83; lvt.outPoint = 21.0;
        cueType(17.85);
        var l47 = line(g4, 3, [["بدون", "w"], ["أي", "w"], ["تقطيع", "b"]], 540, 590, 62, 18.77, 0.13, { tag: "م4", out: 19.45, z: -40 });
        var strike = shapeLayer(g4, "م4 خط أحمر على تقطيع", true);
        var stv = group(strike); pathProp(stv, [[l47.ws[2] / 2 + 10, 0], [-l47.ws[2] / 2 - 10, 0]]); stroke(stv, C_RED, 8);
        var stt = trim(stv); anim(stt.property("ADBE Vector Trim End"), 19.05, 0, 19.3, 100, 20, 90);
        tr(strike, "ADBE Position").setValue(P(3, l47.xs[2], 590 - 18, -42)); strike.inPoint = 19.0; strike.outPoint = 19.75;
        anim(tr(strike, "ADBE Opacity"), 19.45, 100, 19.7, 0, 40, 70);
        var spin2 = imageLayer(g4, A.spinner, "م4 علامة التقطيع تتكسر", true);
        spin2.blendingMode = BlendingMode.SCREEN; spin2.motionBlur = false;
        spin2.startTime = 18.6; spin2.inPoint = 18.7; spin2.outPoint = 19.3;
        spin2.setParentWithJump(ph); tr(spin2, "ADBE Position").setValue([736, 900, -6]);
        anim(tr(spin2, "ADBE Scale"), 18.95, [90, 90, 100], 19.25, [170, 170, 100], 10, 100);
        anim(tr(spin2, "ADBE Opacity"), 18.95, 100, 19.25, 0, 10, 100);
        var spb = addBlur(spin2); anim(spb, 18.95, 0, 19.25, 30, 10, 100);
        cue(18.95, "shutter_1.wav", -6);
        var l48 = line(g4, 3, [["وبجودة", "b"], ["رهيبة", "b"]], 540, 590, 76, 19.6, 0.18, { tag: "م4", out: 20.5, z: -40 });
        boxBehind(g4, 3, "رهيبة", l48, 19.85);

        // scene 5: league logos around the phone (inside title-safe)
        line(g4, 3, [["كل", "w"], ["الدوريات", "b"], ["والبطولات", "b"]], 540, 330, 72, 20.92, 0.15, { tag: "م5", out: 23.2, z: -60 });
        line(g4, 3, [["العالمية", "b"], ["يمك", "r"]], 540, 450, 92, 21.5, 0.18, { tag: "م5", out: 23.22, cue: false, z: -60 });
        var TL = [["ucl", "دوري الأبطال", 235, 760, -150, 18], ["uel", "الدوري الأوروبي", 845, 870, -250, -16], ["laliga", "لاليغا", 225, 1250, -80, -12], ["seriea", "الدوري الإيطالي", 855, 1320, -180, 14], ["ligue1", "الدوري الفرنسي", 330, 1430, -320, 10]];
        var tilePts = [];
        for (var ti = 0; ti < TL.length; ti++) {
            var td = TL[ti];
            if (!A[td[0]]) continue;
            var T = imageLayer(g4, A[td[0]], "م5 أيقونة - " + td[1], true);
            var tsc = 190 / 512 * 100, tt = 21.25 + ti * 0.22;
            var tPos = P(3, td[2], td[3], td[4]);
            tilePts.push([td[2], td[3]]);
            key(tr(T, "ADBE Scale"), tt, [0, 0, 100], 33, 25); key(tr(T, "ADBE Scale"), tt + 0.38, [tsc * 1.05, tsc * 1.05, 100], 100, 40); key(tr(T, "ADBE Scale"), tt + 0.6, [tsc, tsc, 100], 100, 33);
            anim(tr(T, "ADBE Rotate Z"), tt, td[5], tt + 0.6, 0, 25, 100);
            anim(tr(T, "ADBE Rotate Y"), tt, 40, tt + 0.6, 0, 25, 100);
            anim(tr(T, "ADBE Position"), tt, tPos, 23.3, [tPos[0] + ((ti % 2) ? -20 : 20), tPos[1] - 30, tPos[2]], 20, 20);
            anim(tr(T, "ADBE Opacity"), 23.25, 100, 23.55, 0, 40, 70);
            dropShadow(T, 70, 20, 50);
            T.inPoint = tt - 0.05; T.outPoint = 23.6;
            cue(tt, ["paper_move.wav", "paper_shift.wav", "paper_turn.wav", "paper_turn2.wav", "paper_move.wav"][ti], -9);
        }
        if (tilePts.length > 2) {
            var lk = thread(g4, 3, "يربط البطولات", tilePts, null, null, 21.35, 23.05, { z: -190, w: 5, o: 33, i: 100 });
            lk.outPoint = 23.6; anim(tr(lk, "ADBE Opacity"), 23.2, 100, 23.5, 0, 40, 70);
        }
        cue(20.9, "whoosh_simple.mp3", -11);

        // scene 6: the stadium plays on the phone screen; the camera only zooms in on the phone (no jump)
        var stad = imageLayer(g4, A.stadium, "م6 الملعب على شاشة الموبايل", true);
        stad.setParentWithJump(ph);
        var stsc = 1004 / 1834 * 100 * 1.02;
        tr(stad, "ADBE Scale").setValue([stsc, stsc, 100]);
        tr(stad, "ADBE Position").setValue([736, 646, -8]);
        var smk = stad.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); smk.name = "قناع شاشة الموبايل";
        var mw = 463 / (stsc / 100), mh = 1004 / (stsc / 100), mcx = 736, mcy = 917, rr = 70 / (stsc / 100);
        var mx0 = mcx - mw / 2, mx1 = mcx + mw / 2, my0 = mcy - mh / 2, my1 = mcy + mh / 2, kq = rr * 0.55;
        var msh = new Shape();
        msh.vertices = [[mx0 + rr, my0], [mx1 - rr, my0], [mx1, my0 + rr], [mx1, my1 - rr], [mx1 - rr, my1], [mx0 + rr, my1], [mx0, my1 - rr], [mx0, my0 + rr]];
        msh.inTangents = [[-kq, 0], [0, 0], [0, -kq], [0, 0], [kq, 0], [0, 0], [0, kq], [0, 0]];
        msh.outTangents = [[0, 0], [kq, 0], [0, 0], [0, kq], [0, 0], [-kq, 0], [0, 0], [0, -kq]];
        msh.closed = true;
        smk.property("ADBE Mask Shape").setValue(msh);
        anim(tr(stad, "ADBE Opacity"), 23.3, 0, 23.6, 100, 33, 80);
        anim(tr(stad, "ADBE Scale"), 23.6, [stsc, stsc, 100], 28.0, [stsc * 1.06, stsc * 1.06, 100], 20, 20);
        stad.inPoint = 23.28; stad.outPoint = 29.8;
        cue(23.35, "whoosh_cine.mp3", -12); cue(27.4, "whoosh_velocity.mp3", -9);
        anim(tr(glow4, "ADBE Opacity"), 23.2, 50, 23.6, 0, 40, 70);

        var vig6 = comp.layers.addSolid([0, 0, 0], "م6 تغميق تحت النص", W, 700, 1, DUR); vig6.source.parentFolder = folder; reg(5, vig6);
        tr(vig6, "ADBE Position").setValue([540, 1420]);
        var vm = vig6.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
        var vsh = new Shape(); vsh.vertices = [[0, 120], [1080, 120], [1080, 700], [0, 700]]; vsh.closed = true;
        vm.property("ADBE Mask Shape").setValue(vsh); vm.property("ADBE Mask Feather").setValue([0, 220]);
        anim(tr(vig6, "ADBE Opacity"), 23.4, 0, 23.9, 60, 33, 90); anim(tr(vig6, "ADBE Opacity"), 27.3, 60, 27.7, 0, 40, 70);
        vig6.inPoint = 23.3; vig6.outPoint = 27.8;
        var pitch = shapeLayer(5, "م6 الخيط يرسم دائرة الملعب", false);
        var pcv = group(pitch, "الدائرة"); var pce = pcv.addProperty("ADBE Vector Shape - Ellipse"); pce.property("ADBE Vector Ellipse Size").setValue([460, 460]); stroke(pcv, C_RED, 7);
        var pct = trim(pcv); pct.property("ADBE Vector Trim Offset").setValue(-90); anim(pct.property("ADBE Vector Trim End"), 23.7, 0, 24.5, 100, 25, 90);
        var pgl = fx(pitch, "ADBE Glo2"); try { pgl.property("ADBE Glo2-0003").setValue(18); } catch (e) {}
        tr(pitch, "ADBE Position").setValue([540, 900]);
        anim(tr(pitch, "ADBE Opacity"), 25.0, 100, 25.5, 0, 40, 70);
        pitch.inPoint = 23.65; pitch.outPoint = 25.6;
        line(5, -1, [["والملعب", "b"], ["تحسّه", "w"], ["صار", "w"]], 540, 1300, 70, 23.37, 0.15, { tag: "م6", out: 25.45 });
        line(5, -1, [["گبال", "b"], ["عيونك!", "r"]], 540, 1440, 132, 24.35, 0.22, { tag: "م6", out: 25.5, cue: false });
        line(5, -1, [["لا", "w"], ["تفوت", "b"], ["ولا", "w"], ["لحظة", "b"]], 540, 1300, 76, 25.7, 0.13, { tag: "م6", out: 27.3 });
        line(5, -1, [["حماس", "r"]], 540, 1450, 140, 26.45, 0.1, { tag: "م6", out: 27.32, cue: false });
        line(5, -1, [["وحوّل", "b"], ["شاشتك", "b"]], 540, 330, 76, 27.5, 0.18, { tag: "م6", out: 29.25 });
        var l66 = line(5, -1, [["لأقوى", "w"], ["ملعب", "b"]], 540, 470, 112, 28.0, 0.2, { tag: "م6", out: 29.27, cue: false });
        boxBehind(5, -1, "ملعب", l66, 28.3);

        // ================= END CARD (29.2 - 32.5): logo + CTA =================
        var circ = shapeLayer(6, "النهاية - دائرة سودة تكبر", false);
        var crv = group(circ); crv.addProperty("ADBE Vector Shape - Ellipse"); fill(crv, C_BG); stroke(crv, C_RED, 6);
        var creS = circ.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size");
        key(creS, 29.22, [0, 0], 33, 32); key(creS, 29.7, [2600, 2600], 100, 33);
        tr(circ, "ADBE Position").setValue([540, 900]);
        circ.inPoint = 29.2;
        cue(29.2, "whoosh_end.mp3", -14);
        var ORB = [[A.glowR, 0], [A.glowO, 2.1], [A.glowP, 4.2]];
        for (var ob = 0; ob < 3; ob++) {
            if (!ORB[ob][0]) continue;
            var O = imageLayer(6, ORB[ob][0], "النهاية - كرة ضوء " + (ob + 1), false); O.motionBlur = false;
            var a0 = ORB[ob][1], R0 = 150, op = tr(O, "ADBE Position");
            for (var st4 = 0; st4 <= 4; st4++) {
                var tt4 = 29.35 + st4 * 0.15, ang = a0 + st4 * 0.9, rad = R0 * (1 - st4 * 0.22);
                key(op, tt4, [540 + Math.cos(ang) * rad, 840 + Math.sin(ang) * rad], 40, 40);
            }
            anim(tr(O, "ADBE Scale"), 29.35, [30, 30], 29.95, [80, 80], 30, 70);
            key(tr(O, "ADBE Opacity"), 29.35, 0, 33, 33); key(tr(O, "ADBE Opacity"), 29.5, 100, 33, 33); key(tr(O, "ADBE Opacity"), 29.95, 100, 33, 33); key(tr(O, "ADBE Opacity"), 30.15, 0, 60, 33);
            O.inPoint = 29.33; O.outPoint = 30.2;
        }
        var elogo = imageLayer(6, A.logo, "النهاية - لوغو Max TV Pro", false); elogo.blendingMode = BlendingMode.SCREEN; elogo.motionBlur = false;
        tr(elogo, "ADBE Position").setValue([540, 840]);
        key(tr(elogo, "ADBE Scale"), 29.95, [0, 0], 33, 10); key(tr(elogo, "ADBE Scale"), 30.25, [86, 86], 60, 40); key(tr(elogo, "ADBE Scale"), 30.4, [80, 80], 100, 33);
        anim(tr(elogo, "ADBE Scale"), 30.4, [80, 80], DUR, [84, 84], 20, 20);
        elogo.inPoint = 29.93;
        cue(29.9, "shutter_pre.wav", -4);
        var ering = shapeLayer(6, "النهاية - الخيط يلف اللوغو", false);
        var erv = group(ering); var ere = erv.addProperty("ADBE Vector Shape - Ellipse"); ere.property("ADBE Vector Ellipse Size").setValue([640, 640]); stroke(erv, C_RED, 7);
        var ert = trim(erv); ert.property("ADBE Vector Trim Offset").setValue(-90); anim(ert.property("ADBE Vector Trim End"), 30.1, 0, 30.8, 100, 25, 90);
        var egl = fx(ering, "ADBE Glo2"); try { egl.property("ADBE Glo2-0003").setValue(20); } catch (e) {}
        tr(ering, "ADBE Position").setValue([540, 840]); ering.inPoint = 30.05;
        line(6, -1, [["Pro", "w"], ["TV", "w"], ["Max", "w"]], 540, 1220, 50, 30.3, 0.08, { tag: "النهاية", cue: false });
        // CTA button: the red line draws the button, it fills, the words arrive
        var ctaTxt = newText("راسلنا للاشتراك", F_BOLD, 64, C_W, false); ctaTxt.name = "النهاية - زر راسلنا للاشتراك (النص)";
        var ctr = ctaTxt.sourceRectAtTime(0, false);
        var bw = ctr.width + 130, bh = 124;
        ctaTxt.remove();
        var btn = shapeLayer(6, "النهاية - زر راسلنا للاشتراك", false);
        var bv1 = group(btn, "التعبئة"); rect(bv1, bw, bh, 62); fill(bv1, C_RED);
        var bv2 = group(btn, "الخط اللي يرسم الزر"); rect(bv2, bw, bh, 62); stroke(bv2, C_RED, 6);
        var bt = trim(bv2); anim(bt.property("ADBE Vector Trim End"), 30.5, 0, 31.15, 100, 25, 90);
        var bfo = btn.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Opacity");
        anim(bfo, 31.0, 0, 31.3, 100, 33, 80);
        var bglw = fx(btn, "ADBE Glo2"); try { bglw.property("ADBE Glo2-0003").setValue(22); bglw.property("ADBE Glo2-0004").setValue(0.6); } catch (e) {}
        tr(btn, "ADBE Position").setValue([540, 1370]);
        key(tr(btn, "ADBE Scale"), 31.6, [100, 100], 40, 40); key(tr(btn, "ADBE Scale"), 31.85, [104, 104], 40, 40); key(tr(btn, "ADBE Scale"), 32.1, [100, 100], 40, 40);
        btn.inPoint = 30.45;
        line(6, -1, [["راسلنا", "b"], ["للاشتراك", "b"]], 540, 1370, 64, 30.75, 0.2, { tag: "النهاية - زر", cue: false });
        cueHL(30.5); cueType(30.75); cue(31.0, "shutter_1.wav", -9);

        // ---------------- group trims ----------------
        var GIN = [0, 6.0, 9.5, 13.3, 0, 23.3, 29.2], GOUT = [8.2, 11.6, 15.4, 29.8, 7.0, 29.3, DUR];
        for (var gi = 0; gi < GL.length; gi++) for (var li = 0; li < GL[gi].length; li++) {
            var L = GL[gi][li];
            if (L.inPoint < GIN[gi]) L.inPoint = GIN[gi];
            if (L.outPoint > GOUT[gi]) L.outPoint = GOUT[gi];
        }

        // ---------------- one precomp per group (3D ones keep the main camera via Collapse Transformations) ----------------
        for (var pc = 0; pc < GL.length; pc++) {
            var idx = [];
            for (var lj = 0; lj < GL[pc].length; lj++) idx.push(GL[pc][lj].index);
            idx.sort(function (a, b) { return a - b; });
            if (!idx.length) continue;
            var nc = comp.layers.precompose(idx, GN[pc], true);
            nc.parentFolder = folder;
            var PL = null;
            for (var lk2 = 1; lk2 <= comp.numLayers; lk2++) if (comp.layer(lk2).source === nc) { PL = comp.layer(lk2); break; }
            if (PL) {
                if (G3D[pc]) { PL.collapseTransformation = true; PL.threeDLayer = true; tr(PL, "ADBE Anchor Point").setValue([W / 2, H / 2, 0]); tr(PL, "ADBE Position").setValue([W / 2, H / 2, 0]); }
                PL.inPoint = GIN[pc]; PL.outPoint = GOUT[pc];
                PL.label = GLABEL[pc];
                if (!G3D[pc]) PL.moveToBeginning();   // 2D captions / end card always on top
            }
        }


        // ---------------- 2D finishing: vignette ----------------
        var vg = comp.layers.addSolid([0, 0, 0], "فينيت", W, H, 1, DUR); vg.source.parentFolder = folder;
        var m = vg.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
        var ms = new Shape(); ms.vertices = [[540, -160], [1300, 960], [540, 2080], [-220, 960]];
        ms.inTangents = [[-420, 0], [0, -620], [420, 0], [0, 620]]; ms.outTangents = [[420, 0], [0, 620], [-420, 0], [0, -620]]; ms.closed = true;
        m.property("ADBE Mask Shape").setValue(ms); m.inverted = true; m.property("ADBE Mask Feather").setValue([560, 560]);
        tr(vg, "ADBE Opacity").setValue(55);

        // ---------------- sound: voice + SFX (editable layers, Audio Levels in dB) ----------------
        var vo = importFile(ROOT + "/audio/voice.mp3");
        if (vo) { vo.parentFolder = folder; var vl = comp.layers.add(vo); vl.name = "الصوت - الفويس"; vl.startTime = 0; vl.label = 11; }
        cue(0.0, "whoosh_simple.mp3", -11); cue(3.2, "whoosh_velocity.mp3", -8); cue(3.3, "shutter_1.wav", -6);
        cue(6.3, "whoosh_simple.mp3", -9);
        var sfxFolder = app.project.items.addFolder("SFX"); sfxFolder.parentFolder = folder;
        var cache = {};
        CUES.sort(function (a, b) { return a[0] - b[0]; });
        for (var c = 0; c < CUES.length; c++) {
            var cu = CUES[c], fname = cu[1];
            if (!cache[fname]) { var si2 = importFile(SFXDIR + "/" + fname); if (!si2) continue; si2.parentFolder = sfxFolder; cache[fname] = si2; }
            var AL = comp.layers.add(cache[fname]);
            AL.name = "SFX " + fname.replace(/\.(wav|mp3)$/, "") + " @" + cu[0].toFixed(2);
            AL.startTime = Math.max(0, cu[0]) - cu[3];
            AL.inPoint = Math.max(0, cu[0]);
            if (cu[4] > 0) AL.outPoint = cu[0] + cu[4];
            try { AL.property("ADBE Audio Group").property("ADBE Audio Levels").setValue([cu[2], cu[2]]); } catch (e) { log("lvl " + e); }
            AL.label = 14;
            AL.moveToEnd();
        }
        log("cues: " + CUES.length);
        cam.moveToBeginning(); shake.moveToBeginning(); push.moveToBeginning(); travel.moveToBeginning();
        bg.moveToEnd();
        comp.openInViewer();
        log("done: " + comp.numLayers + " layers");

        var cueFile = new File(ROOT + "/sfx_cues_v2.txt"); cueFile.encoding = "UTF-8"; cueFile.open("w");
        for (var c2 = 0; c2 < CUES.length; c2++) cueFile.writeln(CUES[c2].join("\t"));
        cueFile.close();

        // ---------------- check stills (half resolution), project is NOT saved ----------------
        var dir = new Folder(ROOT + "/stills_v2"); if (!dir.exists) dir.create();
        var TS = [0.5, 1.4, 2.6, 3.2, 3.7, 4.8, 6.2, 6.9, 7.6, 8.3, 8.9, 9.5, 10.4, 11.3, 12.1, 12.9, 13.5, 14.1, 14.6, 15.1, 15.6, 16.4, 17.5, 18.3, 19.1, 19.9, 21.9, 22.8, 23.8, 24.6, 25.8, 27.0, 28.0, 28.8, 29.6, 30.4, 31.0, 31.6, 32.3];
        for (var sI = 0; sI < TS.length; sI++) {
            var nn = ("0" + sI).slice(-2);
            try { comp.saveFrameToPng(TS[sI], new File(dir.fsName + "/s" + nn + "_" + TS[sI].toFixed(1) + ".png")); } catch (e) { log("still " + e); }
        }
    } catch (err) {
        log("ERROR line " + err.line + ": " + err.toString());
    }
    app.endUndoGroup();
    var lf = new File(ROOT + "/build_log_v2.txt"); lf.encoding = "UTF-8"; lf.open("w"); lf.write(LOG.join("\n")); lf.close();
})();
