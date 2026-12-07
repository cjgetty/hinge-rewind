import { useEffect, useMemo, useRef, useState } from 'react'
import type { ConversationTiming } from './demoMatches'

const windows = [
  { label: '≤6h', description: 'Within six hours', limit: 6 },
  { label: '6–24h', description: 'After six hours, within a day', limit: 24 },
  { label: '1–3d', description: 'After one day, within three days', limit: 72 },
  { label: '3d+', description: 'After three days', limit: Infinity },
]
const plotWidth = 320
const plotHeight = 138
const colors = { first: '#405840', reply: '#9b4f69' }

export function ConversationChart({ timings }: { timings: readonly ConversationTiming[] }) {
  const host = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState(0)
  const buckets = useMemo(() => windows.map(({ limit }, index) => {
    const floor = windows[index - 1]?.limit ?? -Infinity
    const includes = (hours: number) => hours > floor && hours <= limit
    return {
      first: timings.filter(({ firstHours }) => includes(firstHours)).length,
      reply: timings.filter(({ replyHours }) => replyHours !== undefined && includes(replyHours)).length,
    }
  }), [timings])

  useEffect(() => {
    const container = host.current
    if (!container) return
    let active = true
    void import('@observablehq/plot').then((Plot) => {
      if (!active) return
      const points = buckets.flatMap(({ first, reply }, index) => [
        ...Array.from({ length: first }, (_, row) => ({ x: index + 0.35, row: row + 1, color: colors.first })),
        ...Array.from({ length: reply }, (_, row) => ({ x: index + 0.65, row: row + 1, color: colors.reply })),
      ])
      const chart = Plot.plot({
        width: plotWidth,
        height: plotHeight,
        marginTop: 8,
        marginBottom: 8,
        marginLeft: 0,
        marginRight: 0,
        x: { axis: null, domain: [0, 4] },
        y: { axis: null, domain: [0, Math.max(12, ...points.map(({ row }) => row))] },
        marks: [
          Plot.ruleY([4, 8, 12], { stroke: '#b9c8a3', strokeOpacity: 0.55, strokeDasharray: '2 3' }),
          Plot.text([4, 8, 12], { x: 0.08, y: (count) => count, text: (count) => String(count), dy: -5, textAnchor: 'start', fill: '#536248', fontSize: 9 }),
          Plot.ruleX([1, 2, 3], { stroke: '#b9c8a3' }),
          Plot.dot(points, { x: 'x', y: 'row', fill: 'color', r: 4 }),
        ],
      })
      container.replaceChildren(chart)
    }).catch(() => { /* The timing buttons still expose the counts. */ })
    return () => {
      active = false
      container.replaceChildren()
    }
  }, [buckets])

  const { first, reply } = buckets[selected]
  const replies = timings.filter(({ replyHours }) => replyHours !== undefined)
  const withinDay = replies.filter(({ replyHours }) => replyHours !== undefined && replyHours <= 24).length

  return (
    <figure className="conversation-chart">
      <figcaption>How long after matching?</figcaption>
      <div className="conversation-plot-wrap" aria-hidden="true">
        <div className="conversation-window-highlight" style={{ insetInlineStart: `${selected * 25}%` }} />
        <div className="conversation-plot" ref={host} style={{ aspectRatio: `${plotWidth} / ${plotHeight}` }} />
      </div>
      <div className="conversation-windows" role="group" aria-label="Time after matching">
        {windows.map(({ label, description }, index) => (
          <button
            key={label}
            type="button"
            aria-label={description}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <dl className="conversation-legend" aria-live="polite">
        <div><dt>First messages</dt><dd>{first}</dd></div>
        <div><dt>First replies</dt><dd>{reply}</dd></div>
      </dl>
      {replies.length > 0 && (
        <p><strong>{withinDay} of {replies.length}</strong> first replies arrived within a day of matching.</p>
      )}
    </figure>
  )
}
