import { Link } from 'react-router-dom'

/** The way to the feedback board from other pages (owner 2026-12-11: make it as easy to find as Support). */
export function FeedbackBanner({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-3xl bg-gradient-to-br from-amber-300/50 via-rose-200/40 to-primary/30 p-px ${className}`}>
      <div className="flex flex-col gap-5 rounded-[calc(1.5rem-1px)] bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Found a gap? Tell us.</h2>
          <p className="mt-2 max-w-md text-ink-muted">
            Report a bug or ask for a feature, and vote for what others asked. Everything is fixed in the open on GitHub.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link to="/feedback/" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
            💡 Request a feature
          </Link>
          <Link to="/feedback/" className="rounded-full border border-outline bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-primary-bg">
            🐞 Report a bug
          </Link>
        </div>
      </div>
    </div>
  )
}
