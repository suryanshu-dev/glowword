// Short tones made in the browser, so there are no sound files to load.
let audio = null, quiet = false
try { quiet = localStorage.getItem('glowword-quiet') === '1' } catch {}

function tone(hz, at, long, { to = hz, type = 'triangle', loud = .16 } = {}) {
  if (quiet) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
    const t = audio.currentTime + at, osc = audio.createOscillator(), gain = audio.createGain()
    osc.type = type; osc.frequency.setValueAtTime(hz, t); osc.frequency.exponentialRampToValueAtTime(to, t + long)
    gain.gain.setValueAtTime(.0001, t); gain.gain.exponentialRampToValueAtTime(loud, t + .012); gain.gain.exponentialRampToValueAtTime(.0001, t + long)
    osc.connect(gain).connect(audio.destination); osc.start(t); osc.stop(t + long + .02)
  } catch {} // no audio device: play on in silence
}
export const sound = {
  key: () => tone(420, 0, .05, { loud: .05 }),
  no: () => tone(190, 0, .14, { to: 150 }),
  // One note per letter as it is revealed: high for the right place, middle for elsewhere, low for absent.
  reveal: (marks, gap) => marks.forEach((m, i) => tone([240, 520, 780][m] * (1 + i * .03), i * gap, .18, { type: m ? 'triangle' : 'sine', loud: m ? .12 : .06 })),
  win: () => [523, 659, 784, 1047, 1319].forEach((hz, i) => tone(hz, i * .09, .4)),
  lose: () => { tone(330, 0, .25, { to: 220 }); tone(220, .2, .5, { to: 120 }) },
  get quiet() { return quiet },
  toggle() { quiet = !quiet; try { localStorage.setItem('glowword-quiet', quiet ? '1' : '0') } catch {} },
}
