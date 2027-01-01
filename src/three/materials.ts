import { Color, MeshPhysicalMaterial, type MeshPhysicalMaterialParameters, type WebGLProgramParametersWithUniforms } from 'three'
import type { MaterialId } from '../store'

export interface Finish {
  bead: MeshPhysicalMaterialParameters
  large?: MeshPhysicalMaterialParameters
  /** Solid pattern running through the bead */
  pattern: 'wood' | 'stone' | 'pearl' | 'none'
  a: string
  b: string
  /** Carved rosettes on the large beads */
  carved: boolean
  faceted?: boolean
  link: 'cord' | 'chain'
  metal: string
  metalRoughness: number
  cross: { body: string; wood: boolean; corpus: string }
  swatch: string
}

const GOLD = '#d9a64e'
const SILVER = '#d5d3cd'

export const FINISHES: Record<MaterialId, Finish> = {
  wood: {
    bead: { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 },
    pattern: 'wood', a: '#c1813c', b: '#6f3b14', carved: true, link: 'cord', metal: '#b98d4f', metalRoughness: 0.32,
    cross: { body: '#8a5426', wood: true, corpus: '#c9a56a' },
    swatch: 'radial-gradient(circle at 35% 30%, #e6b06d, #b0702f 45%, #5a3010 95%)',
  },
  rosewood: {
    bead: { roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 },
    pattern: 'wood', a: '#6d2417', b: '#25090a', carved: true, link: 'chain', metal: '#b88a54', metalRoughness: 0.28,
    cross: { body: '#4a1812', wood: true, corpus: '#d0a767' },
    swatch: 'radial-gradient(circle at 35% 30%, #b35a43, #5e1d14 45%, #1d0707 95%)',
  },
  onyx: {
    bead: { roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.04 },
    pattern: 'stone', a: '#0a0a0c', b: '#2c2b30', carved: false, link: 'chain', metal: SILVER, metalRoughness: 0.2,
    cross: { body: '#0c0c0e', wood: false, corpus: SILVER },
    swatch: 'radial-gradient(circle at 35% 28%, #f5f5f5, #4a4a50 12%, #101013 45%, #000 95%)',
  },
  pearl: {
    bead: { roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.18, iridescence: 0.55, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 420], sheen: 0.4, sheenColor: new Color('#ffe9ef') },
    pattern: 'pearl', a: '#f3ebe0', b: '#e3d3ca', carved: false, link: 'chain', metal: GOLD, metalRoughness: 0.2,
    cross: { body: '#f0e8dc', wood: false, corpus: GOLD },
    swatch: 'radial-gradient(circle at 35% 30%, #ffffff, #efe5da 45%, #b9a79c 95%)',
  },
  crystal: {
    bead: { roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.6, transparent: true, opacity: 0.86 },
    pattern: 'none', a: '#20262c', b: '#20262c', carved: false, faceted: true, link: 'chain', metal: SILVER, metalRoughness: 0.16,
    cross: { body: '#c9ccd2', wood: false, corpus: '#f0ede6' },
    swatch: 'radial-gradient(circle at 35% 30%, #ffffff, #cfe0ee 30%, #8ba3b8 60%, #e6f1fa 95%)',
  },
  silver: {
    bead: { roughness: 0.2, metalness: 1 },
    large: { roughness: 0.2, metalness: 1 },
    pattern: 'none', a: '#cfcdc8', b: GOLD, carved: true, link: 'chain', metal: SILVER, metalRoughness: 0.2,
    cross: { body: '#c9c6c0', wood: false, corpus: GOLD },
    swatch: 'linear-gradient(120deg, #f4f3ef 10%, #a5a39e 48%, #f0c778 52%, #a9772a 92%)',
  },
}

const NOISE = /* glsl */ `
float hash31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x),mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x),mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z); }
`

/**
 * Bead material: a solid procedural texture evaluated through the body of the bead, so grain runs
 * through it as it does in turned wood, with a different cut for every bead, plus the soft
 * golden glow of the bead being prayed (instance attribute aGlow).
 */
function beadMaterial(finish: Finish, large: boolean): MeshPhysicalMaterial {
  const params = { ...finish.bead, ...(large ? finish.large : null) }
  const m = new MeshPhysicalMaterial({ ...params, color: large && finish.large ? finish.b : finish.a, flatShading: !!finish.faceted })
  const uB = { value: new Color(finish.b) }
  const carved = large && finish.carved
  m.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => {
    s.uniforms.uB = uB
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aGlow; attribute float aSeed; varying float vGlow; varying float vSeed; varying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow; vSeed = aSeed; vP = position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uB; varying float vGlow; varying float vSeed; varying vec3 vP; float gRelief = 0.; vec2 gSlope = vec2(0.);
        ${NOISE}
        // Concentric spiral rosettes turned into four sides of the bead
        float rosette(vec3 p){
          vec2 q = abs(p.x) > abs(p.z) ? p.zy : p.xy;
          float r = length(q) / ${large ? '.19' : '.15'};
          float g = sin(r * 21. - atan(q.y, q.x));
          return smoothstep(-.2, .75, g) * smoothstep(1.02, .88, r);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${finish.pattern === 'wood' ? `
        vec3 wp = vP * 5. + vec3(vSeed * 17., vSeed * 5., vSeed * 11.);
        float tilt = vSeed * 6.283;
        wp.xz = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * wp.xz;
        wp.xy = mat2(.8, -.6, .6, .8) * wp.xy;
        float warp = vnoise(wp * 1.3) * .9 + vnoise(wp * 3.1) * .25;
        float rings = length(wp.xz + vec2(1.6, .4)) * 3.4 + warp;
        float ring = fract(rings);
        float band = smoothstep(0., .72, ring) * smoothstep(1., .86, ring);
        float fibre = vnoise(vec3(wp.x * 26., wp.y * 2.2, wp.z * 26.));
        float pores = smoothstep(.72, .92, vnoise(vec3(wp.x * 44., wp.y * 4., wp.z * 44.)));
        diffuseColor.rgb = mix(diffuseColor.rgb, uB, band * .62 + fibre * .22);
        diffuseColor.rgb *= .84 + .3 * fract(vSeed * 7.7) + .1 * fibre;
        diffuseColor.rgb = mix(diffuseColor.rgb, uB * .45, pores * .45);
        gRelief = -pores * .0022 - band * .0006;` : ''}
        ${finish.pattern === 'stone' ? `
        vec3 sp = vP * 4. + vSeed * 13.;
        float vein = abs(sin(sp.y * 3. + vnoise(sp * 1.6) * 5.));
        diffuseColor.rgb = mix(diffuseColor.rgb, uB, smoothstep(.12, .0, vein) * .7 * step(.55, fract(vSeed * 3.3)));` : ''}
        ${finish.pattern === 'pearl' ? `
        float swirl = vnoise(vP * 7. + vSeed * 9.);
        diffuseColor.rgb = mix(diffuseColor.rgb, uB, swirl * .55);
        gRelief = swirl * .002;` : ''}
        ${carved ? `
        float ro = rosette(vP);
        diffuseColor.rgb *= mix(1., ${finish.pattern === 'wood' ? '.42' : '.5'}, ro);
        // Sampled across the pixel, and softened as the carving gets too fine to resolve
        vec3 px = dFdx(vP), py = dFdy(vP);
        float fine = smoothstep(.03, .006, max(length(px), length(py)));
        gSlope = vec2(rosette(vP + px) - rosette(vP - px), rosette(vP + py) - rosette(vP - py)) * -.0045 * fine;` : ''}
        // String hole
        float hole = smoothstep(.052, .036, length(vP.xz));
        diffuseColor.rgb *= 1. - hole * .85;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${finish.pattern === 'none' && !carved ? '' : `{
          vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
          float det = dot(dpx, r1);
          vec3 grad = sign(det) * ((dFdx(gRelief) + gSlope.x) * r1 + (dFdy(gRelief) + gSlope.y) * r2);
          normal = normalize(abs(det) * normal - grad);
        }`}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float rim = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.2);
        totalEmissiveRadiance += vec3(1., .66, .26) * vGlow * (.03 + rim * .5);
        ${finish.faceted ? `
        // Cut crystal: light from the room bent through the facets, each colour by a little more
        #ifdef ENVMAP_TYPE_CUBE_UV
        {
          vec3 v = normalize(vViewPosition);
          vec3 col;
          for (int i = 0; i < 3; i++) {
            vec3 inside = refract(-v, normal, 1. / (1.5 + float(i) * .045));
            // One bounce off the far facets before leaving
            vec3 facet = normalize(floor(inside * 5. + vSeed * 3.) + .5);
            vec3 leaving = normalize(mix(inside, reflect(inside, facet), .55));
            vec3 world = inverseTransformDirection(leaving, viewMatrix);
            col[i] = textureCubeUV(envMap, envMapRotation * world, .04)[i];
          }
          totalEmissiveRadiance += min(col * 1.35, vec3(1.15)) * envMapIntensity * vec3(.93, .98, 1.05) + vec3(.03, .034, .038);
        }
        #endif` : ''}`)
  }
  m.customProgramCacheKey = () => `bead-${finish.pattern}-${carved}-${large}`
  return m
}

const metalMaterial = (color: string, roughness: number) =>
  new MeshPhysicalMaterial({ color, roughness, metalness: 1, envMapIntensity: 1.15 })

function makeMaterials(id: MaterialId) {
  const f = FINISHES[id]
  return {
    small: beadMaterial(f, false),
    large: beadMaterial(f, true),
    metal: metalMaterial(f.metal, f.metalRoughness),
    corpus: metalMaterial(f.cross.corpus, 0.3),
    cross: f.cross.wood
      ? new MeshPhysicalMaterial({ color: f.cross.body, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 })
      : new MeshPhysicalMaterial({ color: f.cross.body, roughness: f.metalRoughness, metalness: f.faceted || f.bead.metalness ? 1 : 0, clearcoat: 1, clearcoatRoughness: 0.1 }),
    link: f.link === 'cord' ? new MeshPhysicalMaterial({ color: '#1f130b', roughness: 0.9, sheen: 0.4 }) : metalMaterial(f.metal, f.metalRoughness),
  }
}
export type FinishMaterials = ReturnType<typeof makeMaterials>
const made = new Map<MaterialId, FinishMaterials>()
/** Kept once made: they are small, and making them again means compiling their shaders again. */
export function finishMaterials(id: MaterialId): FinishMaterials {
  let m = made.get(id)
  if (!m) made.set(id, (m = makeMaterials(id)))
  return m
}
