-- Assemble la map : lune run construire.luau  ->  dist/HorizonCorse.rbxl
local roblox, fs, serde = require("@lune/roblox"), require("@lune/fs"), require("@lune/serde")
local Instance, CFrame, Vector3, Color3, Enum, UDim2 = roblox.Instance, roblox.CFrame, roblox.Vector3, roblox.Color3, roblox.Enum, roblox.UDim2
local D = serde.decode("json", fs.readFile("dist/donnees.json"))
local jeu = Instance.new("DataModel")
local W, RS, SS, SSS, L = jeu:GetService("Workspace"), jeu:GetService("ReplicatedStorage"), jeu:GetService("ServerStorage"), jeu:GetService("ServerScriptService"), jeu:GetService("Lighting")
local M = Enum.Material
local nb = 0
local function rvb(r, g, b) return Color3.fromRGB(r, g, b) end
local function inst(classe, parent, props) local e = Instance.new(classe) for k, v in props do e[k] = v end e.Parent = parent return e end
local function dossier(nom, parent) return inst("Folder", parent, { Name = nom }) end
local function bloc(parent, taille, cf, couleur, mat, props)
	nb += 1
	local classe = "Part"
	if props and props.coin then classe = "WedgePart" end
	local p = inst(classe, parent, { Size = taille, CFrame = cf, Color = couleur, Material = mat, Anchored = true, TopSurface = Enum.SurfaceType.Smooth, BottomSurface = Enum.SurfaceType.Smooth })
	if props then for k, v in props do if k ~= "coin" then p[k] = v end end end
	return p
end
local DECOR = { CanCollide = false, CanQuery = false, CanTouch = false }
local function decor(t) for k, v in DECOR do if t[k] == nil then t[k] = v end end return t end
local V, A = Vector3.new, CFrame.Angles

W.StreamingEnabled = true W.StreamingMinRadius = 256 W.StreamingTargetRadius = 1536 W.Gravity = 196.2
local carte = dossier("Carte", W)
dossier("Voitures", W)

-- ---------- routes ----------
local gR, gM, gG = dossier("Routes", carte), dossier("Marquages", carte), dossier("Glissieres", carte)
local BLANC, ROUGE = rvb(230, 230, 224), rvb(180, 24, 16)
local function normale(r, i)
	local n = #r.p
	local a, b = r.p[math.max(i - 1, 1)], r.p[math.min(i + 1, n)]
	if r.boucle and (i == 1 or i == n) then a, b = r.p[n - 1], r.p[2] end
	local dx, dz = b[1] - a[1], b[3] - a[3]
	local l = math.sqrt(dx * dx + dz * dz)
	return dz / l, -dx / l -- vers la gauche
end
local function point(r, i, lat, dy) local nx, nz = normale(r, i) local p = r.p[i] return V(p[1] + nx * lat, p[2] + dy, p[3] + nz * lat) end
local function surAutre(r, p) for _, o in D.routes do if o ~= r then for _, q in o.p do if (q[1] - p.X) ^ 2 + (q[3] - p.Z) ^ 2 < (o.l + 3) ^ 2 then return true end end end end return false end
local function poutre(parent, a, b, larg, ep, extra, couleur, mat, props)
	return bloc(parent, V(larg, ep, (b - a).Magnitude + extra), CFrame.lookAt((a + b) / 2, b), couleur, mat, props)
end
for _, r in D.routes do
	local g = dossier(r.nom, gR)
	for i = 1, #r.p - 1 do
		local a, b = point(r, i, 0, -1.5), point(r, i + 1, 0, -1.5)
		local n1x, n1z = normale(r, i) local n2x, n2z = normale(r, i + 1)
		local tourne = math.acos(math.clamp(n1x * n2x + n1z * n2z, -1, 1))
		poutre(g, a, b, r.l * 2, 3, r.l * tourne * 1.1 + 0.15, if r.circuit then rvb(66, 67, 71) else rvb(78, 78, 82), M.Asphalt)
		local croise = surAutre(r, (a + b) / 2)
		if not croise then
			for _, s in { 1, -1 } do
				local lat = s * (r.l - 0.9)
				poutre(gM, point(r, i, lat, -0.05), point(r, i + 1, lat, -0.05), 0.45, 0.2, 0.05, BLANC, M.SmoothPlastic, decor({ CastShadow = false }))
				if r.circuit and math.abs(r.courbe[i]) > 0.0045 then
					local e = s * (r.l + 1)
					poutre(gM, point(r, i, e, -0.3), point(r, i + 1, e, -0.3), 2.4, 0.8, 0.1, if i % 2 == 0 then ROUGE else BLANC, M.SmoothPlastic)
				end
			end
			if not r.circuit and i % 2 == 0 then local c, d = point(r, i, 0, -0.05), point(r, i + 1, 0, -0.05) bloc(gM, V(0.45, 0.2, 9), CFrame.lookAt((c + d) / 2, d), BLANC, M.SmoothPlastic, decor({ CastShadow = false })) end
		end
		if r.rail then for k, s in { 1, -1 } do if r.rail[k][i] and not croise then
			local e = s * (r.l + 2)
			local p, q = point(r, i, e, 1.9), point(r, i + 1, e, 1.9)
			if not surAutre(r, p) and not surAutre(r, q) then
				poutre(gG, p, q, 0.4, 1.4, 0.2, rvb(170, 176, 181), M.Metal)
				bloc(gG, V(0.5, 4, 0.5), CFrame.new(p - V(0, 1.4, 0)), rvb(120, 125, 130), M.Metal, decor({}))
				-- mur invisible : à grande vitesse on ne passe ni dessus ni au travers
				poutre(gG, p + V(0, 3, 0), q + V(0, 3, 0), 1.2, 9, 0.3, BLANC, M.SmoothPlastic, { Transparency = 1, CanQuery = false, CastShadow = false })
			end
		end end end
	end
end

-- ---------- ville ----------
local ville, hv, lampes = dossier("Ville", carte), D.hv, dossier("Lampes", carte)
local x0, z0, x1, z1 = D.ville[1], D.ville[2], D.ville[3], D.ville[4]
bloc(ville, V(x1 - x0, 4, z1 - z0), CFrame.new((x0 + x1) / 2, hv - 2.06, (z0 + z1) / 2), rvb(110, 108, 104), M.Concrete)
for i = 0, 3 do for j = 0, 3 do
	local parc = i == 1 and j == 2
	bloc(ville, V(247, 1, 247), CFrame.new((950 + i * 200) * 1.4, hv, (600 + j * 200) * 1.4), if parc then rvb(86, 128, 56) else rvb(158, 155, 148), if parc then M.Grass else M.Pavement)
end end
local STY = { { rvb(196, 178, 148), M.Limestone, rvb(60, 78, 92) }, { rvb(62, 76, 90), M.Metal, rvb(86, 132, 160) }, { rvb(158, 86, 66), M.Brick, rvb(52, 66, 78) }, { rvb(208, 205, 197), M.Concrete, rvb(66, 92, 112) } }
for _, b in D.batiments do
	local x, z, w, d, h, s = b[1], b[2], b[3], b[4], b[5], STY[b[6] + 1]
	bloc(ville, V(w, h, d), CFrame.new(x, hv + h / 2, z), s[1], s[2])
	local pas = if h > 70 then 14 else 7
	for y = 6, h - 4, pas do bloc(ville, V(w + 0.5, pas * 0.5, d + 0.5), CFrame.new(x, hv + y, z), s[3], M.Glass, decor({ Reflectance = 0.12, CastShadow = false })) end
	for _, c in { { 1, 1 }, { 1, -1 }, { -1, 1 }, { -1, -1 } } do bloc(ville, V(2.4, h, 2.4), CFrame.new(x + c[1] * (w / 2 - 0.7), hv + h / 2, z + c[2] * (d / 2 - 0.7)), s[1], s[2], decor({ CastShadow = false })) end
	bloc(ville, V(w + 1.6, 1.4, d + 1.6), CFrame.new(x, hv + h + 0.5, z), rvb(98, 96, 93), M.Concrete)
end
local function lampe(p, vers)
	local cf = CFrame.lookAt(p, V(vers.X, p.Y, vers.Z))
	bloc(ville, V(0.5, 20, 0.5), cf * CFrame.new(0, 10, 0), rvb(48, 52, 57), M.Metal)
	bloc(ville, V(0.35, 0.35, 5), cf * CFrame.new(0, 19.8, -2.4), rvb(48, 52, 57), M.Metal, decor({}))
	local t = bloc(lampes, V(1, 0.3, 2.4), cf * CFrame.new(0, 19.5, -5), rvb(255, 214, 160), M.SmoothPlastic, decor({ Name = "Lampe" }))
	inst("SpotLight", t, { Name = "Lumiere", Face = Enum.NormalId.Bottom, Range = 46, Angle = 130, Brightness = 3, Color = rvb(255, 205, 145), Enabled = false })
end
for i = 0, 4 do for k = 0, 7 do
	local s = if k % 2 == 0 then 1 else -1
	local c, q = (850 + i * 200) * 1.4, (540 + k * 100) * 1.4
	lampe(V(c + s * 18, hv, q), V(c, 0, q))
	local e, f = (890 + k * 100) * 1.4, (500 + i * 200) * 1.4
	lampe(V(e, hv, f + s * 18), V(e, 0, f))
end end

-- ---------- stands et tribune ----------
local pad, sx, sy, sz = dossier("Paddock", carte), D.stand[1], D.stand[2], D.stand[3]
local GRIS = rvb(40, 44, 50)
bloc(pad, V(300, 3, 52), CFrame.new(sx, sy - 1.5, sz + 45), rvb(120, 118, 113), M.Concrete)
bloc(pad, V(252, 13, 18), CFrame.new(sx, sy + 6.5, sz + 58), rvb(226, 228, 229), M.SmoothPlastic)
bloc(pad, V(252, 9, 15), CFrame.new(sx, sy + 17.5, sz + 59.5), rvb(38, 58, 72), M.Glass, { Reflectance = 0.2 })
bloc(pad, V(258, 1, 27), CFrame.new(sx, sy + 22.5, sz + 55), GRIS, M.Metal)
for k = -11, 11 do bloc(pad, V(9, 9.5, 0.4), CFrame.new(sx + k * 11, sy + 4.75, sz + 48.9), if k % 3 == 0 then ROUGE else GRIS, M.Metal) end
for e = 0, 9 do
	bloc(pad, V(200, 2 + e * 1.8, 3), CFrame.new(sx, sy + (e * 1.8) / 2, sz - 34 - e * 3), rvb(150, 148, 143), M.Concrete)
	for k = 0, 19 do bloc(pad, V(9.4, 1, 1.6), CFrame.new(sx - 95 + k * 10, sy + 1.5 + e * 1.8, sz - 34 - e * 3), if (k // 4) % 2 == 0 then rvb(32, 82, 148) else rvb(226, 224, 216), M.SmoothPlastic, decor({ CastShadow = false })) end
end
bloc(pad, V(206, 0.8, 40), CFrame.new(sx, sy + 32, sz - 49), GRIS, M.Metal)
for k = -2, 2 do bloc(pad, V(1, 34, 1), CFrame.new(sx + k * 48, sy + 15, sz - 66), GRIS, M.Metal) end
local cir
for _, r in D.routes do if r.circuit then cir = r end end
local dep = CFrame.lookAt(V(cir.p[1][1], cir.p[1][2], cir.p[1][3]), V(cir.p[2][1], cir.p[1][2], cir.p[2][3]))
for _, s in { 1, -1 } do bloc(pad, V(1.4, 24, 1.4), dep * CFrame.new(s * 22, 11, 0), GRIS, M.Metal) end
local por = bloc(pad, V(46, 5, 1.6), dep * CFrame.new(0, 21, 0), ROUGE, M.SmoothPlastic)
for _, f in { Enum.NormalId.Front, Enum.NormalId.Back } do
	local s = inst("SurfaceGui", por, { Face = f, CanvasSize = roblox.Vector2.new(920, 100) })
	inst("TextLabel", s, { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Text = "CIRCUIT DU PONANT", TextColor3 = rvb(255, 255, 255), TextScaled = true, FontFace = roblox.Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Bold) })
end
for i = 0, 1 do for k = 0, 16 do bloc(pad, V(2, 0.2, 2), dep * CFrame.new(-16 + k * 2, -0.02, i * 2), if (i + k) % 2 == 0 then rvb(20, 20, 20) else BLANC, M.SmoothPlastic, decor({ CastShadow = false })) end end
inst("SpawnLocation", pad, { Size = V(24, 1, 12), CFrame = CFrame.new(sx, sy + 0.2, sz + 36), Anchored = true, Neutral = true, Color = GRIS, Material = M.Concrete, TopSurface = Enum.SurfaceType.Smooth })

-- ---------- arbres ----------
local gA = dossier("Arbres", carte)
for _, a in D.arbres do
	local x, y, z, e = a[1], a[2], a[3], a[4]
	local debout, tour = A(0, 0, math.pi / 2), A(0, x, 0)
	local base = CFrame.new(x, y, z) * tour
	local cyl = { Shape = Enum.PartType.Cylinder }
	bloc(gA, V((if a[5] == 1 then 5 else 9) * e, 1.3 * e, 1.3 * e), base * CFrame.new(0, (if a[5] == 1 then 2.5 else 4.5) * e, 0) * debout, rvb(84, 62, 44), M.Wood, cyl)
	if a[5] == 1 then
		for k = 0, 4 do local q = decor({ Shape = Enum.PartType.Cylinder }) q.CastShadow = k < 2 local t = (7.6 - k * 1.5) * e bloc(gA, V(2.9 * e, t, t), base * CFrame.new(0, (4 + k * 2.5) * e, 0) * debout, rvb(44 + k * 5, 82 + k * 7, 46), M.LeafyGrass, q) end
	else
		for _, q in { { 0, 11, 0, 9 }, { 2.6, 9.6, 1.4, 6.5 }, { -2.4, 10, -1.6, 6.8 } } do bloc(gA, V(q[4] * e, q[4] * e, q[4] * e), base * CFrame.new(q[1] * e, q[2] * e, q[3] * e), rvb(86, 122 + q[4] * 2, 52), M.LeafyGrass, decor({ Shape = Enum.PartType.Ball })) end
	end
end

-- ---------- voitures (avant = -Z) ----------
local modeles = dossier("Modeles", SS)
local NOIR, VERRE = rvb(18, 19, 22), rvb(20, 28, 34)
local FORMES = {
	aria = { capot = 0.75, cab = { -0.9, 3.6 }, toit = 1.75, larg = 5, aileron = 1.9, jante = rvb(52, 55, 60) },
	lupo = { capot = 1.15, cab = { -1.2, 6 }, toit = 2.5, larg = 5.3, hayon = true, jante = rvb(215, 218, 222) },
	kaze = { capot = 0.95, cab = { -0.5, 4 }, toit = 2.1, larg = 5, aileron = 1.8, jante = rvb(190, 150, 80) },
	zenith = { capot = 0.45, cab = { -2, 2.8 }, toit = 1.6, larg = 4, aileron = 2.4, derive = true, jante = rvb(40, 42, 46) },
}
for id, f in FORMES do
	local m = inst("Model", modeles, { Name = id })
	m:SetAttribute("Modele", id)
	-- le châssis invisible porte toute la masse ; les autres pièces sont décoratives
	local base = bloc(m, V(6, 1.3, 14), CFrame.new(0, 0, 0), NOIR, M.SmoothPlastic, { Name = "Base", Transparency = 1, CastShadow = false, CustomPhysicalProperties = roblox.PhysicalProperties.new(0.7, 0.15, 0.1, 100, 1) })
	m.PrimaryPart = base
	local function piece(taille, x, y, z, couleur, mat, rot, props) local cf = CFrame.new(x, y, z) if rot then cf = cf * rot end return bloc(m, taille, cf, couleur, mat, decor(props or {})) end
	local function peint(...) local p = piece(...) p:SetAttribute("Peinture", true) return p end
	local PEINT, DOS = rvb(178, 15, 10), A(0, math.pi, 0)
	local S, c = M.SmoothPlastic, f.capot
	piece(V(5.2, 0.5, 13.6), 0, -0.75, 0, NOIR, S)
	peint(V(6.2, 1.1, 5.6), 0, -0.05, 0, PEINT, S, nil, { Reflectance = 0.06 }) -- flancs entre les roues
	for _, z in { -4.6, 4.6 } do peint(V(4.6, 1.1, 3.8), 0, -0.05, z, PEINT, S, nil, { Reflectance = 0.06 }) end
	for _, s in { 1, -1 } do for _, z in { -4.6, 4.6 } do
		peint(V(1.05, 0.4, 3.2), s * 2.75, 0.95, z, PEINT, S, nil, { Reflectance = 0.06 }) -- ailes
		peint(V(1.05, 0.95, 0.9), s * 2.75, 0.68, z - 2, PEINT, S, nil, { coin = true, Reflectance = 0.06 })
		peint(V(1.05, 0.95, 0.9), s * 2.75, 0.68, z + 2, PEINT, S, DOS, { coin = true, Reflectance = 0.06 })
	end end
	peint(V(6.2, 0.9, 1.1), 0, -0.2, -6.85, PEINT, S) peint(V(6.2, 1.2, 1.1), 0, 0, 6.85, PEINT, S)
	peint(V(4.6, c, 5.4), 0, 0.5 + c / 2, -4.6, PEINT, S, nil, { coin = true, Reflectance = 0.06 }) -- capot plongeant
	peint(V(4.6, c, 5.2), 0, 0.5 + c / 2, 4.6, PEINT, S, nil, { Reflectance = 0.06 })
	peint(V(5.6, c, 3.9), 0, 0.5 + c / 2, 0.05, PEINT, S, nil, { Reflectance = 0.06 })
	local a, b, h, w = f.cab[1], f.cab[2], f.toit, f.larg
	local y = 0.5 + c
	local G = { Transparency = 0.35, Reflectance = 0.15 }
	local function verre(t, x, yy, z, rot, coin) local q = { Transparency = G.Transparency, Reflectance = G.Reflectance } if coin then q.coin = true end piece(t, x, yy, z, VERRE, M.Glass, rot, q) end
	verre(V(w, h, 2.6), 0, y + h / 2, a - 1.3, nil, true)
	verre(V(w, h, b - a), 0, y + h / 2, (a + b) / 2)
	verre(V(w, h, if f.hayon then 0.8 else 2.4), 0, y + h / 2, b + (if f.hayon then 0.4 else 1.2), DOS, true)
	peint(V(w + 0.15, 0.22, b - a + 0.2), 0, y + h + 0.08, (a + b) / 2, PEINT, S, nil, { Reflectance = 0.06 })
	for _, s in { 1, -1 } do
		peint(V(0.2, h, 0.4), s * w / 2, y + h / 2, b - 0.3, PEINT, S)
		peint(V(0.7, 0.45, 0.5), s * (w / 2 + 0.6), y + 0.45, a - 0.6, PEINT, S)
		local p = piece(V(1.3, 0.28, 0.2), s * 2.2, 0.12, -7.4, rvb(240, 246, 255), M.Neon)
		inst("SpotLight", p, { Name = "Phare", Face = Enum.NormalId.Front, Range = 60, Angle = 75, Brightness = 4, Color = rvb(235, 242, 255), Enabled = false })
		piece(V(1.9, 0.25, 0.2), s * 1.95, 0.3, 7.36, rvb(255, 28, 18), M.Neon)
		piece(V(0.4, 0.4, 0.5), s * 1.2, -0.6, 7.4, rvb(190, 194, 198), M.Metal)
		piece(V(0.25, 0.3, 5.2), s * 3.05, -0.75, 0, NOIR, S)
	end
	piece(V(3, 0.45, 0.2), 0, -0.3, -7.38, NOIR, S) piece(V(6.2, 0.14, 1), 0, -0.85, -7.1, NOIR, S) piece(V(1.8, 0.45, 0.1), 0, -0.15, 7.42, BLANC, S)
	if f.aileron then
		local ya = 0.5 + c + f.aileron
		piece(V(6, 0.16, 1.3), 0, ya, 6.4, NOIR, S, A(0.12, 0, 0))
		for _, s in { 1, -1 } do piece(V(0.16, f.aileron, 0.8), s * 1.7, 0.5 + c + f.aileron / 2, 6.2, NOIR, S) piece(V(0.14, 0.8, 1.6), s * 3, ya, 6.4, NOIR, S) end
	end
	if f.derive then piece(V(0.16, 1.7, 4.6), 0, y + 0.85, 4.9, NOIR, S) end
	local roues = inst("Model", m, { Name = "Roues" })
	for i = 1, 4 do
		local s, z = if i % 2 == 1 then -1 else 1, if i <= 2 then -4.6 else 4.6
		bloc(roues, V(1.1, 2.6, 2.6), CFrame.new(s * 2.75, -0.6, z), rvb(20, 20, 21), M.SmoothPlastic, decor({ Name = "R" .. i, Shape = Enum.PartType.Cylinder }))
	end
	for i = 1, 4 do -- jante à branches : tourne avec la roue car elle lui est soudée
		local s, z = if i % 2 == 1 then -1 else 1, if i <= 2 then -4.6 else 4.6
		for k = 0, 2 do local j = bloc(m, V(0.14, 1.8, 0.4), CFrame.new(s * 3.28, -0.6, z) * A(k * math.pi / 3, 0, 0), f.jante, M.Metal, decor({ Name = "Jante", CastShadow = false })) j:SetAttribute("Roue", "R" .. i) end
	end
	inst("VehicleSeat", m, { Name = "Siege", Size = V(2, 0.4, 2), CFrame = CFrame.new(0, 0.1, (a + b) / 2 + 0.3), Anchored = true, CanCollide = false, Color = NOIR, MaxSpeed = 0, Torque = 0, TurnSpeed = 0, HeadsUpDisplay = false, Transparency = 1 })
end

-- ---------- lumière ----------
L.ClockTime = 9.5 L.Brightness = 2.6 L.Technology = Enum.Technology.Future L.GeographicLatitude = 42 L.EnvironmentDiffuseScale = 1 L.EnvironmentSpecularScale = 1 L.OutdoorAmbient = rvb(120, 126, 136) L.GlobalShadows = true
inst("Atmosphere", L, { Density = 0.28, Offset = 0.2, Color = rvb(199, 214, 228), Decay = rvb(120, 140, 165), Glare = 0.2, Haze = 1.4 })
inst("BloomEffect", L, { Intensity = 0.35, Size = 24, Threshold = 1.6 }) inst("SunRaysEffect", L, { Intensity = 0.06, Spread = 0.6 }) inst("ColorCorrectionEffect", L, { Contrast = 0.08, Saturation = 0.12 })

-- ---------- scripts et données ----------
local function script(classe, nom, parent, source) return inst(classe, parent, { Name = nom, Source = source }) end
local function lire(n) return fs.readFile("src/" .. n .. ".luau") end
for _, n in { "Conduite", "Voitures" } do script("ModuleScript", n, RS, lire(n)) end
script("ModuleScript", "GenererTerrain", SS, lire("GenererTerrain"))
script("Script", "Serveur", SSS, lire("Serveur.server"))
script("LocalScript", "Pilote", jeu:GetService("StarterPlayer"):FindFirstChild("StarterPlayerScripts") or inst("StarterPlayerScripts", jeu:GetService("StarterPlayer"), {}), lire("Pilote.client"))
inst("RemoteEvent", RS, { Name = "Choisir" })
local t = { "return { ids = { 'aria', 'lupo', 'kaze', 'zenith' }, couleurs = { Color3.fromRGB(178,15,10), Color3.fromRGB(11,63,168), Color3.fromRGB(230,168,0), Color3.fromRGB(233,234,236), Color3.fromRGB(16,17,20), Color3.fromRGB(12,90,48), Color3.fromRGB(125,133,140), Color3.fromRGB(221,74,5) },\nroutes = {\n" }
local rang = {}
for i, r in D.routes do
	rang[r.nom] = i
	local pts = {}
	for k, p in r.p do pts[k] = string.format("{%.2f,%.2f,%.2f}", p[1], p[2], p[3]) end
	table.insert(t, string.format("{ nom = %q, l = %.2f, circuit = %s, p = {%s} },\n", r.nom, r.l, tostring(r.circuit), table.concat(pts, ",")))
end
table.insert(t, string.format("},\ndeparts = { circuit = { route = %d, i = %d }, corniche = { route = %d, i = 20 }, col = { route = %d, i = 145 }, ville = { route = %d, i = 20 } } }\n", rang.Circuit, #cir.p - 8, rang.Corniche, rang["Col des Aigles"], rang["Avenue 3"]))
script("ModuleScript", "Routes", RS, table.concat(t))
local rel, H = dossier("Relief", SS), D.relief
local PART, k = 180000, 0
for i = 1, #H.code, PART do k += 1 script("ModuleScript", "H" .. k, rel, "return [[" .. string.sub(H.code, i, i + PART - 1) .. "]]") end
script("ModuleScript", "Infos", rel, string.format("return { n = %d, pas = %d, demi = %d, morceaux = %d, depart = { %.1f, %.1f }, alphabet = [[%s]] }", H.n, H.pas, H.demi, k, sx, sz, H.alphabet))

fs.writeFile("dist/HorizonCorse.rbxl", roblox.serializePlace(jeu))
print(nb .. " pièces", k .. " morceaux de relief")
