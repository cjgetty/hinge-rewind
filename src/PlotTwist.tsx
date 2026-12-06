import { useState, type FormEvent } from 'react'

export const demoMemory = 'I thought a bookstore date would be too quiet. I’d see them again.'

type Props = {
  memory: string
  onSave: (memory: string) => void
  onBack: () => void
  onFinish: (keepMemory: boolean) => void
}

export function PlotTwist({ memory, onSave, onBack, onFinish }: Props) {
  const [draft, setDraft] = useState<string | null>(null)

  function saveMemory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = draft?.trim()
    if (!text) return

    onSave(text)
    setDraft(null)
  }

  return (
    <>
      <h1>Well, that was unexpected.</h1>
      {draft === null ? (
        <>
          <blockquote className="prompt-answer">“{memory}”</blockquote>
          <p>A fictional moment you chose to remember.</p>
          <nav aria-label="Recap controls">
            <button type="button" onClick={onBack}>Previous card</button>
            <button type="button" onClick={() => setDraft(memory)}>Edit memory</button>
            <button type="button" onClick={() => onFinish(true)}>Keep memory and finish</button>
            <button type="button" onClick={() => onFinish(false)}>Skip and finish</button>
          </nav>
        </>
      ) : (
        <form className="memory-editor" onSubmit={saveMemory}>
          <label htmlFor="memory">Your fictional memory</label>
          <textarea
            id="memory"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={180}
            rows={4}
            required
          />
          <div className="memory-actions">
            <button type="submit" disabled={!draft.trim()}>Save memory</button>
            <button type="button" onClick={() => setDraft(null)}>Cancel edit</button>
          </div>
        </form>
      )}
    </>
  )
}
