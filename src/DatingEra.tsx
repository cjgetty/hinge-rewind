import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PrintArtwork, PrintStyle } from './printArt'

const printStyles: PrintStyle[] = ['Orbit', 'Halftone', 'Ticket']

export const eraHeadlines = [
  'Your “let’s actually pick a day” era',
  'Best Use of a Tuesday',
  'Most Committed to the Coffee Walk',
] as const

type PrintFrame = { image: HTMLCanvasElement; style: PrintStyle; seed: number }

type Props = {
  matchCount: number
  headline: string
  onChange: (headline: string) => void
  onRemixSound: () => void
}

export function DatingEra({ headline, onChange, matchCount, onRemixSound }: Props) {
  const [showPreview, setShowPreview] = useState(false)
  const [style, setStyle] = useState<PrintStyle>('Orbit')
  const [seed, setSeed] = useState(1)
  const [artwork, setArtwork] = useState<PrintFrame | null>(null)
  const [failed, setFailed] = useState(false)
  const poster = useRef<HTMLCanvasElement>(null)
  const printOpener = useRef<HTMLButtonElement>(null)
  const printer = useRef<PrintArtwork | null>(null)
  const latestPrint = useRef({ style, seed })
  const frame = artwork?.style === style && artwork.seed === seed ? artwork : null

  useEffect(() => {
    latestPrint.current = { style, seed }
    printer.current?.draw(style, seed)
  }, [style, seed])

  useEffect(() => {
    let active = true
    void import('./printArt').then(({ createPrintArtwork }) => {
      if (!active) return
      const { style, seed } = latestPrint.current
      printer.current = createPrintArtwork(style, seed, (image, style, seed) => {
        if (active) setArtwork({ image, style, seed })
      })
    }).catch(() => { if (active) setFailed(true) })

    return () => {
      active = false
      printer.current?.dispose()
      printer.current = null
    }
  }, [])

  useLayoutEffect(() => {
    if (artwork) poster.current?.getContext('2d')?.drawImage(artwork.image, 0, 0)
  }, [artwork])

  return (
    <>
      <h1 tabIndex={-1}>What era are you in?</h1>
      <div className="era-poster" data-print={style} data-live={Boolean(artwork)} aria-hidden="true">
        <canvas ref={poster} width={720} height={720} />
        <span>MY DATING ERA</span>
        <strong>{headline.trim() || eraHeadlines[0]}</strong>
      </div>
      <div className="era-options" role="group" aria-label="Suggested era headlines">
        {eraHeadlines.map((suggestion) => (
          <button
            type="button"
            key={suggestion}
            aria-pressed={headline === suggestion}
            onClick={() => onChange(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
      <div className="memory-editor">
        <label htmlFor="era-headline">Your headline</label>
        <input
          id="era-headline"
          value={headline}
          onChange={(event) => onChange(event.target.value)}
          maxLength={72}
        />
      </div>
      <button ref={printOpener} type="button" aria-haspopup="dialog" onClick={() => setShowPreview(true)}>
        Open Print Shop
      </button>
      {showPreview && (
        <SharePreview
          headline={headline.trim()}
          matchCount={matchCount}
          style={style}
          artwork={artwork}
          ready={Boolean(frame)}
          failed={failed}
          onStyle={setStyle}
          onRemix={() => {
            onRemixSound()
            setSeed((value) => value + 1)
          }}
          onClose={() => {
            setShowPreview(false)
            printOpener.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </>
  )
}

type SharePreviewProps = {
  headline: string
  matchCount: number
  style: PrintStyle
  artwork: PrintFrame | null
  ready: boolean
  failed: boolean
  onStyle: (style: PrintStyle) => void
  onRemix: () => void
  onClose: () => void
}

function SharePreview({ headline, matchCount, style, artwork, ready, failed, onStyle, onRemix, onClose }: SharePreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [includeMatches, setIncludeMatches] = useState(false)
  const [downloadError, setDownloadError] = useState(false)
  const [shareError, setShareError] = useState(false)
  const [shareFile, setShareFile] = useState<File | null>(null)
  const [sharing, setSharing] = useState(false)
  const fileName = 'hinge-rewind-dating-era.png'
  const supportsSharing = typeof navigator.share === 'function' && typeof navigator.canShare === 'function'
  const title = headline || eraHeadlines[0]

  useEffect(() => {
    const modal = dialog.current
    modal?.showModal()
    return () => { if (modal?.open) modal.close() }
  }, [])

  const matchLabel = `${matchCount} ${matchCount === 1 ? 'match' : 'matches'}`

  useLayoutEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) return

    context.fillStyle = '#332042'
    context.fillRect(0, 0, 720, 720)
    if (artwork) {
      context.drawImage(artwork.image, 0, 0)
    } else {
      context.save()
      context.translate(690, 660)
      context.rotate(-0.35)
      context.strokeStyle = '#e8efaa55'
      context.lineWidth = 2
      for (const radius of [90, 120, 150, 180]) {
        context.beginPath()
        context.ellipse(0, 0, radius * 1.6, radius, 0, 0, Math.PI * 2)
        context.stroke()
      }
      context.restore()
    }
    context.fillStyle = '#e8efaa'
    context.font = '600 24px system-ui'
    context.fillText('MY DATING ERA', 64, 100)
    context.fillRect(64, 140, 592, 2)
    context.fillStyle = '#fffaf3'
    context.font = '60px Georgia'

    // Measure the same text that will be exported, including long words.
    const lines: string[] = ['']
    for (const word of title.split(/\s+/u)) {
      const last = lines.length - 1
      const next = lines[last] ? `${lines[last]} ${word}` : word
      if (context.measureText(next).width <= 592) {
        lines[last] = next
      } else {
        if (lines[last]) lines.push('')
        for (const character of word) {
          const line = lines.length - 1
          if (context.measureText(lines[line] + character).width > 592) lines.push('')
          lines[lines.length - 1] += character
        }
      }
    }

    const lineHeight = Math.min(70, 320 / lines.length)
    context.font = `${Math.min(60, lineHeight * 0.86)}px Georgia`
    lines.forEach((line, index) => context.fillText(line, 64, 224 + index * lineHeight))
    context.fillStyle = '#e8efaa'
    context.font = '29px system-ui'
    if (includeMatches) context.fillText(matchLabel, 64, 593)
    context.font = '21px system-ui'
    context.fillText('Hinge Rewind · Fictional demo', 64, 657)

    setShareFile(null)
    setShareError(false)
    if (!supportsSharing || (!ready && !failed)) return

    // Prepare the exact rendered PNG ahead of the tap so share retains user activation.
    let current = true
    context.canvas.toBlob((blob) => {
      if (!blob || !current) return
      const file = new File([blob], fileName, { type: 'image/png' })
      if (navigator.canShare({ files: [file] })) setShareFile(file)
    }, 'image/png')
    return () => { current = false }
  }, [title, includeMatches, matchLabel, artwork, ready, failed, supportsSharing, fileName])

  useEffect(() => {
    if (!artwork || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const frame = canvas.current?.animate(
      [{ opacity: 0.68 }, { opacity: 1 }],
      { duration: 260, easing: 'ease-out' },
    )
    return () => frame?.cancel()
  }, [artwork])

  async function share() {
    if (!shareFile || sharing) return
    setShareError(false)
    setSharing(true)
    try {
      await navigator.share({ files: [shareFile] })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setShareError(true)
    } finally {
      setSharing(false)
    }
  }

  function download() {
    setDownloadError(false)
    canvas.current?.toBlob((image) => {
      if (!image) {
        setDownloadError(true)
        return
      }
      const url = URL.createObjectURL(image)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    }, 'image/png')
  }

  return (
    <dialog ref={dialog} className="share-sheet" aria-labelledby="share-title" onClose={onClose}>
      <div className="share-preview">
        <header className="sheet-header">
          <h2 id="share-title">Print Shop</h2>
          <button className="header-control" type="button" onClick={() => dialog.current?.close()}>Done</button>
        </header>
        <div className="print-controls" role="group" aria-label="Print style">
          {printStyles.map((option) => (
            <button key={option} type="button" aria-pressed={style === option} disabled={failed} onClick={() => onStyle(option)}>
              {option}
            </button>
          ))}
          <button className="remix-button" type="button" disabled={!ready} onClick={onRemix}><span aria-hidden="true">↻</span> Remix</button>
        </div>
        <label className="print-stat">
        <input
          type="checkbox"
          checked={includeMatches}
          onChange={(event) => setIncludeMatches(event.target.checked)}
        />
        Include match count
      </label>
      <div className="print-preview">
      <canvas
        ref={canvas}
        width={720}
        height={720}
        role="img"
        aria-label={includeMatches ? `${title}. ${matchLabel}.` : title}
      />
      </div>
      <div className="print-output-actions">
        {shareFile && <button className="primary-action" type="button" disabled={sharing} onClick={share}>Share print</button>}
        <button className="primary-action" type="button" disabled={!ready && !failed} onClick={download}>Download share card</button>
      </div>
      {shareError && <p role="alert">Couldn’t open sharing. You can still download the print.</p>}
        {failed && <p role="status">The classic print is available to download.</p>}
        {downloadError && <p role="alert">The image couldn’t be saved. Try downloading it again.</p>}
      </div>
    </dialog>
  )
}
