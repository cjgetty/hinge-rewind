import { useState, type FormEvent } from 'react'

export const demoMemory = 'I thought a bookstore date would be too quiet. I’d see them again.'

type Props = {
  heading: string
  memory: string
  onSave: (memory: string) => void
  onBack: () => void
  onContinue: (keepMemory: boolean) => void
}

export function MemoryCard({ heading, memory, onSave, onBack, onContinue }: Props) {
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
      <h1 tabIndex={-1}>{heading}</h1>
      {draft === null ? (
        <>
          <blockquote className="prompt-answer">“{memory}”</blockquote>
          <p>A fictional moment you chose to remember.</p>
          <nav className="memory-nav" aria-label="Recap controls">
            <button className="primary-action" type="button" onClick={() => onContinue(true)}>Keep memory and continue</button>
            <div>
              <button className="header-control" type="button" onClick={onBack}>Previous card</button>
              <button className="header-control" type="button" onClick={() => setDraft(memory)}>Edit memory</button>
              <button className="header-control" type="button" onClick={() => onContinue(false)}>Skip memory</button>
            </div>
          </nav>
        </>
      ) : (
        <form className="memory-editor" onSubmit={saveMemory}>
          <label htmlFor="memory">Your fictional memory</label>
          <textarea
            id="memory"
            autoFocus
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
