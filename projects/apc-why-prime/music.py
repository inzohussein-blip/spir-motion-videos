"""Music bed + SFX for apc-why-prime, synthesized (no third-party audio).

Light, clean tech-pop bed at 112 BPM (A minor -> F -> C -> G): soft pluck arpeggio, round kick,
claps, shaker. Drops to pad only under the problem scene, full beat from "الحل".
SFX per the promo-reel-ae sound map, minus whooshes (Hussein's rule): paper/pop on labels,
a highlighter swipe on the key box, stamps on the X marks, ticks on the chart, a soft impact on
the brand punch, a riser into the end card, a click on the CTA. Writes audio/music.wav, audio/sfx.wav.
"""
import json
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
TM = json.load(open("timing.json"))
OFF, DUR, C = TM["vo_offset"], TM["duration"], TM["cues"]
N = int(SR * DUR); rng = np.random.default_rng(5)
def v(k): return C[k] + OFF
def lp(x, f): return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)
def hp(x, f): return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
def place(buf, sig, at):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += sig[: j - i]

beat = 60 / 112; step = beat / 4
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
music = np.zeros(N)
sol = v("s3_panel")                       # full beat from "الحل"
prob0, prob1 = v("s2_t"), sol             # problem scene: pad only, darker
i, x = 0, 0.0
while x < DUR:
    bar = i // 16; ch = chords[bar % 4]; s16 = i % 16
    full = x >= sol or x < prob0
    # pluck arpeggio
    if full and s16 % 2 == 0:
        m = ch[(s16 // 2) % 3] + 12; t = tt(0.3)
        pl = (np.sin(2*np.pi*hz(m)*t) + 0.3*np.sin(4*np.pi*hz(m)*t)) * np.exp(-t*14) * 0.06
        place(music, pl, x)
    # pad, once per bar
    if s16 == 0:
        t = tt(beat*4); e = np.minimum(1, t/0.4) * np.minimum(1, (beat*4 - t)/0.4)
        pad = sum(np.sin(2*np.pi*hz(m)*t) + 0.3*np.sin(2*np.pi*hz(m)*1.005*t) for m in ch)
        place(music, lp(pad, 1500 if full else 700) * e * (0.03 if full else 0.045), x)
    if x > 0.9 and full:
        if s16 in (0, 8) or (s16 == 10 and bar % 2):     # kick
            t = tt(0.35); place(music, np.sin(2*np.pi*(50+80*np.exp(-t*30))*t) * np.exp(-t*9) * 0.45, x)
        if s16 in (4, 12):                                # clap
            t = tt(0.18); place(music, bp(rng.standard_normal(len(t)), 900, 4000) * np.exp(-t*25) * 0.22, x)
        if s16 % 2 == 1:                                  # shaker
            t = tt(0.05); place(music, hp(rng.standard_normal(len(t)), 6000) * np.exp(-t*80) * 0.05, x)
        if s16 in (0, 6, 8, 14):                          # bass
            t = tt(step*1.8); place(music, np.sin(2*np.pi*hz(ch[0]-24)*t) * np.exp(-t*4) * 0.22, x)
    if not full and s16 in (0, 8):                        # heartbeat under the problems
        t = tt(0.3); place(music, np.sin(2*np.pi*48*t) * np.exp(-t*12) * 0.3, x)
    i += 1; x += step
g = np.ones(N); a = int(0.4*SR); g[:a] = np.linspace(0, 1, a)
b = int(2.0*SR); g[-b:] *= np.linspace(1, 0, b); music *= g

sfx = np.zeros(N)
def pop(at, f=900, amp=0.12):
    t = tt(0.12); place(sfx, np.sin(2*np.pi*f*t*(1+2*np.exp(-t*60))) * np.exp(-t*35) * amp, at)
def paper(at, amp=0.08):
    t = tt(0.35); place(sfx, bp(rng.standard_normal(len(t)), 1200, 6000) * np.minimum(1, t/0.04) * np.exp(-t*9) * amp, at)
def tick(at, amp=0.05):
    t = tt(0.02); place(sfx, hp(rng.standard_normal(len(t)), 3000) * np.exp(-t*300) * amp, at)
def stamp(at):
    t = tt(0.25); place(sfx, (np.sin(2*np.pi*110*t)*0.5 + lp(rng.standard_normal(len(t)), 900)*0.4) * np.exp(-t*22) * 0.35, at)
paper(C["s1_w"][0] + OFF)
for j, at in enumerate(C["s1_screens"]): pop(at + OFF, 700 + j*60, 0.07)
for j in range(6): tick(v("s1_nums") + j*0.09, 0.04)
t = tt(0.45); place(sfx, bp(rng.standard_normal(len(t)), 2500, 7000) * np.minimum(1, t/0.03) * np.exp(-t*6) * 0.06, v("s1_key"))  # highlighter
for k in ("s2_a", "s2_b", "s2_c"): paper(v(k) - 0.1)
for k in ("s2_ax", "s2_bx", "s2_cx"): stamp(v(k))
for j in range(3):                                       # strings snap
    t = tt(0.06); place(sfx, hp(rng.standard_normal(len(t)), 2500) * np.exp(-t*120) * 0.12, v("s2_cut") + j*0.08)
pop(v("s3_panel"), 520, 0.14)
t = tt(1.2); place(sfx, np.sin(2*np.pi*42*t) * np.exp(-t*3.5) * 0.5 + lp(rng.standard_normal(len(t)), 400) * np.exp(-t*8) * 0.15, v("s3_prime"))  # soft impact
for j in range(14): tick(C["s4_h"][0] + OFF + 0.45 + j*0.1, 0.035)
pop(v("s4_pc"), 640, 0.08)
t = tt(0.9); place(sfx, lp(rng.standard_normal(len(t)), 600) * np.sin(np.pi*np.minimum(1, t/0.9)) * 0.05, v("s4_push") - 0.1)  # push: soft air, no whoosh
t = tt(0.05); place(sfx, (hp(rng.standard_normal(len(t)), 1500)*0.6 + np.sin(2*np.pi*1800*t)) * np.exp(-t*140) * 0.16, v("s4_exec"))  # click
pop(v("s4_toast"), 1320, 0.1); pop(v("s4_toast") + 0.09, 1760, 0.08)                                                # confirm chime
for k in ("s4_acc", "s4_std", "s4_pro", "s4_ext"): pop(v(k), 1000, 0.09)
t = tt(0.9); place(sfx, lp(rng.standard_normal(len(t)), 600) * np.sin(np.pi*np.minimum(1, t/0.9)) * 0.05, v("s5_push") - 0.1)
t = tt(0.08); place(sfx, hp(rng.standard_normal(len(t)), 2000) * np.exp(-t*90) * 0.15, v("s5_cta") + 0.1)
def write(name, mono):
    st = np.stack([mono, mono], 1); pk = np.abs(st).max()
    if pk > 0.9: st = st / pk * 0.9
    wavfile.write(name, SR, (st * 32767).astype(np.int16))
write("audio/music.wav", music); write("audio/sfx.wav", sfx); print("ok", DUR)
