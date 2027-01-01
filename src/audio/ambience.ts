/**
 * All instrumental sound is synthesised here with Web Audio, so there are no recordings to license
 * and it works offline: a slow devotional pad with soft plucked notes, a church bell built from
 * the partials of a real bell, and the quiet tick of a bead passing through the fingers.
 */
let ctx: AudioContext | null = null
let musicBus: GainNode
let effectsBus: GainNode
let hall: ConvolverNode
let musicTimer: number | undefined
let bar = 0
let nextBar = 0

/**
 * The echo of a stone church. It is worked out a little at a time after the first touch, so that the touch itself
 * is never held up; until it is ready, a moment later, sounds are simply dry.
 */
async function echo(c: AudioContext, into: ConvolverNode) {
  const len = Math.floor(c.sampleRate * 4.5)
  const ir = c.createBuffer(2, len, c.sampleRate)
  for (let n = 0; n < 2; n++) {
    const d = ir.getChannelData(n)
    let low = 0
    for (let from = 0; from < len; from += 12000) {
      await new Promise((r) => setTimeout(r, 12))
      for (let i = from; i < Math.min(len, from + 12000); i++) {
        const t = i / len
        // Stone rooms lose their brightness first
        const a = 0.55 - 0.5 * t
        low += a * ((Math.random() * 2 - 1) - low)
        d[i] = low * Math.pow(1 - t, 2.6)
      }
    }
  }
  into.buffer = ir
}

function ready(): AudioContext {
  if (ctx) return ctx
  ctx = new AudioContext()
  const out = ctx.createDynamicsCompressor()
  out.threshold.value = -14
  out.connect(ctx.destination)
  musicBus = ctx.createGain()
  musicBus.gain.value = 0
  effectsBus = ctx.createGain()
  hall = ctx.createConvolver()
  void echo(ctx, hall)
  const wet = ctx.createGain()
  wet.gain.value = 0.85
  hall.connect(wet).connect(out)
  musicBus.connect(out)
  musicBus.connect(hall)
  effectsBus.connect(out)
  effectsBus.connect(hall)
  return ctx
}

/** Browsers only allow sound after a touch or key press; call this from one. */
export function unlock() {
  const c = ready()
  if (c.state === 'suspended') void c.resume()
}

const hz = (n: number) => 440 * 2 ** ((n - 69) / 12)

function pad(note: number, at: number, dur: number, level: number) {
  const c = ctx!
  const g = c.createGain()
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.setValueAtTime(420, at)
  f.frequency.linearRampToValueAtTime(900, at + dur * 0.5)
  f.frequency.linearRampToValueAtTime(380, at + dur)
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(level, at + dur * 0.35)
  g.gain.setValueAtTime(level, at + dur * 0.6)
  g.gain.linearRampToValueAtTime(0, at + dur)
  f.connect(g).connect(musicBus)
  for (const [type, detune, amt] of [['sawtooth', -5, 0.22], ['sawtooth', 6, 0.22], ['sine', 0, 0.8]] as const) {
    const o = c.createOscillator()
    const a = c.createGain()
    o.type = type
    o.frequency.value = hz(note)
    o.detune.value = detune
    a.gain.value = amt
    o.connect(a).connect(f)
    o.start(at)
    o.stop(at + dur + 0.1)
  }
}

function pluck(note: number, at: number, level: number) {
  const c = ctx!
  ;[1, 2, 3.01].forEach((m, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = i ? 'sine' : 'triangle'
    o.frequency.value = hz(note) * m
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(level / (1 + i * 3), at + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 3.4 / (1 + i * 0.8))
    o.connect(g).connect(musicBus)
    o.start(at)
    o.stop(at + 3.6)
  })
}

/** Slow modal progression in F, voiced low and open. */
const CHORDS = [[41, 53, 60, 65, 69], [38, 53, 57, 62, 65], [46, 53, 58, 62, 65], [48, 52, 60, 64, 67], [41, 48, 57, 60, 65], [43, 50, 58, 62, 67], [46, 53, 58, 65, 70], [48, 53, 60, 65, 67]]
const BAR = 9.5
function schedule() {
  const c = ctx!
  if (nextBar < c.currentTime) nextBar = c.currentTime + 0.1
  while (nextBar < c.currentTime + 3) {
    const chord = CHORDS[bar % CHORDS.length]
    chord.forEach((n, i) => pad(n, nextBar, BAR * 1.45, i ? 0.05 : 0.085))
    const notes = 2 + Math.floor(Math.random() * 3)
    for (let i = 0; i < notes; i++) pluck(chord[1 + Math.floor(Math.random() * 4)] + 12, nextBar + 0.8 + i * (BAR / notes) + Math.random() * 0.8, 0.045)
    nextBar += BAR
    bar++
  }
}

export function setMusic(on: boolean, volume: number) {
  if (!on && !ctx) return
  const c = ready()
  const g = musicBus.gain
  g.cancelScheduledValues(c.currentTime)
  g.setTargetAtTime(on ? volume : 0, c.currentTime, on ? 1.4 : 0.5)
  if (on && musicTimer === undefined) {
    schedule()
    musicTimer = window.setInterval(schedule, 1000)
  } else if (!on && musicTimer !== undefined) {
    clearInterval(musicTimer)
    musicTimer = undefined
  }
}

export function setEffectsVolume(v: number) {
  if (ctx) effectsBus.gain.setTargetAtTime(v, ctx.currentTime, 0.05)
}

/** Frequency ratio, loudness and decay (s) of a church bell's partials: hum, prime, tierce, quint, nominal… */
const PARTIALS = [[0.5, 0.55, 9], [1, 0.75, 6.5], [1.183, 0.5, 5], [1.506, 0.28, 3.8], [2, 0.7, 3.4], [2.514, 0.2, 1.9], [2.662, 0.18, 1.7], [3.011, 0.22, 1.3], [4.166, 0.14, 0.8], [5.433, 0.08, 0.5]]
export function bell(volume: number, strokes = 1, base = 262) {
  if (volume <= 0) return
  const c = ready()
  setEffectsVolume(volume)
  for (let s = 0; s < strokes; s++) {
    const at = c.currentTime + 0.03 + s * 2.6
    for (const [ratio, level, decay] of PARTIALS) {
      const o = c.createOscillator()
      const g = c.createGain()
      o.frequency.value = base * ratio * (1 + (Math.random() - 0.5) * 0.0015)
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(level * 0.13, at + 0.006)
      g.gain.exponentialRampToValueAtTime(0.00005, at + decay)
      o.connect(g).connect(effectsBus)
      o.start(at)
      o.stop(at + decay + 0.1)
    }
  }
}

/** A bead slipping along the cord and touching the next one. */
export function beadTick(volume: number, hard: boolean) {
  if (volume <= 0 || !ctx) return
  const c = ctx
  setEffectsVolume(volume)
  const at = c.currentTime + 0.12
  const b = c.createBuffer(1, c.sampleRate * 0.04, c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.004))
  const n = c.createBufferSource()
  const f = c.createBiquadFilter()
  const g = c.createGain()
  n.buffer = b
  f.type = 'bandpass'
  f.frequency.value = (hard ? 3400 : 1250) * (0.92 + Math.random() * 0.16)
  f.Q.value = hard ? 9 : 5
  g.gain.value = hard ? 0.5 : 0.85
  n.connect(f).connect(g).connect(effectsBus)
  n.start(at)
}
