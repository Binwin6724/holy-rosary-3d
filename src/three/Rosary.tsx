import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending, CanvasTexture, CylinderGeometry, DynamicDrawUsage, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, LatheGeometry,
  Matrix4, MeshPhysicalMaterial, PointLight, Quaternion, Shape, SRGBColorSpace, Sprite, TorusGeometry, Vector2, Vector3, type BufferGeometry,
} from 'three'
import { CENTER, LAST_BEAD, NODE_KINDS } from '../engine/rosary'
import type { MaterialId } from '../store'
import { FINISHES, beadMaterial, metalMaterial, type Finish } from './materials'
import { corpusGeometry, ladyGeometry } from './sculpt'
import { RADIUS, REST, Strand } from './strand'
import { stage } from './stage'

export type Tier = 'high' | 'medium' | 'low'

const UP = new Vector3(0, 1, 0)
const SMALL = NODE_KINDS.map((k, i) => (k === 'small' ? i : -1)).filter((i) => i >= 0)
const LARGE = NODE_KINDS.map((k, i) => (k === 'large' ? i : -1)).filter((i) => i >= 0)
const PITCH = 0.066
const LINKS = REST.map((d, i) => {
  const next = i === LAST_BEAD ? 'center' : NODE_KINDS[i + 1]
  return Math.max(2, Math.round((d - RADIUS[NODE_KINDS[i]] - RADIUS[next]) / PITCH) + 1)
})
const LINK_COUNT = LINKS.reduce((a, b) => a + b, 0)

/** Turned bead: a slightly flattened sphere with a bored hole. */
function turned(r: number, seg: number): BufferGeometry {
  const pts: Vector2[] = []
  const hole = 0.036
  const start = Math.asin(hole / r)
  pts.push(new Vector2(hole * 0.7, -r * 0.8))
  for (let i = 0; i <= seg; i++) {
    const a = start + (i / seg) * (Math.PI - 2 * start)
    pts.push(new Vector2(Math.sin(a) * r, -Math.cos(a) * r * 0.965))
  }
  pts.push(new Vector2(hole * 0.7, r * 0.8))
  return new LatheGeometry(pts, Math.round(seg * 1.5))
}

function useBeads(ids: number[], finish: Finish, large: boolean, tier: Tier) {
  const mesh = useMemo(() => {
    const r = RADIUS[large ? 'large' : 'small']
    const seg = tier === 'high' ? 30 : tier === 'medium' ? 22 : 14
    const geo = finish.faceted ? new IcosahedronGeometry(r, large ? 3 : 2) : turned(r, seg)
    geo.setAttribute('aSeed', new InstancedBufferAttribute(new Float32Array(ids.map((i) => (i * 0.61803 + 0.137) % 1)), 1))
    geo.setAttribute('aGlow', new InstancedBufferAttribute(new Float32Array(ids.length), 1).setUsage(DynamicDrawUsage))
    const m = new InstancedMesh(geo, beadMaterial(finish, large), ids.length)
    m.frustumCulled = false
    m.castShadow = true
    m.receiveShadow = !finish.faceted
    m.instanceMatrix.setUsage(DynamicDrawUsage)
    return m
  }, [ids, finish, large, tier])
  useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshPhysicalMaterial).dispose(); mesh.dispose() }, [mesh])
  return mesh
}

function crossShape(w: number, up: number, down: number, arm: number, flare: number) {
  const s = new Shape()
  const pts: [number, number][] = [
    [-w - flare, up], [w + flare, up], [w, up - 0.09], [w, w], [arm - 0.09, w], [arm, w + flare], [arm, -w - flare], [arm - 0.09, -w], [w, -w],
    [w, -down + 0.09], [w + flare, -down], [-w - flare, -down], [-w, -down + 0.09], [-w, -w], [-arm + 0.09, -w], [-arm, -w - flare], [-arm, w + flare], [-arm + 0.09, w], [-w, w], [-w, up - 0.09],
  ]
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  s.closePath()
  return s
}

let titulus: CanvasTexture | null = null
function titulusTexture() {
  if (titulus) return titulus
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 96
  const g = c.getContext('2d')!
  g.fillStyle = '#d8c08e'
  g.fillRect(0, 0, 256, 96)
  g.fillStyle = '#2c1b0c'
  g.font = '600 66px "EB Garamond", Georgia, serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('INRI', 128, 52)
  titulus = new CanvasTexture(c)
  titulus.colorSpace = SRGBColorSpace
  return titulus
}

function useMetals(finish: Finish) {
  const set = useMemo(() => ({
    metal: metalMaterial(finish.metal, finish.metalRoughness),
    corpus: metalMaterial(finish.cross.corpus, 0.3),
    cross: finish.cross.wood
      ? new MeshPhysicalMaterial({ color: finish.cross.body, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 })
      : new MeshPhysicalMaterial({ color: finish.cross.body, roughness: finish.metalRoughness, metalness: finish.faceted || finish.bead.metalness ? 1 : 0, clearcoat: 1, clearcoatRoughness: 0.1 }),
  }), [finish])
  useEffect(() => () => Object.values(set).forEach((m) => m.dispose()), [set])
  return set
}

const CROSS_Y = 0.27
function Crucifix({ mats }: { mats: ReturnType<typeof useMetals> }) {
  const [wood, frame] = useMemo(() => {
    const bevel = { bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 3 }
    return [
      new ExtrudeGeometry(crossShape(0.062, 0.36, 0.98, 0.5, 0.012), { depth: 0.05, ...bevel }).translate(0, 0, -0.012),
      new ExtrudeGeometry(crossShape(0.088, 0.39, 1.01, 0.53, 0.016), { depth: 0.045, ...bevel }).translate(0, 0, -0.042),
    ]
  }, [])
  useEffect(() => () => { wood.dispose(); frame.dispose() }, [wood, frame])
  return (
    <group>
      <group position={[0, CROSS_Y, 0]}>
        <mesh geometry={frame} material={mats.metal} castShadow receiveShadow />
        <mesh geometry={wood} material={mats.cross} castShadow receiveShadow />
        <mesh position={[0, 0.27, 0.066]} castShadow>
          <boxGeometry args={[0.17, 0.066, 0.016]} />
          <meshStandardMaterial map={titulusTexture()} roughness={0.45} metalness={0.4} />
        </mesh>
        {/* Nails */}
        {[[-0.452, 0.032], [0.452, 0.032], [0.004, -0.86]].map(([x, y]) => (
          <mesh key={x} position={[x, y, y < 0 ? 0.128 : 0.079]} material={mats.metal}><sphereGeometry args={[0.0095, 10, 8]} /></mesh>
        ))}
        <mesh position={[0, 0.425, 0]} material={mats.metal} castShadow><torusGeometry args={[0.042, 0.012, 10, 24]} /></mesh>
      </group>
      <mesh geometry={corpusGeometry()} material={mats.corpus} position={[0, -0.045, -0.014]} castShadow receiveShadow />
    </group>
  )
}

function Medal({ mats }: { mats: ReturnType<typeof useMetals> }) {
  const [disc, rim] = useMemo(() => [new CylinderGeometry(0.3, 0.3, 0.04, 56).rotateX(Math.PI / 2), new TorusGeometry(0.3, 0.02, 12, 72)], [])
  useEffect(() => () => { disc.dispose(); rim.dispose() }, [disc, rim])
  return (
    <group>
      <group scale={[0.86, 1.14, 1]}>
        <mesh geometry={disc} material={mats.metal} castShadow receiveShadow />
        <mesh geometry={rim} material={mats.metal} castShadow />
        {/* Halo of twelve stars */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          return <mesh key={i} position={[Math.sin(a) * 0.258, Math.cos(a) * 0.258, 0.022]} material={mats.corpus}><octahedronGeometry args={[0.013]} /></mesh>
        })}
      </group>
      <mesh geometry={ladyGeometry()} material={mats.corpus} position={[0, 0.02, 0.008]} castShadow receiveShadow />
      {[[-0.19, 0.31], [0.19, 0.31], [0, -0.385]].map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0]} material={mats.metal}><torusGeometry args={[0.032, 0.0105, 8, 20]} /></mesh>
      ))}
    </group>
  )
}

let halo: CanvasTexture | null = null
function haloTexture() {
  if (halo) return halo
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  // Opaque and fading to black, since it is added to the scene. With see-through pixels, Safari rounds the
  // faintest colours to green specks.
  const img = g.createImageData(128, 128)
  const stops = [[0, 255, 205, 120, 0.75], [0.3, 255, 180, 85, 0.28], [0.65, 255, 160, 60, 0.06], [1, 255, 150, 50, 0]]
  for (let i = 0; i < 128 * 128; i++) {
    const d = Math.min(Math.hypot((i % 128) - 63.5, Math.floor(i / 128) - 63.5) / 64, 1)
    const n = Math.max(1, stops.findIndex((s) => s[0] >= d))
    const [from, to] = [stops[n - 1], stops[n]]
    const at = (k: number) => from[k] + ((to[k] - from[k]) * (d - from[0])) / (to[0] - from[0])
    for (let k = 0; k < 3; k++) img.data[i * 4 + k] = at(k + 1) * Math.pow(at(4), 1 / 2.2)
    img.data[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
  halo = new CanvasTexture(c)
  halo.colorSpace = SRGBColorSpace
  return halo
}

const m4 = new Matrix4()
const q = new Quaternion()
const spin = new Quaternion()
const dir = new Vector3()
const a = new Vector3()
const b = new Vector3()
const p = new Vector3()
const s3 = new Vector3()

export function Rosary({ material, focus, tier, calm, glow }: { material: MaterialId; focus: number; tier: Tier; calm: boolean; glow: boolean }) {
  const finish = FINISHES[material]
  const strand = useMemo(() => new Strand(focus), []) // eslint-disable-line react-hooks/exhaustive-deps
  const small = useBeads(SMALL, finish, false, tier)
  const large = useBeads(LARGE, finish, true, tier)
  const mats = useMetals(finish)
  const cord = finish.link === 'cord'
  const links = useMemo(() => {
    const geo = cord ? new CylinderGeometry(0.021, 0.021, 1, 8) : new TorusGeometry(0.036, 0.0095, tier === 'low' ? 5 : 8, tier === 'low' ? 10 : 18).scale(0.72, 1.18, 1)
    const mat = cord ? new MeshPhysicalMaterial({ color: '#1f130b', roughness: 0.9, sheen: 0.4 }) : metalMaterial(finish.metal, finish.metalRoughness)
    const m = new InstancedMesh(geo, mat, cord ? REST.length : LINK_COUNT)
    m.frustumCulled = false
    m.castShadow = true
    m.instanceMatrix.setUsage(DynamicDrawUsage)
    return m
  }, [cord, finish, tier])
  useEffect(() => () => { links.geometry.dispose(); (links.material as MeshPhysicalMaterial).dispose(); links.dispose() }, [links])

  const crucifix = useRef<Group>(null)
  const medal = useRef<Group>(null)
  const aura = useRef<Sprite>(null)
  const light = useRef<PointLight>(null)
  const level = useRef(0)
  const { camera, size } = useThree()

  useLayoutEffect(() => {
    stage.nodes = strand.pos
    stage.nudge = (x, z) => strand.nudge(x, z)
    return () => { stage.nodes = null; stage.nudge = null }
  }, [strand])

  useFrame(({ clock }, dt) => {
    // The rosary hangs the same way before the first prayer and after the last, so 62 and 0 are one place.
    if (focus === 0 && strand.focus > 61.9) strand.focus = 0
    strand.step(dt, focus, calm)
    const { pos } = strand
    level.current += ((glow ? 1 : 0) - level.current) * Math.min(1, dt * 3)
    const pulse = calm ? 1 : 0.88 + 0.12 * Math.sin(clock.elapsedTime * 1.6)
    const heldAt = strand.focus > 60.5 ? (strand.focus < 61.5 ? CENTER : 0) : strand.focus

    const place = (mesh: InstancedMesh, ids: number[]) => {
      const g = mesh.geometry.getAttribute('aGlow') as InstancedBufferAttribute
      ids.forEach((id, n) => {
        const next = id === LAST_BEAD ? CENTER : id + 1
        dir.subVectors(pos[next], pos[id - 1]).normalize()
        q.setFromUnitVectors(UP, dir)
        q.multiply(spin.setFromAxisAngle(UP, id * 2.4))
        const near = Math.exp(-((id - heldAt) ** 2) * 5) * level.current
        g.array[n] = near * pulse
        s3.setScalar(1 + near * 0.1)
        mesh.setMatrixAt(n, m4.compose(pos[id], q, s3))
      })
      g.needsUpdate = true
      mesh.instanceMatrix.needsUpdate = true
    }
    place(small, SMALL)
    place(large, LARGE)

    if (crucifix.current) {
      dir.subVectors(pos[1], pos[0]).normalize()
      crucifix.current.quaternion.setFromUnitVectors(UP, dir)
      crucifix.current.position.copy(pos[0])
    }
    if (medal.current) {
      dir.subVectors(pos[CENTER], pos[CENTER - 1]).normalize()
      medal.current.quaternion.setFromUnitVectors(UP, dir)
      medal.current.position.copy(pos[CENTER])
    }

    // Chain or cord between neighbours
    const end = (i: number, towards: number, out: Vector3) => {
      const k = NODE_KINDS[i]
      if (k === 'crucifix' && crucifix.current) return out.set(0, CROSS_Y + 0.46, 0).applyQuaternion(crucifix.current.quaternion).add(pos[0])
      if (k === 'center' && medal.current) {
        if (towards === CENTER - 1) out.set(0, -0.41, 0)
        else out.set(towards === LAST_BEAD ? 0.2 : -0.2, 0.33, 0)
        return out.applyQuaternion(medal.current.quaternion).add(pos[CENTER])
      }
      out.subVectors(pos[towards], pos[i]).normalize().multiplyScalar(RADIUS[k] * (cord ? 0.8 : 0.93))
      return out.add(pos[i])
    }
    let n = 0
    for (let i = 0; i < REST.length; i++) {
      const j = i === LAST_BEAD ? CENTER : i + 1
      end(i, j, a)
      end(j, i, b)
      dir.subVectors(b, a)
      const len = dir.length() || 1e-4
      dir.divideScalar(len)
      q.setFromUnitVectors(UP, dir)
      if (cord) {
        links.setMatrixAt(n++, m4.compose(p.lerpVectors(a, b, 0.5), q, s3.set(1, len, 1)))
        continue
      }
      const c = LINKS[i]
      for (let k = 0; k < c; k++) {
        spin.setFromAxisAngle(UP, (k % 2) * (Math.PI / 2) + 0.5 + i)
        links.setMatrixAt(n++, m4.compose(p.lerpVectors(a, b, (k + 0.5) / c), q.setFromUnitVectors(UP, dir).multiply(spin), s3.setScalar(1)))
      }
    }
    links.instanceMatrix.needsUpdate = true

    if (aura.current) {
      const size0 = heldAt < 0.5 ? 3.2 : Math.abs(heldAt - CENTER) < 0.4 ? 2.3 : 1.7
      aura.current.scale.setScalar(size0 * (0.96 + pulse * 0.04))
      // Directly behind the held bead from wherever it is seen
      aura.current.position.copy(camera.position).setLength(-0.4)
      aura.current.parent?.worldToLocal(aura.current.position)
      aura.current.material.opacity = 0.5 * level.current * pulse
    }
    if (light.current) light.current.intensity = 0.55 * level.current * pulse

    // Screen positions for touch
    const perspective = camera as typeof camera & { fov: number }
    const px = size.height / (2 * Math.tan(((perspective.fov ?? 30) * Math.PI) / 360))
    for (let i = 0; i < 61; i++) {
      p.copy(pos[i])
      small.parent?.localToWorld(p)
      const d = p.distanceTo(camera.position)
      p.project(camera)
      stage.screen[i * 3] = (p.x * 0.5 + 0.5) * size.width
      stage.screen[i * 3 + 1] = (-p.y * 0.5 + 0.5) * size.height
      stage.screen[i * 3 + 2] = (RADIUS[NODE_KINDS[i]] * px) / d
    }
  })

  return (
    <group rotation={[0, 0.34, 0]}>
      <primitive object={small} />
      <primitive object={large} />
      <primitive object={links} />
      <group ref={crucifix}><group rotation={[0, -0.34, 0]}><Crucifix mats={mats} /></group></group>
      <group ref={medal}><group rotation={[0, -0.34, 0]}><Medal mats={mats} /></group></group>
      <sprite ref={aura} renderOrder={-1}>
        <spriteMaterial map={haloTexture()} blending={AdditiveBlending} depthWrite={false} transparent toneMapped={false} opacity={0} />
      </sprite>
      <pointLight ref={light} position={[0.1, 0.15, 0.75]} color="#ffb45e" distance={2.6} decay={2} intensity={0} />
    </group>
  )
}
