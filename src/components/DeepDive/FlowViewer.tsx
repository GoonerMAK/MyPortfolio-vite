import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import { FlowDiagram } from '@/components/DeepDive/FlowDiagram'
import { tint } from '@/lib/colors'
import type { FlowSpec } from '@/types'

const flat = (s: string) => s.replace(/\s*\n\s*/g, ' ')

function stepText(spec: FlowSpec, i: number): { main: string; why?: string } {
  const e = spec.edges[i]
  const from = spec.nodes.find((n) => n.id === e.from)
  const to = spec.nodes.find((n) => n.id === e.to)
  const fallback = `${from ? flat(from.label) : e.from} → ${to ? flat(to.label) : e.to}${e.label ? ` (${e.label})` : ''}`
  return { main: e.say ?? fallback, why: e.why }
}

/** Compact diagram plus a button that opens the step-through player */
export function FlowViewer({ spec, title, reduced }: { spec: FlowSpec; title: string; reduced: boolean }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  return (
    <>
      <FlowDiagram spec={spec} title={title} reduced={reduced} />
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="mt-3 ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-border text-[11px] font-['M_PLUS_Rounded_1c'] uppercase tracking-wider text-primary cursor-pointer hover:bg-bg-alt transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        <Play className="w-3 h-3" aria-hidden="true" />
        Walk through
      </button>
      {open && <FlowPlayer spec={spec} title={title} reduced={reduced} onClose={close} />}
    </>
  )
}

function FlowPlayer({
  spec,
  title,
  reduced,
  onClose,
}: {
  spec: FlowSpec
  title: string
  reduced: boolean
  onClose: () => void
}) {
  const total = spec.edges.length
  // Frame 0 is the intro; frame n shows step n
  const [frame, setFrame] = useState(0)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const nowRef = useRef<HTMLLIElement>(null)

  const go = useCallback((next: number) => setFrame(Math.min(total, Math.max(0, next))), [total])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    nowRef.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [frame, reduced])

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    // Keep the page-level shortcuts (1-5, g, ?) from firing behind the dialog
    e.stopPropagation()
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(frame + 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(frame - 1)
    } else if (e.key === 'Tab') {
      const items = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]')
      if (!items?.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  const intro = frame === 0
  const text = intro ? { main: title, why: spec.caption ?? 'Step through the flow with the arrow keys.' } : stepText(spec, frame - 1)
  const badge = intro ? '▶' : String(frame)

  const btn =
    'inline-flex items-center justify-center w-9 h-9 rounded-[4px] border border-border text-fg-alt cursor-pointer transition-colors hover:bg-bg-alt disabled:opacity-30 disabled:cursor-default disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6">
      <div className="absolute inset-0 bg-black/75" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Flow walkthrough: ${title}`}
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-5xl max-h-full overflow-y-auto rounded-lg border-2 border-border bg-bg p-4 md:p-6 shadow-lg"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <span className="font-['M_PLUS_Rounded_1c'] text-[11px] text-primary uppercase tracking-[0.2em]">// Flow</span>
            <h2 className="!text-base md:!text-lg !tracking-normal !normal-case !font-['IBM_Plex_Sans'] !font-semibold text-fg-alt mt-1 leading-snug">
              {title}
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close walkthrough" className={`${btn} shrink-0`}>
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px] items-start">
          <div className="min-w-0 grid gap-4">
            <div className="rounded-[4px] border border-border p-3 md:p-4">
              <FlowDiagram spec={spec} title={title} reduced={reduced} focus={frame - 1} />
            </div>

            <div
              aria-live="polite"
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[10px] border border-border border-l-4 border-l-primary bg-bg-alt px-4 py-3 min-h-[84px]"
            >
              <span
                className="grid place-items-center w-11 h-11 rounded-full bg-primary text-bg text-lg font-bold tabular-nums"
                style={{ boxShadow: `0 0 14px ${tint('var(--clr-primary)', 45)}` }}
              >
                {badge}
              </span>
              <div className="min-w-0">
                <p className="text-fg-alt font-semibold text-base md:text-lg leading-snug text-balance">{text.main}</p>
                {text.why && <p className="text-fg text-sm leading-snug mt-1">{text.why}</p>}
              </div>
              <span className="text-fg text-sm tabular-nums whitespace-nowrap">
                {frame + 1} / {total + 1}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => go(frame - 1)} disabled={frame === 0} aria-label="Previous step" className={btn}>
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="text-[11px] text-fg opacity-70 font-['M_PLUS_Rounded_1c'] hidden sm:block">
                ← → to step · Esc to close
              </span>
              <button type="button" onClick={() => go(frame + 1)} disabled={frame === total} aria-label="Next step" className={btn}>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside aria-label="Script" className="hidden lg:block rounded-[4px] border border-border p-3 max-h-[60vh] overflow-y-auto">
            <h3 className="!text-[11px] !tracking-[0.2em] text-fg opacity-70 mb-3">Script</h3>
            <ol className="grid gap-1.5">
              {spec.edges.map((_, i) => {
                const now = frame === i + 1
                const t = stepText(spec, i)
                return (
                  <li key={i} ref={now ? nowRef : undefined}>
                    <button
                      type="button"
                      onClick={() => go(i + 1)}
                      aria-current={now ? 'step' : undefined}
                      className={`w-full grid grid-cols-[22px_minmax(0,1fr)] gap-2 text-left text-[13px] leading-snug rounded-[4px] px-1.5 py-1.5 cursor-pointer transition-colors hover:bg-bg-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        now ? 'text-primary' : 'text-fg'
                      }`}
                    >
                      <span
                        className={`grid place-items-center w-[22px] h-[22px] rounded-full text-[11px] font-bold tabular-nums ${
                          now ? 'bg-primary text-bg' : 'bg-border text-fg-alt'
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span>{t.main}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </aside>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default FlowViewer
