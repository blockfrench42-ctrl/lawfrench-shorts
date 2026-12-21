#!/bin/bash
# finir.sh page.html voix.wav sortie.mp4 : effets audio, intégration de la voix dans la page, export MP4, contrôle
set -e; HERE=$(cd "$(dirname "$0")" && pwd); PAGE=$(realpath "$1"); WAV=$2; OUT=$(realpath -m "$3"); MP3=${OUT%.mp4}-voix.mp3
ffmpeg -y -v error -i "$WAV" -af "aresample=44100,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-15:TP=-1.5" -b:a 160k "$MP3"
python3 - "$PAGE" "$MP3" <<'PY'
import base64, re, sys
p, mp3 = sys.argv[1:3]; s = open(p).read()
s, n = re.subn(r'const DEFAULT_VOICE = "[^"]*";', 'const DEFAULT_VOICE = "data:audio/mpeg;base64,%s";' % base64.b64encode(open(mp3, 'rb').read()).decode(), s); assert n == 1
open(p, 'w').write(s)
PY
node "$HERE/export.js" "$PAGE" "$OUT" 2>&1 | tail -1
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"; ffmpeg -i "$OUT" -af volumedetect -f null - 2>&1 | grep -o "mean_volume.*"
