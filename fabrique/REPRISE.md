# Fabrique à shorts « C'est normal ? OUI ou NON » — notes de reprise

À donner à Claude dans une nouvelle session : « Lis REPRISE.md et reprends la fabrique à shorts. »

## Format des vidéos
- 1080×1920, 60,5 s, 12 scènes : accroche → histoire (3 scènes) → question OUI/NON → « on rembobine » (pause + cercles jaunes) → le détail → 2-3 cartes d'articles de loi → verdict → « Abonne-toi ».
- Voix off française, sous-titres en haut de bas d'écran, bruitages et musique générés dans la page (WebAudio).

## Fichiers
- `modele-moteur.html` : le moteur complet (personnages `person()`/`P()`, décors, cartes `card()`, textes `rich()`, sons `SFX`). La liste des scènes commence à `const SC = [`. Pour une nouvelle vidéo : remplacer le bloc de scènes (depuis le commentaire `// ---------- coup de feu ----------` jusqu'à la fin de `SC`), changer `topTag('...')` dans `renderAt`, le `<title>` et le nom de téléchargement.
- `scenes/scenesN.js` : les scènes des vidéos 2 à 8 (exemples à copier).
- `tts/gen_checked.py` : voix Piper (sherpa-onnx 1.12.40, modèle `vits-piper-fr_FR-upmc-medium`, sid=1 « Pierre ») ; chaque phrase est générée jusqu'à 8 fois, transcrite par Whisper-small, la meilleure est gardée. Usage : `python3 gen_checked.py linesN.json 60.5 sortie.wav` (depuis `tts/`, avec `../asr/sherpa-onnx-whisper-small/`).
- `tts/linesN.json` : textes des voix off `[début, fin, texte]`.
- `scripts/apercu.js` : rend quelques images pour vérifier la mise en page (adapter le chemin de la page).
- `scripts/export.js` : export MP4 (Playwright + ffmpeg, 30 i/s, libx264 crf18 + AAC). Adapter le chemin de la page et du mp4.

## Installation (session cloud)
```
pip install sherpa-onnx==1.12.40 soundfile numpy pillow
cd tts && curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-fr_FR-upmc-medium.tar.bz2 && tar xjf vits-piper-fr_FR-upmc-medium.tar.bz2
mkdir -p ../asr && cd ../asr && curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2 && tar xjf sherpa-onnx-whisper-small.tar.bz2
```
(huggingface.co est bloqué ; GitHub releases fonctionne.)

## Voix → page
1. Effets : `ffmpeg -i v.wav -af "aresample=44100,highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-15:TP=-1.5" -b:a 160k voix.mp3`
2. Intégrer : remplacer `const DEFAULT_VOICE = "";` par `const DEFAULT_VOICE = "data:audio/mpeg;base64,<mp3 en base64>";`
3. Exporter avec `scripts/export.js`, vérifier avec ffprobe (60,5 s) et volumedetect (~ -18 dB).

## ElevenLabs
La clé est enregistrée comme « network secret » pour api.elevenlabs.io. Elle doit être envoyée dans l'en-tête `xi-api-key` (sans préfixe). Dans l'ancienne session, elle partait dans `Authorization` et était refusée (401). Tester d'abord : `curl https://api.elevenlabs.io/v1/user/subscription`.
Voix françaises du compte : Pierre - News Presenter (zNijNwkR2nhHrbrmJITT), Kenzy - Premium French Narrator (xclXfpLYbMIBNgiHTm8S), Ben - Podcast documentary (chNcgR0wN8kOhhJgnDGM), Thierry (7APv1upCOoKr8fIMQr3L).
Pour ElevenLabs : générer chaque ligne de `linesN.json` (modèle multilingue, `language_code: fr`), la caler à son temps de début dans une piste de 60,5 s, puis même chaîne d'effets.

## Règles éditoriales
- Répondre en français, simple. Articles de loi cités de mémoire : toujours dire de vérifier sur Légifrance.
- Montants avec espace insécable (`\u00a0`). Le texte de la voix évite les mots que la voix prononce mal (« ivre » → « saoul », etc.).
- Pas de musique protégée intégrée : l'ajouter via « Ajouter un son » sur YouTube.

## ElevenLabs via le connecteur (ce qui marche)
- Le connecteur « Elevenlabs MCP » fonctionne (l'appel direct à l'API avec la clé échoue encore).
- Voix choisie : « Pierre - News Presenter » (voice_id zNijNwkR2nhHrbrmJITT), modèle eleven_multilingual_v2, 1 prise.
- Méthode : générer TOUT le texte du short d'un seul tenant (creative_generate_speech), télécharger le fichier par son `fallback_download_url` (storage.googleapis.com ; elevenlabsusercontent.com est bloqué), puis `python3 tts/place_el.py linesN.json full.mp3 60.5 v.wav` découpe aux silences, cale chaque phrase sur sa scène et vérifie avec Whisper.
- Coût : ~450 crédits par short (~0,5 crédit par caractère). Forfait Starter : vérifier le solde avec account_get_usage.

## Chaîne de fabrication rapide (vidéos 10 à 14)
- `scripts/common.js` : scènes génériques (hookScene, questionScene, rewindScene, lawScene, verdictScene, outroScene, phoneMsgs, badge).
- `python3 scripts/build.py N slug "TAG" "Titre"` : assemble la page à partir de la page modèle + common.js + scenes/scenesN.js (adapter le chemin de la page modèle).
- `node scripts/shotN.js page.html prefixe t1 t2 …` puis `python3 scripts/sheet.py prefixe planche.jpg t1 t2 …` : planche d'images pour vérifier.
- Voix : ElevenLabs (texte complet), puis `python3 tts/place_el.py linesN.json full.mp3 60.5 vNel.wav [coupures]`. Les coupures exactes se lisent dans les horodatages de mots (« words ») que renvoie creative_get_flow_run_status ; sinon découpage automatique aux silences.
- `scripts/finish.sh N slug` : effets audio, intégration de la voix, export MP4, contrôle.
- Descriptions YouTube : toujours fournies, SANS emoji.

## Voix Google (vidéos 19 à 23)
- `fabrique/outils/voix_google.py` : voix Gemini « Charon », une requête par vidéo, texte seul (toute consigne ajoutée est lue à voix haute). Palier gratuit : 3 requêtes par minute.
- Clé : secret réseau `x-goog-api-key` sur `generativelanguage.googleapis.com`. Jamais dans le dépôt.
- Dire « cinq années » plutôt que « cinq ans de » (entendu « cinquante »).
- `energique({...})` dans `outils/common.js` : tout un short de 40 s en un seul objet (exemples : scenes19 à scenes23).
- Exports en parallèle : lancer chacun depuis son propre dossier `travail/N` (mix.wav est écrit dans le dossier courant).

## Limites constatées (27 déc. 2026)
- Envoi YouTube par Zapier : bloqué (« throttled ») après 5 envois, constaté le 26 et le 27 décembre ; ça repart le lendemain.
- `publish_at` + `private` marche sur cette chaîne : YouTube publie seul à l'heure dite.
- Voix Google gratuite : 10 requêtes par jour et par modèle ; `gemini-3.8-flash-lite-tts` a la même voix (Charon).
