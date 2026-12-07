import { useEffect, useRef, useState } from 'react'
import type { MatchTile } from './demoMatches'

const columns = 8
const cellSize = 40
const width = columns * cellSize

const groups = [
  { id: 'sent', label: 'From likes you sent', color: '#80384f' },
  { id: 'received', label: 'From likes you received', color: '#e6a4b2' },
  { id: 'unknown', label: 'First like unavailable', color: '#837080' },
] as const

export function MatchTiles({ tiles }: { tiles: readonly MatchTile[] }) {
  const host = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const rows = Math.ceil(tiles.length / columns)
  const height = rows * cellSize
  const breakdown = groups.map((group) => ({
    ...group,
    count: tiles.filter((tile) => tile.initialLike === group.id).length,
  })).filter(({ count }) => count > 0)

  useEffect(() => {
    const container = host.current
    if (!container || tiles.length === 0) return
    let active = true
    void import('@observablehq/plot').then((Plot) => {
      if (!active) return
      const points = groups.flatMap(({ id, color }) => tiles
        .filter(({ initialLike }) => initialLike === id)
        .map((tile) => ({ ...tile, color })))
        .map((tile, index) => ({
          ...tile,
          column: index % columns,
          row: Math.floor(index / columns),
        }))

      const portraitPoints = points.filter(({ portrait }) => portrait !== undefined)
      const chart = Plot.plot({
        width,
        height,
        margin: 0,
        x: { axis: null, domain: Array.from({ length: columns }, (_, i) => i), padding: 0 },
        y: { axis: null, domain: Array.from({ length: rows }, (_, i) => i), padding: 0 },
        marks: [
          Plot.cell(points, { x: 'column', y: 'row', fill: 'color', inset: 2, rx: 5 }),
          Plot.image(portraitPoints, {
            x: 'column',
            y: 'row',
            src: ({ portrait }) => `${import.meta.env.BASE_URL}matches/match-${portrait}.jpg`,
            width: 32,
            height: 32,
          }),
        ],
      })
      chart.querySelectorAll('g[aria-label="cell"] rect').forEach((tile, index) => {
        if (tile instanceof SVGElement) tile.style.setProperty('--tile-delay', `${Math.min(index, 31) * 11}ms`)
      })
      chart.querySelectorAll('image').forEach((image, index) => {
        if (!(image instanceof SVGElement)) return
        const { column, row } = portraitPoints[index]
        const position = row * columns + column
        image.style.setProperty('--tile-delay', `${Math.min(position, 31) * 11}ms`)
      })
      container.replaceChildren(chart)
      setReady(true)
    }).catch(() => { /* The text breakdown remains available. */ })

    return () => {
      active = false
      container.replaceChildren()
    }
  }, [tiles, rows, height])

  return (
    <figure className="match-tiles">
      {tiles.length > 0 && <div className="match-tile-chart" ref={host} aria-hidden="true" data-ready={ready} style={{ aspectRatio: `${width} / ${height}` }} />}
      <figcaption>
        <dl className="match-tile-key">
          {breakdown.map(({ id, color, label, count }) => (
            <div key={id}>
              <dt><span style={{ backgroundColor: color }} aria-hidden="true" />{label}</dt>
              <dd>{count}</dd>
            </div>
          ))}
        </dl>
        {tiles.some(({ portrait }) => portrait !== undefined) && <small>Portraits show fictional matches.</small>}
      </figcaption>
    </figure>
  )
}
