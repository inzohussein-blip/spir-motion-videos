"""Music bed + SFX for chf-shock-2015, synthesized (no third-party audio).

Dark editorial bed in D minor, 70 BPM: pad + sub pulse + soft clock tick.
Drops out on "شالوا الحد" with a low hit, returns calmer for the lesson.
Writes audio/music.wav and audio/sfx.wav (44.1 kHz stereo); mix.sh combines them with the VO.
"""
import json
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
TM = json.load(open("timing.json"))
OFF, DUR, C = TM["vo_offset"], TM["duration"], TM["cues"]
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)

def v(key):  # cue -> video time
    return C[key] + OFF

def lp(x, f):
    return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)

def hp(x, f):
    return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x)

def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)

def env(a, d, length):
    n = int(length * SR); e = np.ones(n)
    na, nd = int(a * SR), int(d * SR)
    e[:na] = np.linspace(0, 1, na) if na else 1
    if nd: e[-nd:] *= np.linspace(1, 0, nd)
    return e

def place(buf, sig, at):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if i < len(buf): buf[i:j] += sig[: j - i]

def hz(m):
    return 440 * 2 ** ((m - 69) / 12)

# ---------------- music ----------------
music = np.zeros(N)
bar = 4 * 60 / 70                                  # one bar at 70 BPM
chords = [[50, 53, 57, 62], [46, 50, 53, 58], [41, 45, 48, 53], [48, 52, 55, 60]]  # Dm Bb F C
drop_at, back_at = v("s4_break"), v("s5_l1") + 0.2
k = 0; start = 0.0
while start < DUR:
    ch = chords[k % 4]; length = bar
    n = int(length * SR); tt = np.arange(n) / SR
    pad = sum(np.sin(2 * np.pi * hz(m) * tt + 0.3 * np.sin(2 * np.pi * 0.2 * tt)) +
              0.4 * np.sin(2 * np.pi * hz(m) * 1.003 * tt) for m in ch)
    pad = lp(pad, 1400) * env(0.6, 0.6, length) * 0.06
    place(music, pad, start)
    sub = np.sin(2 * np.pi * hz(ch[0] - 12) * tt) * env(0.3, 0.5, length) * 0.10
    place(music, sub, start)
    start += length; k += 1

beat = 60 / 70
pulse_len = 0.35; pt = np.arange(int(pulse_len * SR)) / SR
pulse = np.sin(2 * np.pi * 55 * pt * (1 - 0.3 * pt)) * np.exp(-pt * 9) * 0.22
tick = hp(rng.standard_normal(int(0.02 * SR)), 3000) * np.exp(-np.arange(int(0.02 * SR)) / SR * 300) * 0.05
x = 0.0
while x < DUR:
    tension = 1.0 if x < drop_at else (0.0 if x < back_at else 0.55)
    if x > 4.5 and tension:                         # pulse joins after the opening line
        place(music, pulse * tension, x)
    if x < drop_at:
        place(music, tick, x + beat / 2)
    x += beat

# gap: music ducks to near silence from the break to the next scene
gain = np.ones(N)
a, b = int(drop_at * SR), int(back_at * SR)
gain[a:b] = 0.15
gain[b:b + int(0.8 * SR)] = np.linspace(0.15, 1, int(0.8 * SR))[: len(gain[b:b + int(0.8 * SR)])]
fade_in = int(1.2 * SR); gain[:fade_in] *= np.linspace(0, 1, fade_in)
fade_out = int(2.0 * SR); gain[-fade_out:] *= np.linspace(1, 0, fade_out)
music *= gain

# ---------------- SFX ----------------
sfx = np.zeros(N)
# low hit on "شالوا الحد"
ht = np.arange(int(1.6 * SR)) / SR
hit = (np.sin(2 * np.pi * 42 * ht) * np.exp(-ht * 2.6) * 0.55 +
       lp(rng.standard_normal(len(ht)), 300) * np.exp(-ht * 6) * 0.25)
place(sfx, hit, drop_at)
# paper slide for the clipping
pl = 0.45; pn = bp(rng.standard_normal(int(pl * SR)), 900, 5000) * env(0.05, 0.3, pl) * 0.10
place(sfx, pn, v("s3_paper"))
# highlighter swipe
hl = 0.5; hn = bp(rng.standard_normal(int(hl * SR)), 2500, 7000) * env(0.03, 0.15, hl) * 0.05
place(sfx, hn, v("s3_hl"))
# typing clicks for the yellow tags
def clicks(at, count, gap=0.065):
    for i in range(count):
        c = hp(rng.standard_normal(int(0.012 * SR)), 2500) * np.exp(-np.arange(int(0.012 * SR)) / SR * 500) * 0.12
        place(sfx, c, at + i * gap + rng.uniform(0, 0.015))
clicks(v("s2_tag") + 0.25, 12)
clicks(v("s7_tag") + 0.25, 8)
# rain bed for the umbrella scene
r0, r1 = v("s6_l1") - 0.1, C["s7_l1"] + OFF
rl = r1 - r0; rain = bp(rng.standard_normal(int(rl * SR)), 1500, 9000) * env(0.4, 0.4, rl) * 0.035
place(sfx, rain, r0)
# soft count ticks on $225M
for i in range(10):
    c = np.sin(2 * np.pi * 1800 * np.arange(int(0.03 * SR)) / SR) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120) * 0.03
    place(sfx, c, v("s7_num") + i * 0.08)

def write(name, mono):
    st = np.stack([mono, mono], 1)
    st = st / max(1e-9, np.abs(st).max()) * 0.9 if np.abs(st).max() > 0.9 else st
    wavfile.write(name, SR, (st * 32767).astype(np.int16))

write("audio/music.wav", music)
write("audio/sfx.wav", sfx)
print("ok", DUR, "s")
