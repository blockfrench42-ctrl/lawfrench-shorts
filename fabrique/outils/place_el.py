# Découpe une voix ElevenLabs (texte complet d'un seul tenant) en phrases et les cale sur les créneaux de linesN.json.
# Usage : python3 place_el.py linesN.json full.mp3 TOTAL out.wav [coupures séparées par des virgules]
import os, sys, json, subprocess, re, difflib, numpy as np, soundfile as sf, sherpa_onnx
L = json.load(open(sys.argv[1])); SRC = sys.argv[2]; TOTAL = float(sys.argv[3]); OUT = sys.argv[4]; SR = 44100
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, dtype=np.float32)
log = subprocess.run(['ffmpeg', '-i', SRC, '-af', 'silencedetect=noise=-35dB:d=0.2', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
cands = [(a + b) / 2 for a, b in zip(st, en)]
dur = len(x) / SR; chars = np.cumsum([len(t) for _, _, t in L]); expect = chars[:-1] / chars[-1] * dur
A = os.environ.get('ASR_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'asr', 'sherpa-onnx-whisper-small')) + '/'
asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=A + 'small-encoder.int8.onnx', decoder=A + 'small-decoder.int8.onnx', tokens=A + 'small-tokens.txt', language='fr', task='transcribe', num_threads=max(1, (os.cpu_count() or 4) // int(os.environ.get("PARALLELE", "1"))))
w = lambda s: re.findall(r"[a-zàâçéèêëîïôûùüÿœ0-9]+", s.lower())
def hear(seg):
    seg = np.concatenate([np.zeros(int(0.6 * SR), np.float32), seg, np.zeros(int(0.8 * SR), np.float32)])
    s16 = np.interp(np.arange(0, len(seg), SR / 16000), np.arange(len(seg)), seg).astype(np.float32)
    st_ = asr.create_stream(); st_.accept_waveform(16000, s16); asr.decode_stream(st_); return st_.result.text
# on découpe à chaque silence, on transcrit chaque morceau, puis on regroupe les morceaux en phrases par nombre de mots
bounds = [0] + cands + [dur]
wc = [len(w(hear(x[int(a * SR):int(b * SR)]))) for a, b in zip(bounds, bounds[1:])]
lw = [len(w(t)) for _, _, t in L]; n, m = len(lw), len(wc); INF = 1e9
D = np.full((n + 1, m + 1), INF); D[0, 0] = 0; P = {}
for i in range(1, n + 1):
    for j in range(i, m + 1):
        for k in range(i - 1, j):
            c = D[i - 1, k] + abs(sum(wc[k:j]) - lw[i - 1])
            if c < D[i, j]: D[i, j] = c; P[i, j] = k
j = m; idx = []
for i in range(n, 0, -1): idx.append(j); j = P[i, j]
cuts = [bounds[k] for k in idx[::-1]][:-1]
cuts = [0] + cuts + [dur]
if len(sys.argv) > 5: cuts = [0] + [float(v) for v in sys.argv[5].split(',')] + [dur]  # coupures exactes (horodatage des mots)
out = np.zeros(int(TOTAL * SR), dtype=np.float32); bad = 0
for (a, b, txt), c0, c1 in zip(L, cuts, cuts[1:]):
    seg = x[int(c0 * SR):int(c1 * SR)]; nz = np.where(np.abs(seg) > 0.01)[0]; seg = seg[max(0, nz[0] - 400):nz[-1] + 1500]
    slot = b - a - 0.2; sp = len(seg) / SR / slot
    if sp > 1:  # trop long pour son créneau : on accélère un peu
        seg = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={sp:.3f}', '-f', 'f32le', '-'], input=seg.tobytes(), capture_output=True).stdout, dtype=np.float32)
    heard = hear(seg)
    score = difflib.SequenceMatcher(None, w(txt), w(heard)).ratio(); bad += score < 0.75
    print(f'{a:5.1f}s {len(seg)/SR:4.1f}/{slot:.1f}s x{max(sp,1):.2f} score={score:.2f} | {heard}')
    i0 = int((a + 0.1) * SR); out[i0:i0 + len(seg)] += seg[:len(out) - i0]
sf.write(OUT, out, SR); print('coupures:', ','.join(f'{c:.2f}' for c in cuts[1:-1])); print('lignes douteuses:', bad)
