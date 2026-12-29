local Players, RS, Run, UIS, SG = game:GetService("Players"), game:GetService("ReplicatedStorage"), game:GetService("RunService"), game:GetService("UserInputService"), game:GetService("StarterGui")
local C, R = require(RS.Conduite) :: any, require(RS.Routes) :: any
local VOITURES = require(RS.Voitures) :: any
local moi = Players.LocalPlayer
local dossier = workspace:WaitForChild("Voitures")
local cam = workspace.CurrentCamera
local choix = { voiture = "aria", lieu = "circuit", couleur = 1 }

-- ---------- interface ----------
local ecran = Instance.new("ScreenGui") ecran.Name = "HorizonCorse" ecran.ResetOnSpawn = false ecran.Parent = moi:WaitForChild("PlayerGui")
local ROUGE, FOND, CLAIR = Color3.fromRGB(224, 48, 30), Color3.fromRGB(16, 18, 22), Color3.fromRGB(244, 243, 239)
local function element(classe, parent, props): any
	local e: any = Instance.new(classe)
	if e:IsA("GuiObject") then e.BorderSizePixel = 0 e.BackgroundColor3 = Color3.fromRGB(38, 42, 49) end
	if e:IsA("TextLabel") or e:IsA("TextButton") then e.FontFace = Font.fromEnum(Enum.Font.GothamBold) e.TextColor3 = CLAIR e.TextSize = 16 end
	for k, v in props do e[k] = v end
	e.Parent = parent
	return e
end
local function coins(e, r) element("UICorner", e, { CornerRadius = UDim.new(0, r) }) end
local menu = element("Frame", ecran, { Size = UDim2.fromOffset(340, 442), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 20, 0.5, 0), BackgroundColor3 = FOND, BackgroundTransparency = 0.12 })
coins(menu, 8)
local echelle = element("UIScale", menu, {})
local function ajuste() echelle.Scale = math.min(1, (cam.ViewportSize.Y - 24) / 442) end
cam:GetPropertyChangedSignal("ViewportSize"):Connect(ajuste) ajuste()
element("TextLabel", menu, { Text = "Horizon Corse", TextSize = 30, Size = UDim2.new(1, -40, 0, 40), Position = UDim2.fromOffset(20, 12), BackgroundTransparency = 1, TextXAlignment = Enum.TextXAlignment.Left })
local boutons = {}
local function peindre()
	for _, b in boutons do b.e.BackgroundColor3 = if b.cle == "couleur" then R.couleurs[b.val] elseif choix[b.cle] == b.val then ROUGE else Color3.fromRGB(38, 42, 49) if b.trait then b.trait.Enabled = choix.couleur == b.val end end
end
local function titre(t, y) element("TextLabel", menu, { Text = t, TextSize = 14, TextColor3 = Color3.fromRGB(185, 184, 178), Size = UDim2.fromOffset(300, 20), Position = UDim2.fromOffset(20, y), BackgroundTransparency = 1, TextXAlignment = Enum.TextXAlignment.Left }) end
local function bouton(cle, val, texte, x, y, l, h)
	local e = element("TextButton", menu, { Text = texte, Size = UDim2.fromOffset(l, h), Position = UDim2.fromOffset(x, y) })
	coins(e, if cle == "couleur" then 16 else 5)
	table.insert(boutons, { e = e, cle = cle, val = val, trait = if cle == "couleur" then element("UIStroke", e, { Color = CLAIR, Thickness = 3, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }) else nil })
	e.Activated:Connect(function() choix[cle] = val peindre() end)
end
titre("Voiture", 58)
for i, v in VOITURES do bouton("voiture", v.id, v.nom, 20 + (i - 1) % 2 * 153, 82 + (i - 1) // 2 * 46, 147, 40) end
titre("Départ", 180)
for i, l in { { "circuit", "Circuit" }, { "corniche", "Corniche" }, { "col", "Col des Aigles" }, { "ville", "Centre-ville" } } do bouton("lieu", l[1], l[2], 20 + (i - 1) % 2 * 153, 204 + (i - 1) // 2 * 46, 147, 40) end
titre("Couleur", 302)
for i in R.couleurs do bouton("couleur", i, "", 20 + (i - 1) * 38, 326, 32, 32) end
peindre()
local go = element("TextButton", menu, { Text = "Conduire", TextSize = 22, BackgroundColor3 = ROUGE, Size = UDim2.fromOffset(300, 50), Position = UDim2.fromOffset(20, 376) }) coins(go, 6)
go.Activated:Connect(function() RS.Choisir:FireServer(choix.voiture, choix.lieu, choix.couleur) menu.Visible = false end)
local barre = element("Frame", ecran, { Size = UDim2.fromOffset(230, 40), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 10), BackgroundTransparency = 1 })
local bMenu = element("TextButton", barre, { Text = "Menu (M)", Size = UDim2.fromOffset(100, 38) }) coins(bMenu, 6)
local bRep = element("TextButton", barre, { Text = "Replacer (R)", Size = UDim2.fromOffset(122, 38), Position = UDim2.fromOffset(108, 0) }) coins(bRep, 6)
local compteur = element("TextLabel", ecran, { Text = "0", TextSize = 64, Size = UDim2.fromOffset(200, 100), AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -14), BackgroundColor3 = FOND, BackgroundTransparency = 0.3, Visible = false, RichText = true }) coins(compteur, 8)
local chrono = element("TextLabel", ecran, { Text = "", TextSize = 18, Size = UDim2.fromOffset(220, 78), Position = UDim2.new(0, 20, 0, 60), BackgroundColor3 = FOND, BackgroundTransparency = 0.3, Visible = false }) coins(chrono, 8)
local function fmt(t) return if t then string.format("%d:%06.3f", t // 60, t % 60) else "-" end

-- ---------- conduite ----------
local volant, base, siege, voiture = 0, nil :: any, nil :: any, nil :: any
local filtre = RaycastParams.new() filtre.FilterType = Enum.RaycastFilterType.Exclude filtre.IgnoreWater = true
local function rayon(o, d)
	local r = workspace:Raycast(o, d * 5, filtre)
	if r then return r.Distance, r.Normal end
	return nil, nil
end
local function replacer()
	if not base then return end
	local p, best, dd, sens = base.Position, nil :: any, math.huge, base.CFrame.LookVector
	for _, r in R.routes do for i = 1, #r.p - 1 do local q = r.p[i] local d = (q[1] - p.X) ^ 2 + (q[3] - p.Z) ^ 2 if d < dd then best, dd = { r, i }, d end end end
	local r, i = best[1], best[2]
	local a, b = Vector3.new(unpack(r.p[i])), Vector3.new(unpack(r.p[i + 1]))
	if (b - a):Dot(sens) < 0 and not r.circuit then a, b = b, a end
	voiture:PivotTo(CFrame.lookAt(a, b) * CFrame.new(if r.circuit then 0 else r.l * 0.45, 3, 0))
	base.AssemblyLinearVelocity, base.AssemblyAngularVelocity = Vector3.zero, Vector3.zero
end
local function basculer() menu.Visible = not menu.Visible end
bMenu.Activated:Connect(basculer) bRep.Activated:Connect(replacer)
UIS.InputBegan:Connect(function(i, pris)
	if pris then return end
	if i.KeyCode == Enum.KeyCode.M then basculer() elseif i.KeyCode == Enum.KeyCode.R or i.KeyCode == Enum.KeyCode.ButtonY then replacer() end
end)

local etat: any = nil
Run.PreSimulation:Connect(function(dt)
	local perso = moi.Character
	local hum = perso and perso:FindFirstChildOfClass("Humanoid")
	local s: any = hum and hum.SeatPart
	if not (s and s:IsA("VehicleSeat") and s.Parent and s.Parent.Parent == dossier and s.Parent.PrimaryPart) then
		if base then base, siege, voiture, etat = nil, nil, nil, nil compteur.Visible = false chrono.Visible = false cam.FieldOfView = 70 end
		return
	end
	if s ~= siege then siege, voiture, base, volant = s, s.Parent, s.Parent.PrimaryPart, 0 end
	filtre.FilterDescendantsInstances = { voiture, perso }
	volant += math.clamp(s.SteerFloat - volant, -4 * dt, 4 * dt)
	local h = math.min(dt, 1 / 25)
	local J
	J, etat = C.pas({ cf = base.CFrame, vel = base.AssemblyLinearVelocity, rot = base.AssemblyAngularVelocity, masse = base.AssemblyMass, spec = VOITURES[table.find(R.ids, voiture:GetAttribute("Modele"))], gaz = s.ThrottleFloat, volant = volant, g = workspace.Gravity, rayon = rayon,
		main = UIS:IsKeyDown(Enum.KeyCode.LeftShift) or UIS:IsGamepadButtonDown(Enum.UserInputType.Gamepad1, Enum.KeyCode.ButtonX) }, h)
	for _, j in J do base:ApplyImpulseAtPosition(j[1], j[2]) end
	if base.Position.Y < -3 then replacer() end
end)

local rot = {}
Run.RenderStepped:Connect(function(dt)
	for _, m in dossier:GetChildren() do -- roues visibles de toutes les voitures
		local b, roues = m.PrimaryPart, m:FindFirstChild("Roues")
		if not b or not roues then continue end
		rot[m] = ((rot[m] or 0) + b.AssemblyLinearVelocity:Dot(b.CFrame.LookVector) * dt / 1.3) % (2 * math.pi)
		for i = 1, 4 do
			local w: any = roues:FindFirstChild("R" .. i)
			local a: any = w and w:FindFirstChild("Attache")
			if a then a.C0 = CFrame.new(if i % 2 == 1 then -C.VOIE else C.VOIE, 1.3 - C.HAUTEUR, if i <= 2 then -C.EMP else C.EMP) * CFrame.Angles(0, if i <= 2 and m == voiture and etat then -etat.angle else 0, 0) * CFrame.Angles(-rot[m], 0, 0) end
		end
	end
	if not (base and etat) then return end
	compteur.Visible = true
	compteur.Text = string.format('%d<font size="20"> km/h</font>', math.abs(etat.vitesse) * 1.4)
	cam.FieldOfView += (70 + math.min(math.abs(etat.vitesse) / 12, 18) - cam.FieldOfView) * math.min(1, dt * 4)
	local debut = moi:GetAttribute("Debut")
	chrono.Visible = debut ~= nil or moi:GetAttribute("Dernier") ~= nil
	chrono.Text = "Tour  " .. fmt(debut and workspace:GetServerTimeNow() - debut) .. "\nDernier  " .. fmt(moi:GetAttribute("Dernier")) .. "\nRecord  " .. fmt(moi:GetAttribute("Record"))
end)
dossier.ChildRemoved:Connect(function(m) rot[m] = nil end)
task.spawn(function() while not pcall(SG.SetCore, SG, "SendNotification", { Title = "Horizon Corse", Text = "Choisis ta voiture puis Conduire. Maj : frein à main. R : replacer.", Duration = 9 }) do task.wait(1) end end)
