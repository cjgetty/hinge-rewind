import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { countActivity } from './activityTotals'
import { demoActivity } from './demoActivity'
import { countMatches, demoMatches } from './demoMatches'
import { demoPromptLikes, demoPrompts, findTopPrompt } from './demoPrompts'
import './style.css'

const { events, startDay, endDayExclusive } = demoActivity
const activity = countActivity(events, startDay, endDayExclusive)
const matches = countMatches(demoMatches, startDay, endDayExclusive)

const topPrompt = findTopPrompt(demoPrompts, demoPromptLikes, startDay, endDayExclusive)
const cardCount = topPrompt ? 3 : 2

type Screen = 'intro' | 'activity' | 'matches' | 'prompt'

function App() {
  const [screen, setScreen] = useState<Screen>('intro')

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
            {topPrompt && (
              <button type="button" onClick={() => showScreen('prompt')}>Next card</button>
            )}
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
            <button type="button" onClick={() => showScreen('intro')}>Back to start</button>
          </nav>
        </>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
