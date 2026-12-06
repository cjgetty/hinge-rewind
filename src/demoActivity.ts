export type ActivityEvent = {
  id: string
  kind: 'pass' | 'like_sent'
  day: string
}

function createEvents(
  kind: ActivityEvent['kind'],
  count: number,
  firstDay: string,
  span: number,
): ActivityEvent[] {
  const firstDate = Date.parse(firstDay)

  return Array.from({ length: count }, (_, index) => ({
    id: `${kind}-${index + 1}`,
    kind,
    day: new Date(firstDate + (index % span) * 86_400_000)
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
