import { useEffect, useRef, useState } from 'react'
import type { ActivityDay } from './activityTotals'

const metrics = [
  { key: 'like_sent', label: 'Likes' },
  { key: 'pass', label: 'Passes' },
] as const
const shades = ['#463759', '#eff3a7']
const cellSize = 24
const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const formatDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export function ActivityCalendar({ days }: { days: readonly ActivityDay[] }) {
  const host = useRef<HTMLDivElement>(null)
  const selection = useRef(0)
  const [selected, setSelected] = useState(0)
  const [metric, setMetric] = useState<ActivityDayMetric>('like_sent')

  const peak = days.reduce((max, day) => Math.max(max, day[metric]), 0)

  const shift = days.length ? (new Date(days[0].day).getUTCDay() + 6) % 7 : 0
  const weeks = Math.ceil((days.length + shift) / 7)
  const width = weeks * cellSize
  const height = weekdays.length * cellSize

  function select(index: number) {
    selection.current = index
    const chart = host.current
    chart?.querySelector('[data-day-selected]')?.removeAttribute('data-day-selected')
    chart?.querySelectorAll('g[aria-label="cell"] rect')[index]?.setAttribute('data-day-selected', '')
    setSelected(index)
  }

  useEffect(() => {
    const container = host.current
    if (!container || days.length === 0) return
    let active = true
    void import('@observablehq/plot').then((Plot) => {
      if (!active) return
      const points = days.map((day, index) => ({
        week: Math.floor((index + shift) / 7),
        weekday: (index + shift) % 7,
        count: day[metric],
      }))
      const chart = Plot.plot({
        width,
        height,
        margin: 0,
        x: { axis: null, domain: Array.from({ length: weeks }, (_, index) => index), padding: 0 },
        y: { axis: null, domain: [0, 1, 2, 3, 4, 5, 6], padding: 0 },
        color: { domain: [0, Math.max(1, peak)], range: shades },
        marks: [Plot.cell(points, { x: 'week', y: 'weekday', fill: 'count', inset: 2, rx: 3 })],
      })
      chart.querySelectorAll('g[aria-label="cell"] rect').forEach((cell, index) => {
        if (index === selection.current) cell.setAttribute('data-day-selected', '')
        cell.addEventListener('click', () => select(index))
      })
      container.replaceChildren(chart)
    }).catch(() => { /* Date controls still expose every daily count. */ })
    return () => {
      active = false
      container.replaceChildren()
    }
  }, [days, metric, peak, shift, weeks, width, height])

  if (days.length === 0) return null
  const day = days[selected]
  const months = days.flatMap(({ day }, index) => index === 0 || day.endsWith('-01')
    ? [{ label: monthName.format(new Date(day)), week: Math.floor((index + shift) / 7) }]
    : [])
  const count = day[metric]
  const unit = metric === 'like_sent' ? 'like' : 'pass'
  const label = count === 1 ? unit : metric === 'like_sent' ? 'likes' : 'passes'

  return (
    <figure className="activity-calendar">
      <figcaption>
        <strong>Your recap calendar</strong>
        <div className="calendar-metrics" role="group" aria-label="Calendar activity">
          {metrics.map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)}>{label}</button>
          ))}
        </div>
      </figcaption>
      <div className="calendar-body" style={{ width: width + 16 }}>
      <div className="calendar-grid" aria-hidden="true">
        <div className="calendar-weekdays">{weekdays.map((day, index) => <span key={index}>{day}</span>)}</div>
        <div className="calendar-weeks">
          <div className="calendar-months">
            {months.map(({ label, week }) => (
              <span key={label} style={{ insetInlineStart: `${week / weeks * 100}%` }}>{label}</span>
            ))}
          </div>
          <div ref={host} className="calendar-chart" style={{ aspectRatio: `${width} / ${height}` }} />
        </div>
      </div>
      {peak > 0 && (
        <div className="calendar-scale" aria-label={`Color scale: zero to ${peak} per day`}>
          <span>0</span><span className="calendar-scale-ramp" aria-hidden="true" style={{ background: `linear-gradient(90deg, ${shades.join(', ')})` }} /><span>{peak} / day</span>
        </div>
      )}
      <div className="calendar-controls">
        <button type="button" aria-label="Previous day" disabled={selected === 0} onClick={() => select(selected - 1)}>‹</button>
        <p aria-live="polite">{formatDate.format(new Date(day.day))} · {count} {label}</p>
        <button type="button" aria-label="Next day" disabled={selected === days.length - 1} onClick={() => select(selected + 1)}>›</button>
      </div>
      </div>
    </figure>
  )
}

type ActivityDayMetric = (typeof metrics)[number]['key']
