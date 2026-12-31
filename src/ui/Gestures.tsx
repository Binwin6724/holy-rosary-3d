import { useEffect, useRef } from 'react'
import { stepForNode } from '../engine/sequence'
import { beadTap } from '../native'
import { stepsOf, useStore } from '../store'
import { pick, resetView, turn, zoomBy } from '../three/stage'

/**
 * Touch and mouse on the rosary itself.
 * Swipe up or down moves one bead; drag sideways (or anywhere with a mouse) turns the rosary;
 * pinch or wheel zooms; touching a bead prays it; double-click straightens the view.
 */
export function Gestures({ praying }: { praying: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current!
    const points = new Map<number, { x: number; y: number }>()
    let start = { x: 0, y: 0, t: 0 }
    let axis: 'none' | 'turn' | 'swipe' | 'spent' = 'none'
    let gap = 0
    const spread = () => { const [a, b] = [...points.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId)
      points.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (points.size === 1) { start = { x: e.clientX, y: e.clientY, t: e.timeStamp }; axis = 'none' }
      if (points.size === 2) { gap = spread(); axis = 'spent' }
    }
    const move = (e: PointerEvent) => {
      const p = points.get(e.pointerId)
      if (!p) return
      const dx = e.clientX - p.x, dy = e.clientY - p.y
      points.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (points.size === 2) { const g = spread(); zoomBy(g / (gap || g)); gap = g; return }
      const tx = e.clientX - start.x, ty = e.clientY - start.y
      if (axis === 'none' && Math.hypot(tx, ty) > 9) axis = e.pointerType !== 'mouse' && praying && Math.abs(ty) > Math.abs(tx) ? 'swipe' : 'turn'
      if (axis === 'turn') turn(dx, e.pointerType === 'mouse' ? dy : 0)
      if (axis === 'swipe' && Math.abs(ty) > 44) {
        // One swipe, one bead, however long the finger travels.
        axis = 'spent'
        const s = useStore.getState()
        if (ty < 0 ? s.next() : s.prev()) beadTap()
      }
    }
    const up = (e: PointerEvent) => {
      // A quick flick on a busy phone may report only where it ended.
      if (e.type === 'pointerup') move(e)
      const was = points.delete(e.pointerId)
      if (!was || axis !== 'none' || e.type === 'pointercancel' || !praying || e.timeStamp - start.t > 600) return
      const node = pick(e.clientX, e.clientY)
      const { session, touchBead } = useStore.getState()
      if (node === null || !session) return
      const i = stepForNode(stepsOf(session), node, session.index)
      if (i !== null) touchBead(i)
    }
    const wheel = (e: WheelEvent) => { if (praying) { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0011)) } }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('dblclick', resetView)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('dblclick', resetView)
    }
  }, [praying])
  return <div ref={box} className="fixed inset-0 z-[5] cursor-grab active:cursor-grabbing" style={{ touchAction: praying ? 'none' : 'pan-y' }} />
}
