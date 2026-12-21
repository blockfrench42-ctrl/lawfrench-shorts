# Publication quotidienne — procédure pour une session automatique

Chaque exécution fabrique **UN** short de 40 s et le publie **en public** sur la chaîne YouTube (via Zapier).
Créneaux : **7h** et **21h**, heure de Paris. Répondre et écrire en français.

## Règles fixes (demandées par le propriétaire de la chaîne)
- Les 5 vidéos envoyées le 21 décembre (ids jPWgOj2cqtg, jq42Ki4L_P4, Tm5F9Z5LrjY, VzkhDEUguVY, mUiiv_-Boa8) sont publiées du 21 au 23 décembre par des tâches séparées : ne jamais les modifier.
- Les fabrications automatiques commencent le 24 décembre à 7h.
- Chaque short publié est **nouveau** : prendre le premier sujet non coché de `sujets.md`.
- Description YouTube **sans aucun emoji**.
- Voix : ElevenLabs, voix « Pierre - News Presenter », voice_id `zNijNwkR2nhHrbrmJITT`, modèle `eleven_v4`, 1 prise (generations_count 1), avec balises de ton ([excited], [dramatic], [mysterious], [fast-paced]).
- Format « énergique » de 40 s : modèle `scenes/scenes15.js` (+ `tts/lines15.json`).

## Étapes
1. Dépôt : `add_repo` blockfrench42-ctrl/lawfrench-shorts (push), le cloner dans /home/user/lawfrench-shorts, puis `bash fabrique/outils/installer.sh`.
2. Crédits : `account_get_usage` (ElevenLabs). S'il reste moins de 500 caractères (character_limit − character_count), **ne rien publier**, ajouter une ligne « crédits épuisés » dans `publies.md`, pousser, et s'arrêter.
3. Sujet : premier `- [ ]` de `sujets.md`. Écrire l'histoire en 11 scènes (≈ 40 s) sur le modèle de scenes15.js :
   accroche choc sur l'action (2,6 s) → histoire (3 scènes rapides) → question OUI/NON (2,5 s) → « On rembobine » (rewindScene, 4 s) → le détail qui change tout (4,5 s) → UNE carte de loi (lawScene, 6 s) → conséquence (3,5 s) → « La réponse est… OUI/NON » (5 s) → boucle « T'aurais dit quoi ? » (1,5 s).
   - Réutiliser les décors et personnages existants (YOU, JUDGE, POLICE, THIEF, PAL, DRUNK, MAMIE, RIVAL, bgStreet, bgLiving, bgDoor, bgOffice, bgCourt, night, car, scooter…). Ne pas redéclarer un nom déjà défini dans `modele-moteur.html` (la page planterait).
   - Articles de loi : uniquement ceux dont tu es sûr ; peines exactes ; sinon formuler sans chiffre.
4. Construire : `python3 fabrique/outils/build.py fabrique/scenes/scenesN.js fabrique/travail/N/page.html "TAG" "Titre" slug`
   Vérifier : `node fabrique/outils/apercu.js <page> <prefixe> t1 t2 …` puis `python3 fabrique/outils/planche.py <prefixe> planche.jpg t1 t2 …`, **regarder** la planche (Read) et corriger tout chevauchement de texte. `errors: []` obligatoire.
5. Voix : écrire `fabrique/tts/linesN.json` (créneaux = débuts des scènes), générer le texte complet en UN appel `creative_generate_speech`, attendre avec `creative_get_flow_run_status`, télécharger le `fallback_download_url` (storage.googleapis.com ; elevenlabsusercontent.com est bloqué).
   Coupures : pour chaque fin de ligne, le milieu entre la fin du dernier mot et le début du mot suivant (champ `words`).
   `python3 fabrique/outils/place_el.py linesN.json full.mp3 40 voix.wav c1,c2,…` → chaque ligne doit avoir un score ≥ 0,75 (sinon corriger).
6. Export : `bash fabrique/outils/finir.sh <page> voix.wav videos/short-<slug>.mp4` → 40 s, volume moyen ≈ −18 dB.
7. Pousser la vidéo sur GitHub (commit sur main, `git -c push.negotiate=true push`), puis publier :
   `youtube_upload_video` avec video = `https://raw.githubusercontent.com/blockfrench42-ctrl/lawfrench-shorts/main/videos/short-<slug>.mp4`,
   privacy_status **public**, made_for_kids false, notify_subscribers true, default_language fr, default_audio_language fr, titre accrocheur (finir par #shorts), description sans emoji
   (accroche, réponse, « Ce que dit la loi : » en tirets avec articles, question pour les commentaires, « Abonne-toi pour d'autres histoires de droit ! », « Contenu informatif, pas un conseil juridique. », 5-7 hashtags dont #shorts).
   Si le fichier est prêt avant l'heure du créneau, attendre l'heure (7:00 ou 21:00 Paris) avant de publier.
8. Cocher le sujet dans `sujets.md`, ajouter une ligne dans `publies.md` (date, heure, sujet, id YouTube), commit + push.
