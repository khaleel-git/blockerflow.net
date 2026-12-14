import { useState } from 'react'
import { DemoVideo } from '../DemoVideo'
import { YouTubeEmbed } from '../YouTubeEmbed'
import {
  COMPARE_ROWS,
  COVENANT_EYES_CHECKED,
  COVENANT_EYES_PRICE,
  FREE_OPTIONS,
  ROUNDUP_CHECKED,
  ROUNDUP_PRODUCTS,
  ROUNDUP_ROWS,
  type PostVisual,
} from '../../seo/posts'
import { VIDEOS, type VideoKey } from '../../seo/videos'

function Frame({ children, caption, className = '' }: { children: React.ReactNode; caption?: string; className?: string }) {
  return (
    <figure className={`mt-8 ${className}`}>
      {children}
      {caption && <figcaption className="mt-3 text-center text-sm text-ink-muted">{caption}</figcaption>}
    </figure>
  )
}

/** The two accountability models as two timelines: report afterwards, or gate before. */
export function ModelsDiagram() {
  const step = 'flex min-w-0 flex-1 flex-col items-center gap-2 text-center'
  const dot = 'grid h-12 w-12 place-items-center rounded-2xl text-xl shadow-sm'
  const label = 'text-xs font-semibold leading-tight text-ink sm:text-sm'
  const arrow = (
    <svg aria-hidden="true" width="28" height="12" viewBox="0 0 28 12" className="mt-[18px] shrink-0 text-ink-muted/50">
      <path d="M0 6h24m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
  return (
    <Frame caption="The same urge, two different moments where someone who cares gets involved.">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-outline bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">Report afterwards</p>
          <p className="font-display text-lg font-semibold text-ink">Covenant Eyes</p>
          <div className="mt-5 flex items-start">
            <div className={step}><span className={`${dot} bg-amber-100`}>⚡</span><span className={label}>Urge</span></div>
            {arrow}
            <div className={step}><span className={`${dot} bg-rose-100`}>📱</span><span className={label}>Blocker off or content seen</span></div>
            {arrow}
            <div className={step}><span className={`${dot} bg-slate-100`}>📸</span><span className={label}>Screenshot in a report</span></div>
            {arrow}
            <div className={step}><span className={`${dot} bg-indigo-100`}>💬</span><span className={label}>Talk later</span></div>
          </div>
        </div>
        <div className="rounded-3xl border-2 border-primary/30 bg-gradient-to-br from-primary-bg to-white p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Gate before</p>
          <p className="font-display text-lg font-semibold text-ink">Blockerflow</p>
          <div className="mt-5 flex items-start">
            <div className={step}><span className={`${dot} bg-amber-100`}>⚡</span><span className={label}>Urge</span></div>
            {arrow}
            <div className={step}><span className={`${dot} bg-indigo-600 text-white`}>🔒</span><span className={label}>Tries to switch off</span></div>
            {arrow}
            <div className={step}><span className={`${dot} bg-sky-100`}>🤝</span><span className={label}>Partner, wait or typing</span></div>
            {arrow}
            <div className={step}><span className={`${dot} bg-emerald-100`}>🌙</span><span className={label}>Urge passes</span></div>
          </div>
        </div>
      </div>
    </Frame>
  )
}

/** Cost over time, with a slider for the number of years. */
export function CostInfographic() {
  const [years, setYears] = useState(3)
  const monthly = COVENANT_EYES_PRICE.monthly * 12 * years
  const yearly = COVENANT_EYES_PRICE.yearly * years
  const max = COVENANT_EYES_PRICE.monthly * 12 * 5
  const bars = [
    { label: 'Covenant Eyes, monthly plan', value: monthly, color: 'from-rose-500 to-orange-400' },
    { label: 'Covenant Eyes, yearly plan', value: yearly, color: 'from-amber-500 to-yellow-400' },
    { label: 'Blockerflow', value: 0, color: 'from-emerald-500 to-teal-400' },
  ]
  return (
    <Frame caption={`Covenant Eyes website prices, checked ${COVENANT_EYES_CHECKED}. Lifetime plans and app store prices differ.`}>
      <div className="rounded-3xl bg-ink p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-white/60">Cost of staying protected</p>
            <p className="mt-1 font-display text-3xl font-bold">
              {years} {years === 1 ? 'year' : 'years'}
            </p>
          </div>
          <label className="flex w-full max-w-[240px] flex-col gap-1 text-sm text-white/70">
            Drag to change the years
            <input
              type="range"
              min={1}
              max={5}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="accent-sky-400"
              aria-label="Years"
            />
          </label>
        </div>
        <div className="mt-8 space-y-5">
          {bars.map((b) => (
            <div key={b.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-white/80">{b.label}</span>
                <span className="font-display text-xl font-bold tabular-nums">{b.value === 0 ? 'Free' : `$${b.value.toLocaleString('en-US')}`}</span>
              </div>
              <div className="mt-2 h-4 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${b.color} transition-[width] duration-700 ease-out`}
                  style={{ width: b.value === 0 ? '2%' : `${(b.value / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  )
}

const SCREENS = [
  { src: '/assets/screenshots/01-blocking.png', alt: 'Blockerflow Blocking tab with every feature switch', caption: 'Every switch in one place' },
  { src: '/assets/screenshots/04-accountability-partner.png', alt: 'Choosing an accountability partner in Blockerflow', caption: 'Pick who holds the key' },
  { src: '/assets/screenshots/05-uninstall-protection.png', alt: 'Blockerflow guarding the Android settings screen so it cannot be switched off there', caption: 'Settings are guarded too' },
  { src: '/assets/screenshots/02-social.png', alt: 'Social switches in Blockerflow: Instagram Reels, YouTube Shorts, Snapchat and X videos', caption: 'Block the feed, keep the app' },
]

/** A row of app screenshots that scrolls sideways on a phone. */
export function ScreensStrip() {
  return (
    <Frame>
      <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
        {SCREENS.map((s, i) => (
          <figure
            key={s.src}
            className="w-[58%] shrink-0 snap-center sm:w-auto motion-safe:transition motion-safe:hover:-translate-y-1"
            style={{ transform: `rotate(${[-2, 1.5, -1, 2][i]}deg)` }}
          >
            <div className="overflow-hidden rounded-2xl border border-outline bg-surface shadow-lg">
              <img src={s.src} alt={s.alt} className="block w-full" loading="lazy" decoding="async" />
            </div>
            <figcaption className="mt-2 text-center text-sm font-medium text-ink">{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    </Frame>
  )
}

function Cell({ value, strong }: { value: string | boolean; strong?: boolean }) {
  if (value === true)
    return (
      <span className="inline-grid h-7 w-7 place-items-center rounded-full bg-emerald-100 text-emerald-700" aria-label="Yes">
        ✓
      </span>
    )
  if (value === false)
    return (
      <span className="inline-grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-slate-400" aria-label="No">
        ✕
      </span>
    )
  return <span className={strong ? 'font-semibold text-ink' : 'text-ink-muted'}>{value}</span>
}

/** Feature table with a filter that hides the rows where both are the same. */
export function CompareTable() {
  const [diffOnly, setDiffOnly] = useState(false)
  const rows = diffOnly ? COMPARE_ROWS.filter((r) => r.blockerflow !== r.covenantEyes) : COMPARE_ROWS
  return (
    <Frame caption={`Covenant Eyes details from its website and support pages, checked ${COVENANT_EYES_CHECKED}.`}>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          aria-pressed={diffOnly}
          onClick={() => setDiffOnly((v) => !v)}
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
            diffOnly ? 'border-primary bg-primary text-white' : 'border-outline bg-surface text-ink-muted hover:text-ink'
          }`}
        >
          Only the differences
        </button>
      </div>
      <div className="overflow-x-auto rounded-3xl border border-outline bg-surface">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b border-outline">
              <th scope="col" className="px-5 py-4 font-semibold text-ink-muted">Feature</th>
              <th scope="col" className="bg-primary-bg px-5 py-4 font-display text-base font-bold text-primary">Blockerflow</th>
              <th scope="col" className="px-5 py-4 font-display text-base font-bold text-ink">Covenant Eyes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.feature} className="border-b border-outline last:border-0">
                <th scope="row" className="px-5 py-3.5 font-medium text-ink">{r.feature}</th>
                <td className="bg-primary-bg/60 px-5 py-3.5"><Cell value={r.blockerflow} strong /></td>
                <td className="px-5 py-3.5"><Cell value={r.covenantEyes} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  )
}

/** Six products side by side, with a switch that keeps only the ones that are free without a trial. */
export function RoundupTable() {
  const [freeOnly, setFreeOnly] = useState(false)
  const products = freeOnly ? ROUNDUP_PRODUCTS.filter((p) => p.free) : ROUNDUP_PRODUCTS
  return (
    <Frame caption={`Each product's details from its own website, checked ${ROUNDUP_CHECKED}. Prices change.`}>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          aria-pressed={freeOnly}
          onClick={() => setFreeOnly((v) => !v)}
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
            freeOnly ? 'border-primary bg-primary text-white' : 'border-outline bg-surface text-ink-muted hover:text-ink'
          }`}
        >
          Only the free ones
        </button>
      </div>
      <div className="overflow-x-auto rounded-3xl border border-outline bg-surface">
        <table className={`w-full text-left text-sm ${freeOnly ? 'min-w-[520px]' : 'min-w-[860px]'}`}>
          <thead>
            <tr className="border-b border-outline">
              <th scope="col" className="px-4 py-4 font-semibold text-ink-muted">Feature</th>
              {products.map((p) => (
                <th
                  key={p.key}
                  scope="col"
                  className={`px-4 py-4 font-display text-base font-bold ${p.key === 'blockerflow' ? 'bg-primary-bg text-primary' : 'text-ink'}`}
                >
                  {p.name}
                  {!p.free && <span className="ml-1.5 align-middle text-[11px] font-semibold uppercase tracking-wide text-rose-600">paid</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROUNDUP_ROWS.map((r) => (
              <tr key={r.feature} className="border-b border-outline last:border-0">
                <th scope="row" className="px-4 py-3.5 font-medium text-ink">{r.feature}</th>
                {products.map((p) => (
                  <td key={p.key} className={`px-4 py-3.5 ${p.key === 'blockerflow' ? 'bg-primary-bg/60' : ''}`}>
                    <Cell value={r.values[p.key]} strong={p.key === 'blockerflow'} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  )
}

/** The free Android options as three cards, each with what it is good at and its catch. */
export function FreeOptions() {
  return (
    <Frame>
      <div className="grid gap-4 md:grid-cols-3">
        {FREE_OPTIONS.map((o, i) => (
          <div
            key={o.name}
            className={`flex flex-col rounded-3xl border p-5 ${
              i === FREE_OPTIONS.length - 1 ? 'border-primary/40 bg-primary-bg' : 'border-outline bg-surface'
            }`}
          >
            <p className="font-display text-lg font-semibold text-ink">{o.name}</p>
            <p className="mt-2 text-sm text-ink-muted">{o.what}</p>
            <p className="mt-4 text-sm"><span className="font-semibold text-emerald-700">Good: </span><span className="text-ink-muted">{o.good}</span></p>
            <p className="mt-2 text-sm"><span className="font-semibold text-rose-700">Catch: </span><span className="text-ink-muted">{o.catch}</span></p>
          </div>
        ))}
      </div>
    </Frame>
  )
}

const QUESTIONS = [
  { q: 'Which phone do you use?', a: ['Android', 'iPhone'] },
  { q: 'What do you want your partner to have?', a: ['A say before it comes off', 'Reports of what I saw'] },
  { q: 'What can you spend?', a: ['Nothing', 'A monthly subscription is fine'] },
] as const

/** Three taps to an honest recommendation, including when the answer is not Blockerflow. */
export function Chooser() {
  const [answers, setAnswers] = useState<number[]>([])
  const done = answers.length === QUESTIONS.length
  let verdict = ''
  if (done) {
    const [phone, want, money] = answers
    if (phone === 1) verdict = money === 0 ? 'On iPhone, start with Screen Time content restrictions and give the passcode to someone you trust. Blockerflow is not on iPhone yet.' : 'Covenant Eyes. It runs on iPhone, which Blockerflow does not yet.'
    else if (want === 1 && money === 1) verdict = 'Covenant Eyes, if screenshot reports are what you need. Many people also run Blockerflow beside it for the Reels and Shorts blocking.'
    else if (want === 1) verdict = 'Blockerflow, with a Friend partner. It sends no reports, but your friend has to approve before protection comes off, at no cost.'
    else verdict = 'Blockerflow. Free, on Android, and your partner stands in front of the off switch.'
  }
  return (
    <Frame>
      <div className="rounded-3xl border border-outline bg-surface p-6">
        {QUESTIONS.map((item, qi) =>
          qi <= answers.length ? (
            <div key={item.q} className={qi ? 'mt-5' : ''}>
              <p className="font-display font-semibold text-ink">{item.q}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {item.a.map((label, ai) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={answers[qi] === ai}
                    onClick={() => setAnswers([...answers.slice(0, qi), ai])}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      answers[qi] === ai ? 'border-primary bg-primary text-white' : 'border-outline text-ink-muted hover:border-primary hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : null,
        )}
        <div aria-live="polite">
          {done && (
            <div className="mt-6 rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 p-5 text-white motion-safe:animate-dialog-in">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Our honest pick</p>
              <p className="mt-1 font-display text-lg font-semibold">{verdict}</p>
              <button type="button" onClick={() => setAnswers([])} className="mt-3 text-sm font-medium text-white/80 underline hover:text-white">
                Start again
              </button>
            </div>
          )}
        </div>
      </div>
    </Frame>
  )
}

export function PostVisualBlock({ visual, video }: { visual: PostVisual; video?: VideoKey }) {
  switch (visual) {
    case 'models':
      return <ModelsDiagram />
    case 'cost':
      return <CostInfographic />
    case 'screens':
      return <ScreensStrip />
    case 'compare':
      return <CompareTable />
    case 'free':
      return <FreeOptions />
    case 'chooser':
      return <Chooser />
    case 'roundup':
      return <RoundupTable />
    case 'video':
      if (!video) return null
      return VIDEOS[video].youtube ? (
        <YouTubeEmbed video={video} className="mt-8" caption={VIDEOS[video].name} />
      ) : (
        <DemoVideo video={video} className="mt-8" caption={VIDEOS[video].name} />
      )
  }
}
