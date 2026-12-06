import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { countActivity } from './activityTotals'
import { demoActivity } from './demoActivity'
import { countMatches, demoMatches } from './demoMatches'
import { demoPromptLikes, demoPrompts, findTopPrompt } from './demoPrompts'
import { demoMemory, MemoryCard } from './PlotTwist'
import { DatingEra, eraHeadlines } from './DatingEra'
import { quietActivity, quietMatches, quietSideQuest } from './quietHistory'
import './style.css'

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
type Card = { title: string; content: ReactNode; ownsNavigation?: boolean; available?: boolean; personal?: boolean }

function App() {
  const [step, setStep] = useState(-1)
  const [activityOnly, setActivityOnly] = useState(false)
  const [history, setHistory] = useState<History>('busy')
  const [nextEpisode, setNextEpisode] = useState('More museum dates. Fewer two-week pen pals.')
  const [headline, setHeadline] = useState<string>(eraHeadlines[0])
  const [memory, setMemory] = useState(demoMemory)
  const [sideQuest, setSideQuest] = useState(demoSideQuest)
  const [keptMemories, setKeptMemories] = useState({ plotTwist: false, sideQuest: false })
  const shell = useRef<HTMLElement>(null)
  const currentStep = useRef(step)

  useEffect(() => {
    if (currentStep.current !== step) {
      shell.current?.querySelector('h1')?.focus()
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
    setHeadline(eraHeadlines[0])
    setMemory(demoMemory)
    setSideQuest(nextHistory === 'quiet' ? quietSideQuest : demoSideQuest)
    setKeptMemories({ plotTwist: false, sideQuest: false })
    setNextEpisode(nextHistory === 'quiet' ? '' : 'More museum dates. Fewer two-week pen pals.')
    setStep(0)
  }

  const matchProgress: [string, number][] = [
    ['Matches', matches.total],
    ['Conversations started', matches.milestones.started],
    ['Two-way conversations', matches.milestones.replied],
    ['Dates you reported', matches.milestones.reportedDate],
    ['You’d see them again', matches.milestones.wouldSeeAgain],
  ]

  const cards: Card[] = [
    {
      title: 'The Great Scroll',
      content: <>
        <h1 tabIndex={-1}>{quiet ? 'A quieter stretch.' : 'Your thumb had opinions.'}</h1>
        <Stats items={ [['Profiles passed', activity.pass], ['Likes sent', activity.like_sent]] } />
        {peakTime && <p>{peakTime} was your busiest time for sending likes.</p>}
      </>,
    },
    {
      title: 'The Double Take',
      content: <>
        <h1 tabIndex={-1}>{matches.total} {matches.total === 1 ? 'match' : 'matches'}.</h1>
        <p>You sent the first like on {matches.sent}.</p>
        <Stats items={[
          ['From likes you sent', matches.sent],
          ['From likes you received', matches.received],
          ...(matches.unknown > 0 ? [['First like unavailable', matches.unknown] as [string, number]] : []),
        ]} />
      </>,
    },
    ...(topPrompt ? [{
      title: 'You Had Me at…',
      content: <>
        <h1 tabIndex={-1}>Your most-liked prompt.</h1>
        <blockquote className="prompt-answer">“{topPrompt.answer}”</blockquote>
        <p>{topPrompt.likes} likes on this answer.</p>
      </>,
    }] : []),
    {
      title: 'Someone Said Hi',
      available: matches.milestones.started > 0,
      content: <>
        <h1 tabIndex={-1}>Someone broke the ice.</h1>
        <p>You sent the first message in {matches.milestones.startedByYou} conversations.</p>
        <Stats items={[
          ['Conversations started', matches.milestones.started],
          ['Went both ways', matches.milestones.replied],
        ]} />
      </>,
    },
    {
      title: 'From Like to Real Life',
      available: matches.milestones.reportedDate > 0,
      content: <>
        <h1 tabIndex={-1}>And then you put your phone down.</h1>
        <dl className="match-progress">
          {matchProgress.map(([label, count]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{count}</dd>
              <span aria-hidden="true" style={{ width: `${(count / (matches.total || 1)) * 100}%` }} />
            </div>
          ))}
        </dl>
        <p className="date-note">Date counts come from this demo’s self-reported We Met responses.</p>
      </>,
    },
    {
      title: 'The Plot Twist',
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
      personal: true,
      content: <DatingEra headline={headline} onChange={setHeadline} matchCount={matches.total} />,
    },
    {
      title: 'The Next Episode',
      personal: true,
      content: <>
        <h1 tabIndex={-1}>{earlyPause ? `Your 90-day recap lasted ${elapsedDays} days.` : 'What comes next?'}</h1>
        <p>{earlyPause ? 'This demo dater chose to pause after meeting someone they want to keep seeing.' : 'Leave a line for your future self.'}</p>
        <div className="memory-editor">
          <label htmlFor="next-episode">Your closing line (optional)</label>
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

  return (
    <main className="shell" ref={shell}>
      <p className="label">Independent portfolio prototype · fictional data</p>
      {step === -1 && (
        <>
          <h1 tabIndex={-1}>Hinge Rewind</h1>
          <p>A little rewind on your dating life lately.</p>
          <fieldset className="recap-mode">
            <legend>Recap format</legend>
            <label>
              <input type="radio" name="recap-mode" checked={!activityOnly} onChange={() => setActivityOnly(false)} />
              Full recap
            </label>
            <label>
              <input type="radio" name="recap-mode" checked={activityOnly} onChange={() => setActivityOnly(true)} />
              Activity only
            </label>
          </fieldset>
          <nav aria-label="Demo options">
            <button type="button" onClick={() => startRecap('busy')}>Start the demo</button>
            <button type="button" onClick={() => startRecap('quiet')}>Preview a quiet stretch</button>
            <button type="button" onClick={() => startRecap('early-pause')}>Preview an early pause</button>
          </nav>
        </>
      )}
      {card && (
        <section className="recap-card" key={card.title}>
          <p className="label">{step + 1} of {visibleCards.length} · {card.title}</p>
          {card.content}
          {!card.ownsNavigation && (
            <nav aria-label="Recap controls">
              <button type="button" onClick={() => setStep(step - 1)}>
                {step === 0 ? 'Back to start' : 'Previous card'}
              </button>
              <button type="button" onClick={() => setStep(step + 1)}>{step + 1 === visibleCards.length ? 'Finish recap' : 'Next card'}</button>
            </nav>
          )}
        </section>
      )}
      {step === visibleCards.length && (
        <>
          <h1 tabIndex={-1}>That’s a wrap.</h1>
          {!activityOnly && nextEpisode.trim() && <blockquote className="prompt-answer">“{nextEpisode.trim()}”</blockquote>}
          {!activityOnly && (keptMemories.plotTwist || keptMemories.sideQuest) && <p>Your memories are kept for this demo session.</p>}
          <button type="button" onClick={() => setStep(-1)}>Back to start</button>
        </>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
