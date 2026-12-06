import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { countActivity } from './activityTotals'
import { demoActivity } from './demoActivity'
import { countMatches, demoMatches } from './demoMatches'
import { demoPromptLikes, demoPrompts, findTopPrompt } from './demoPrompts'
import { demoMemory, PlotTwist } from './PlotTwist'
import './style.css'

const { events, startDay, endDayExclusive } = demoActivity
const activity = countActivity(events, startDay, endDayExclusive)
const matches = countMatches(demoMatches, startDay, endDayExclusive)

const topPrompt = findTopPrompt(demoPrompts, demoPromptLikes, startDay, endDayExclusive)
const cardCount = topPrompt ? 5 : 4
const matchProgress = [
  { label: 'Matches', count: matches.total },
  { label: 'Conversations started', count: matches.milestones.started },
  { label: 'Two-way conversations', count: matches.milestones.replied },
  { label: 'Dates you reported', count: matches.milestones.reportedDate },
  { label: 'You’d see them again', count: matches.milestones.wouldSeeAgain },
]

type Screen = 'intro' | 'activity' | 'matches' | 'prompt' | 'real-life' | 'plot-twist' | 'finished'

function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [memory, setMemory] = useState(demoMemory)
  const [keepMemory, setKeepMemory] = useState(false)

  function showScreen(next: Screen) {
    setScreen(next)
  }

  return (
    <main className="shell">
      <p className="label">Independent portfolio prototype · fictional data</p>
      {screen === 'intro' && (
        <>
          <h1>Hinge Rewind</h1>
          <p>A little rewind on your dating life lately.</p>
          <button type="button" onClick={() => showScreen('activity')}>Start the demo</button>
        </>
      )}
      {screen === 'activity' && (
        <>
          <p className="label">1 of {cardCount} · The Great Scroll</p>
          <h1>Your thumb had opinions.</h1>
          <dl className="stats">
            <div><dt>Profiles passed</dt><dd>{activity.pass}</dd></div>
            <div><dt>Likes sent</dt><dd>{activity.like_sent}</dd></div>
          </dl>
          <nav aria-label="Recap controls">
            <button type="button" onClick={() => showScreen('intro')}>Back to start</button>
            <button type="button" onClick={() => showScreen('matches')}>Next card</button>
          </nav>
        </>
      )}
      {screen === 'matches' && (
        <>
          <p className="label">2 of {cardCount} · The Double Take</p>
          <h1>{matches.total} matches.</h1>
          <p>You sent the first like on {matches.sent}.</p>
          <dl className="stats">
            <div><dt>From likes you sent</dt><dd>{matches.sent}</dd></div>
            <div><dt>From likes you received</dt><dd>{matches.received}</dd></div>
            {matches.unknown > 0 && (
              <div><dt>First like unavailable</dt><dd>{matches.unknown}</dd></div>
            )}
          </dl>
          <nav aria-label="Recap controls">
            <button type="button" onClick={() => showScreen('activity')}>Previous card</button>
            <button type="button" onClick={() => showScreen(topPrompt ? 'prompt' : 'real-life')}>Next card</button>
            <button type="button" onClick={() => showScreen('intro')}>Back to start</button>
          </nav>
        </>
      )}
      {screen === 'prompt' && topPrompt && (
        <>
          <p className="label">3 of {cardCount} · You Had Me at…</p>
          <h1>Your most-liked prompt.</h1>
          <blockquote className="prompt-answer">“{topPrompt.answer}”</blockquote>
          <p>{topPrompt.likes} likes on this answer.</p>
          <nav aria-label="Recap controls">
            <button type="button" onClick={() => showScreen('matches')}>Previous card</button>
            <button type="button" onClick={() => showScreen('real-life')}>Next card</button>
            <button type="button" onClick={() => showScreen('intro')}>Back to start</button>
          </nav>
        </>
      )}
      {screen === 'real-life' && (
        <>
          <p className="label">{cardCount - 1} of {cardCount} · From Like to Real Life</p>
          <h1>And then you put your phone down.</h1>
          <dl className="match-progress">
            {matchProgress.map(({ label, count }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{count}</dd>
                <span aria-hidden="true" style={{ width: `${(count / (matches.total || 1)) * 100}%` }} />
              </div>
            ))}
          </dl>
          <p className="date-note">Date counts come from this demo’s self-reported We Met responses.</p>
          <nav aria-label="Recap controls">
            <button type="button" onClick={() => showScreen(topPrompt ? 'prompt' : 'matches')}>Previous card</button>
            <button type="button" onClick={() => showScreen('plot-twist')}>Next card</button>
            <button type="button" onClick={() => showScreen('intro')}>Back to start</button>
          </nav>
        </>
      )}
      {screen === 'plot-twist' && (
        <>
          <p className="label">{cardCount} of {cardCount} · The Plot Twist</p>
          <PlotTwist
            memory={memory}
            onSave={setMemory}
            onBack={() => showScreen('real-life')}
            onFinish={(keep) => {
              setKeepMemory(keep)
              if (!keep) setMemory(demoMemory)
              showScreen('finished')
            }}
          />
        </>
      )}
      {screen === 'finished' && (
        <>
          <h1>That’s a wrap.</h1>
          {keepMemory && <p>Your memory is saved for this demo session.</p>}
          <button type="button" onClick={() => showScreen('intro')}>Back to start</button>
        </>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
