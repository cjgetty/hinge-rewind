import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { JourneyMatch, JourneyStage } from './demoMatches'

const stages = [
  { id: 'matched', label: 'Matches' },
  { id: 'started', label: 'First messages' },
  { id: 'replied', label: 'Two-way chats' },
  { id: 'date', label: 'Dates reported' },
  { id: 'again', label: 'Would meet again' },
] as const

const rank = Object.fromEntries(stages.map(({ id }, index) => [id, index])) as Record<JourneyStage, number>

export function DateJourney({ matches, onStamp }: { matches: readonly JourneyMatch[]; onStamp: () => void }) {
  const [step, setStep] = useState(0)
  const clip = useId()
  const reducedMotion = useReducedMotion()
  const transition = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 245, damping: 25, mass: 0.85 }
  const dateMatches = matches.filter(({ stage }) => rank[stage] >= rank.date)
  const dateIndices = new Map(dateMatches.map(({ id }, index) => [id, index]))
  const counts = stages.map((_, index) => matches.filter(({ stage }) => rank[stage] >= index).length)
  const rows = Math.max(4, Math.ceil(matches.length / 8))
  const height = rows * 34 + 20

  return (
    <figure className="date-journey">
      <figcaption aria-live="polite">
        <strong>{counts[step]}</strong> {stages[step].label}
      </figcaption>
      <svg className="journey-sheet" viewBox={`0 0 320 ${height}`} aria-hidden="true">
        <defs>
          <clipPath id={clip}><rect x="-22" y="-20" width="35" height="40" rx="3" /></clipPath>
        </defs>
        {matches.map(({ id, stage, portrait }, index) => {
          const dateIndex = dateIndices.get(id)
          const ticket = step >= rank.date && dateIndex !== undefined
          const stamped = step === rank.again && stage === 'again'
          const focused = rank[stage] >= step
          const spread = Math.min(62, 300 / Math.max(1, dateMatches.length))
          const x = ticket ? 160 + (dateIndex - (dateMatches.length - 1) / 2) * spread : 20 + index % 8 * 40
          const y = ticket ? height / 2 : 28 + Math.floor(index / 8) * 34

          return (
            <motion.g key={id} className="journey-mark" data-active={focused} data-ticket={ticket} data-stamped={stamped} initial={false} animate={{ x, y }} transition={transition}>
              <circle className="journey-dot" r="7" />
              <g className="journey-ticket">
                <path d="M-24-24H24Q27-24 27-21V-5A5 5 0 0 0 27 5V21Q27 24 24 24H-24Q-27 24-27 21V5A5 5 0 0 0-27-5V-21Q-27-24-24-24Z" />
              </g>
              {dateIndex !== undefined && portrait !== undefined && (
                <motion.g className="journey-portrait" initial={false} animate={{ scale: ticket ? 1 : 0.56 }} transition={transition}>
                  <image x="-22" y="-20" width="35" height="40" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} href={`${import.meta.env.BASE_URL}matches/match-${portrait}.jpg`} />
                </motion.g>
              )}
              <g className="journey-ticket">
                <path className="journey-perforation" d="M17-17V17" />
                <g className="journey-stamp">
                  <circle cx="19" cy="16" r="9" />
                  <path d="m15 16 3 3 5-6" />
                </g>
              </g>
            </motion.g>
          )
        })}
      </svg>
      <div className="journey-steps" role="group" aria-label="Match journey stage">
        {stages.map(({ id, label }, index) => (
          <button key={id} type="button" aria-pressed={step === index} onClick={() => {
            if (id === 'again' && step !== index && counts[index] > 0) onStamp()
            setStep(index)
          }}>
            <strong>{counts[index]}</strong><span>{label}</span>
          </button>
        ))}
      </div>
      <p className="date-note">Reported dates come from this demo’s We Met responses.</p>
    </figure>
  )
}
