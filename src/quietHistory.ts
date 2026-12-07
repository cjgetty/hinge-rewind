import type { ActivityEvent } from './demoActivity'
import type { demoMatches } from './demoMatches'

const days = ['2026-09-14', '2026-09-20', '2026-10-04', '2026-10-17', '2026-10-18', '2026-11-09']

export const quietActivity: readonly ActivityEvent[] = days.flatMap((day, index) => {
  const events: ActivityEvent[] = [{ id: `quiet-pass-${index}`, day, kind: 'pass' }]
  if (index % 2 === 0) events.push({ id: `quiet-like-${index}`, day, kind: 'like_sent' })
  return events
})

export const quietMatches: typeof demoMatches = [
  { id: 'quiet-match-1', portrait: 3, day: '2026-10-18', initialLike: 'sent' },
]

export const quietSideQuest = 'I never sent the coffee invite, but I found a new Sunday spot for myself.'
