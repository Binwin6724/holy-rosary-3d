import { useMemo } from 'react'
import { CENTER, NODE_KINDS, focusToNode } from '../engine/rosary'

/** Flat rosary: the small overview during prayer, and the whole experience where 3D is unavailable. */
const LAYOUT = NODE_KINDS.map((k, i) => {
  if (i <= CENTER) {
    const y = [288, 254, 241, 231, 221, 208, 187][i]
    return { x: 100, y, k }
  }
  // Large beads take a little more of the loop than small ones
  const slot = (n: number) => { let s = 1.2; for (let j = 7; j < n; j++) s += NODE_KINDS[j] === 'large' || NODE_KINDS[j + 1] === 'large' ? 1.65 : 1; return s }
  const a = Math.PI / 2 + (slot(i) / (slot(60) + 1.2)) * Math.PI * 2
  return { x: 100 + Math.cos(a) * 80, y: 98 + Math.sin(a) * 88, k }
})

export function RosaryMap({ focus, onPick, label, className }: { focus: number; onPick?: (node: number) => void; label: string; className?: string }) {
  const at = focusToNode(focus)
  const onChain = focus % 1 !== 0
  const prayed = (i: number) => (focus > 60 ? true : i < focus && !(i === CENTER))
  const path = useMemo(() => `M100 187 ${LAYOUT.slice(7).map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')} Z M100 187 V270`, [])
  return (
    <svg viewBox="8 0 184 330" className={className} role={onPick ? 'group' : 'img'} aria-label={label}>
      <path d={path} fill="none" stroke="var(--soft)" strokeOpacity={0.4} strokeWidth={0.8} />
      {LAYOUT.map(({ x, y, k }, i) => {
        const active = i === at || (onChain && i === Math.floor(focus))
        const fill = active || prayed(i) ? 'var(--gold)' : 'var(--soft)'
        const opacity = active ? 1 : prayed(i) ? 0.75 : 0.42
        const press = onPick && { onClick: () => onPick(i), style: { cursor: 'pointer' } }
        if (k === 'crucifix') return (
          <g key={i} fill={fill} opacity={opacity} {...press}>
            <rect x={80} y={266} width={40} height={60} fill="transparent" />
            <path d="M97.500 270h5v13h12v5h-12v34h-5v-34h-12v-5h12z" />
          </g>
        )
        const r = k === 'large' ? 4.9 : k === 'center' ? 6.6 : 3.3
        return (
          <g key={i} fill={fill} opacity={opacity} {...press}>
            {onPick && <circle cx={x} cy={y} r={6} fill="transparent" />}
            {active && <circle cx={x} cy={y} r={r + 4.5} opacity={0.28} />}
            {k === 'center' ? <ellipse cx={x} cy={y} rx={5.6} ry={7.6} /> : <circle cx={x} cy={y} r={active ? r + 0.8 : r} />}
          </g>
        )
      })}
    </svg>
  )
}
