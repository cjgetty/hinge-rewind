export type MatchTile = { id: string; initialLike: Match['initialLike']; portrait?: number }

type Match = {
  id: string
  day: string
  portrait?: number
  initialLike: 'sent' | 'received' | 'unknown'
  firstMessageDay?: string
  firstMessageSender?: 'you' | 'match'
  replyDay?: string
  reportedDateDay?: string
  followUp?: { day: string; wouldSeeAgain: boolean }
}

export const demoMatches: readonly Match[] = Array.from({ length: 32 }, (_, index) => ({
  id: `match-${index + 1}`,
  day: `2026-10-${String(index % 28 + 1).padStart(2, '0')}`,
  portrait: index < 3 ? index + 1 : undefined,
  initialLike: index < 19 ? 'sent' : 'received',
  firstMessageDay: index < 24 ? '2026-10-29' : undefined,
  firstMessageSender: index < 15 ? 'you' : 'match',
  replyDay: index < 18 ? '2026-10-30' : undefined,
  reportedDateDay: index < 5 ? '2026-11-07' : undefined,
  followUp: index < 4 ? { day: '2026-11-08', wouldSeeAgain: index < 3 } : undefined,
}))

export function countMatches(
  matches: readonly Match[],
  startDay: string,
  endDayExclusive: string,
) {
  const seen = new Set<string>()
  const breakdown = { sent: 0, received: 0, unknown: 0 }

  const tiles: MatchTile[] = []
  const datePortraits: number[] = []
  const milestones = { started: 0, startedByYou: 0, replied: 0, reportedDate: 0, wouldSeeAgain: 0 }

  for (const match of matches) {
    if (match.day < startDay || match.day >= endDayExclusive || seen.has(match.id)) {
      continue
    }

    seen.add(match.id)
    tiles.push({ id: match.id, initialLike: match.initialLike, portrait: match.portrait })
    breakdown[match.initialLike] += 1

    const { firstMessageDay, replyDay, reportedDateDay, followUp } = match
    if (!firstMessageDay || firstMessageDay < match.day || firstMessageDay >= endDayExclusive) continue
    milestones.started += 1
    if (match.firstMessageSender === 'you') milestones.startedByYou += 1

    if (!replyDay || replyDay < firstMessageDay || replyDay >= endDayExclusive) continue
    milestones.replied += 1

    if (!reportedDateDay || reportedDateDay < replyDay || reportedDateDay >= endDayExclusive) continue
    milestones.reportedDate += 1
    if (match.portrait !== undefined) datePortraits.push(match.portrait)

    if (followUp?.wouldSeeAgain && followUp.day >= reportedDateDay && followUp.day < endDayExclusive) {
      milestones.wouldSeeAgain += 1
    }
  }

  return { total: seen.size, ...breakdown, milestones, tiles, datePortraits }
}
