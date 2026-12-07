import { lazy, Suspense, useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { countActivity } from './activityTotals'
import { demoActivity } from './demoActivity'
import { MatchTiles } from './MatchTiles'
import { countMatches, demoMatches } from './demoMatches'
import { demoPromptLikes, demoPrompts, findTopPrompt } from './demoPrompts'
import { demoMemory, MemoryCard } from './PlotTwist'
import { DatingEra, eraHeadlines } from './DatingEra'
import { quietActivity, quietMatches, quietSideQuest } from './quietHistory'
import './style.css'

import { RecapPass } from './RecapPass'
import { PhoneMockup } from './PhoneMockup'
import { createRecapAudio, type RecapCue } from './recapAudio'
import { ActivityPrint } from './ActivityPrint'
import { ActivityCalendar } from './ActivityCalendar'
import { ConversationChart } from './ConversationChart'


const DateJourney = lazy(() => import('./DateJourney').then(({ DateJourney }) => ({ default: DateJourney })))

const demoSideQuest = 'The date ended. My dumpling ranking began.'

function Stats({ items }: { items: [string, number][] }) {
  return (
    <dl className="stats">
      {items.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}

type History = 'busy' | 'quiet' | 'early-pause'

const histories: { id: History; label: string; description: string }[] = [
  { id: 'busy', label: 'Busy stretch', description: 'The full 90-day story' },
  { id: 'quiet', label: 'Quiet stretch', description: 'A shorter story with one match' },
  { id: 'early-pause', label: 'Early pause', description: 'A chapter that ended after 41 days' },
]
type Card = { title: string; theme: string; backdrop?: string; content: ReactNode; ownsNavigation?: boolean; available?: boolean; personal?: boolean }

function App() {
  const [step, setStep] = useState(-1)
  const [sound, setSound] = useState(false)
  const audio = useRef<ReturnType<typeof createRecapAudio>>(null)

  useEffect(() => () => audio.current?.dispose(), [])

  function toggleSound() {
    if (sound) {
      audio.current?.dispose()
      audio.current = null
    }
    setSound(!sound)
  }

  function play(cue: RecapCue) {
    if (!sound) return
    try {
      audio.current ??= createRecapAudio()
      audio.current?.play(cue)
    } catch {
      // Optional audio never blocks the recap interaction.
    }
  }
  const [activityOnly, setActivityOnly] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [history, setHistory] = useState<History>('busy')
  const [nextEpisode, setNextEpisode] = useState('More museum dates. Fewer two-week pen pals.')
  const [headline, setHeadline] = useState<string>(eraHeadlines[0])
  const [memory, setMemory] = useState(demoMemory)
  const [sideQuest, setSideQuest] = useState(demoSideQuest)
  const [keptMemories, setKeptMemories] = useState({ plotTwist: false, sideQuest: false })
  const shell = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const currentStep = useRef(step)
  const gestureStart = useRef<{ id: number; x: number; y: number; tracking: boolean } | null>(null)

  useEffect(() => {
    if (currentStep.current !== step) {
      viewport.current?.scrollTo(0, 0)
      window.scrollTo(0, 0)
      shell.current?.querySelector('h1')?.focus({ preventScroll: true })
      currentStep.current = step
    }
  }, [step])

  const earlyPause = history === 'early-pause'
  const quiet = history === 'quiet'
  const defaultSideQuest = quiet ? quietSideQuest : demoSideQuest
  const startDay = earlyPause ? '2026-10-01' : demoActivity.startDay
  const endDayExclusive = earlyPause ? '2026-11-11' : demoActivity.endDayExclusive
  const activity = countActivity(quiet ? quietActivity : demoActivity.events, startDay, endDayExclusive)
  const peakTime = activity.peakTime && new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    hour: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2026, 0, 4 + activity.peakTime.weekday, activity.peakTime.hour)))
  const matches = countMatches(quiet ? quietMatches : demoMatches, startDay, endDayExclusive)
  const topPrompt = quiet ? undefined : findTopPrompt(demoPrompts, demoPromptLikes, startDay, endDayExclusive)
  const elapsedDays = (Date.parse(endDayExclusive) - Date.parse(startDay)) / 86_400_000

  function startRecap(nextHistory: History) {
    setHistory(nextHistory)
    setShowSettings(false)
    setHeadline(eraHeadlines[0])
    setMemory(demoMemory)
    setSideQuest(nextHistory === 'quiet' ? quietSideQuest : demoSideQuest)
    setKeptMemories({ plotTwist: false, sideQuest: false })
    setNextEpisode(nextHistory === 'quiet' ? '' : 'More museum dates. Fewer two-week pen pals.')
    setStep(0)
  }

  const cards: Card[] = [
    {
      title: 'The Great Scroll',
      theme: 'scroll',
      content: <>
        <h1 tabIndex={-1}>{quiet ? 'A quieter stretch.' : 'Your thumb had opinions.'}</h1>
        <Stats items={ [['Profiles passed', activity.pass], ['Likes sent', activity.like_sent]] } />
        {peakTime && <p className="peak-time"><span aria-hidden="true">◷</span><span><small>Peak liking time</small><strong>{peakTime}</strong></span></p>}
        <ActivityCalendar days={activity.daily} />
        {activity.like_sent > 0 && <ActivityPrint counts={activity.likesByWeekday} />}
      </>,
    },
    {
      title: 'The Double Take',
      theme: 'matches',
      content: <>
        <h1 className="match-headline" tabIndex={-1}><strong>{matches.total}</strong> {matches.total === 1 ? 'match' : 'matches'}.</h1>
        <MatchTiles tiles={matches.tiles} />
      </>,
    },
    ...(topPrompt ? [{
      title: 'You Had Me at…',
      theme: 'prompt',
      content: <>
        <h1 tabIndex={-1}>Your most-liked prompt.</h1>
        <figure className="prompt-reveal">
          <span aria-hidden="true" className="quote-mark">“</span>
          <blockquote>{topPrompt.answer}</blockquote>
          <figcaption><span aria-hidden="true">♥</span> {topPrompt.likes} likes on this answer</figcaption>
        </figure>
      </>,
    }] : []),
    {
      title: 'Someone Said Hi',
      theme: 'chat',
      available: matches.milestones.started > 0,
      content: <>
        <h1 tabIndex={-1}>Someone broke the ice.</h1>
        <ConversationChart timings={matches.conversations} />
      </>,
    },
    {
      title: 'From Like to Real Life',
      theme: 'dates',
      available: matches.milestones.reportedDate > 0,
      content: <>
        <h1 tabIndex={-1}>And then you put your phone down.</h1>
        <Suspense fallback={<p role="status">Loading the date journey…</p>}>
          <DateJourney matches={matches.journey} onStamp={() => play('stamp')} />
        </Suspense>
      </>,
    },
    {
      title: 'The Plot Twist',
      theme: 'twist',
      backdrop: 'bookstore',
      personal: true,
      available: !quiet,
      ownsNavigation: true,
      content: <MemoryCard
        heading="Well, that was unexpected."
        memory={memory}
        onSave={setMemory}
        onBack={() => setStep(step - 1)}
        onContinue={(keep) => {
          setKeptMemories({ ...keptMemories, plotTwist: keep })
          if (!keep) setMemory(demoMemory)
          setStep(step + 1)
        }}
      />,
    },
    {
      title: 'The Side Quest',
      theme: 'quest',
      backdrop: quiet ? 'coffee' : 'dumplings',
      personal: true,
      ownsNavigation: true,
      content: <MemoryCard
        heading="Some things outlast the date."
        memory={sideQuest}
        onSave={setSideQuest}
        onBack={() => setStep(step - 1)}
        onContinue={(keep) => {
          setKeptMemories({ ...keptMemories, sideQuest: keep })
          if (!keep) setSideQuest(defaultSideQuest)
          setStep(step + 1)
        }}
      />,
    },
    {
      title: 'Your Dating Era',
      theme: 'era',
      personal: true,
      content: <DatingEra headline={headline} onChange={setHeadline} matchCount={matches.total} onRemixSound={() => play('remix')} />,
    },
    {
      title: 'The Next Episode',
      theme: 'episode',
      personal: true,
      content: <>
        <h1 tabIndex={-1}>{earlyPause ? `Your 90-day recap lasted ${elapsedDays} days.` : 'What comes next?'}</h1>
        <p>{earlyPause ? 'This demo dater chose to pause after meeting someone they want to keep seeing.' : 'Leave a line for your future self.'}</p>
        <div className="memory-editor episode-note">
          <label htmlFor="next-episode">Your closing line <span>(optional)</span></label>
          <textarea
            id="next-episode"
            rows={3}
            maxLength={180}
            value={nextEpisode}
            onChange={(event) => setNextEpisode(event.target.value)}
          />
        </div>
      </>,
    },
  ]
  const visibleCards = cards.filter(({ available, personal }) => available !== false && (!activityOnly || !personal))
  const card = visibleCards[step]

  function startGesture(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.pointerType !== 'touch' || card?.ownsNavigation) return
    if ((event.target as Element).closest('button, input, textarea, label, dialog, nav')) return
    gestureStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY, tracking: false }
  }

  function moveGesture(event: PointerEvent<HTMLElement>) {
    const start = gestureStart.current
    if (start?.id !== event.pointerId) return
    const x = event.clientX - start.x
    const y = event.clientY - start.y
    if (!start.tracking) {
      if (Math.abs(y) > 12 && Math.abs(y) > Math.abs(x)) {
        gestureStart.current = null
        return
      }
      if (Math.abs(x) < 12 || Math.abs(x) < Math.abs(y) * 1.5) return
      start.tracking = true
      event.currentTarget.dataset.dragging = 'true'
    }
    const drag = step === 0 && x > 0 ? x * 0.1 : x * 0.32
    event.currentTarget.style.setProperty('--story-drag', `${Math.max(-62, Math.min(62, drag))}px`)
  }

  function clearGesture(event: PointerEvent<HTMLElement>) {
    if (gestureStart.current?.id !== event.pointerId) return
    gestureStart.current = null
    delete event.currentTarget.dataset.dragging
    event.currentTarget.style.removeProperty('--story-drag')
  }

  function finishGesture(event: PointerEvent<HTMLElement>) {
    const start = gestureStart.current
    if (start?.id !== event.pointerId) return
    clearGesture(event)
    const x = event.clientX - start.x
    const y = event.clientY - start.y
    if (Math.abs(x) < 60 || Math.abs(x) < Math.abs(y) * 1.5) return
    if (x < 0) setStep(step + 1)
    if (x > 0 && step > 0) setStep(step - 1)
  }

  return (
    <PhoneMockup viewportRef={viewport}>
      <main className="phone" ref={shell}>
        <header className="app-header">
          <span className="app-name"><span className="rewind-mark" aria-hidden="true">↶</span> Rewind</span>
          <div className="app-header-actions">
            <button className="header-control sound-control" type="button" aria-label="Sound effects" aria-pressed={sound} onClick={toggleSound}>
              Sound {sound ? 'on' : 'off'}
            </button>
          {step === -1 ? (
            <button className="header-control" type="button" aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}>
              {showSettings ? 'Done' : 'Demo options'}
            </button>
          ) : (
            <button className="header-control" type="button" onClick={() => setStep(-1)}>Close <span aria-hidden="true">×</span></button>
          )}
          </div>
        </header>
        {step === -1 && (
          <section className="entry">
            <RecapPass days={earlyPause ? 41 : 90} onFlip={() => play('flip')} />
            <div className="entry-copy">
              <h1 tabIndex={-1}>Hinge<br />Rewind.</h1>
              <p>The likes, the lines, and the times you actually met.</p>
              <span className="sr-only">{earlyPause ? '41' : '90'}-day recap</span>
            </div>
            {showSettings && (
              <div className="demo-options">
                <fieldset>
                  <legend>Dating history</legend>
                  {histories.map(({ id, label, description }) => (
                    <label className="history-option" key={id}>
                      <input type="radio" name="history" checked={history === id} onChange={() => setHistory(id)} />
                      <span><strong>{label}</strong><small>{description}</small></span>
                    </label>
                  ))}
                </fieldset>
                <fieldset className="recap-mode">
                  <legend>Recap format</legend>
                  <label><input type="radio" name="recap-mode" checked={!activityOnly} onChange={() => setActivityOnly(false)} />Full recap</label>
                  <label><input type="radio" name="recap-mode" checked={activityOnly} onChange={() => setActivityOnly(true)} />Activity only</label>
                </fieldset>
              </div>
            )}
            <div className="entry-actions">
              <button className="primary-action" type="button" onClick={() => startRecap(history)}>Start recap <span aria-hidden="true">→</span></button>
              <p className="fine-print">Independent prototype · Fictional dating data</p>
            </div>
          </section>
        )}
        {card && (
          <section
            className="recap-card"
            data-theme={card.theme}
            key={card.title}
            onPointerDown={startGesture}
            onPointerMove={moveGesture}
            onPointerUp={finishGesture}
            onPointerCancel={clearGesture}
          >
            {card.backdrop && (
              <div className="photo-scene" aria-hidden="true">
                <img src={`${import.meta.env.BASE_URL}scenes/${card.backdrop}.jpg`} alt="" />
              </div>
            )}
            <div className="story-track" role="progressbar" aria-label="Recap progress" aria-valuenow={step + 1} aria-valuemin={0} aria-valuemax={visibleCards.length}>
              {visibleCards.map(({ title }, index) => <span aria-hidden="true" data-seen={index <= step} key={title} />)}
            </div>
            <div className="card-caption">
              <p className="label">{card.title}</p>
              <span>{step + 1} / {visibleCards.length}</span>
            </div>
            <div className="story-content">{card.content}</div>
            {!card.ownsNavigation && (
              <nav className="story-actions" aria-label="Recap controls">
                <button className="quiet-action" type="button" onClick={() => setStep(step - 1)}>
                  {step === 0 ? 'Back to start' : 'Previous card'}
                </button>
                <button className="primary-action" type="button" onClick={() => setStep(step + 1)}>{step + 1 === visibleCards.length ? 'Finish recap' : 'Next card'} <span aria-hidden="true">→</span></button>
              </nav>
            )}
          </section>
        )}
        {step === visibleCards.length && (
          <section className="recap-card ending">
            <span className="ending-stamp" aria-hidden="true">↶</span>
            <h1 tabIndex={-1}>That’s a wrap.</h1>
            {!activityOnly && nextEpisode.trim() && <blockquote className="prompt-answer">“{nextEpisode.trim()}”</blockquote>}
            {!activityOnly && (keptMemories.plotTwist || keptMemories.sideQuest) && <p>Your memories are kept for this demo session.</p>}
            <button className="primary-action" type="button" onClick={() => setStep(-1)}>Replay recap</button>
          </section>
        )}
      </main>
    </PhoneMockup>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
