#!/bin/bash
# Fabrique l'application Windows 64 bits : dist/Horizon-Corse-Windows.zip (l'exécutable d'Electron + le jeu).
set -euo pipefail; cd "$(dirname "$0")"
V=$(node -p "require('./package.json').devDependencies.electron"); D="dist/Horizon Corse"; Z=dist/electron-$V.zip; U=https://github.com/electron/electron/releases/download/v$V
mkdir -p dist; [ -f "$Z" ] || { curl -fsSL "$U/electron-v$V-win32-x64.zip" -o "$Z.tmp"; mv "$Z.tmp" "$Z"; }
echo "$(curl -fsSL "$U/SHASUMS256.txt" | grep "electron-v$V-win32-x64.zip" | cut -d' ' -f1)  $Z" | sha256sum -c -
rm -rf "$D" dist/Horizon-Corse-Windows.zip; mkdir -p "$D"; unzip -q "$Z" -d "$D"
mv "$D/electron.exe" "$D/Horizon Corse.exe"; rm "$D/resources/default_app.asar"; find "$D/locales" -name '*.pak' ! -name fr.pak ! -name en-US.pak -delete
A="$D/resources/app"; mkdir -p "$A/node_modules/three/build"; cp -r package.json main.cjs index.html src "$A"; cp node_modules/three/{package.json,LICENSE} "$A/node_modules/three"; cp node_modules/three/build/three.module.min.js "$A/node_modules/three/build"
for f in objects/Sky utils/BufferGeometryUtils geometries/RoundedBoxGeometry postprocessing/{EffectComposer,RenderPass,UnrealBloomPass,OutputPass,ShaderPass,MaskPass,Pass} shaders/{CopyShader,LuminosityHighPassShader,OutputShader}; do mkdir -p "$A/node_modules/three/examples/jsm/$(dirname $f)"; cp "node_modules/three/examples/jsm/$f.js" "$A/node_modules/three/examples/jsm/$f.js"; done
printf 'HORIZON CORSE\r\n\r\n1. Extraire tout le dossier du zip (ne pas lancer depuis le zip).\r\n2. Double-cliquer sur "Horizon Corse.exe".\r\n3. Si Windows affiche "Windows a protege votre ordinateur" : Informations complementaires, puis Executer quand meme (l application n est pas signee).\r\n\r\nSi le jeu saccade : menu, Graphismes, Fluide.\r\n' > "$D/LISEZMOI.txt"
(cd dist && zip -qr9 Horizon-Corse-Windows.zip "Horizon Corse"); ls -lh dist/*.zip
