import { BufferAttribute, BufferGeometry, Vector3 } from 'three'

/** Small signed-distance toolkit used to sculpt the corpus and the medal as single cast pieces. */
type V = [number, number, number]
export type Sdf = (x: number, y: number, z: number) => number

const len = Math.hypot
export const ball = (x: number, y: number, z: number, c: V, r: number) => len(x - c[0], y - c[1], z - c[2]) - r
export const egg = (x: number, y: number, z: number, c: V, r: V) => {
  const a = len((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2])
  const b = len((x - c[0]) / r[0] ** 2, (y - c[1]) / r[1] ** 2, (z - c[2]) / r[2] ** 2) || 1e-6
  return (a * (a - 1)) / b
}
export const limb = (x: number, y: number, z: number, a: V, b: V, ra: number, rb: number) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]
  const px = x - a[0], py = y - a[1], pz = z - a[2]
  const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)))
  return len(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t)
}
export const join = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

/** Naive surface nets: one vertex per crossing cell, normals from the field itself. */
export function sculpt(f: Sdf, min: V, max: V, step: number): BufferGeometry {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / step) + 1)
  const [nx, ny, nz] = n
  const field = new Float32Array(nx * ny * nz)
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k)
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    field[at(i, j, k)] = f(min[0] + i * step, min[1] + j * step, min[2] + k * step)
  const ids = new Int32Array(nx * ny * nz).fill(-1)
  const verts: number[] = [], normals: number[] = [], index: number[] = []
  const g = new Vector3()
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0
    for (let e = 0; e < 12; e++) {
      const ax = e >> 2, u = e & 1, v = (e >> 1) & 1
      const p = [0, 0, 0]
      p[(ax + 1) % 3] = u
      p[(ax + 2) % 3] = v
      const a = field[at(i + p[0], j + p[1], k + p[2])]
      p[ax] = 1
      const b = field[at(i + p[0], j + p[1], k + p[2])]
      if (a < 0 === b < 0) continue
      p[ax] = a / (a - b)
      sx += p[0]; sy += p[1]; sz += p[2]; c++
    }
    if (!c) continue
    const x = min[0] + (i + sx / c) * step, y = min[1] + (j + sy / c) * step, z = min[2] + (k + sz / c) * step
    const h = step * 0.5
    g.set(f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)).normalize()
    ids[at(i, j, k)] = verts.length / 3
    verts.push(x, y, z)
    normals.push(g.x, g.y, g.z)
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    if (flip) index.push(a, c, b, a, d, c)
    else index.push(a, b, c, a, c, d)
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = field[at(i, j, k)] < 0
    if (s !== field[at(i + 1, j, k)] < 0) quad(ids[at(i, j - 1, k - 1)], ids[at(i, j, k - 1)], ids[at(i, j, k)], ids[at(i, j - 1, k)], !s)
    if (s !== field[at(i, j + 1, k)] < 0) quad(ids[at(i - 1, j, k - 1)], ids[at(i - 1, j, k)], ids[at(i, j, k)], ids[at(i, j, k - 1)], !s)
    if (s !== field[at(i, j, k + 1)] < 0) quad(ids[at(i - 1, j - 1, k)], ids[at(i, j - 1, k)], ids[at(i, j, k)], ids[at(i - 1, j, k)], !s)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(new Float32Array(verts), 3))
  geo.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  geo.setIndex(index)
  return geo
}

/** The figure of Christ, sized for a cross whose arms meet at y = 0.26. */
const corpusField: Sdf = (x, y, z) => {
  const ax = Math.abs(x)
  // Slight S-curve of the hanging body
  const lean = Math.sin((y + 0.1) * 5) * 0.012
  const bx = x - lean
  const abx = Math.abs(bx)
  let d = egg(bx, y, z, [0, 0.21, 0.105], [0.088, 0.1, 0.055])
  d = join(d, egg(bx, y, z, [0, 0.09, 0.098], [0.066, 0.1, 0.044]), 0.05)
  d = join(d, limb(abx, y, z, [0.03, 0.245, 0.145], [0.055, 0.235, 0.135], 0.022, 0.018), 0.035)
  d = join(d, limb(ax, y, z, [0.07, 0.262, 0.1], [0.25, 0.292, 0.085], 0.034, 0.022), 0.035)
  d = join(d, limb(ax, y, z, [0.25, 0.292, 0.085], [0.42, 0.335, 0.066], 0.023, 0.013), 0.02)
  d = join(d, egg(ax, y, z, [0.452, 0.345, 0.064], [0.03, 0.019, 0.013]), 0.015)
  // Neck, bowed head, hair, beard
  d = join(d, limb(x, y, z, [0, 0.29, 0.105], [0.022, 0.345, 0.125], 0.028, 0.026), 0.025)
  let head = egg(x, y, z, [0.036, 0.378, 0.145], [0.04, 0.054, 0.046])
  head = join(head, egg(x, y, z, [0.036, 0.392, 0.125], [0.052, 0.054, 0.048]), 0.012)
  head = join(head, limb(x, y, z, [0.074, 0.37, 0.12], [0.078, 0.305, 0.13], 0.018, 0.011), 0.02)
  head = join(head, limb(x, y, z, [-0.006, 0.37, 0.12], [-0.012, 0.31, 0.12], 0.016, 0.01), 0.02)
  head = join(head, egg(x, y, z, [0.042, 0.33, 0.163], [0.018, 0.022, 0.014]), 0.02)
  // Crown of thorns
  const cr = len(len(x - 0.036, z - 0.13) - 0.053, y - 0.413)
  head = join(head, cr - 0.0085 - 0.003 * Math.sin(Math.atan2(z - 0.13, x - 0.036) * 14), 0.006)
  d = join(d, head, 0.014)
  // Hips and loincloth with folds
  d = join(d, egg(bx, y, z, [0, 0.0, 0.095], [0.074, 0.06, 0.05]), 0.04)
  const fold = 0.004 * Math.sin((x * 1.1 + y * 0.8) * 130)
  const cloth = Math.max(egg(x, y, z, [0.004, -0.065, 0.098], [0.092, 0.11, 0.064]) + fold, y - 0.012 - x * 0.25, -0.15 - y)
  d = join(d, cloth, 0.008)
  d = join(d, limb(x, y, z, [0.075, -0.01, 0.1], [0.108, -0.15, 0.085], 0.024, 0.014) + fold * 0.6, 0.012)
  // Legs, one foot over the other
  d = join(d, limb(x, y, z, [-0.036, -0.06, 0.1], [-0.03, -0.32, 0.142], 0.044, 0.028), 0.02)
  d = join(d, limb(x, y, z, [0.036, -0.06, 0.1], [0.036, -0.31, 0.148], 0.044, 0.028), 0.02)
  d = join(d, limb(x, y, z, [-0.03, -0.32, 0.142], [-0.008, -0.565, 0.08], 0.029, 0.016), 0.012)
  d = join(d, limb(x, y, z, [0.036, -0.31, 0.148], [0.012, -0.56, 0.1], 0.029, 0.016), 0.012)
  d = join(d, limb(x, y, z, [0.004, -0.565, 0.092], [0.004, -0.645, 0.108], 0.021, 0.015), 0.015)
  return d
}

/** Our Lady standing with open hands, in low relief for the centrepiece. */
const ladyField: Sdf = (x, y, z) => {
  const ax = Math.abs(x)
  const zz = z / 0.62
  const folds = 0.0035 * Math.sin(x * 150 + Math.sin(y * 18) * 0.8) * Math.min(1, Math.max(0, (0.08 - y) * 8))
  let d = limb(x, y, zz, [0, 0.07, 0.045], [0, -0.2, 0.05], 0.05, 0.082) + folds
  d = join(d, egg(x, y, zz, [0, 0.085, 0.05], [0.066, 0.055, 0.05]), 0.03)
  // Mantle falling from the arms
  d = join(d, limb(ax, y, zz, [0.045, 0.09, 0.05], [0.105, -0.02, 0.06], 0.03, 0.022), 0.03)
  d = join(d, limb(ax, y, zz, [0.1, -0.02, 0.045], [0.082, -0.15, 0.03], 0.022, 0.012), 0.03)
  d = join(d, ball(ax, y, zz, [0.122, -0.04, 0.07], 0.014), 0.01)
  // Veil and face
  d = join(d, egg(x, y, zz, [0, 0.172, 0.045], [0.046, 0.058, 0.05]), 0.02)
  d = join(d, limb(ax, y, zz, [0.035, 0.16, 0.04], [0.05, 0.09, 0.045], 0.018, 0.016), 0.02)
  d = join(d, egg(x, y, zz, [0, 0.168, 0.078], [0.026, 0.034, 0.026]), 0.004)
  // Globe beneath her feet
  d = join(d, egg(x, y, zz, [0, -0.255, 0.03], [0.1, 0.04, 0.05]), 0.01)
  return d * 0.7
}

let corpus: BufferGeometry | null = null
let lady: BufferGeometry | null = null
export const corpusGeometry = () => (corpus ??= sculpt(corpusField, [-0.5, -0.69, 0.02], [0.5, 0.47, 0.215], 0.0105))
export const ladyGeometry = () => (lady ??= sculpt(ladyField, [-0.17, -0.32, -0.01], [0.17, 0.25, 0.11], 0.0068))
