import type { ActivityEvent } from './demoActivity.ts'

export function countActivity(
  events: readonly ActivityEvent[],
  startDay: string,
  endDayExclusive: string,
) {
  const seen = new Set<string>()
  const totals = { pass: 0, like_sent: 0 }

  for (const event of events) {
    if (event.day < startDay || event.day >= endDayExclusive || seen.has(event.id)) {
      continue
    }

    seen.add(event.id)
    totals[event.kind] += 1
  }

  return totals
}
