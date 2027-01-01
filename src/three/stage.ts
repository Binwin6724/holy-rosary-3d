import type { Vector3 } from 'three'
import { create } from 'zustand'
import type { EnvironmentId, MaterialId, QualityId } from '../store'

export type Tier = 'high' | 'medium' | 'low'
export interface Look { material: MaterialId; environment: EnvironmentId; quality: QualityId; tier: Tier }

/** What the 3D scene is showing now, which follows the settings once the new look is ready; and how many things hide it. */
export const useScene = create<{ shown: Look | null; covers: number }>(() => ({ shown: null, covers: 0 }))
/** Stops drawing the scene while something opaque lies over all of it. Returns the undo. */
export function cover() {
  useScene.setState((s) => ({ covers: s.covers + 1 }))
  return () => useScene.setState((s) => ({ covers: s.covers - 1 }))
}

/** Fast-changing view state shared between the DOM gestures and the render loop, outside React. */
export const stage = {
  yaw: 0,
  pitch: 0,
  zoom: 1,
  yawTarget: 0,
  pitchTarget: 0,
  zoomTarget: 1,
  /** Set by the scene: projected position and radius (CSS px) of each rosary node. */
  screen: new Float32Array(61 * 3),
  nodes: null as Vector3[] | null,
  nudge: null as ((x: number, z: number) => void) | null,
}
export const resetView = () => {
  stage.yawTarget = 0
  stage.pitchTarget = 0
  stage.zoomTarget = 1
}
export const turn = (dx: number, dy: number) => {
  stage.yawTarget = Math.max(-2.2, Math.min(2.2, stage.yawTarget + dx * 0.0065))
  stage.pitchTarget = Math.max(-0.7, Math.min(0.8, stage.pitchTarget + dy * 0.0045))
  stage.nudge?.(dx * 0.00006, 0)
}
export const zoomBy = (f: number) => { stage.zoomTarget = Math.max(0.55, Math.min(2.6, stage.zoomTarget * f)) }

/** Node under a point, or null. Slightly generous so small beads are easy to touch. */
export function pick(x: number, y: number): number | null {
  let best: number | null = null
  let score = 1
  for (let i = 0; i < 61; i++) {
    const r = Math.max(stage.screen[i * 3 + 2] * 1.25, 16)
    const d = Math.hypot(stage.screen[i * 3] - x, stage.screen[i * 3 + 1] - y) / r
    if (d < score) { score = d; best = i }
  }
  return best
}
