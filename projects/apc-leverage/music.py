"""Music bed + SFX for apc-leverage, synthesized (no third-party audio).

Light, clean tech-pop bed at 112 BPM (A minor -> F -> C -> G): soft pluck arpeggio, round kick,
claps, shaker. Drops to pad + heartbeat under the danger beat ("بس انتبه" -> the reset), full beat again after.
SFX, no whooshes (Hussein's rule): plank thud, coin clinks, label pops, the slam impact and
scattering coins, the fulcrum slide, the stop-loss catch, a click on the CTA. Writes audio/music.wav, audio/sfx.wav.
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
prob0, prob1 = v("s4_warn"), v("s6_reset") + 0.3   # danger: pad only, darker
i, x = 0, 0.0
while x < DUR:
    bar = i // 16; ch = chords[bar % 4]; s16 = i % 16
    full = x >= prob1 or x < prob0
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
def pop(at, f=900, amp=0.1):
    t = tt(0.12); place(sfx, np.sin(2*np.pi*f*t*(1+2*np.exp(-t*60))) * np.exp(-t*35) * amp, at)
def clink(at, f=2400, amp=0.07):
    t = tt(0.25); place(sfx, (np.sin(2*np.pi*f*t) + 0.6*np.sin(2*np.pi*f*2.76*t) + 0.3*np.sin(2*np.pi*f*5.4*t)) * np.exp(-t*22) * amp, at)
def thud(at, amp=0.4):
    t = tt(0.6); place(sfx, (np.sin(2*np.pi*(55+60*np.exp(-t*25))*t) * 0.8 + lp(rng.standard_normal(len(t)), 500) * 0.3) * np.exp(-t*9) * amp, at)
def air(at, d=0.8, amp=0.05):
    t = tt(d); place(sfx, lp(rng.standard_normal(len(t)), 700) * np.sin(np.pi*np.minimum(1, t/d)) * amp, at)
thud(v("s1_title") + 0.2, 0.2)                                   # fulcrum rises
thud(v("s1_lever") + 0.45, 0.35)                                  # plank lands
for i in range(5): clink(v("s2_coin") + i*0.07 + 0.42, 2300 + i*90, 0.06)
air(v("s2_lift") - 0.1, 0.8, 0.04)
for k in ("s3_coinlbl", "s3_blocklbl"): pop(v(k), 1000, 0.09)
pop(v("s3_tag"), 760, 0.06)
slam = v("s5_against") + 0.22
thud(slam, 0.55)
for i in range(5): clink(slam + 0.1 + i*0.05, 2000 + i*150, 0.05)
for i in range(5): clink(v("s6_reset") + 0.35 + i*0.07 + 0.42, 2300 + i*90, 0.06)
air(v("s6_lev"), 1.0, 0.05)
pop(v("s6_sl"), 640, 0.1)
thud(v("s6_sl") + 0.5 + 0.42, 0.25)                              # the shelf catches the block
t = tt(0.08); place(sfx, hp(rng.standard_normal(len(t)), 2000) * np.exp(-t*90) * 0.15, v("s7_cta") + 0.1)
def write(name, mono):
    st = np.stack([mono, mono], 1); pk = np.abs(st).max()
    if pk > 0.9: st = st / pk * 0.9
    wavfile.write(name, SR, (st * 32767).astype(np.int16))
write("audio/music.wav", music); write("audio/sfx.wav", sfx); print("ok", DUR)
