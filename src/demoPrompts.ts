type Prompt = { revision: string; answer: string }
type PromptLike = { id: string; revision: string; day: string }

export const demoPrompts: readonly Prompt[] = [
  { revision: 'snacks-v1', answer: 'I take airport snacks very seriously.' },
  { revision: 'bookstores-v1', answer: 'I always make time for a used bookstore.' },
]

export const demoPromptLikes: readonly PromptLike[] = [
  ...Array.from({ length: 12 }, (_, index) => ({
    id: `snacks-like-${index + 1}`,
    revision: 'snacks-v1',
    day: `2026-10-${String(index + 1).padStart(2, '0')}`,
  })),
  { id: 'bookstores-like-1', revision: 'bookstores-v1', day: '2026-10-04' },
]

export function findTopPrompt(
  prompts: readonly Prompt[],
  likes: readonly PromptLike[],
  startDay: string,
  endDayExclusive: string,
) {
  const counts = new Map(prompts.map(({ revision }) => [revision, 0]))
  const seen = new Set<string>()

  for (const like of likes) {
    const count = counts.get(like.revision)
    if (count === undefined || seen.has(like.id) || like.day < startDay || like.day >= endDayExclusive) {
      continue
    }
    seen.add(like.id)
    counts.set(like.revision, count + 1)
  }

  const highest = Math.max(0, ...counts.values())
  if (highest === 0) return undefined

  const winners = prompts.filter(({ revision }) => counts.get(revision) === highest)
  return winners.length === 1 ? { answer: winners[0].answer, likes: highest } : undefined
}
