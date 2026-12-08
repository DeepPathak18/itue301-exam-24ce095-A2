import { Activity } from 'lucide-react'

export default function Loader({ text = 'Loading…' }) {
  return (
    <main className="app-loader" role="status" aria-live="polite">
      <div className="app-loader-card">
        <span className="app-loader-mark" aria-hidden="true">
          <Activity size={21} />
        </span>
        <span className="app-loader-spinner" aria-hidden="true" />
        <strong>{text}</strong>
        <span className="app-loader-caption">Preparing your secure workspace</span>
      </div>
    </main>
  )
}
