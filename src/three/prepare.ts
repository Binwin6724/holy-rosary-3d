import { BackSide, BufferGeometry, EquirectangularReflectionMapping, Group, InstancedMesh, MeshDepthMaterial, MirroredRepeatWrapping, NoToneMapping, ACESFilmicToneMapping, SRGBColorSpace, SpotLight, TextureLoader, WebGLRenderTarget, Mesh, type Camera, type Scene, type Texture, type WebGLRenderer } from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import type { EnvironmentId } from '../store'
import { LOOKS } from './looks'
import { finishMaterials } from './materials'
import type { Look } from './stage'

/**
 * Changing the place or the rosary needs new textures, lighting and shaders. Done on the spot, that stops the
 * whole app for as long as it takes. Here everything is made ready beside the scene being shown, in small pieces,
 * and the scene changes only when it can be drawn at once. What was prepared is kept, so going back is immediate.
 */
export interface Assets { light: Texture | null; photo: Texture | null }

const kept = new Map<string, Promise<Texture>>()
function once(file: string, load: (url: string) => Promise<Texture>) {
  let p = kept.get(file)
  if (!p) {
    p = load(`${import.meta.env.BASE_URL}env/${file}`)
    kept.set(file, p)
    // A failed download may be tried again later
    p.catch(() => kept.delete(file))
  }
  return p
}
const hdr = async (url: string) => {
  const t = await new HDRLoader().loadAsync(url)
  t.mapping = EquirectangularReflectionMapping
  return t as Texture
}
const picture = async (url: string) => {
  const t = await new TextureLoader().loadAsync(url)
  t.colorSpace = SRGBColorSpace
  t.wrapS = t.wrapT = MirroredRepeatWrapping
  return t
}

/** Files of a place. A missing one leaves the place plainer, but never stops the prayer. */
export async function loadPlace(id: EnvironmentId): Promise<Assets> {
  const { hdr: light, photo } = LOOKS[id]
  const [a, b] = await Promise.allSettled([once(`${light}.hdr`, hdr), photo ? once(`${photo}.webp`, picture) : null])
  return { light: a.status === 'fulfilled' ? a.value : null, photo: b.status === 'fulfilled' ? b.value : null }
}

const pause = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms))
/** Lets the browser draw, so a pressed button answers before any work begins. */
export const painted = () => new Promise<void>((r) => { const t = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r() })) })

export interface World { gl: WebGLRenderer; scene: Scene; camera: Camera; root: Group; places: Map<EnvironmentId, Group>; key: SpotLight }
/** Same as the renderer's own shadow material, whose shader also depends on the lights. */
const shade = new MeshDepthMaterial({ side: BackSide })
const nothing = new Group()
type Program = { isReady(): boolean; getUniforms(): unknown; getAttributes(): unknown }
const used = new WeakSet<Program>()
let offscreen: WebGLRenderTarget | null = null

/** Compiles every shader the scene will need once it looks like `want`, while the present scene keeps being drawn. */
export async function prepare({ gl, scene, camera, root, places, key }: World, want: Look, { light, photo }: Assets, current: () => boolean) {
  if (photo) { gl.initTexture(photo); await pause() }
  if (!current()) return

  const m = finishMaterials(want.material)
  const none = new BufferGeometry()
  const sample = new Group()
  sample.add(...[m.small, m.large, m.link, shade].map((x) => new InstancedMesh(none, x, 1)), ...[m.metal, m.corpus, m.cross, shade].map((x) => new Mesh(none, x)))

  // Shaders depend on the lights, the surroundings and where the picture is drawn. Set those as they will be,
  // start the compiling, and put everything back before the next frame.
  const before = { root: root.visible, shown: [...places.values()].map((g) => [g.visible, g.children] as const), env: scene.environment, shadow: key.castShadow, tone: gl.toneMapping, target: gl.getRenderTarget() }
  const effects = want.tier !== 'low'
  try {
    root.visible = true
    places.forEach((g, id) => {
      g.visible = id === want.environment
      // The other places need nothing under these lights
      if (!g.visible) g.children = []
    })
    scene.environment = light
    key.castShadow = effects
    gl.toneMapping = effects ? NoToneMapping : ACESFilmicToneMapping
    gl.setRenderTarget(effects ? (offscreen ??= new WebGLRenderTarget(1, 1)) : null)
    scene.add(sample)
    gl.compile(scene, camera)
  } finally {
    scene.remove(sample)
    root.visible = before.root
    ;[...places.values()].forEach((g, i) => { [g.visible, g.children] = before.shown[i] })
    scene.environment = before.env
    key.castShadow = before.shadow
    gl.toneMapping = before.tone
    gl.setRenderTarget(before.target)
    // Shadows are drawn with the lights last counted, so count the present ones again.
    gl.compile(nothing, camera, scene)
  }

  const programs = () => ((gl.info.programs ?? []) as unknown as Program[]).filter((p) => !used.has(p))
  if (!programs().length) return
  const limit = performance.now() + 15000
  while (current() && performance.now() < limit && programs().some((p) => !p.isReady())) await pause(16)
  // Asking about a shader waits for everything sent to the graphics chip before it. Let that finish on its own.
  const g = gl.getContext() as WebGL2RenderingContext
  const sync = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0)
  g.flush()
  if (sync) {
    while (current() && performance.now() < limit && g.getSyncParameter(sync, g.SYNC_STATUS) !== g.SIGNALED) await pause(8)
    g.deleteSync(sync)
  }
  // The first look into a finished shader takes a moment too, so spread those out.
  let since = performance.now()
  for (const p of programs()) {
    if (!current()) return
    if (!p.isReady()) continue
    p.getUniforms()
    p.getAttributes()
    used.add(p)
    if (performance.now() - since > 6) { await pause(); since = performance.now() }
  }
}
