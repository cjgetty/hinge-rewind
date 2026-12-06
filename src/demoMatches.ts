type Match = {
  id: string
  day: string
  initialLike: 'sent' | 'received' | 'unknown'
}

export const demoMatches: readonly Match[] = Array.from({ length: 32 }, (_, index) => ({
  id: `match-${index + 1}`,
  day: `2026-10-${String(index % 28 + 1).padStart(2, '0')}`,
  initialLike: index < 19 ? 'sent' : 'received',
}))

export function countMatches(
  matches: readonly Match[],
  startDay: string,
  endDayExclusive: string,
) {
  const seen = new Set<string>()
  const breakdown = { sent: 0, received: 0, unknown: 0 }

  for (const match of matches) {
    if (match.day < startDay || match.day >= endDayExclusive || seen.has(match.id)) {
      continue
    }

    seen.add(match.id)
    breakdown[match.initialLike] += 1
  }

  return { total: seen.size, ...breakdown }
}
