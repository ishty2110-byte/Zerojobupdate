"""Writing-desk ambience from the signature theme.
Layer 1: the theme (0.8-13 s) paulstretched into a slow pad, low-passed.
Layer 2: a soft tanpura-style drone in D (Pa A2, Sa D3, Sa D3, Sa D2), one pluck per beat at 86 BPM (half-time of the theme).
The whole buffer is made periodic with period L, so any window of length L loops without a seam.
"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt

src, out = sys.argv[1], sys.argv[2]
SR = 44100
x, sr = sf.read(src, always_2d=True)
assert sr == SR, sr
BEAT = 60/86
CYCLE = 4*BEAT
L = int(round(20*CYCLE*SR))          # 20 tanpura cycles, ~55.8 s
PAD = int(0.75*SR)                   # periodic margin either side

# ---- layer 1: paulstretch -------------------------------------------------
def paulstretch(sig, stretch, win_s=0.5, seed=1):
    rng = np.random.default_rng(seed)
    win = int(win_s*SR) // 2 * 2
    half = win//2
    w = np.power(1 - np.power(np.linspace(-1, 1, win), 2), 1.25)
    n_out = int(len(sig)*stretch)
    outb = np.zeros((n_out + win, sig.shape[1]))
    pos = 0.0; o = 0
    sig = np.vstack([sig, np.zeros((win, sig.shape[1]))])
    while o < n_out:
        p = int(pos)
        seg = sig[p:p+win] * w[:, None]
        spec = np.abs(np.fft.rfft(seg, axis=0))
        ph = np.exp(2j*np.pi*rng.random(spec.shape[0]))[:, None]   # same phase both channels keeps the image steady
        res = np.fft.irfft(spec*ph, n=win, axis=0) * w[:, None]
        outb[o:o+win] += res
        o += half; pos += half/stretch
    return outb[:n_out]

seg = x[int(0.8*SR):int(13.0*SR)]
need = L + 2*PAD + int(6*SR)         # extra for the cross-fade
pad = paulstretch(seg, need/len(seg))
pad = pad[:need]
sos = butter(4, 2600, 'low', fs=SR, output='sos'); pad = sosfiltfilt(sos, pad, axis=0)
sos = butter(2, 90, 'high', fs=SR, output='sos'); pad = sosfiltfilt(sos, pad, axis=0)

# make it periodic: cross-fade the tail (beyond L) into the head (equal power)
X = int(6*SR)
body = pad[:L + X].copy()
t = np.linspace(0, np.pi/2, X)[:, None]
loop1 = body[:L].copy()
loop1[:X] = body[:X]*np.sin(t) + body[L:L+X]*np.cos(t)

# level the pad: divide by its slow loudness envelope (periodic smoothing over ~5 s) so it never swells or dips much
env = np.sqrt(np.mean(loop1**2, axis=1))
K = int(5*SR); ker = np.hanning(K); ker /= ker.sum()
envp = np.concatenate([env[-K:], env, env[:K]])
envs = np.convolve(envp, ker, mode='same')[K:K+L]
loop1 = loop1 / np.power(envs + 1e-4, 0.8)[:, None]

# ---- layer 2: tanpura-like drone (built directly periodic) ----------------
def pluck(f0, dur, seed):
    rng = np.random.default_rng(seed)
    n = int(dur*SR); tt = np.arange(n)/SR
    y = np.zeros(n)
    for h in range(1, 28):
        amp = (1/h**0.9) * (1 + 0.6*np.sin(h*1.7))           # bright, uneven partials (jawari-ish)
        dec = 0.9 + 2.2/h**0.5                                # upper partials die sooner
        bloom = 1 - np.exp(-tt*(1.5 + h*0.35))                # partials swell in one by one (the buzz "bloom")
        det = 1 + rng.normal(0, 0.0004)
        y += amp*bloom*np.exp(-tt/dec*1.0)*np.sin(2*np.pi*f0*h*det*tt + rng.random()*6.28)
    y *= np.exp(-tt/4.0)
    return y/np.max(np.abs(y))

D2, A2, D3 = 73.42, 110.0, 146.83
strings = [A2, D3, D3, D2]          # Pa, Sa, Sa, Sa(low)
pan = [-0.35, 0.15, -0.1, 0.3]
dr = np.zeros((L, 2))
ring = 5.5
for c in range(20):
    for i, (f, p) in enumerate(zip(strings, pan)):
        start = int(round((c*CYCLE + i*BEAT)*SR))
        y = pluck(f, ring, seed=c*4+i) * (0.8 if i == 3 else 1.0)
        idx = (start + np.arange(len(y))) % L            # wrap around: the drone is exactly periodic
        gl, gr = np.sqrt(0.5*(1-p)), np.sqrt(0.5*(1+p))
        np.add.at(dr[:, 0], idx, y*gl); np.add.at(dr[:, 1], idx, y*gr)
sos = butter(2, 3200, 'low', fs=SR, output='sos'); dr = sosfiltfilt(sos, dr, axis=0)   # filtfilt on a periodic signal: wrap to avoid edge effects
dr2 = np.vstack([dr[-SR:], dr, dr[:SR]]); dr2 = sosfiltfilt(sos, dr2, axis=0); dr = dr2[SR:SR+L]

# ---- mix ------------------------------------------------------------------
def rms(a): return np.sqrt(np.mean(a**2))
loop1 /= rms(loop1); dr /= rms(dr)
mix = 1.0*loop1 + 0.42*dr
# gentle slow swell so it breathes (period = L/4, still periodic)
k = np.arange(L)/L
mix *= (0.88 + 0.12*np.sin(2*np.pi*4*k))[:, None]
mix /= np.max(np.abs(mix)); mix *= 0.7
# periodic margins: [last PAD | loop | first PAD]
full = np.vstack([mix[-PAD:], mix, mix[:PAD]])
sf.write(out, full.astype(np.float32), SR, subtype='FLOAT')
print("loop seconds", L/SR, "file seconds", len(full)/SR, "pad", PAD/SR)
