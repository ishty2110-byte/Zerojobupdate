"""Zero Job Update sound: royalty-free background music and sound effects, synthesised here (no licences needed).

  python3 engine/audio.py demo out_dir        writes every SFX + a 30 s sample of each music mood
  (studio.py calls make_stems() after each render: sfx.wav from cues.json, music.wav in the reel's mood)

Moods: bright (112 bpm, major, default), drive (118 bpm, minor, company deep-dives), warm (100 bpm, explainers).
"""
import json
import os
import sys
import wave

import numpy as np
from scipy import signal

SR = 48000
TAIL = 0.8  # render.mjs adds this after the last scene


# ---------- tiny DSP kit ----------
def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, d=0.2, curve=1.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d * curve)
    return e


def lp(x, f, order=2):
    b, a = signal.butter(order, min(f, SR / 2 - 100) / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def sweep(f0, f1, d, shape=1.0):
    t = t_(d)
    f = f0 + (f1 - f0) * (t / d) ** shape
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def norm(x, peak=0.95):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def noise(d, seed=0):
    return np.random.default_rng(seed).standard_normal(int(d * SR))


# ---------- sound effects (mono) ----------
def sfx_bank():
    S = {}
    # whoosh: noise bands that pass low -> high, swelling then fading
    d = 0.55
    n = noise(d, 1)
    bands = [(200, 600), (500, 1400), (1200, 3200), (2800, 7000)]
    w = np.zeros_like(n)
    for i, (lo, hi) in enumerate(bands):
        c = (i + 1) / (len(bands) + 1)
        e = np.exp(-((np.arange(len(n)) / len(n) - c) ** 2) / 0.02)
        w += bp(n, lo, hi) * e
    S["whoosh"] = norm(w * np.hanning(len(w)) ** 0.5, 0.9)
    # swish: short, bright
    n = noise(0.28, 2)
    S["swish"] = norm(bp(n, 1500, 8000) * np.sin(np.linspace(0, np.pi, len(n))) ** 2, 0.8)
    # swipe: soft airy
    n = noise(0.3, 3)
    S["swipe"] = norm(bp(n, 600, 3000) * np.sin(np.linspace(0, np.pi, len(n))) ** 3, 0.6)
    # pop: bubbly pitch drop
    p = sweep(1100, 420, 0.09, 0.5) * env(int(0.09 * SR), 0.002, 0.035)
    S["pop"] = norm(p + 0.3 * hp(noise(0.09, 4), 3000) * env(int(0.09 * SR), 0.001, 0.006), 0.9)
    # blip: tiny rising tick for meters
    S["blip"] = norm(sweep(1300, 1900, 0.06) * env(int(0.06 * SR), 0.002, 0.02), 0.7)
    # tick: counter click
    k = 0.02
    S["tick"] = norm(np.sin(2 * np.pi * 3200 * t_(k)) * env(int(k * SR), 0.0005, 0.004) + 0.5 * hp(noise(k, 5), 4000) * env(int(k * SR), 0.0005, 0.002), 0.6)
    # impact: sub boom + crack + short noise tail
    d = 1.4
    boom = sweep(95, 32, d, 0.35) * env(int(d * SR), 0.002, 0.45)
    crack = lp(noise(d, 6), 2500) * env(int(d * SR), 0.001, 0.05)
    tail = bp(noise(d, 7), 300, 2000) * env(int(d * SR), 0.01, 0.35) * 0.25
    S["impact"] = norm(np.tanh(1.6 * (boom + 0.6 * crack + tail)), 0.95)
    # ding: bell
    d = 1.6
    t = t_(d)
    bell = sum(a * np.sin(2 * np.pi * 1318 * r * t) * np.exp(-t / dd) for r, a, dd in
               ((1, 1, .9), (2.0, .45, .5), (2.76, .35, .35), (5.4, .2, .15), (8.93, .1, .08)))
    S["ding"] = norm(bell * np.minimum(1, t / 0.002), 0.8)
    return S


SFX_VOL = {"whoosh": .55, "swish": .35, "swipe": .22, "pop": .38, "blip": .22, "tick": .16, "impact": .85, "ding": .42}
PAN = {"whoosh": None, "swish": .3, "pop": 0, "blip": .2, "tick": 0, "impact": 0, "ding": -.1, "swipe": -.2}


def place(buf, x, at, vol=1.0, pan=0.0):
    i = int(at * SR)
    if i >= buf.shape[0] or i + len(x) <= 0:
        return
    j0 = max(0, -i)
    x = x[j0:]
    i = max(0, i)
    n = min(len(x), buf.shape[0] - i)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += x[:n] * vol * l * 1.41
    buf[i:i + n, 1] += x[:n] * vol * r * 1.41


def sfx_track(cues, length):
    S = sfx_bank()
    buf = np.zeros((int(length * SR), 2))
    for c in cues:
        s, at = c["s"], c["t"]
        if s not in S:
            continue
        if s == "tick":  # count-up roll: ticks spaced like the ease-out counter (1.4 s)
            N = 9
            for k in range(N):
                place(buf, S["tick"], at + 1.4 * (1 - (1 - k / N) ** (1 / 3)), SFX_VOL["tick"] * (1 - k / (N * 1.6)))
            continue
        if s == "whoosh":  # sweeps left -> right with the orange wipe
            x = S["whoosh"]
            panl = np.linspace(-.7, .7, len(x))
            i = int(at * SR)
            if 0 <= i < buf.shape[0]:
                n = min(len(x), buf.shape[0] - i)
                buf[i:i + n, 0] += x[:n] * SFX_VOL[s] * np.cos((panl[:n] + 1) * np.pi / 4) * 1.41
                buf[i:i + n, 1] += x[:n] * SFX_VOL[s] * np.sin((panl[:n] + 1) * np.pi / 4) * 1.41
            continue
        place(buf, S[s], at, SFX_VOL[s], PAN.get(s) or 0)
    return buf


# ---------- music ----------
NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def chord(name, octave=4):
    minor = name.endswith("m")
    root = NOTE[name.rstrip("m")] + 12 * (octave + 1)
    return [root, root + (3 if minor else 4), root + 7]


MOODS = {
    "bright": dict(bpm=112, prog=["C", "G", "Am", "F"], arp=[0, 1, 2, 1, 0, 2, 1, 2]),
    "drive": dict(bpm=118, prog=["Am", "F", "C", "G"], arp=[0, 2, 1, 2, 0, 2, 1, 0]),
    "warm": dict(bpm=100, prog=["D", "Bm", "G", "A"], arp=[0, 1, 2, 0, 1, 2, 1, 0]),
}


def keys_note(f, d, bright=1.0):
    """soft electric-piano-ish tone"""
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.25) \
        + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.12)
    return x * env(len(t), 0.004, 0.35)


def pad_note(f, d):
    t = t_(d)
    x = sum((1 / k) * (np.sin(2 * np.pi * f * k * t * 1.003) + np.sin(2 * np.pi * f * k * t * 0.997)) for k in range(1, 7))
    a = np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.3)
    return lp(x, 1800) * a


def music(length, mood="bright", seed=0):
    M = MOODS.get(mood, MOODS["bright"])
    beat = 60 / M["bpm"]
    bar = 4 * beat
    n = int((length + 2) * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    drums = np.zeros(n)
    kick_env = np.ones(n)
    rng = np.random.default_rng(seed)
    kick = np.tanh(2.2 * sweep(130, 45, 0.32, 0.4) * env(int(0.32 * SR), 0.001, 0.12))
    clap = bp(noise(0.2, 11), 900, 4500) * env(int(0.2 * SR), 0.001, 0.05)
    hat = hp(noise(0.05, 12), 7000) * env(int(0.05 * SR), 0.0005, 0.012)
    bars = int(np.ceil(length / bar)) + 1

    def add(arr, x, at, vol=1.0):
        i = int(at * SR)
        if i >= n:
            return
        m = min(len(x), n - i)
        arr[i:i + m] += x[:m] * vol

    for b in range(bars):
        name = M["prog"][b % len(M["prog"])]
        tones = chord(name, 4)
        t0 = b * bar
        intro = b < 2
        # pad: whole bar
        for f in tones:
            p = pad_note(hz(f), bar + 0.05) * 0.10
            add(L, p, t0, 1.0)
            add(R, p, t0, 0.9)
        # bass: root, 8ths with rests
        root = chord(name, 2)[0]
        for k, on in enumerate([1, 0, 1, 1, 0, 1, 1, 0]):
            if on and not intro:
                d = beat / 2 * 0.9
                tt = t_(d)
                x = np.tanh(1.5 * np.sin(2 * np.pi * hz(root) * tt)) * env(len(tt), 0.003, 0.25)
                add(L, x, t0 + k * beat / 2, 0.22)
                add(R, x, t0 + k * beat / 2, 0.22)
        # arp: 16ths across chord tones an octave up, ping-pong echo
        for k in range(16):
            if intro and k % 2:
                continue
            f = hz(tones[M["arp"][k % len(M["arp"])]] + 12)
            x = keys_note(f, 0.5, 0.8) * (0.075 if k % 4 else 0.095)
            at = t0 + k * beat / 4
            add(L if k % 2 == 0 else R, x, at)
            add(R if k % 2 == 0 else L, x * 0.35, at + beat * 0.75)
        # drums
        for k in range(4):
            at = t0 + k * beat
            if not intro:
                add(drums, kick, at, 0.55)
                i = int(at * SR)
                m = min(int(0.28 * SR), n - i)
                if m > 0:
                    kick_env[i:i + m] = np.minimum(kick_env[i:i + m], 0.55 + 0.45 * np.linspace(0, 1, m) ** 0.6)
                if k in (1, 3):
                    add(drums, clap, at, 0.22)
            for h in range(2):
                add(drums, hat, at + h * beat / 2, (0.05 if h == 0 else 0.09) * (0.6 if intro else 1) * (0.85 + 0.3 * rng.random()))
    # sidechain pump on melodic parts, intro filter opening
    L *= kick_env
    R *= kick_env
    st = np.stack([L + drums, R + drums], axis=1)[: int(length * SR)]
    fade = np.ones(len(st))
    fo = int(min(2.0, length / 4) * SR)
    fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
    fi = int(0.4 * SR)
    fade[:fi] = np.linspace(0, 1, fi)
    return norm(np.tanh(st * 1.1) * fade[:, None], 0.89)


# ---------- io ----------
def write(path, st):
    st = np.clip(st, -1, 1)
    data = (st * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def make_stems(work, mood="bright"):
    """work/cues.json -> work/sfx.wav + work/music.wav, both the length of the visual (before the outro sting)."""
    c = json.load(open(os.path.join(work, "cues.json")))
    length = c["total"] + TAIL
    write(os.path.join(work, "sfx.wav"), np.clip(sfx_track(c["cues"], length), -1, 1))
    write(os.path.join(work, "music.wav"), music(length, mood))
    return length


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "demo":
        out = sys.argv[2]
        os.makedirs(out, exist_ok=True)
        for k, x in sfx_bank().items():
            write(os.path.join(out, f"sfx_{k}.wav"), np.stack([x, x], 1) * 0.9)
        for m in MOODS:
            write(os.path.join(out, f"music_{m}.wav"), music(30, m))
        print("wrote demo to", out)
    else:
        sys.exit(__doc__)
