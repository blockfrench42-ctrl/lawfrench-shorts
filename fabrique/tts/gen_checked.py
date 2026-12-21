# Génère chaque phrase plusieurs fois, la fait transcrire par Whisper et garde la prise la plus fidèle au texte.
import sherpa_onnx, numpy as np, soundfile as sf, sys, os, json, re, difflib
L = json.load(open(sys.argv[1])); TOTAL = float(sys.argv[2]); OUT = sys.argv[3]
d = 'vits-piper-fr_FR-upmc-medium'
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(
    model=f'{d}/fr_FR-upmc-medium.onnx', tokens=f'{d}/tokens.txt', data_dir=f'{d}/espeak-ng-data', noise_scale=0.4, noise_scale_w=0.5, length_scale=1.0), num_threads=4)))
A = '../asr/sherpa-onnx-whisper-small/'
asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=A+'small-encoder.int8.onnx', decoder=A+'small-decoder.int8.onnx', tokens=A+'small-tokens.txt', language='fr', task='transcribe', num_threads=4)
SR = tts.sample_rate
NUM = {'assurer':'assuré','assureurs':'assureur','2':'deux','60':'soixante','000':'mille','30':'trente','6':'six','5':'cinq','25':'vingt-cinq','%':'pour cent','16':'seize','3':'trois','10':'dix'}
def words(s):
    s = s.lower().replace('’', "'")
    s = re.sub(r'(\d)\s(\d{3})', r'\1 \2', s)
    toks = re.findall(r"\d+|%|[a-zàâçéèêëîïôûùüÿœ'-]+", s)
    out = []
    for t in toks: out += NUM.get(t, t).split()
    return out
def transcribe(x):
    z = np.zeros(int(0.6 * SR), dtype=np.float32); x = np.concatenate([z, x, z])
    x16 = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
    st = asr.create_stream(); st.accept_waveform(16000, x16); asr.decode_stream(st); return st.result.text
out = np.zeros(int(TOTAL * SR), dtype=np.float32)
for a, b, txt in L:
    slot = b - a - 0.25; best = None
    for attempt in range(8):
        if os.path.exists('cache/' + __import__('hashlib').md5(txt.encode()).hexdigest() + '.npz') and float(np.load('cache/' + __import__('hashlib').md5(txt.encode()).hexdigest() + '.npz')['score']) >= 0.97: break
        speed = 1.0
        while True:
            x = np.array(tts.generate(txt, sid=1, speed=speed).samples, dtype=np.float32)
            nz = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, nz[0] - 300):nz[-1] + 1200]
            if len(x) / SR <= slot or speed >= 1.2: break
            speed += 0.05
        heard = transcribe(x)
        score = difflib.SequenceMatcher(None, words(txt), words(heard)).ratio()
        if best is None or score > best[0]: best = (score, x, heard, speed)
        if score >= 0.97: break
    # garde la meilleure prise jamais obtenue pour ce texte
    import hashlib; cf = 'cache/' + hashlib.md5(txt.encode()).hexdigest() + '.npz'; os.makedirs('cache', exist_ok=True)
    if os.path.exists(cf):
        c = np.load(cf)
        if best is None or float(c['score']) > best[0]: best = (float(c['score']), c['x'], str(c['heard']), float(c['speed']))
    np.savez(cf, score=best[0], x=best[1], heard=best[2], speed=best[3])
    score, x, heard, speed = best
    print(f"{a:5.1f}s score={score:.2f} speed={speed:.2f} essais={attempt+1}\n   texte : {txt}\n   entendu: {heard.strip()}")
    st = int((a + 0.1) * SR); x = x[:len(out) - st]; out[st:st + len(x)] += x
sf.write(OUT, out / max(1e-6, np.abs(out).max()) * 0.9, SR)
