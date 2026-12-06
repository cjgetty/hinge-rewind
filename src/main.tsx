import { createRoot } from 'react-dom/client'
import './style.css'

function App() {
  return (
    <main className="shell">
      <p className="label">Independent portfolio prototype</p>
      <h1>Hinge Rewind</h1>
      <p>A little rewind on your dating life lately.</p>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
