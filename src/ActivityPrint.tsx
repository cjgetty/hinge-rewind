import { useEffect, useRef, useState } from 'react'
import type { ActivityArtwork } from './printArt'

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function ActivityPrint({ counts }: { counts: readonly number[] }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(0)
  const [ready, setReady] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const artwork = useRef<ActivityArtwork | null>(null)
  const settings = useRef({ counts, selected })

  useEffect(() => {
    settings.current = { counts, selected }
    artwork.current?.draw(counts, selected)
  }, [counts, selected])

  useEffect(() => {
    let active = true
    void import('./printArt').then(({ createActivityArtwork }) => {
      if (!active || !canvas.current) return
      const { counts, selected } = settings.current
      artwork.current = createActivityArtwork(canvas.current, counts, selected, () => {
        if (active) setReady(true)
      })
    }).catch(() => { /* The weekday counts still work without canvas. */ })
    return () => {
      active = false
      artwork.current?.dispose()
      artwork.current = null
    }
  }, [])

  function toggle() {
    setOpen(!open)
  }

  const count = counts[selected]

  return (
    <div className="activity-print">
      <canvas className="ink-backdrop" ref={canvas} width={630} height={900} aria-hidden="true" data-ready={ready} />
      <button className="ink-toggle" type="button" aria-expanded={open} onClick={toggle}>
        <span aria-hidden="true">✦</span> {open ? 'Hide weekly print' : 'Explore your week'}
      </button>
      {open && (
        <div className="ink-panel">
          <div className="ink-days" role="group" aria-label="Day of the week">
            {weekdays.map((day, index) => (
              <button
                type="button"
                key={day}
                aria-label={day}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
              >
                {day.slice(0, 2)}
              </button>
            ))}
          </div>
          <p aria-live="polite">{weekdays[selected]} · {count} {count === 1 ? 'like sent' : 'likes sent'}</p>
        </div>
      )}
    </div>
  )
}
