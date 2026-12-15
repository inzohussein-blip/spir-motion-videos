---
name: promo-reel-ae
description: After Effects promo reel kit in the "Max TV Pro" style (3D camera on nulls, keyframes, kinetic type, accent thread, CTA). Use ONLY when the user explicitly asks for After Effects, a .jsx/AE project, or the Max TV Pro style. Not for this repo's default reels, which follow CLAUDE.md and motion/style-*.md (HTML render(t) pipeline). See REVIEW.md for conflicts with repo rules.
---

# Promo reel in After Effects ("Max TV Pro" style)

Everything is real, editable keyframes on layers plus ONE real 3D camera parented to nulls, so the user can open the project and retime any move by hand. No expressions for motion.

Talk to the user in their language. Ask before writing big new code; reuse `build_template.jsx` and `lib/moves_lib.jsx`.

## Files in this skill
- `build_template.jsx` - the full approved build of the reference ad (helpers, camera rig, scenes, thread, pills, phone, end card, SFX cues, check stills). Start every new ad by copying it and editing ONLY the scene section, the colours, fonts and asset names.
- `lib/moves_lib.jsx` - extra moves (`MV.pressRipple`, `MV.pendulum`, `MV.ballPath`, `MV.fallBounce`, `MV.slideScene`, `MV.iconSpin`, `MV.scatter`, `MV.hop`, `MV.tint`/`tintTo`, `MV.eyeFollow`, `MV.starZoom`, `MV.flash`, `MV.bgSwap`, `MV.explode`). Signatures are in its header comments. Not fully tested yet: if one fails, fix it in the build instead of stopping.
- `tools/palette_check.js` - `node tools/palette_check.js "reel.mp4" <accentHue> <tolerance>` flags seconds where >4% of the picture is an off-palette hue.
- `examples/scene_plan_example.md` - the scene plan of the reference ad (format to copy).

## Work order (do not skip steps)
1. **Inputs from the user:** voice-over (mp3/wav), exact script text, product images/logo, brand colour (if none: use the default palette below). Ask for the exact script text instead of transcribing.
2. **Voice timing:** find phrase times with ffmpeg `silencedetect` (phrases: `-30dB`, `d=0.18`; word gaps: `-26dB`, `d=0.07`). Map the script lines onto them.
3. **Scene plan file** (`خطة المشاهد.md` / `scene_plan.md`): a time table of the voice + one section per scene (what is on screen, camera move, key word, SFX). The user approves it. **Do not open After Effects until the user says go.**
4. **Assets:** cut-outs with transparent backgrounds (never leave a white box), small photos upscaled (lanczos + light unsharp), backgrounds darkened. Put them in `<project>/cutouts/`, voice in `<project>/audio/voice.mp3`, SFX in `<project>/sfx/`.
5. **Build:** copy `build_template.jsx` into the project folder, edit the scenes, run it in AE (File > Scripts > Run Script File, or through an After Effects MCP bridge if the user has one). The script writes a log and check stills (`saveFrameToPng`); look at the stills, make ONE contact sheet, fix, re-run. Aim for 1 build + 1 fix pass.
6. **Small edits later** go in a separate re-runnable edit script that changes the open project (so the user's manual tweaks survive). Disable replaced layers, don't delete them.
7. **Do not render until the user says so.** Then render, and if asked give a Premiere XML with the sound tracks.

## Look
- Dark base, never pure black: `#0D1117` (~60%), cards `#161C26` / `#1F2733` (~30%), text off-white `#F2F4F7`.
- ONE accent colour (~10%): the brand colour, or default electric cyan `#2EE6D6`. The reference ad used red `#FF1D2E` with a red -> orange gradient only on the solution pill and logo. No second accent; shapes, lights, particles and gradients use tints of these colours only. Whole video = 2-3 colours.
- AE colour values (0..1) for the default palette: BG [0.051,0.067,0.090] · L1 [0.086,0.110,0.149] · L2 [0.122,0.153,0.200] · TXT [0.949,0.957,0.969] · ACC [0.180,0.902,0.839]. Replace `C_BG, C_W, C_GREY, C_RED, C_ORANGE, C_PILL` at the top of the template first.
- Soft accent glow behind the hero object, faint halftone-dot plane far behind, soft vignette + light grain. Photos used as backgrounds: Tint 100 + Fast Box Blur ~10 + ~48% opacity.
- **Fonts:** a headline font + a matching secondary font of the SAME style (heavy + light of one family, or two modern Arabic sans). Never pair a geometric sans with a classical naskh. The hook's key word may get its own accent font on a box. Use the font's PostScript name in scripts. Render one still with both fonts before building.

## Structure that works (≈30 s voice, +3 s for the CTA)
hook (text-only kinetic type over a blurred photo, key word in its own font on a box) -> problem 1 (hero object + one info pill) -> problem 2 (hero + 3 hanging labels with ✕) -> solution (accent pill grows to full screen and shrinks to a top label, phone flies in, logo on the phone + ring) -> features (LIVE pill, quality box, feature tiles around the phone joined by the thread) -> immersion (one smooth push until the phone screen fills the frame) -> pull back -> end card (dark circle wipe, glow orbs merge into the logo, ring, CTA button drawn by the accent line, fills, then the words arrive).

## Camera (the core of the style)
- All scenes live in ONE 3D comp, laid out side by side like a map (`CEN` array in the template).
- One camera, parented to a null. **The camera itself never gets keyframes.**
- Chain: `Camera -> null "cam - in-scene zoom" -> null "cam - scene transitions"` (add a 3rd/4th null only when two moves must overlap; 5 max, never one null per element). Each null = one job, two keys per move, usually one axis. Name nulls by what they do.
- Parent with `setParentWithJump`, then set the child's local position.
- Scene-to-scene glide ≈1.6 s, Out 30 / In 100 (quick start, long soft landing), starting just after the last word of the scene. The next scene's elements start animating during the landing.
- Inside scenes: slow push in / pull out; a stronger punch only on 2-3 key words of the whole reel.
- Entering a phone/TV screen = one plain camera push (Out ~40 / In 100, ~2 s) until the screen fills the frame. Never swap pictures mid-zoom (it reads as a cut).
- The outgoing scene blurs gradually while the camera leaves it.

## Overlap and speed graphs
- The next move starts while the previous one is in its slow tail (after 83-95% of its distance), overlap 13-20 frames, so the combined motion never stops.
- Every key has speed 0; shape the curve with influence only (Keyframe Velocity, Ctrl+Shift+K):

| Graph | Out | In | Feel |
|---|---|---|---|
| sharp at end | 100% | 35% | starts gently, lands hard |
| sharp in the middle | 70% | 75% | soft both ends, whip in the middle (transitions) |
| sharp at start strong | 1% | 100% | launched like a hit, glides to rest (element entrances) |
| sharp at start medium | 32% | 100% | quick launch, long calm |
| sharp at end strong | 100% | 1% | slow, then slams (stamps) |

## Text moves
- Arabic: animate per WORD layer, never per letter (letters disconnect).
- Word entry: cut + slide ~120 px + blur 37 -> 0 in ~20 frames, sharp at start strong. Key word in the accent colour or on an accent box revealed with Trim Paths / a mask wipe from the right (RTL).
- The last words of a scene don't vanish: they rise, blur and shrink while the next line is already entering (6-10 frames overlap).
- Labels/pills arrive EARLY (time to read) and settle smoothly (~0.7 s, Out 25 / In 100).
- Changing numbers (prices) step slowly (~0.6 s per step, small bounce) and stop on the real value.
- All text inside title/action safe: x 108-972, y 192-1728, above the bottom 400 px, away from the right 120 px.

## Continuity: the thread
One thin accent line (shape layer, 6-8 px) with a glowing head, drawn with Trim Paths, travels through the whole reel: underlines a word -> wraps behind the hero -> becomes the string a hanging object swings on -> draws the solution pill frame -> links the feature tiles -> draws the CTA button. It is what makes the reel feel like one piece instead of cuts.

## Rules from the review notes (apply to every ad)
- Clean scenes: headline + one hero + one info element + one bottom line, clear gaps. No decorative corner props (dot lines, "+" signs, brackets), no embers/dot swarms/flashes stacked together.
- Calm transitions: camera glide only. No white flash + dots combo.
- The hero object stays until the scene ends and leaves with the camera move; don't fly it out early.
- Big colour panels grow and leave softly (~0.5 s, In 100 + opacity), never pop.
- If a picture can't fill the frame well, open with text only + strong kinetic type (a small photo floating on black looks "far away").
- Always end with a CTA ("راسلنا للاشتراك" / "Order now").

## Sound design
- Voice at 0 dB inside the comp; SFX as audio layers with levels -4 to -14 dB (the template's `cue(time, file, dB)`).
- Whoosh on camera glides, paper/pop on pills and labels, a highlighter swipe on accent boxes, typewriter clicks on counters, a shutter/impact on the logo hit, a soft riser/sparkle into the end card. Vary the files; never the same sound on every event.
- The template expects these file names in `<project>/sfx/` (use your own licensed or free sounds with the same names, or edit the names): `whoosh_simple.mp3, whoosh_velocity.mp3, whoosh_page.mp3, whoosh_cine.mp3, whoosh_epic.mp3, whoosh_end.mp3, paper_move.wav, paper_shift.wav, paper_turn.wav, paper_turn2.wav, shutter_1.wav, shutter_3.wav, shutter_pre.wav, typewriter_fast.wav, highlighter_1..5.wav`.
- Optional: generate missing SFX with ElevenLabs `text_to_sound_effects` (English prompt: what + material + speed + space + length, "no music, no voice").

## Script tips (Arabic dialect ads)
Short lines, problem -> problem -> "الحل" -> features -> CTA. `!` on punch lines, `..` before the brand name for a held beat. Keep dialect spelling consistent (Iraqi ق -> ك: يوكف، وكت).

## Before telling the user it's done
Build ran with no errors in the log, stills look right (contact sheet), camera has no keys of its own, every move is on a named null or the element itself, text inside safe area, CTA present, sound layers in place. Report in the user's language.
