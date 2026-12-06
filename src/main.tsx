import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { countActivity } from './activityTotals'
import { demoActivity } from './demoActivity'
import './style.css'

const totals = countActivity(
  demoActivity.events,
  demoActivity.startDay,
  demoActivity.endDayExclusive,
)

function App() {
  const [showRecap, setShowRecap] = useState(false)

  return (
    <main className="shell">
      <p className="label">Independent portfolio prototype · fictional data</p>
      {showRecap ? (
        <>
          <p className="label">The Great Scroll</p>
          <h1>Your thumb had opinions.</h1>
          <dl className="stats">
            <div>
              <dt>Profiles passed</dt>
              <dd>{totals.pass}</dd>
            </div>
            <div>
              <dt>Likes sent</dt>
              <dd>{totals.like_sent}</dd>
            </div>
          </dl>
          <button type="button" onClick={() => setShowRecap(false)}>Back to start</button>
        </>
      ) : (
        <>
          <h1>Hinge Rewind</h1>
          <p>A little rewind on your dating life lately.</p>
          <button type="button" onClick={() => setShowRecap(true)}>Start the demo</button>
        </>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
