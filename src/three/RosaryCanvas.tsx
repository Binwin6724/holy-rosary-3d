import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { ACESFilmicToneMapping, NoToneMapping, type Group, type PerspectiveCamera, type SpotLight } from 'three'
import type { EnvironmentId, MaterialId, QualityId } from '../store'
import { Rosary } from './Rosary'
import { Setting } from './Environments'
import { LOOKS } from './looks'
import { loadPlace, painted, prepare, type Assets } from './prepare'
import { stage, useScene, type Look, type Tier } from './stage'

/** Where the held bead sits on screen (fractions of the view from its centre) and how much is in view. */
export interface Framing { x: number; y: number; height: number }

const FOV = 28
function Rig({ framing, calm, drift }: { framing: Framing; calm: boolean; drift: boolean }) {
  const { camera, size } = useThree()
  // Its own time, which stands still while the scene is hidden, so the view never jumps.
  const [now] = useState(() => ({ ...framing, t: 0 }))
  useFrame((_, dt) => {
    const k = calm ? 1 : 1 - Math.exp(-dt * 2.6)
    const fast = 1 - Math.exp(-dt * 9)
    now.x += (framing.x - now.x) * k
    now.y += (framing.y - now.y) * k
    now.height += (framing.height - now.height) * k
    stage.yaw += (stage.yawTarget - stage.yaw) * fast
    stage.pitch += (stage.pitchTarget - stage.pitch) * fast
    stage.zoom += (stage.zoomTarget - stage.zoom) * fast
    const t = (now.t += Math.min(dt, 0.1))
    const yaw = -stage.yaw + (calm ? 0 : drift ? Math.sin(t * 0.22) * 0.42 : Math.sin(t * 0.16) * 0.05)
    const pitch = stage.pitch + (calm ? 0 : Math.sin(t * 0.13) * 0.015)
    const cam = camera as PerspectiveCamera
    const dist = now.height / stage.zoom / (2 * Math.tan((FOV * Math.PI) / 360))
    cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist)
    cam.up.set(0, 1, 0)
    cam.lookAt(0, 0, 0)
    // Shift the frame rather than the camera, so the held bead stays the centre of rotation and focus.
    cam.setViewOffset(size.width, size.height, -now.x * size.width, now.y * size.height, size.width, size.height)
  }, -1)
  return null
}

const ORDER: Tier[] = ['low', 'medium', 'high']
function initialTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const phone = matchMedia('(pointer: coarse)').matches
  if ((nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2) return 'low'
  return phone || (nav.hardwareConcurrency ?? 8) <= 4 ? 'medium' : 'high'
}

export interface SceneProps {
  material: MaterialId
  environment: EnvironmentId
  focus: number
  framing: Framing
  quality: QualityId
  calm: boolean
  light: boolean
  glow: boolean
  drift: boolean
}

type WorldProps = Omit<SceneProps, 'quality'> & { want: Look; covered: boolean; onSlow: () => void }

function World({ want, framing, focus, calm, light, glow, drift, covered, onSlow }: WorldProps) {
  const { gl, scene, camera, clock, advance } = useThree()
  const [on, setOn] = useState<{ look: Look; assets: Assets } | null>(null)
  const [visited, setVisited] = useState<EnvironmentId[]>([])
  if (!visited.includes(want.environment)) setVisited([...visited, want.environment])
  const root = useRef<Group>(null)
  const key = useRef<SpotLight>(null)
  const [places] = useState(() => new Map<EnvironmentId, Group>())

  // Asking the driver about shader errors waits for it every time; only useful while developing.
  useLayoutEffect(() => { gl.debug.checkShaderErrors = import.meta.env.DEV }, [gl])

  useEffect(() => {
    let current = true
    void (async () => {
      await painted()
      const assets = await loadPlace(want.environment)
      if (!current) return
      try { await prepare({ gl, scene, camera, root: root.current!, places, key: key.current! }, want, assets, () => current) } catch (e) { console.warn(e) }
      if (current) setOn({ look: want, assets })
    })()
    return () => { current = false }
  }, [want, gl, scene, camera, places])

  // Tell the buttons once the new look has really been drawn.
  const hidden = useRef(covered)
  hidden.current = covered
  useEffect(() => {
    if (!on) return
    const f = requestAnimationFrame(() => {
      if (hidden.current) advance(clock.elapsedTime + 1 / 60)
      useScene.setState({ shown: on.look })
    })
    return () => cancelAnimationFrame(f)
  }, [on, advance, clock])
  useEffect(() => () => useScene.setState({ shown: null }), [])

  const look = on?.look ?? want
  const { tier } = look
  const effects = tier !== 'low'

  // Judge the speed of the device only when nothing is being prepared.
  const settled = on?.look === want && !covered
  const [steady, setSteady] = useState(false)
  useEffect(() => {
    if (!settled) return
    const t = setTimeout(() => setSteady(true), 2500)
    return () => { clearTimeout(t); setSteady(false) }
  }, [settled])

  // The strand moves slowly, so on phones its shadows are drawn for every other frame.
  const odd = useRef(false)
  useEffect(() => { gl.shadowMap.autoUpdate = tier === 'high'; gl.shadowMap.needsUpdate = true }, [gl, tier])
  useFrame(() => { if (tier === 'medium' && (odd.current = !odd.current)) gl.shadowMap.needsUpdate = true })

  return (
    <>
      <Rig framing={framing} calm={calm} drift={drift} />
      {want.quality === 'auto' && steady && <PerformanceMonitor bounds={() => [38, 58]} flipflops={3} onDecline={onSlow} />}
      <ToneMapper active={!effects} />
      <color attach="background" args={[LOOKS[look.environment].fog ?? '#0d0a08']} />
      <group ref={root} visible={!!on}>
        <Setting id={look.environment} visited={visited} places={places} assets={on?.assets ?? NOTHING} keyLight={key} tier={tier} calm={calm} light={light} />
        <Rosary material={look.material} focus={focus} tier={tier} calm={calm} glow={glow} />
      </group>
      {effects && (
        <EffectComposer multisampling={tier === 'high' ? 4 : 2} enableNormalPass={false}>
          {tier === 'high' ? <DepthOfField target={[0, 0, 0]} worldFocusRange={3.4} bokehScale={3.2} resolutionScale={0.5} /> : <></>}
          <Bloom mipmapBlur luminanceThreshold={0.95} luminanceSmoothing={0.25} intensity={0.42} radius={0.7} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.28} darkness={light && look.environment === 'minimal' ? 0.18 : 0.62} />
        </EffectComposer>
      )}
    </>
  )
}
const NOTHING: Assets = { light: null, photo: null }

export default memo(function RosaryCanvas({ quality, ...props }: SceneProps) {
  const { material, environment, framing, calm } = props
  const [adaptive, setAdaptive] = useState<Tier>(initialTier)
  const tier = quality === 'auto' ? adaptive : quality
  const top = tier === 'high' ? 2 : tier === 'medium' ? 1.5 : 1
  const [cap, setCap] = useState(2)
  const dpr = Math.min(window.devicePixelRatio || 1, top, quality === 'auto' ? cap : 2)
  const gl = useMemo(() => ({ antialias: true, powerPreference: 'high-performance' as const, stencil: false }), [])
  const want = useMemo<Look>(() => ({ material, environment, quality, tier }), [material, environment, quality, tier])
  useEffect(() => { document.documentElement.dataset.tier = tier }, [tier])
  const covered = useScene((s) => s.covers > 0)
  const started = useScene((s) => !!s.shown)
  // Until the first picture is ready nothing is drawn, which leaves the whole device to preparing it.
  const still = covered || !started
  // Meanwhile the place itself is shown as a plain photograph.
  const [opening, setOpening] = useState(true)
  useEffect(() => {
    if (!started) return
    const t = setTimeout(() => setOpening(false), 900)
    return () => clearTimeout(t)
  }, [started])
  const { photo, exposure = 1 } = LOOKS[environment]
  const slow = () => {
    // Shed resolution first, then effects.
    if (dpr > 1) setCap(Math.max(1, dpr - 0.5))
    else setAdaptive((t) => ORDER[Math.max(0, ORDER.indexOf(t) - 1)])
  }

  return (
    <>
      {opening && photo && <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}env/${photo}.webp)`, filter: import.meta.env.VITE_VARIANT === 'nofilter' ? undefined : `brightness(${(0.85 * exposure ** 0.55).toFixed(2)})` }} />}
      {!started && <span className="spinner spinner-late absolute size-8" style={{ left: `calc(${50 + framing.x * 100}% - 1rem)`, top: `calc(${50 - framing.y * 100}% - 1rem)` }} />}
      <Canvas shadows="soft" dpr={dpr} gl={gl} frameloop={still ? 'never' : 'always'} camera={{ fov: FOV, near: 0.5, far: 80, position: [0, 0, 11] }} aria-hidden
        style={{ opacity: started ? 1 : 0, transition: calm ? undefined : 'opacity 0.7s' }}>
        <World {...props} want={want} covered={still} onSlow={slow} />
      </Canvas>
    </>
  )
})

/** Tone mapping is done by the effect chain when it runs, otherwise by the renderer. */
function ToneMapper({ active }: { active: boolean }) {
  const { gl } = useThree()
  useLayoutEffect(() => { gl.toneMapping = active ? ACESFilmicToneMapping : NoToneMapping }, [gl, active])
  return null
}
