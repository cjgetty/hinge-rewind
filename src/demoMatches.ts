export type MatchTile = { id: string; initialLike: Match['initialLike']; portrait?: number }

export type JourneyStage = 'matched' | 'started' | 'replied' | 'date' | 'again'
export type JourneyMatch = Pick<MatchTile, 'id' | 'portrait'> & { stage: JourneyStage }

type Match = {
  id: string
  day: string
  portrait?: number
  initialLike: 'sent' | 'received' | 'unknown'
  firstMessageAt?: string
  firstMessageSender?: 'you' | 'match'
  replyAt?: string
  reportedDateDay?: string
  followUp?: { day: string; wouldSeeAgain: boolean }
}

const hour = 3_600_000
const starterDelays = [1, 2, 4, 6, 9, 12, 18, 23, 25, 31, 44, 52, 67, 75, 101, 132]
const replyDelays = [1, 3, 5, 8, 13, 22, 30, 46]

export type ConversationTiming = { firstHours: number; replyHours?: number }

export const demoMatches: readonly Match[] = Array.from({ length: 32 }, (_, index) => {
  const day = `2026-10-${String(index % 28 + 1).padStart(2, '0')}`
  const matchedAt = Date.parse(day)
  const firstAt = matchedAt + starterDelays[index % starterDelays.length] * hour
  const replyAt = firstAt + replyDelays[index % replyDelays.length] * hour

  return {
    id: `match-${index + 1}`,
    day,
    portrait: index + 1,
    initialLike: index < 19 ? 'sent' : 'received',
    firstMessageAt: index < 24 ? new Date(firstAt).toISOString() : undefined,
    firstMessageSender: index < 15 ? 'you' : 'match',
    replyAt: index < 18 ? new Date(replyAt).toISOString() : undefined,
    reportedDateDay: index < 5 ? '2026-11-07' : undefined,
    followUp: index < 4 ? { day: '2026-11-08', wouldSeeAgain: index < 3 } : undefined,
  }
})

export function countMatches(
  matches: readonly Match[],
  startDay: string,
  endDayExclusive: string,
) {
  const seen = new Set<string>()
  const breakdown = { sent: 0, received: 0, unknown: 0 }

  const tiles: MatchTile[] = []
  const conversations: ConversationTiming[] = []
  const cutoff = Date.parse(endDayExclusive)
  const journey: JourneyMatch[] = []
  const milestones = { started: 0, startedByYou: 0, replied: 0, reportedDate: 0, wouldSeeAgain: 0 }

  for (const match of matches) {
    if (match.day < startDay || match.day >= endDayExclusive || seen.has(match.id)) {
      continue
    }

    seen.add(match.id)
    tiles.push({ id: match.id, initialLike: match.initialLike, portrait: match.portrait })
    breakdown[match.initialLike] += 1
    const journeyMatch: JourneyMatch = { id: match.id, portrait: match.portrait, stage: 'matched' }
    journey.push(journeyMatch)

    const matchedAt = Date.parse(match.day)
    const firstAt = Date.parse(match.firstMessageAt ?? '')
    const replyAt = Date.parse(match.replyAt ?? '')
    const { reportedDateDay, followUp } = match
    if (!Number.isFinite(firstAt) || firstAt < matchedAt || firstAt >= cutoff) continue
    milestones.started += 1
    journeyMatch.stage = 'started'
    if (match.firstMessageSender === 'you') milestones.startedByYou += 1

    const hasReply = Number.isFinite(replyAt) && replyAt >= firstAt && replyAt < cutoff
    conversations.push({ firstHours: (firstAt - matchedAt) / hour, replyHours: hasReply ? (replyAt - matchedAt) / hour : undefined })
    if (!hasReply) continue
    milestones.replied += 1
    journeyMatch.stage = 'replied'

    if (!reportedDateDay || Date.parse(reportedDateDay) < replyAt || reportedDateDay >= endDayExclusive) continue
    milestones.reportedDate += 1
    journeyMatch.stage = 'date'

    if (followUp?.wouldSeeAgain && followUp.day >= reportedDateDay && followUp.day < endDayExclusive) {
      milestones.wouldSeeAgain += 1
      journeyMatch.stage = 'again'
    }
  }

  return { total: seen.size, ...breakdown, milestones, tiles, journey, conversations, datePortraits: journey.flatMap(({ portrait, stage }) => portrait !== undefined && (stage === 'date' || stage === 'again') ? [portrait] : []) }
}
