import { useEffect, useMemo, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { ACESFilmicToneMapping, NoToneMapping, PerspectiveCamera } from 'three'
import type { EnvironmentId, MaterialId, QualityId } from '../store'
import { Rosary, type Tier } from './Rosary'
import { Setting } from './Environments'
import { stage } from './stage'

/** Where the held bead sits on screen (fractions of the view from its centre) and how much is in view. */
export interface Framing { x: number; y: number; height: number }

const FOV = 28
function Rig({ framing, calm, drift }: { framing: Framing; calm: boolean; drift: boolean }) {
  const { camera, size } = useThree()
  const [now] = useState(() => ({ ...framing }))
  useFrame(({ clock }, dt) => {
    const k = calm ? 1 : 1 - Math.exp(-dt * 2.6)
    const fast = 1 - Math.exp(-dt * 9)
    now.x += (framing.x - now.x) * k
    now.y += (framing.y - now.y) * k
    now.height += (framing.height - now.height) * k
    stage.yaw += (stage.yawTarget - stage.yaw) * fast
    stage.pitch += (stage.pitchTarget - stage.pitch) * fast
    stage.zoom += (stage.zoomTarget - stage.zoom) * fast
    const t = clock.elapsedTime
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

export default function RosaryCanvas(props: SceneProps) {
  const { material, environment, focus, framing, quality, calm, light, glow, drift } = props
  const [adaptive, setAdaptive] = useState<Tier>(initialTier)
  const tier = quality === 'auto' ? adaptive : quality
  const [dpr, setDpr] = useState(1)
  const top = tier === 'high' ? 2 : tier === 'medium' ? 1.5 : 1
  useEffect(() => { setDpr(Math.min(window.devicePixelRatio || 1, top)) }, [top])
  const effects = tier !== 'low'
  const gl = useMemo(() => ({ antialias: true, powerPreference: 'high-performance' as const, stencil: false }), [])
  useEffect(() => { document.documentElement.dataset.tier = tier }, [tier])

  return (
    <Canvas shadows="soft" dpr={dpr} gl={gl} camera={{ fov: FOV, near: 0.5, far: 80, position: [0, 0, 11] }} aria-hidden>
      <Rig framing={framing} calm={calm} drift={drift} />
      {quality === 'auto' && (
        <PerformanceMonitor
          bounds={() => [38, 58]} flipflops={3}
          onDecline={() => {
            // Shed resolution first, then effects.
            if (dpr > 1) setDpr(Math.max(1, dpr - 0.5))
            else setAdaptive((t) => ORDER[Math.max(0, ORDER.indexOf(t) - 1)])
          }}
        />
      )}
      <ToneMapper active={!effects} />
      <Setting id={environment} tier={tier} calm={calm} light={light} />
      <Rosary material={material} focus={focus} tier={tier} calm={calm} glow={glow} />
      {effects && (
        <EffectComposer multisampling={tier === 'high' ? 4 : 2} enableNormalPass={false}>
          {tier === 'high' ? <DepthOfField target={[0, 0, 0]} worldFocusRange={3.4} bokehScale={3.2} resolutionScale={0.5} /> : <></>}
          <Bloom mipmapBlur luminanceThreshold={0.95} luminanceSmoothing={0.25} intensity={0.42} radius={0.7} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.28} darkness={light && environment === 'minimal' ? 0.18 : 0.62} />
        </EffectComposer>
      )}
    </Canvas>
  )
}

/** Tone mapping is done by the effect chain when it runs, otherwise by the renderer. */
function ToneMapper({ active }: { active: boolean }) {
  const { gl } = useThree()
  useEffect(() => { gl.toneMapping = active ? ACESFilmicToneMapping : NoToneMapping }, [gl, active])
  return null
}
