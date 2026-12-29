# Horizon Corse pour Roblox

`dist/HorizonCorse.rbxl` s'ouvre dans Roblox Studio. Il est fabriqué à partir du monde du jeu Windows (`../src/monde.js`) avec [Lune](https://github.com/lune-org/lune) :

    mkdir -p dist && node donnees.mjs > dist/donnees.json && lune run construire.luau && lune run test.luau

Pour figer le relief dans la map (démarrage plus rapide), dans la barre de commande de Studio :

    require(game.ServerStorage.GenererTerrain)()
