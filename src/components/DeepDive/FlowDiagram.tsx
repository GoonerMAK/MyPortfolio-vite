import { useId } from 'react'
import type { ReactNode } from 'react'
import { m } from 'motion/react'
import { clr, tint } from '@/lib/colors'
import type { FlowIcon, FlowNode, FlowSpec, Tone } from '@/types'

const TONE: Record<Tone, string> = {
  primary: clr.primary,
  green: clr.green,
  red: clr.red,
  gold: clr.gold,
  purple: clr.purple,
  muted: clr.fg,
}

const TONE_ICON: Record<Tone, FlowIcon> = {
  primary: 'bolt',
  green: 'check',
  red: 'x',
  gold: 'warn',
  purple: 'sparkle',
  muted: 'box',
}

const GLYPH: Record<FlowIcon, ReactNode> = {
  box: <rect x="-6" y="-6" width="12" height="12" rx="2" />,
  bolt: <path d="M2 -9l-7 10h5l-2 8 7-10h-5z" />,
  check: <path d="M-7 0l4 4 8-9" />,
  x: <path d="M-6 -6l12 12M6 -6l-12 12" />,
  warn: <path d="M0 -8l8 14h-16zM0 -3v4M0 4h.01" />,
  sparkle: <path d="M0 -9l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
  db: <path d="M-7 -5a7 3 0 0014 0a7 3 0 00-14 0v10c0 2 3 3 7 3s7-1 7-3v-10M-7 0c0 2 3 3 7 3s7-1 7-3" />,
  user: <path d="M-3.5 -4a3.5 3.5 0 107 0a3.5 3.5 0 10-7 0M-7 8c0-5 3-6.5 7-6.5s7 1.5 7 6.5" />,
  cloud: <path d="M-6 6a4 4 0 010-8 5 5 0 019-2 4.5 4.5 0 011 10z" />,
  lock: <path d="M-6 -1h12v9h-12zM-3.5 -1v-3a3.5 3.5 0 017 0v3" />,
  clock: <path d="M-8 0a8 8 0 1016 0a8 8 0 10-16 0M0 -4v4l3 2" />,
  mail: <path d="M-8 -6h16v12h-16zM-8 -5l8 6 8-6" />,
  code: <path d="M-4 -5l-5 5 5 5M4 -5l5 5-5 5" />,
  layers: <path d="M0 -8l8 4-8 4-8-4zM-8 0l8 4 8-4" />,
}

const COL_W = 160
const ROW_H = 96
const NODE_W = 128
const NODE_H = 44
const WIDTH = COL_W * 3
const BADGE_R = 9

const cx = (col: number) => col * COL_W + COL_W / 2

interface Route {
  d: string
  mid: [number, number]
  labelX: number
  labelY: number
  labelAnchor: 'start' | 'middle' | 'end'
}

function route(a: FlowNode, b: FlowNode, back: boolean, top: number): Route {
  const ay = top + a.row * ROW_H + NODE_H / 2
  const by = top + b.row * ROW_H + NODE_H / 2
  const ax = cx(a.col)
  const bx = cx(b.col)

  if (a.row === b.row && back) {
    const dir = Math.sign(bx - ax)
    const sx = ax + dir * 24
    const ex = bx - dir * 24
    const y = ay + NODE_H / 2
    return {
      d: `M${sx},${y} C${sx},${y + 30} ${ex},${y + 30} ${ex},${y}`,
      mid: [(sx + ex) / 2, y + 22.5],
      labelX: (sx + ex) / 2,
      labelY: y + 42,
      labelAnchor: 'middle',
    }
  }

  if (a.row === b.row) {
    const dir = Math.sign(bx - ax)
    const sx = ax + (dir * NODE_W) / 2
    const ex = bx - (dir * NODE_W) / 2
    // The column gap is narrower than most labels, so sit the label just above the boxes
    return {
      d: `M${sx},${ay} H${ex}`,
      mid: [(sx + ex) / 2, ay],
      labelX: (sx + ex) / 2,
      labelY: ay - NODE_H / 2 - 6,
      labelAnchor: 'middle',
    }
  }

  // Half-row offsets (e.g. a node centred between two rows) leave no room for an elbow, so curve side to side
  if (Math.abs(a.row - b.row) < 1) {
    const dir = Math.sign(bx - ax) || 1
    const sx = ax + (dir * NODE_W) / 2
    const ex = bx - (dir * NODE_W) / 2
    const k = Math.max(24, Math.abs(ex - sx) * 0.45) * dir
    const mid: [number, number] = [(sx + ex) / 2, (ay + by) / 2]
    return {
      d: `M${sx},${ay} C${sx + k},${ay} ${ex - k},${by} ${ex},${by}`,
      mid,
      labelX: mid[0],
      labelY: mid[1] - 14,
      labelAnchor: 'middle',
    }
  }

  // Vertical and elbow routes leave the bottom (or top) edge, turn in the gap
  // between rows and enter the target's facing edge, so fan-outs never cross nodes.
  const down = b.row > a.row
  const sy = ay + ((down ? 1 : -1) * NODE_H) / 2
  const ey = by - ((down ? 1 : -1) * NODE_H) / 2

  if (ax === bx) {
    return { d: `M${ax},${sy} V${ey}`, mid: [ax, (sy + ey) / 2], ...beside(ax), labelY: (sy + ey) / 2 + 3 }
  }

  const gapY = down ? ey - (ROW_H - NODE_H) * 0.58 : ey + (ROW_H - NODE_H) * 0.58
  return {
    d: `M${ax},${sy} V${gapY} H${bx} V${ey}`,
    mid: [(ax + bx) / 2, gapY],
    ...beside(bx),
    labelY: (gapY + ey) / 2 + 3,
  }
}

/** Label position next to a vertical segment: to its right, or to its left in the last column so it stays inside */
function beside(x: number): Pick<Route, 'labelX' | 'labelAnchor'> {
  return x >= cx(2) ? { labelX: x - 14, labelAnchor: 'end' } : { labelX: x + 14, labelAnchor: 'start' }
}

type EdgeState = 'all' | 'past' | 'now' | 'todo'

const EDGE_STYLE: Record<EdgeState, { opacity: number; width: number; dash?: string }> = {
  all: { opacity: 0.85, width: 1.6 },
  past: { opacity: 0.6, width: 1.8 },
  now: { opacity: 1, width: 3.2 },
  todo: { opacity: 0.3, width: 1.4, dash: '5 4' },
}

/**
 * Cards-and-numbered-arrows diagram. Without `focus` every flow is drawn at once, drawing in on mount.
 * With `focus` it becomes a walkthrough frame: -1 is the intro, 0+ highlights that edge (step).
 */
export function FlowDiagram({
  spec,
  title,
  reduced,
  focus,
}: {
  spec: FlowSpec
  title: string
  reduced: boolean
  focus?: number
}) {
  const player = focus !== undefined
  const labelsAboveRow0 = spec.edges.some((e) => e.label && !e.back && byId(spec, e.from).row === 0 && byId(spec, e.to).row === 0)
  const top = spec.groups?.length ? 30 : labelsAboveRow0 ? 22 : 12
  const maxRow = Math.max(...spec.nodes.map((n) => n.row))
  const hasBackBelowLast = spec.edges.some((e) => e.back && byId(spec, e.from).row === maxRow)
  const height = top + maxRow * ROW_H + NODE_H + (hasBackBelowLast ? 52 : 14)
  const draw = reduced ? { duration: 0 } : { duration: 0.5, ease: 'easeOut' as const }
  const uid = useId().replace(/[^\w-]/g, '')
  const arrowId = (t: Tone) => `flow-arrow-${uid}-${t}`

  const reached = new Set<string>()
  if (player) {
    spec.edges.forEach((e, i) => {
      if (i <= focus) {
        reached.add(e.from)
        reached.add(e.to)
      }
    })
  }
  const current = player && focus >= 0 ? spec.edges[focus] : undefined

  return (
    <figure className="m-0">
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        className={`block ${player ? 'w-full h-auto max-h-[56vh]' : 'w-full h-auto'}`}
        role="img"
        aria-label={`Diagram: ${title}`}
      >
        <defs>
          {(Object.keys(TONE) as Tone[]).map((t) => (
            <marker
              key={t}
              id={arrowId(t)}
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L8,4 L0,8 z" fill={TONE[t]} />
            </marker>
          ))}
        </defs>

        {spec.groups?.map((g) => {
          const color = TONE[g.tone ?? 'muted']
          const x = g.cols[0] * COL_W + 6
          const y = top + g.rows[0] * ROW_H - 14
          const w = (g.cols[1] - g.cols[0] + 1) * COL_W - 12
          const h = (g.rows[1] - g.rows[0]) * ROW_H + NODE_H + 28
          const labelW = g.label.length * 6.4 + 16
          return (
            <g key={g.label}>
              <rect x={x} y={y} width={w} height={h} rx={10} fill="none" stroke={color} strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="7 5" />
              <rect x={x + w / 2 - labelW / 2} y={y - 8} width={labelW} height={16} fill={clr.bg} stroke="none" />
              <text
                x={x + w / 2}
                y={y + 3.5}
                textAnchor="middle"
                fontSize={10}
                fontWeight={700}
                fill={color}
                className="font-['M_PLUS_Rounded_1c'] uppercase"
                letterSpacing="0.1em"
              >
                {g.label}
              </text>
            </g>
          )
        })}

        {spec.edges.map((e, i) => {
          const state: EdgeState = !player ? 'all' : i < focus ? 'past' : i === focus ? 'now' : 'todo'
          const r = route(byId(spec, e.from), byId(spec, e.to), !!e.back, top)
          const tone = e.tone ?? 'muted'
          const shown: Tone = state === 'now' && tone === 'muted' ? 'primary' : tone
          const color = TONE[shown]
          const st = EDGE_STYLE[state]
          const dash = e.dashed ? '4 3' : st.dash
          const mutedStatic = tone === 'muted' && state === 'all' ? 0.65 : 1
          return (
            <g key={`${e.from}-${e.to}-${i}`}>
              <m.path
                key={player ? `${i}-${state}` : undefined}
                d={r.d}
                fill="none"
                stroke={color}
                strokeOpacity={st.opacity * mutedStatic}
                strokeWidth={st.width}
                strokeDasharray={dash}
                markerEnd={`url(#${arrowId(shown)})`}
                style={state === 'now' ? { filter: `drop-shadow(0 0 4px ${color})` } : undefined}
                initial={{ pathLength: reduced || (player && state !== 'now') ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ ...draw, delay: reduced || player ? 0 : 0.15 + i * 0.07 }}
              />
            </g>
          )
        })}

        {spec.nodes.map((n, i) => {
          const tone = n.tone ?? 'muted'
          const color = TONE[tone]
          const lines = n.label.split('\n')
          const x = cx(n.col) - NODE_W / 2
          const y = top + n.row * ROW_H
          const lit = !!current && (current.from === n.id || current.to === n.id)
          const dim = !!current && !reached.has(n.id)
          const colored = tone !== 'muted'
          return (
            <m.g
              key={n.id}
              initial={{ opacity: player ? 1 : 0, y: reduced || player ? 0 : 4 }}
              animate={{ opacity: dim ? 0.35 : 1, y: 0 }}
              transition={{ duration: reduced || player ? 0.15 : 0.3, delay: reduced || player ? 0 : i * 0.05 }}
            >
              <rect x={x} y={y} width={NODE_W} height={NODE_H} rx={8} fill={clr.bgAlt} />
              <rect
                x={x}
                y={y}
                width={NODE_W}
                height={NODE_H}
                rx={8}
                fill={tint(color, colored ? 14 : 6)}
                stroke={lit ? clr.primary : color}
                strokeOpacity={lit || colored ? 0.95 : 0.45}
                strokeWidth={lit ? 2.6 : 1.4}
                style={lit ? { filter: `drop-shadow(0 0 5px ${clr.primary})` } : undefined}
              />
              <text
                x={cx(n.col)}
                y={y + NODE_H / 2 + (lines.length === 1 ? 3.8 : -2)}
                textAnchor="middle"
                fontSize={10.5}
                fill={clr.fgAlt}
                className="font-['IBM_Plex_Sans']"
              >
                {lines.map((line, li) => (
                  <tspan key={li} x={cx(n.col)} dy={li === 0 ? 0 : 12}>
                    {line}
                  </tspan>
                ))}
              </text>
              <rect x={x - 4} y={y - 4} width={18} height={18} rx={5} fill={color} stroke={clr.bg} strokeWidth={2} />
              <g
                transform={`translate(${x + 5} ${y + 5}) scale(0.55)`}
                fill="none"
                stroke={clr.bg}
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {GLYPH[n.icon ?? TONE_ICON[tone]]}
              </g>
            </m.g>
          )
        })}

        {/* Labels sit above the cards so a card's corner glyph never clips them */}
        {spec.edges.map((e, i) => {
          if (!e.label) return null
          const state: EdgeState = !player ? 'all' : i < focus ? 'past' : i === focus ? 'now' : 'todo'
          const r = route(byId(spec, e.from), byId(spec, e.to), !!e.back, top)
          const tone = e.tone ?? 'muted'
          const color = TONE[state === 'now' && tone === 'muted' ? 'primary' : tone]
          return (
            <m.text
              key={`label-${i}`}
              x={r.labelX}
              y={r.labelY}
              textAnchor={r.labelAnchor}
              fontSize={9.5}
              fontWeight={state === 'now' ? 700 : 500}
              fill={color}
              stroke={clr.bg}
              strokeWidth={3}
              paintOrder="stroke"
              className="font-['M_PLUS_Rounded_1c']"
              initial={{ opacity: player ? 1 : 0 }}
              animate={{ opacity: state === 'todo' ? 0.45 : 1 }}
              transition={{ duration: reduced || player ? 0 : 0.3, delay: reduced || player ? 0 : 0.35 + i * 0.07 }}
            >
              {e.label}
            </m.text>
          )
        })}

        {spec.edges.map((e, i) => {
          const state: EdgeState = !player ? 'all' : i < focus ? 'past' : i === focus ? 'now' : 'todo'
          const r = route(byId(spec, e.from), byId(spec, e.to), !!e.back, top)
          const tone = e.tone ?? 'muted'
          const fill = state === 'todo' ? clr.border : TONE[state === 'now' && tone === 'muted' ? 'primary' : tone]
          const radius = state === 'now' ? BADGE_R + 2 : BADGE_R
          return (
            <g key={`badge-${i}`} opacity={state === 'past' ? 0.75 : 1}>
              <circle cx={r.mid[0]} cy={r.mid[1]} r={radius} fill={fill} stroke={clr.bg} strokeWidth={2.5} />
              <text
                x={r.mid[0]}
                y={r.mid[1]}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={state === 'now' ? 11 : 9.5}
                fontWeight={700}
                fill={state === 'todo' ? clr.fg : clr.bg}
                className="font-['IBM_Plex_Sans']"
              >
                {i + 1}
              </text>
            </g>
          )
        })}
      </svg>
      {!player && spec.caption && (
        <figcaption className="text-[12px] text-fg leading-relaxed mt-3 text-center">{spec.caption}</figcaption>
      )}
    </figure>
  )
}

function byId(spec: FlowSpec, id: string): FlowNode {
  const node = spec.nodes.find((n) => n.id === id)
  if (!node) throw new Error(`FlowDiagram: unknown node "${id}"`)
  return node
}

export default FlowDiagram
