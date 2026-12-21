#!/bin/bash
# finish.sh N slug : voix -> mp3 -> intégration -> export mp4 -> contrôle
set -e; S=/tmp/claude-0/s/844036783603/scratchpad; N=$1; SLUG=$2; D=/home/user/short$N
ffmpeg -y -v error -i $S/tts/v${N}el.wav -af "aresample=44100,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-15:TP=-1.5" -b:a 160k $D/voix-off-$SLUG.mp3
python3 - "$D/$SLUG-short.html" "$D/voix-off-$SLUG.mp3" <<'PY'
import base64, re, sys
p, mp3 = sys.argv[1:3]; s = open(p).read()
s, n = re.subn(r'const DEFAULT_VOICE = "[^"]*";', 'const DEFAULT_VOICE = "data:audio/mpeg;base64,%s";' % base64.b64encode(open(mp3, 'rb').read()).decode(), s); assert n == 1
open(p, 'w').write(s)
PY
node $S/exportGen.js $D/$SLUG-short.html $D/short-$SLUG.mp4 2>&1 | tail -1
ffprobe -v error -show_entries format=duration -of csv=p=0 $D/short-$SLUG.mp4; ffmpeg -i $D/short-$SLUG.mp4 -af volumedetect -f null - 2>&1 | grep -o "mean_volume.*"
