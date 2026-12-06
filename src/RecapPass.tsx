import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { PassScene } from './passScene'

export function RecapPass({ days }: { days: number }) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<PassScene | null>(null)
  const dragStart = useRef<{ id: number; x: number; y: number } | null>(null)
  const [showBack, setShowBack] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    setReady(false)
    void import('./passScene').then(({ createPassScene }) => {
      if (!active || !host.current) return
      scene.current = createPassScene(host.current, days, () => setReady(false))
      setReady(Boolean(scene.current))
    }).catch(() => { if (active) setReady(false) })

    return () => {
      active = false
      scene.current?.dispose()
      scene.current = null
    }
  }, [days])

  useEffect(() => {
    scene.current?.flip(showBack)
  }, [showBack, ready])

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!ready || event.button !== 0 || (event.target as HTMLElement).closest('button')) return
    dragStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current
    if (start?.id === event.pointerId) {
      scene.current?.tilt((event.clientX - start.x) / 150, (event.clientY - start.y) / 150)
    }
  }

  function endDrag() {
    dragStart.current = null
    scene.current?.tilt(0, 0)
  }

  return (
    <div
      className="cover-art recap-pass"
      data-live={ready}
      onPointerDown={beginDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
    >
      <div className="pass-fallback" aria-hidden="true">
        <span className="cover-orbit cover-orbit--outer" />
        <span className="cover-orbit cover-orbit--inner" />
        <span className="cover-stub cover-stub--back" />
        <span className="cover-stub cover-stub--front">
          <span className="cover-ticket-caption">{showBack ? 'HINGE REWIND' : 'RECAP PASS'}</span>
          <span className="cover-ticket-number">{showBack ? '↶' : <>{days}<small> DAYS</small></>}</span>
        </span>
        <span className="cover-spark">✦</span>
      </div>
      <div className="pass-renderer" ref={host} aria-hidden="true" />
      <div className="pass-controls">
        {ready && <span>Drag to tilt</span>}
        <button type="button" aria-pressed={showBack} onClick={() => setShowBack(!showBack)}>
          <span aria-hidden="true">↻</span> Flip pass
        </button>
      </div>
    </div>
  )
}
