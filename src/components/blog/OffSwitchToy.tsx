import { useEffect, useState } from 'react'

const PARTNERS = [
  { key: 'friend', label: 'Friend', icon: '🤝', line: 'Sam got an email. Waiting for approve or deny.', meter: 'Waiting for Sam' },
  { key: 'delay', label: '24 hours', icon: '⏳', line: 'Come back in 24 hours. Urges rarely last that long.', meter: '23:59:59 left' },
  { key: 'typing', label: 'Typing', icon: '⌨️', line: 'Type 60 random words first. Most people stop halfway.', meter: '0 of 60 words' },
  { key: 'coach', label: 'AI Coach', icon: '🤖', line: 'Tell the coach why. It decides, not you.', meter: 'Coach is reading' },
] as const

/**
 * The blog home's hero toy: a protection switch the visitor can try to turn off. It never turns
 * off; a partner steps in instead, which is the whole idea of the app in one gesture.
 */
export function OffSwitchToy() {
  const [tries, setTries] = useState(0)
  const [partner, setPartner] = useState(0)
  const [shake, setShake] = useState(false)
  const p = PARTNERS[partner]

  useEffect(() => {
    if (!shake) return
    const t = setTimeout(() => setShake(false), 450)
    return () => clearTimeout(t)
  }, [shake])

  const attempt = () => {
    setTries((n) => n + 1)
    setShake(true)
  }

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        className="rounded-[28px] border border-white/60 bg-white/80 p-6 shadow-[0_30px_80px_-20px_rgba(79,70,229,.45)] backdrop-blur-xl"
        style={shake ? { animation: 'blog-shake .45s' } : undefined}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Adult content blocker</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">Protection is on</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked="true"
            aria-label="Try to switch protection off"
            onClick={attempt}
            className="relative h-10 w-[72px] shrink-0 rounded-full bg-emerald-500 shadow-inner transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <span className="absolute right-1 top-1 h-8 w-8 rounded-full bg-white shadow" />
          </button>
        </div>

        <div aria-live="polite" className="mt-5 min-h-[112px]">
          {tries === 0 ? (
            <p className="rounded-2xl bg-primary-bg px-4 py-4 text-ink-muted">
              Go on, try to switch it off. <span className="font-semibold text-ink">That moment</span> is what this blog is about.
            </p>
          ) : (
            <div key={tries} className="rounded-2xl bg-ink px-4 py-4 text-white motion-safe:animate-dialog-in">
              <p className="flex items-center gap-2 font-display text-lg font-semibold">
                <span aria-hidden="true">{p.icon}</span> Not so fast
              </p>
              <p className="mt-1 text-sm text-white/80">{p.line}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-sky-400 to-indigo-400 motion-safe:animate-[blog-wait_1.6s_ease-in-out_infinite]" />
              </div>
              <p className="mt-2 text-xs font-medium uppercase tracking-wider text-white/60">{p.meter}</p>
            </div>
          )}
        </div>

        <div role="group" aria-label="Who stands in the way" className="mt-4 grid grid-cols-4 gap-2">
          {PARTNERS.map((x, i) => (
            <button
              key={x.key}
              type="button"
              aria-pressed={partner === i}
              onClick={() => {
                setPartner(i)
                if (tries) setTries((n) => n + 1)
              }}
              className={`rounded-xl px-1 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-primary ${
                partner === i ? 'bg-primary text-white shadow' : 'bg-white text-ink-muted hover:text-ink'
              }`}
            >
              <span aria-hidden="true" className="block text-lg">{x.icon}</span>
              {x.label}
            </button>
          ))}
        </div>
      </div>
      {tries > 2 && (
        <p className="mt-4 text-center text-sm text-ink-muted">
          {tries} tries, still on. Imagine that at one in the morning.
        </p>
      )}
    </div>
  )
}
