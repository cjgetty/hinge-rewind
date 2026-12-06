export const eraHeadlines = [
  'Your “let’s actually pick a day” era',
  'Best Use of a Tuesday',
  'Most Committed to the Coffee Walk',
] as const

type Props = {
  headline: string
  onChange: (headline: string) => void
}

export function DatingEra({ headline, onChange }: Props) {
  return (
    <>
      <h1 tabIndex={-1}>What era are you in?</h1>
      <p>Pick the headline that feels like you, or write your own.</p>
      <div className="era-options" role="group" aria-label="Suggested era headlines">
        {eraHeadlines.map((suggestion) => (
          <button
            type="button"
            key={suggestion}
            aria-pressed={headline === suggestion}
            onClick={() => onChange(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
      <div className="memory-editor">
        <label htmlFor="era-headline">Your headline</label>
        <input
          id="era-headline"
          value={headline}
          onChange={(event) => onChange(event.target.value)}
          maxLength={72}
        />
      </div>
    </>
  )
}
