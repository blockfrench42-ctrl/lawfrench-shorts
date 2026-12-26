# Voix Google (Gemini) : une seule requête par vidéo.
# python3 voix_google.py linesN.json sortie.wav [voix] [modele]   (en-tête d'authentification lu dans le fichier $GOOGLE_KEY_HEADER_FILE, jamais dans le dépôt)
import sys, json, os, base64, wave, urllib.request, urllib.error
lines, out = sys.argv[1:3]; voice = sys.argv[3] if len(sys.argv) > 3 else 'Charon'; model = sys.argv[4] if len(sys.argv) > 4 else 'gemini-3.8-flash-tts'
text = '\n\n'.join(t for _, _, t in json.load(open(lines)))
prompt = text  # texte seul : le modèle lit à voix haute toute consigne ajoutée
h = {'Content-Type': 'application/json'}
if os.environ.get('GOOGLE_KEY_HEADER_FILE'): k, v = open(os.environ['GOOGLE_KEY_HEADER_FILE']).read().strip().split(': ', 1); h[k] = v
body = {'contents': [{'parts': [{'text': prompt}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}
try: r = json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', json.dumps(body).encode(), h), timeout=180))
except urllib.error.HTTPError as e: sys.exit(f'HTTP {e.code} : ' + e.read().decode()[:600])
p = r['candidates'][0]['content']['parts'][0]['inlineData']; d = base64.b64decode(p['data']); print(p['mimeType'], len(d))
if d[:4] == b'RIFF': open(out, 'wb').write(d)
else:
    rate = int(p['mimeType'].split('rate=')[1].split(';')[0]) if 'rate=' in p['mimeType'] else 24000
    with wave.open(out, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(d)
