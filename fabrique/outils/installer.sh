#!/bin/bash
# Installe ce qu'il faut dans une session neuve (à lancer depuis la racine du dépôt)
set -e; cd "$(dirname "$0")/.."
command -v ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg)
pip install -q sherpa-onnx==1.12.40 soundfile numpy pillow
if [ ! -d asr/sherpa-onnx-whisper-small ]; then mkdir -p asr && cd asr && curl -sLO https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2 && tar xjf sherpa-onnx-whisper-small.tar.bz2 && rm sherpa-onnx-whisper-small.tar.bz2; fi
node -e "require('playwright')" && echo "installation ok"
