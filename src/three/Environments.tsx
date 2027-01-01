import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, MeshPhysicalMaterial, PointLight, ShaderMaterial, SpotLight, Vector4, type Texture } from 'three'
import type { EnvironmentId } from '../store'
import { LOOKS } from './looks'
import type { Assets } from './prepare'
import type { Tier } from './stage'

const flickerAt = (t: number, seed: number) =>
  0.82 + 0.1 * Math.sin(t * 7.3 + seed * 9) * Math.sin(t * 3.1 + seed * 4) + 0.08 * Math.sin(t * 13.7 + seed * 21) * Math.sin(t * 1.7 + seed)

/** Banks of votive candles far out of focus: soft discs of light that breathe. */
function Votives({ calm, count = 46 }: { calm: boolean; count?: number }) {
  const mat = useRef<ShaderMaterial>(null)
  const { size, viewport } = useThree()
  const geo = useMemo(() => {
    const g = new BufferGeometry()
    const p = new Float32Array(count * 3), s = new Float32Array(count * 2)
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < count; i++) {
      // Tiered racks on both sides
      const row = Math.floor(rnd() * 4)
      const side = i % 2 ? 1 : -1
      p[i * 3] = side * (2.6 + rnd() * 5.6 + row * 0.35)
      p[i * 3 + 1] = -5.5 + row * 0.46 + (rnd() - 0.5) * 0.16
      p[i * 3 + 2] = -8.4 - row * 0.8
      s[i * 2] = rnd()
      s[i * 2 + 1] = 0.34 + rnd() * 0.26
    }
    g.setAttribute('position', new BufferAttribute(p, 3))
    g.setAttribute('aS', new BufferAttribute(s, 2))
    return g
  }, [count])
  useEffect(() => () => geo.dispose(), [geo])
  const uniforms = useMemo(() => ({ uT: { value: 0 }, uPx: { value: 1 } }), [])
  useFrame(({ clock }) => {
    if (!mat.current) return
    mat.current.uniforms.uT.value = calm ? 0 : clock.elapsedTime
    mat.current.uniforms.uPx.value = size.height * viewport.dpr
  })
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat} uniforms={uniforms} transparent depthWrite={false} blending={AdditiveBlending}
        vertexShader={`attribute vec2 aS; uniform float uT, uPx; varying float vI; varying float vS;
          void main(){ vS = aS.x; float t = uT;
            vI = .74 + .2 * sin(t * (2.2 + aS.x * 2.) + aS.x * 40.) * sin(t * 1.3 + aS.x * 17.);
            vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m;
            gl_PointSize = uPx * aS.y * 1.15 / -m.z; }`}
        fragmentShader={`varying float vI; varying float vS;
          void main(){ float r = length(gl_PointCoord - .5) * 2.;
            float disc = smoothstep(1., .82, r) * (.86 + .14 * smoothstep(.5, 1., r));
            vec3 c = mix(vec3(1., .5, .16), vec3(1., .72, .38), vS);
            gl_FragColor = vec4(c * disc * vI * .42, disc);
            #include <colorspace_fragment>
          }`}
      />
    </points>
  )
}

function Flame({ calm, scale = 1 }: { calm: boolean; scale?: number }) {
  const mat = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uT: { value: 0 } }), [])
  useFrame(({ clock }) => { if (mat.current && !calm) mat.current.uniforms.uT.value = clock.elapsedTime })
  return (
    <Billboard lockX lockZ>
      <mesh scale={[0.62 * scale, 1.15 * scale, 1]} position={[0, 0.3 * scale, 0]}>
        <planeGeometry />
        <shaderMaterial
          ref={mat} uniforms={uniforms} transparent depthWrite={false} blending={AdditiveBlending}
          vertexShader="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }"
          fragmentShader={`varying vec2 vUv; uniform float uT;
            void main(){
              vec2 p = (vUv - vec2(.5, .27)) * vec2(1., 1.6);
              float h = clamp((p.y + .12) / .8, 0., 1.);
              p.x += (sin(uT * 5.1 + p.y * 6.) * .018 + sin(uT * 2.3) * .02) * h * h * 2.2;
              float w = .105 * sqrt(max(h, 0.)) * pow(max(1. - h * (1.02 + .04 * sin(uT * 8.)), 0.), .8) * 2.1;
              float body = smoothstep(w, w * .35, abs(p.x)) * step(.001, w);
              vec3 c = mix(vec3(1., .42, .08), vec3(1., .86, .52), smoothstep(.75, .1, abs(p.x) / max(w, .001)) );
              c = mix(vec3(.12, .2, .8), c, smoothstep(.02, .22, h));
              float glow = exp(-dot(p - vec2(0., .16), p - vec2(0., .16)) * 16.) * .32;
              gl_FragColor = vec4(c * body * 1.7 + vec3(1., .55, .2) * glow * smoothstep(.5,.25,length(vUv-.5)), 1.);
              #include <colorspace_fragment>
            }`}
        />
      </mesh>
    </Billboard>
  )
}

function Candle({ position, height, calm }: { position: [number, number, number]; height: number; calm: boolean }) {
  const light = useRef<PointLight>(null)
  useFrame(({ clock }) => { if (light.current) light.current.intensity = 14 * (calm ? 0.85 : flickerAt(clock.elapsedTime, position[0])) })
  const wax = useMemo(() => {
    const m = new MeshPhysicalMaterial({ color: '#f1dfbf', roughness: 0.55, sheen: 0.3 })
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = uv.y;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.,.45,.13) * pow(vH, 5.) * .9;')
    }
    return m
  }, [])
  useEffect(() => () => wax.dispose(), [wax])
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} material={wax} castShadow><cylinderGeometry args={[0.3, 0.32, height, 40]} /></mesh>
      <mesh position={[0, 0.05, 0]} receiveShadow><cylinderGeometry args={[0.62, 0.5, 0.1, 48]} /><meshStandardMaterial color="#9a6f35" metalness={1} roughness={0.35} /></mesh>
      <mesh position={[0, height + 0.05, 0]}><cylinderGeometry args={[0.012, 0.016, 0.13, 6]} /><meshBasicMaterial color="#1a0d06" /></mesh>
      <group position={[0, height + 0.06, 0]}><Flame calm={calm} /></group>
      <pointLight ref={light} position={[0, height + 0.5, 0.1]} color="#ff9a46" distance={11} decay={1.7} />
    </group>
  )
}

function PrayerTable({ calm }: { calm: boolean }) {
  const wood = useMemo(() => {
    const m = new MeshPhysicalMaterial({ color: '#5d3519', roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.45 })
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = abs(normal.z) > .5 ? vec3(position.y, 0., position.x) : position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float plank = floor(vW.z / 1.15); float o = h2(vec2(plank, 3.));
        vec2 g = vec2(vW.x * .5 + o * 40., vW.z * 5.);
        float grain = fract((n2(g) + n2(g * vec2(2., 3.)) * .35) * 6.);
        diffuseColor.rgb *= .62 + .32 * grain + .28 * n2(g * vec2(5., 16.)) + (o - .5) * .3;
        diffuseColor.rgb *= smoothstep(.0, .012, abs(fract(vW.z / 1.15) - .0)) ;`)
    }
    return m
  }, [])
  useEffect(() => () => wood.dispose(), [wood])
  return (
    <group position={[0, -2.75, -5.6]}>
      <mesh material={wood} position={[0, -3.35, 0]} receiveShadow><boxGeometry args={[30, 7, 7.6]} /></mesh>
      <Candle position={[-3.1, 0.15, 0.7]} height={2.15} calm={calm} />
      <Candle position={[4.3, 0.15, -1.6]} height={1.35} calm={calm} />
      {/* A closed prayer book */}
      <group position={[-0.3, 0.33, -0.2]} rotation={[0, 0.32, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[2, 0.36, 1.4]} /><meshStandardMaterial color="#3d1410" roughness={0.6} /></mesh>
        <mesh position={[0.03, 0, 0.02]}><boxGeometry args={[2, 0.28, 1.4]} /><meshStandardMaterial color="#d9b266" metalness={0.8} roughness={0.35} /></mesh>
      </group>
    </group>
  )
}

function GlowingCross({ calm }: { calm: boolean }) {
  const mat = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uT: { value: 0 } }), [])
  useFrame(({ clock }) => { if (mat.current && !calm) mat.current.uniforms.uT.value = clock.elapsedTime })
  return (
    <mesh position={[0, 0.4, -11]}>
      <planeGeometry args={[40, 26]} />
      <shaderMaterial
        ref={mat} uniforms={uniforms} depthWrite={false} side={DoubleSide}
        vertexShader="varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }"
        fragmentShader={`varying vec2 vP; uniform float uT;
          float box(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
          float n(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.54); }
          void main(){
            vec2 p = vP - vec2(-2.4, .4);
            float d1 = box(p, vec2(.17, 3.3)), d2 = box(p - vec2(0., 1.15), vec2(1.75, .17));
            float d = min(d1, d2);
            vec2 m = max(vec2(d1, d2), 0.);
            float breathe = .94 + .06 * sin(uT * .55);
            float core = smoothstep(.2, -.12, d);
            float g = dot(exp(-m * 1.15), vec2(.2)) + dot(exp(-m * .32), vec2(.08));
            vec3 c = vec3(.021, .016, .013) + vec3(1., .74, .42) * g * breathe * .62 + vec3(1., .88, .68) * core * .72 * breathe;
            c *= 1. - .5 * smoothstep(6., 16., length(vP * vec2(.8, 1.2)));
            gl_FragColor = vec4(c + (n(gl_FragCoord.xy) - .5) / 255., 1.);
            #include <colorspace_fragment>
          }`}
      />
    </mesh>
  )
}

/** The place itself, far out of focus. It fills the screen and slides slowly as the view turns. */
function Photograph({ map, exposure }: { map: Texture | null; exposure: number }) {
  const mat = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uMap: { value: null as Texture | null }, uView: { value: new Vector4() }, uE: { value: 0 } }), [])
  useLayoutEffect(() => {
    // The material keeps its own copy of the uniforms
    mat.current!.uniforms.uMap.value = map
    mat.current!.uniforms.uE.value = exposure
  }, [map, exposure])
  useFrame(({ camera, size }) => {
    if (!mat.current) return
    const aspect = size.width / size.height
    const yaw = Math.atan2(camera.position.x, camera.position.z)
    const pitch = Math.asin(camera.position.y / camera.position.length())
    // The picture is 2:1; cover the screen with a little room above and below for tilting.
    const h = Math.min(0.9, 1.8 / aspect)
    mat.current.uniforms.uView.value.set(0.5 - yaw * 0.32, 0.5 - pitch * 0.12, (h * aspect) / 2, h)
  })
  return (
    <mesh frustumCulled={false} renderOrder={-20} visible={!!map}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat} uniforms={uniforms} depthTest={false} depthWrite={false}
        vertexShader="varying vec2 vUv; void main(){ vUv = uv - .5; gl_Position = vec4(position.xy, 1., 1.); }"
        fragmentShader={`varying vec2 vUv; uniform sampler2D uMap; uniform vec4 uView; uniform float uE;
          void main(){ gl_FragColor = vec4(texture2D(uMap, uView.xy + vUv * uView.zw).rgb * uE, 1.);
            #include <colorspace_fragment>
          }`}
      />
    </mesh>
  )
}

/** Warm, softly graded backdrop for the plain setting. */
function Backdrop({ light }: { light: boolean }) {
  const uniforms = useMemo(() => ({ uA: { value: new Color(light ? '#fffaf0' : '#2c231b') }, uB: { value: new Color(light ? '#f0e4cd' : '#0f0c0a') }, uK: { value: light ? 2.4 : 1 } }), [light])
  return (
    <mesh position={[0, 0, -12]}>
      <planeGeometry args={[60, 40]} />
      <shaderMaterial
        key={String(light)} uniforms={uniforms} depthWrite={false} toneMapped={false}
        vertexShader="varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }"
        fragmentShader={`varying vec2 vP; uniform vec3 uA, uB; uniform float uK;
          float n(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.54); }
          void main(){ float r = smoothstep(0., 11., length(vP - vec2(0., 1.5)));
            gl_FragColor = vec4(mix(uA, uB, r) * uK + (n(gl_FragCoord.xy) - .5) / 200., 1.);
            #include <colorspace_fragment>
          }`}
      />
    </mesh>
  )
}

interface SettingProps {
  id: EnvironmentId
  /** Every place visited so far stays in the scene, hidden, so returning to it costs nothing. */
  visited: EnvironmentId[]
  places: Map<EnvironmentId, Group>
  assets: Assets
  keyLight: RefObject<SpotLight | null>
  tier: Tier
  calm: boolean
  light: boolean
}

export function Setting({ id, visited, places, assets, keyLight, tier, calm, light }: SettingProps) {
  const look = LOOKS[id]
  const scene = useThree((s) => s.scene)
  const candlelit = id === 'church' || id === 'table'
  useFrame(({ clock }) => {
    if (keyLight.current) keyLight.current.intensity = look.key.intensity * (candlelit && !calm ? 0.88 + 0.14 * flickerAt(clock.elapsedTime, 0.3) : 1)
  })
  useLayoutEffect(() => {
    scene.environment = assets.light
    scene.environmentIntensity = light && id === 'minimal' ? 0.85 : look.light
    scene.environmentRotation.set(0, look.turn, 0)
  }, [scene, assets, light, id, look])
  return (
    <>
      <Photograph map={assets.photo} exposure={look.exposure ?? 1} />
      <spotLight
        ref={keyLight} position={look.key.position} color={look.key.color} intensity={look.key.intensity} angle={0.62} penumbra={0.9} decay={2}
        castShadow={tier !== 'low'} shadow-mapSize={tier === 'high' ? [2048, 2048] : [1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-radius={5}
        shadow-camera-near={2} shadow-camera-far={18}
      />
      <spotLight position={[4.6, 2.4, -4.2]} color={look.rim.color} intensity={look.rim.intensity} angle={0.8} penumbra={1} decay={2} />
      {visited.map((v) => (
        <group key={v} visible={v === id} ref={(g) => { if (g) places.set(v, g); else places.delete(v) }}>
          {v === 'church' && <Votives calm={calm} />}
          {v === 'table' && <PrayerTable calm={calm} />}
          {v === 'cross' && <GlowingCross calm={calm} />}
          {v === 'minimal' && <Backdrop light={light} />}
        </group>
      ))}
    </>
  )
}
