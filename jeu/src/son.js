// Son entièrement synthétisé : moteur (harmoniques calées sur l'allumage), pneus, vent, chocs.
export class Son {
  constructor(cyl) {
    const c = this.c = new AudioContext(), sortie = this.sortie = c.createGain(); sortie.gain.value = 0; const comp = c.createDynamicsCompressor(); sortie.connect(comp).connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const bruit = (type, f, q) => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(sortie); s.start(); return { b, g }; };
    this.sat = c.createWaveShaper(); this.sat.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 512 - 1) * 3.2)); this.filtre = c.createBiquadFilter(); this.filtre.type = 'lowpass'; this.filtre.Q.value = 1.1; this.gm = c.createGain(); this.pre = c.createGain(); this.pre.connect(this.sat).connect(this.filtre).connect(this.gm).connect(sortie);
    this.osc = [[.5, .34, 'sawtooth'], [1, .5, 'sawtooth'], [1.005, .25, 'square'], [1.5, .16, 'sawtooth'], [2, .22, 'triangle'], [.25, .2, 'sine']].map(([m, g, t]) => { const o = c.createOscillator(), a = c.createGain(); o.type = t; a.gain.value = g; o.connect(a).connect(this.pre); o.start(); return { o, m }; });
    this.admission = bruit('bandpass', 700, .8); this.pneus = bruit('bandpass', 1150, 5); this.vent = bruit('lowpass', 500, .5); this.route = bruit('lowpass', 220, .7); this.coup = bruit('lowpass', 420, .8); this.cyl = cyl;
  }
  maj(v, actif) {
    const t = this.c.currentTime, met = (p, x, k = .03) => p.setTargetAtTime(x, t, k), f = v.tr / 60 * this.cyl / 2, k = v.tr / v.s.rupteur, vit = Math.abs(v.vitesse), gl = Math.max(...v.roues.map(r => r.surf < 2 ? r.glisse : 0)), terre = v.roues.some(r => r.surf > 1 && !r.enlair);
    met(this.sortie.gain, actif ? .55 : 0, .08); for (const { o, m } of this.osc) met(o.frequency, f * m, .015);
    met(this.pre.gain, .25 + v.gaz * .75); met(this.filtre.frequency, 350 + k * 1900 + v.gaz * 2600 * k); met(this.gm.gain, .09 + v.gaz * .13 + k * .07);
    met(this.admission.g.gain, v.gaz * k * .12); met(this.admission.b.frequency, 400 + f * 2);
    met(this.pneus.g.gain, Math.min(.3, Math.max(0, gl - .5) * .08), .05); met(this.pneus.b.frequency, 900 + Math.min(gl, 12) * 45);
    met(this.vent.g.gain, Math.min(.35, (vit / 75) ** 2 * .3)); met(this.route.g.gain, (terre ? .5 : .1) * Math.min(1, vit / 25));
    if (v.choc > 1.2) { const g = this.coup.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.min(1.4, v.choc * .12), t); g.setTargetAtTime(0, t + .03, .09); }
  }
}
