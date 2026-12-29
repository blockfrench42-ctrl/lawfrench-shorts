-- lune run test.luau : physique de la voiture, puis relecture du fichier de map
local roblox, fs, luau = require("@lune/roblox"), require("@lune/fs"), require("@lune/luau")
local env = { Vector3 = roblox.Vector3, CFrame = roblox.CFrame, Color3 = roblox.Color3 }
local function charge(src) return luau.load(luau.compile(src), { environment = env, injectGlobals = true })() end
local C, V = charge(fs.readFile("src/Conduite.luau")), charge(fs.readFile("src/Voitures.luau"))
local V3, CF = roblox.Vector3, roblox.CFrame
local function essai(spec, duree, ips, cmd, v0)
	local m, g = 76, 196.2
	local I = V3.new(m * (14 ^ 2 + 1.3 ^ 2) / 12, m * (14 ^ 2 + 36) / 12, m * (36 + 1.3 ^ 2) / 12)
	local s = { cf = CF.new(0, 2.4, 0), vel = V3.new(0, 0, -(v0 or 0)), rot = V3.zero or V3.new(0, 0, 0), masse = m, spec = spec, g = g, gaz = 0, volant = 0, main = false }
	s.rayon = function(o, d) if d.Y > -0.05 then return nil end local t = -o.Y / d.Y if t > 0 and t < 5 then return t, V3.new(0, 1, 0) end return nil end
	local dt, etat = 1 / ips, nil
	for k = 1, duree * ips do
		cmd(s, k * dt)
		local J J, etat = C.pas(s, dt)
		local dv, dw = V3.new(0, -g * dt, 0), V3.new(0, 0, 0)
		for _, j in J do dv += j[1] / m local l = s.cf:VectorToObjectSpace((j[2] - s.cf.Position):Cross(j[1])) dw += s.cf:VectorToWorldSpace(V3.new(l.X / I.X, l.Y / I.Y, l.Z / I.Z)) end
		s.vel += dv s.rot += dw
		local a = s.rot.Magnitude * dt
		local r = s.cf - s.cf.Position
		if a > 1e-7 then r = CF.fromAxisAngle(s.rot.Unit, a) * r end
		s.cf = CF.new(s.cf.Position + s.vel * dt) * r
		assert(s.cf.Position.Magnitude < 1e5 and s.cf.Position.Y == s.cf.Position.Y, "explosion")
		assert(s.cf.UpVector.Y > 0.8, spec.nom .. " se retourne")
	end
	return s, etat
end
for _, spec in V do for _, ips in { 60, 30 } do
	local r = essai(spec, 4, ips, function() end)
	assert(math.abs(r.cf.Position.Y - C.HAUTEUR) < 0.15 and r.vel.Magnitude < 0.5, "repos")
	local a = essai(spec, 25, ips, function(s) s.gaz = 1 end)
	assert(math.abs(a.cf.Position.X) < 5 and a.cf.Position.Z < 0, "tout droit")
	local d, e = essai(spec, 3, ips, function(s) s.gaz = 0.3 s.volant = 1 end, 90)
	assert(d.cf.Position.X > 10, "volant à droite tourne à droite")
	local f = essai(spec, 4, ips, function(s, t) s.gaz = if s.vel.Z < -3 then -1 else 0 end, 150)
	assert(f.vel.Magnitude < 5, "freinage")
	local b = essai(spec, 3, ips, function(s) s.gaz = -1 end)
	assert(b.cf.Position.Z > 10, "marche arrière")
	-- dérive : angle entre le cap et la trajectoire, volant à fond à 100 studs/s
	local function derive(main) local maxi = 0 essai(spec, 1, ips, function(q) q.gaz = 0.4 q.volant = 1 q.main = main if q.vel.Magnitude > 20 then maxi = math.max(maxi, math.deg(math.acos(math.clamp(q.cf.LookVector:Dot(q.vel.Unit), -1, 1)))) end end, 100) return maxi end
	local d1, d2 = derive(false), derive(true)
	print(spec.nom, ips, string.format("vmax %d  virage x=%d v=%d  arrêt en %d  dérive %d° / %d° au frein à main", a.vel.Magnitude * 1.4, d.cf.Position.X, e.vitesse, -f.cf.Position.Z, d1, d2))
	assert(d1 < 25, "tête-à-queue sans frein à main")
	assert(d2 > d1 and d2 < 100, "frein à main trop violent ou sans effet")
end end
local jeu = roblox.deserializePlace(fs.readFile("dist/HorizonCorse.rbxl"))
local W, n = jeu:GetService("Workspace"), 0
for _, p in W:GetDescendants() do if p:IsA("BasePart") then n += 1 local s = p.Size assert(s.X <= 2048 and s.Y <= 2048 and s.Z <= 2048 and s.X > 0 and s.Z > 0, p.Name) end end
for _, x in { "Conduite", "Voitures", "Routes", "Choisir" } do assert(jeu:GetService("ReplicatedStorage"):FindFirstChild(x), x) end
local I = charge(jeu:GetService("ServerStorage").Relief.Infos.Source)
local code = 0 for k = 1, I.morceaux do code += #charge(jeu:GetService("ServerStorage").Relief["H" .. k].Source) end
assert(code == I.n * I.n * 2, "relief complet")
local R = charge(jeu:GetService("ReplicatedStorage").Routes.Source)
for _, d in R.departs do assert(R.routes[d.route].p[d.i + 1], "départ") end
print("OK", n, "pièces dans la map")
