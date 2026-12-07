export type ActivityEvent = {
  id: string
  kind: 'pass' | 'like_sent'
  day: string
  hour?: number
}

function createEvents(
  kind: ActivityEvent['kind'],
  count: number,
  firstDay: string,
  span: number,
): ActivityEvent[] {
  const firstDate = Date.parse(firstDay)

  const activeDays = Array.from({ length: span }, (_, day) => day)
    .filter(day => (day * 17 + Math.floor(day / 7) * 7) % 23 < (kind === 'pass' ? 16 : 11))
  const weightedDays = activeDays.flatMap(day => Array.from({
    length: 1 + ((day * 11 + 3) % 7),
  }, () => day))

  return Array.from({ length: count }, (_, index) => ({
    id: `${kind}-${index + 1}`,
    kind,
    hour: kind === 'like_sent' ? (index % 7 === 5 ? 21 : 17 + index % 5) : undefined,
    day: new Date(firstDate + (weightedDays[(index * 37 + 19) % weightedDays.length] ?? 0) * 86_400_000)
      .toISOString()
      .slice(0, 10),
  }))
}

export const demoActivity = {
  startDay: '2026-09-01',
  endDayExclusive: '2026-11-30',
  events: [
    ...createEvents('pass', 286, '2026-09-01', 90),
    ...createEvents('like_sent', 74, '2026-09-01', 90),
    { id: 'before-window', kind: 'pass', day: '2026-08-31' } as const,
    { id: 'after-window', kind: 'like_sent', day: '2026-11-30' } as const,
  ],
}
