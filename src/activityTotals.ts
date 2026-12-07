import type { ActivityEvent } from './demoActivity.ts'

export type ActivityDay = { day: string; pass: number; like_sent: number }

export function countActivity(
  events: readonly ActivityEvent[],
  startDay: string,
  endDayExclusive: string,
) {
  const seen = new Set<string>()
  const totals = { pass: 0, like_sent: 0 }
  const daily = new Map<string, ActivityDay>()
  for (let date = Date.parse(startDay); date < Date.parse(endDayExclusive); date += 86_400_000) {
    const day = new Date(date).toISOString().slice(0, 10)
    daily.set(day, { day, pass: 0, like_sent: 0 })
  }
  const likeTimes = new Map<number, number>()
  const likesByWeekday = Array<number>(7).fill(0)

  for (const event of events) {
    if (event.day < startDay || event.day >= endDayExclusive || seen.has(event.id)) {
      continue
    }

    seen.add(event.id)
    totals[event.kind] += 1
    const day = daily.get(event.day)
    if (day) day[event.kind] += 1

    if (event.kind !== 'like_sent') continue
    const dayOfWeek = new Date(event.day).getUTCDay()
    likesByWeekday[dayOfWeek] += 1

    if (event.hour !== undefined) {
      const time = dayOfWeek * 24 + event.hour
      likeTimes.set(time, (likeTimes.get(time) ?? 0) + 1)
    }
  }

  const ranked = [...likeTimes.entries()].sort((first, second) => second[1] - first[1])
  const [peak, runnerUp] = ranked
  const peakTime = peak && peak[1] > (runnerUp?.[1] ?? 1)
    ? { weekday: Math.floor(peak[0] / 24), hour: peak[0] % 24 }
    : undefined
  return { ...totals, peakTime, likesByWeekday, daily: [...daily.values()] }
}
