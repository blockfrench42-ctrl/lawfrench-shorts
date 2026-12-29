local Players, RS, SS, Lighting = game:GetService("Players"), game:GetService("ReplicatedStorage"), game:GetService("ServerStorage"), game:GetService("Lighting")
local R = require(RS.Routes) :: any
local VOITURES = require(RS.Voitures) :: any
local dossier = workspace.Voitures
local choisir = RS.Choisir
task.spawn(require(SS.GenererTerrain) :: any)

local garage, dernier, tours = {}, {}, {}
local function retirer(j) if garage[j] then garage[j]:Destroy() garage[j] = nil end end

local function creer(j: Player, id, lieu, teinte)
	-- tout ce qui vient du joueur est vérifié ici
	local spec
	for _, v in VOITURES do if v.id == id then spec = v end end
	local depart = type(lieu) == "string" and R.departs[lieu]
	local couleur = type(teinte) == "number" and R.couleurs[teinte]
	local perso = j.Character
	local hum = perso and perso:FindFirstChildOfClass("Humanoid")
	if not (spec and depart and couleur and perso and hum) or hum.Health <= 0 then return end
	if os.clock() - (dernier[j] or 0) < 2 then return end
	dernier[j] = os.clock()
	hum.Sit = false
	retirer(j)

	local route = R.routes[depart.route]
	local a, b = route.p[depart.i], route.p[depart.i + 1]
	local A, B = Vector3.new(a[1], a[2], a[3]), Vector3.new(b[1], b[2], b[3])
	local cf = CFrame.lookAt(A, B)
	-- première place libre, en reculant le long de la route
	local place = 0
	while place < 12 do
		local p, libre = (cf * CFrame.new(route.l * 0.45, 3, place * 20)).Position, true
		for _, m in dossier:GetChildren() do if (m:GetPivot().Position - p).Magnitude < 14 then libre = false end end
		if libre then break end
		place += 1
	end
	cf = cf * CFrame.new(route.l * 0.45, 3, place * 20)

	local m = SS.Modeles[id]:Clone()
	m.Name = j.Name
	local base = m.PrimaryPart :: BasePart
	m:PivotTo(cf)
	for _, p in m:GetDescendants() do
		if p:IsA("BasePart") then
			if p:GetAttribute("Peinture") then p.Color = couleur end
			if p ~= base then
				p.Massless = true
				p.CanCollide = false
				local w: any = Instance.new(if p.Parent.Name == "Roues" then "Weld" else "WeldConstraint")
				w.Name = "Attache"
				w.Part0, w.Part1 = (if p:GetAttribute("Roue") then m.Roues[p:GetAttribute("Roue")] else base), p
				if w:IsA("Weld") then w.C0 = base.CFrame:ToObjectSpace(p.CFrame) end
				w.Parent = p
			end
		end
	end
	m.Parent = dossier
	garage[j] = m
	pcall(function() j:RequestStreamAroundAsync(cf.Position, 5) end)
	if garage[j] ~= m or not perso.Parent then return end
	for _, p in m:GetDescendants() do if p:IsA("BasePart") then p.Anchored = false end end
	perso:PivotTo(cf * CFrame.new(0, 4, 0))
	m.Siege:Sit(hum) -- le siège donne au conducteur le contrôle physique de la voiture
end
choisir.OnServerEvent:Connect(creer)

Players.PlayerAdded:Connect(function(j)
	local s = Instance.new("Folder") s.Name = "leaderstats"
	local a = Instance.new("NumberValue") a.Name = "Record (s)" a.Parent = s
	local b = Instance.new("IntValue") b.Name = "Tours" b.Parent = s
	s.Parent = j
end)
Players.PlayerRemoving:Connect(function(j) retirer(j) dernier[j] = nil tours[j] = nil end)

-- Chronomètre tenu par le serveur : il faut passer tous les points du circuit dans l'ordre
local circuit
for _, r in R.routes do if r.circuit then circuit = r end end
local n = #circuit.p - 1
local function chrono(j, pos)
	local best, d2 = 1, math.huge
	for i = 1, n do
		local p = circuit.p[i]
		local d = (p[1] - pos.X) ^ 2 + (p[3] - pos.Z) ^ 2
		if d < d2 then best, d2 = i, d end
	end
	local t = tours[j]
	if d2 > (circuit.l + 25) ^ 2 then
		if t then tours[j] = nil j:SetAttribute("Debut", nil) end
		return
	end
	if not t then tours[j] = { pres = best, max = 0 } return end
	if t.pres > n * 0.9 and best < n * 0.1 then
		local maintenant = workspace:GetServerTimeNow()
		if t.debut and t.max > n * 0.9 then
			local temps = math.floor((maintenant - t.debut) * 1000 + 0.5) / 1000
			local s = j:FindFirstChild("leaderstats")
			if s then
				s.Tours.Value += 1
				local rec = s["Record (s)"]
				if rec.Value == 0 or temps < rec.Value then rec.Value = temps j:SetAttribute("Record", temps) end
			end
			j:SetAttribute("Dernier", temps)
		end
		t.debut, t.max = maintenant, best
		j:SetAttribute("Debut", maintenant)
	elseif best > t.max and best - t.max < 12 then
		t.max = best
	end
	t.pres = best
end

-- Jour et nuit : 24 heures en 24 minutes
local nuitAvant: boolean? = nil
while true do
	local dt = task.wait(0.1)
	Lighting.ClockTime = (Lighting.ClockTime + dt / 60) % 24
	local nuit = Lighting.ClockTime < 6.3 or Lighting.ClockTime > 17.8
	if nuit ~= nuitAvant then
		nuitAvant = nuit
		for _, p in workspace.Carte.Lampes:GetChildren() do
			p.Material = if nuit then Enum.Material.Neon else Enum.Material.SmoothPlastic
			p.Lumiere.Enabled = nuit
		end
	end
	for j, m in garage do
		local base = m.PrimaryPart
		if not base or not m.Parent then garage[j] = nil continue end
		for _, l in m:GetDescendants() do if l:IsA("SpotLight") then l.Enabled = nuit end end
		if m.Siege.Occupant then chrono(j, base.Position) end
	end
end
