/**
 * Topology of a traditional five-decade rosary.
 *
 * Nodes are numbered in the order they are prayed:
 *   0        crucifix
 *   1        large bead (Our Father)
 *   2–4      three small beads (Hail Mary: faith, hope, charity)
 *   5        large bead (first mystery, Our Father)
 *   6        centrepiece medal
 *   7–60     the loop: five decades of ten small beads, separated by four large beads
 *
 * 5 pendant beads + 54 loop beads = 59 beads (53 small, 6 large).
 * Node 60 is joined back to the centrepiece, closing the loop.
 *
 * A "focus" is a position along that order. Whole numbers rest on a node, halves rest on the
 * chain between two nodes (where the Glory Be is prayed). After the last decade the hand comes
 * back to the centrepiece (61) and then to the crucifix (62).
 */
export type NodeKind = 'crucifix' | 'large' | 'small' | 'center'

export const CENTER = 6
export const LAST_BEAD = 60
export const FOCUS_CENTER_END = 61
export const FOCUS_CRUCIFIX_END = 62

export const NODE_KINDS: NodeKind[] = Array.from({ length: 61 }, (_, i) => {
  if (i === 0) return 'crucifix'
  if (i === CENTER) return 'center'
  if (i === 1 || i === 5) return 'large'
  if (i < CENTER) return 'small'
  return (i - 7) % 11 === 10 ? 'large' : 'small'
})

export const BEAD_COUNT = NODE_KINDS.filter((k) => k === 'large' || k === 'small').length

/** Node of the Our Father bead that opens a decade (0–4). */
export const ourFatherNode = (decade: number) => (decade === 0 ? 5 : 6 + decade * 11)
/** Node of a Hail Mary bead: decade 0–4, bead 0–9. */
export const hailMaryNode = (decade: number, bead: number) => 7 + decade * 11 + bead

/** Maps a focus value to the physical node nearest to it. */
export function focusToNode(focus: number): number {
  const n = Math.round(focus)
  if (n === FOCUS_CENTER_END) return CENTER
  if (n >= FOCUS_CRUCIFIX_END) return 0
  return n
}
