-- Physique de la voiture : 4 suspensions par rayon et des pneus à adhérence limitée. Sans effet de bord : renvoie les impulsions à appliquer.
local C = {}
C.EMP, C.VOIE, C.HAUTEUR, C.DEBAT = 4.6, 2.75, 1.9, 0.8 -- demi-empattement, demi-voie, hauteur du châssis au repos, écrasement au repos

-- e : cf, vel, rot, masse, spec, gaz (-1..1), volant (-1 gauche..1 droite), main, g, rayon(origine, direction) -> distance?, normale?
function C.pas(e, dt: number)
	local cf, spec, g, masse = e.cf, e.spec, e.g, e.masse
	local haut, avant = cf.UpVector, cf.LookVector
	local v = e.vel:Dot(avant)
	local va = math.abs(v)
	-- butée de direction limitée par l'adhérence à haute vitesse
	local lim = math.min(spec.braquage, math.atan(C.EMP * 2 * spec.grip * g / math.max(v * v, 1)) + 0.03)
	local angle = e.volant * lim
	local freine = (e.gaz < 0 and v > 3) or (e.gaz > 0 and v < -3)
	local traction = 0
	if not freine and e.gaz > 0 then
		traction = e.gaz * spec.acc * math.max(0, 1 - (v / spec.vmax) ^ 3)
	elseif not freine and e.gaz < 0 then
		traction = e.gaz * spec.acc * 0.6 * math.max(0, 1 + v / 45)
	end
	local out, contacts, glisse = {}, 0, 0
	for i = 1, 4 do
		local av, cote = i <= 2, if i % 2 == 1 then -1 else 1
		local p = cf:PointToWorldSpace(Vector3.new(cote * C.VOIE, 0, if av then -C.EMP else C.EMP))
		local d, n = e.rayon(p + haut, -haut)
		local comp = if d then C.HAUTEUR + C.DEBAT - (d - 1) else 0
		if d and comp > 0 then
			contacts += 1
			local vp = e.vel + e.rot:Cross(p - cf.Position)
			local charge = math.clamp(masse * (g / 4 * comp / C.DEBAT - 3.2 * vp:Dot(haut)), 0, masse * g * 1.5)
			table.insert(out, { haut * charge * dt, p })
			local dir = if av then (cf * CFrame.Angles(0, -angle, 0)).LookVector else avant
			dir = (dir - n * dir:Dot(n)).Unit
			local lat = dir:Cross(n)
			local vl, vd = vp:Dot(lat), vp:Dot(dir)
			local mu = spec.grip * (if av then 1 else spec.arriere) * (if e.main and not av then 0.75 else 1)
			local maxi = mu * charge * dt
			local jd = traction * masse / 4 * dt
			if freine then
				jd = -math.sign(vd) * math.min(spec.frein * masse / 4 * dt, math.abs(vd) * masse / 4)
			elseif e.main and not av then
				jd = -math.sign(vd) * math.min(40 * masse / 4 * dt, math.abs(vd) * masse / 4)
			elseif e.gaz == 0 then
				jd = -math.sign(vd) * math.min(9 * masse / 4 * dt, math.abs(vd) * masse / 4)
			end
			local jl = -vl * masse / 4 * 0.7
			local total = math.sqrt(jd * jd + jl * jl)
			if total > maxi and total > 0 then
				glisse = math.max(glisse, math.abs(vl))
				jd, jl = jd * maxi / total, jl * maxi / total
			end
			-- appliqué près du centre de gravité : la voiture penche sans se retourner
			table.insert(out, { dir * jd + lat * jl, p - haut * 0.35 })
		end
	end
	-- résistance de l'air et appui
	table.insert(out, { (-e.vel * va * 0.0006 - haut * v * v * 0.0008 * (if contacts > 0 then 1 else 0)) * masse * dt, cf.Position })
	return out, { contacts = contacts, glisse = glisse, angle = angle, vitesse = v }
end
return C
