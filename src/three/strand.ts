import { Vector3 } from 'three'
import { CENTER, FOCUS_CENTER_END, LAST_BEAD, NODE_KINDS, type NodeKind } from '../engine/rosary'

/**
 * The hanging strand.
 *
 * Every bead is a particle joined to its neighbours by a fixed length of chain. The bead being
 * prayed is held at the origin, as if between thumb and finger; prayed beads slip down below it
 * and the coming ones descend from above. A guide shape (a long loop draped over a support high
 * above the hand) keeps the strand composed and untangled, while the particles add weight,
 * sway and the small tug that runs along the chain each time a bead is drawn through.
 */
export const RADIUS: Record<NodeKind, number> = { small: 0.2, large: 0.265, center: 0.36, crucifix: 0.62 }
const COUNT = NODE_KINDS.length
const LOOP_R = 1.05
/** How far below the hand the loop may hang before it starts turning round. */
const MAX_DROP = 11.6

const gapBetween = (a: NodeKind, b: NodeKind) => {
  if (a === 'crucifix' || b === 'crucifix') return 0.42
  if (a === 'center' || b === 'center') return 0.34
  return a === 'large' || b === 'large' ? 0.46 : 0.1
}
/** Rest length from node i to the next one; the last entry closes the loop at the centrepiece. */
export const REST = NODE_KINDS.map((k, i) => {
  const next = i === LAST_BEAD ? 'center' : NODE_KINDS[i + 1]
  return RADIUS[k] + RADIUS[next] + gapBetween(k, next)
})

/** Distance of each pendant node below the centrepiece. */
const pendant: number[] = []
{
  let d = 0
  pendant[CENTER] = 0
  for (let i = CENTER - 1; i >= 0; i--) pendant[i] = d += REST[i]
}
/** Distance of each loop node from the centrepiece, going round the loop. */
const around: number[] = []
let LOOP = 0
{
  around[CENTER] = 0
  for (let i = CENTER; i <= LAST_BEAD; i++) around[i + 1] = LOOP += REST[i]
}

const lerpAt = (table: number[], f: number) => {
  const i = Math.floor(f)
  const t = f - i
  return t === 0 ? table[i] : table[i] * (1 - t) + table[i + 1] * t
}
const mod = (a: number, n: number) => ((a % n) + n) % n
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c) }

const STRAIGHT = (LOOP - 2 * Math.PI * LOOP_R) / 2
/** Point on the draped loop at arc length a from its lowest point, rising along the left strand. */
function drape(a: number, out: Vector3) {
  a = mod(a + LOOP / 2, LOOP) - LOOP / 2
  const side = a < 0 ? 1 : -1
  const t = Math.abs(a)
  const q = (Math.PI * LOOP_R) / 2
  if (t < q) {
    const w = t / LOOP_R
    return out.set(side * Math.sin(w) * LOOP_R, LOOP_R * (1 - Math.cos(w)), 0)
  }
  if (t < q + STRAIGHT) return out.set(side * LOOP_R, LOOP_R + t - q, 0)
  const w = Math.min((t - q - STRAIGHT) / LOOP_R, Math.PI / 2)
  return out.set(side * Math.cos(w) * LOOP_R, LOOP_R + STRAIGHT + Math.sin(w) * LOOP_R, 0)
}

const tmp = new Vector3()
const center = new Vector3()

/** Writes where every node would rest for a given focus, with the held bead at the origin. */
export function guide(focus: number, out: Vector3[], hold: Vector3) {
  let bottom = 0
  if (focus > CENTER) {
    const at = lerpAt(around, Math.min(focus, FOCUS_CENTER_END))
    bottom = Math.max(0, at - MAX_DROP)
    // Returning to the crucifix the loop turns the rest of the way, so the rosary hangs whole again.
    if (focus > FOCUS_CENTER_END) bottom += (LOOP - bottom) * smooth(focus - FOCUS_CENTER_END)
  }
  drape(-bottom, center)
  const inward = (-center.x / LOOP_R) * 0.55 * smooth(center.y / 1.5)
  const pend = (d: number, v: Vector3) => {
    const k = smooth(d / 1.6)
    return v.set(center.x + inward * k, center.y - d, center.z + 0.42 * k * smooth(center.y / 1.2))
  }
  for (let i = 0; i < COUNT; i++) {
    if (i <= CENTER) pend(pendant[i], out[i])
    else drape(around[i] - bottom, out[i])
  }
  if (focus <= CENTER) pend(lerpAt(pendant, focus), hold)
  else if (focus <= FOCUS_CENTER_END) drape(lerpAt(around, focus) - bottom, hold)
  else {
    const t = focus - FOCUS_CENTER_END
    hold.copy(center).lerp(pend(pendant[0], tmp), smooth(t))
  }
  for (const v of out) v.sub(hold)
}

export class Strand {
  pos = Array.from({ length: COUNT }, () => new Vector3())
  private prev = Array.from({ length: COUNT }, () => new Vector3())
  private rest = Array.from({ length: COUNT }, () => new Vector3())
  private hold = new Vector3()
  /** Smoothed focus: where the hand currently is. */
  focus = 0
  private speed = 0
  private time = 0
  private carry = 0

  constructor(focus = 0) {
    this.reset(focus)
  }

  reset(focus: number) {
    this.focus = focus
    this.speed = 0
    guide(focus, this.rest, this.hold)
    this.pos.forEach((p, i) => { p.copy(this.rest[i]); this.prev[i].copy(p) })
  }

  /** Gives the strand a push, e.g. when the view is swung round. */
  nudge(x: number, z: number) {
    for (let i = 0; i < COUNT; i++) {
      const w = Math.min(1, Math.abs(this.rest[i].y) / 4)
      this.prev[i].x -= x * w
      this.prev[i].z -= z * w
    }
  }

  step(dt: number, target: number, calm: boolean) {
    dt = Math.min(dt, 1 / 20)
    // Critically damped travel of the hand, with a speed limit so distant moves stay legible.
    const w = calm ? 14 : 6.5
    const a = w * w * (target - this.focus) - 2 * w * this.speed
    this.speed = Math.max(-16, Math.min(16, this.speed + a * dt))
    this.focus += this.speed * dt
    if (Math.abs(target - this.focus) < 1e-4 && Math.abs(this.speed) < 1e-3) { this.focus = target; this.speed = 0 }
    this.focus = Math.min(62, Math.max(0, this.focus))
    guide(this.focus, this.rest, this.hold)

    if (calm) {
      this.pos.forEach((p, i) => { p.copy(this.rest[i]); this.prev[i].copy(p) })
      return
    }
    const h = 1 / 120
    this.carry = Math.min(this.carry + dt, h * 6)
    while (this.carry >= h) {
      this.carry -= h
      this.substep(h)
    }
  }

  private substep(h: number) {
    this.time += h
    const { pos, prev, rest } = this
    const breath = Math.sin(this.time * 0.7) * 0.05 + Math.sin(this.time * 0.43 + 1) * 0.05
    for (let i = 0; i < COUNT; i++) {
      const p = pos[i], q = prev[i], r = rest[i]
      // Firm near the hand, loose further away.
      const d = r.length()
      const firm = Math.exp(-d * d * 1.1)
      const k = 16 + firm * 900
      const c = 2.4 + firm * 50
      const vx = (p.x - q.x) / h, vy = (p.y - q.y) / h, vz = (p.z - q.z) / h
      q.copy(p)
      const loose = Math.min(1, d / 5)
      p.x += (vx + (k * (r.x - p.x) - c * vx + breath * loose * 2) * h) * h
      p.y += (vy + (k * (r.y - p.y) - c * vy) * h) * h
      p.z += (vz + (k * (r.z - p.z) - c * vz + breath * loose) * h) * h
    }
    for (let n = 0; n < 4; n++) {
      for (let i = 0; i < COUNT; i++) this.link(i, i === LAST_BEAD ? CENTER : i + 1, REST[i])
    }
    this.separate()
  }

  private link(i: number, j: number, len: number) {
    const a = this.pos[i], b = this.pos[j]
    tmp.subVectors(b, a)
    const d = tmp.length() || 1e-6
    // Chain goes slack but does not stretch; allow slight compression.
    const err = d > len ? d - len : Math.min(0, d - len * 0.985)
    if (err === 0) return
    // The crucifix and medal are heavier than the beads, so they move less.
    const wi = i === 0 || i === CENTER ? 0.25 : 1
    const wj = j === CENTER ? 0.25 : 1
    tmp.multiplyScalar(err / d / (wi + wj))
    a.addScaledVector(tmp, wi)
    b.addScaledVector(tmp, -wj)
  }

  /** Keeps the pendant from passing through the loop. */
  private separate() {
    for (let i = 0; i <= CENTER - 1; i++) {
      const ri = i === 0 ? 0.3 : RADIUS[NODE_KINDS[i]]
      for (let j = CENTER + 2; j < LAST_BEAD; j++) {
        const a = this.pos[i], b = this.pos[j]
        const min = ri + RADIUS[NODE_KINDS[j]]
        const dy = b.y - a.y
        if (dy > min || dy < -min) continue
        tmp.subVectors(b, a)
        const d = tmp.length()
        if (d < min && d > 1e-5) {
          tmp.multiplyScalar(((min - d) / d) * 0.5)
          a.sub(tmp)
          b.add(tmp)
        }
      }
    }
  }
}
