"""Music bed + SFX for vt-weekly-challenge, synthesized (no third-party audio).

Static Precision style: trap beat at 136 BPM in E minor, sidechained under the VO by mix.sh.
SFX: notification ping on card entries, ticks on counters, a chime on each check, no whooshes.
Writes audio/music.wav and audio/sfx.wav (44.1 kHz stereo).
"""
import json
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
TM = json.load(open("timing.json"))
OFF, DUR, C = TM["vo_offset"], TM["duration"], TM["cues"]
N = int(SR * DUR)
rng = np.random.default_rng(11)

def v(k): return C[k] + OFF
def lp(x, f): return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)
def hp(x, f): return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def place(buf, sig, at):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += sig[: j - i]
def tt(d): return np.arange(int(d * SR)) / SR

beat = 60 / 136; bar = 4 * beat
music = np.zeros(N)
# pad: Em - C - G - D, one chord per bar
chords = [[52, 55, 59, 64], [48, 52, 55, 60], [43, 47, 50, 55], [50, 54, 57, 62]]
k, x = 0, 0.0
while x < DUR:
    t = tt(bar); ch = chords[k % 4]
    pad = sum(np.sin(2*np.pi*hz(m)*t) + 0.35*np.sin(2*np.pi*hz(m)*1.004*t) for m in ch)
    e = np.minimum(1, t/0.3) * np.minimum(1, (bar - t)/0.3)
    place(music, lp(pad, 1800) * e * 0.035, x)
    k += 1; x += bar
# drums
kt = tt(0.45); kick = np.sin(2*np.pi*(45 + 90*np.exp(-kt*28))*kt) * np.exp(-kt*7) * 0.55
st = tt(0.2); snare = (hp(rng.standard_normal(len(st)), 1500)*0.25 + np.sin(2*np.pi*190*st)*0.2) * np.exp(-st*22)
ht = tt(0.04); hat = hp(rng.standard_normal(len(ht)), 7000) * np.exp(-ht*120) * 0.12
b8t = tt(beat*1.5); bass808 = np.sin(2*np.pi*hz(28)*b8t) * np.exp(-b8t*1.6) * 0.35
step = beat/4; i = 0; x = 0.0
roots = [28, 24, 31, 26]
while x < DUR:
    s16 = i % 16
    if x > 2.0:  # drums join after the opening line lands
        if s16 in (0, 10): place(music, kick, x)
        if s16 in (0, 10):
            r = roots[(i // 16) % 4]; t8 = tt(beat*1.4)
            place(music, np.tanh(2*np.sin(2*np.pi*hz(r)*t8))*np.exp(-t8*1.5)*0.22, x)
        if s16 in (4, 12): place(music, snare, x)
        if s16 % 2 == 0 or (s16 in (13, 15) and (i//16) % 2): place(music, hat, x)
    i += 1; x += step
g = np.ones(N); fi = int(0.6*SR); g[:fi] = np.linspace(0, 1, fi)
fo = int(2.5*SR); g[-fo:] *= np.linspace(1, 0, fo)
music *= g

sfx = np.zeros(N)
def ping(at, f=1320, amp=0.10):
    t = tt(0.5); place(sfx, (np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*f*1.5*t)) * np.exp(-t*9) * amp, at)
def tick(at, amp=0.05):
    t = tt(0.025); place(sfx, hp(rng.standard_normal(len(t)), 3000) * np.exp(-t*300) * amp, at)
def chime(at):
    for d, f in ((0, 1568), (0.07, 2093)): ping(at + d, f, 0.08)
for key in ("s1_card", "s2_r1", "s3_t", "s5_t"): ping(v(key) + 0.2)
for j in range(12): tick(v("s1_count") + j * (C["s1_count_end"] - C["s1_count"]) / 12)
for key in ("s2_c1", "s2_c2"): chime(v(key))
for key in ("s3_p1", "s3_p2", "s3_p5"): tick(v(key), 0.08)
for j in range(17): tick(v("s4_meter") + j * (C["s4_meter_end"] - C["s4_meter"]) / 17, 0.04)
chime(v("s4_tier"))
ping(v("s5_cta"), 990, 0.12)

def write(name, mono):
    st = np.stack([mono, mono], 1); pk = np.abs(st).max()
    if pk > 0.9: st = st / pk * 0.9
    wavfile.write(name, SR, (st * 32767).astype(np.int16))
write("audio/music.wav", music); write("audio/sfx.wav", sfx); print("ok", DUR)
