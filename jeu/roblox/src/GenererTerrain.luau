-- Construit l'île (terrain et mer). Se lance tout seul au démarrage du serveur.
-- Pour la garder dans la map : barre de commande de Studio -> require(game.ServerStorage.GenererTerrain)()
return function()
	local terrain = workspace.Terrain
	if terrain:GetAttribute("Pret") then return end
	local dossier = game:GetService("ServerStorage").Relief
	local I = require(dossier.Infos) :: any
	local morceaux = {}
	for k = 1, I.morceaux do morceaux[k] = require(dossier["H" .. k]) :: any end
	local code: string = table.concat(morceaux)
	local rang = {}
	for k = 1, #I.alphabet do rang[string.byte(I.alphabet, k)] = k - 1 end
	local n, base, pas, demi = I.n, #I.alphabet, I.pas, I.demi
	local H = table.create(n * n, 0)
	for k = 1, n * n do
		local a, b = string.byte(code, 2 * k - 1, 2 * k)
		H[k] = (rang[a] * base + rang[b]) / 10 - 40
	end
	local function haut(x, z)
		local u, v = math.clamp((x + demi) / pas, 0, n - 1.001), math.clamp((z + demi) / pas, 0, n - 1.001)
		local i, j = math.floor(u), math.floor(v)
		local a, b, o = u - i, v - j, j * n + i + 1
		return (H[o] * (1 - a) + H[o + 1] * a) * (1 - b) + (H[o + n] * (1 - a) + H[o + n + 1] * a) * b
	end
	local M, T = Enum.Material, 128
	local blocs = {}
	for x = -demi, demi - 1, T do
		for z = -demi, demi - 1, T do
			-- d'abord autour du circuit et de la ville, là où les joueurs arrivent
			local d = math.min((x - I.depart[1]) ^ 2 + (z - I.depart[2]) ^ 2, (x - 1750) ^ 2 + (z - 1260) ^ 2)
			table.insert(blocs, { x, z, d })
		end
	end
	table.sort(blocs, function(a, b) return a[3] < b[3] end)
	local t0, nc = os.clock(), T / 4
	for _, bloc in blocs do
		local x0, z0 = bloc[1], bloc[2]
		local h, mini, maxi = {}, math.huge, -math.huge
		for i = 1, nc do
			h[i] = {}
			for k = 1, nc do
				local y = haut(x0 + i * 4 - 2, z0 + k * 4 - 2)
				h[i][k] = y
				mini, maxi = math.min(mini, y), math.max(maxi, y)
			end
		end
		local y0 = math.floor(mini / 4) * 4 - 12
		local y1 = math.max(math.ceil(maxi / 4) * 4 + 4, if mini < 0 then 0 else -math.huge)
		local ny = (y1 - y0) / 4
		local mats, occ = table.create(nc), table.create(nc)
		for i = 1, nc do
			mats[i], occ[i] = table.create(ny), table.create(ny)
			for j = 1, ny do mats[i][j], occ[i][j] = table.create(nc, M.Air), table.create(nc, 0) end
			for k = 1, nc do
				local y = h[i][k]
				local pente = math.max(math.abs(y - (h[i - 1] or h[i + 1])[k]), math.abs(y - (h[i][k - 1] or h[i][k + 1])))
				local m = if y < 4 then M.Sand elseif pente > 2.6 then M.Rock elseif y > 330 then M.Snow elseif pente > 1.9 then M.Ground elseif math.noise(x0 / 90 + i / 22, z0 / 90 + k / 22) > 0.35 then M.LeafyGrass else M.Grass
				for j = 1, ny do
					local bas = y0 + (j - 1) * 4
					local o = math.clamp((y - bas) / 4, 0, 1)
					if o > 0 then
						mats[i][j][k], occ[i][j][k] = m, o
					elseif bas < 0 then
						mats[i][j][k], occ[i][j][k] = M.Water, 1
					end
				end
			end
		end
		terrain:WriteVoxels(Region3.new(Vector3.new(x0, y0, z0), Vector3.new(x0 + T, y1, z0 + T)), 4, mats, occ)
		if os.clock() - t0 > 0.012 then task.wait() t0 = os.clock() end
	end
	terrain:SetAttribute("Pret", true)
end
