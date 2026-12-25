import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { usePageMeta } from '../hooks/usePageMeta'
import {
  PLATFORM_NAMES,
  liveClient,
  safeIssueUrl,
  similarPosts,
  statusLabel,
  type Board,
  type BoardUser,
  type Comment,
  type FeedbackClient,
  type Kind,
  type Platform,
  type Post,
} from '../lib/feedback/api'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
const PLATFORMS: Platform[] = ['android', 'mac', 'windows', 'iphone']
const DAY = 86_400_000

export function ago(ms: number | null, now = Date.now()): string {
  if (!ms) return ''
  const d = Math.floor((now - ms) / DAY)
  if (d <= 0) {
    const h = Math.floor((now - ms) / 3_600_000)
    return h <= 0 ? 'just now' : `${h} h ago`
  }
  if (d === 1) return 'yesterday'
  if (d < 14) return `${d} days ago`
  if (d < 60) return `${Math.floor(d / 7)} weeks ago`
  return new Date(ms).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
}

const KIND_CHIP: Record<Kind, string> = { bug: 'bg-rose-50 text-rose-700', idea: 'bg-amber-50 text-amber-700' }
const STATUS_CHIP: Record<string, string> = {
  open: 'bg-slate-100 text-slate-700',
  planned: 'bg-slate-100 text-slate-700',
  building: 'bg-primary-bg text-primary',
  done: 'bg-emerald-50 text-emerald-700',
  declined: 'bg-slate-100 text-slate-500',
  pending: 'bg-amber-50 text-amber-700',
  rejected: 'bg-slate-100 text-slate-500',
}

type Tab = 'live' | 'closed'
type Sort = 'top' | 'new'
type Stage = 'open' | 'planned' | 'building' | 'done'

/** Shipped and declined posts are finished: they live in the archive tab, away from the open ones. */
const tabOf = (p: Post): Tab => (p.status === 'done' || p.status === 'declined' ? 'closed' : 'live')

const reducedMotion = () => typeof window === 'undefined' || typeof window.matchMedia !== 'function'
  || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Counts up to n once, on first show. Shows n at once when motion is reduced (and in tests). */
function useCountUp(n: number | undefined, ms = 900): number | undefined {
  const [v, setV] = useState<number | undefined>(reducedMotion() ? n : n === undefined ? undefined : 0)
  useEffect(() => {
    if (n === undefined) return
    // A tab in the background gets no animation frames: show the number at once.
    if (reducedMotion() || document.visibilityState === 'hidden') { setV(n); return }
    const start = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms)
      setV(Math.round(n * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const settle = setTimeout(() => setV(n), ms + 300) // if frames are held back, still end on the right number
    return () => { cancelAnimationFrame(raf); clearTimeout(settle) }
  }, [n, ms])
  return v
}

/** 1.0.37 after 1.0.9: compares version numbers part by part. */
export const cmpVersion = (a: string, b: string) => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number)
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0)
  return 0
}

/** The last public board this browser saw, shown at once on the next visit while a fresh copy loads. */
const CACHE_KEY = 'bf-feedback-board-v1'
function cachedBoard(): Board | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY)
    const b = raw ? (JSON.parse(raw) as Board) : null
    return b && Array.isArray(b.posts) && b.stats ? b : null
  } catch { return null }
}
function saveBoard(b: Board) {
  try { window.localStorage.setItem(CACHE_KEY, JSON.stringify({ posts: b.posts, comments: b.comments, stats: b.stats })) } catch { /* private mode */ }
}

/** A grey shape that shimmers while the board loads. */
const Skel = ({ className = '', w }: { className?: string; w?: number }) =>
  <span aria-hidden="true" className={cx('skel block', className)} style={w ? { width: `${w}%` } : undefined} />

const CARD = 'rounded-[28px] bg-surface shadow-[0_1px_2px_rgba(15,23,42,.04),0_12px_40px_-12px_rgba(15,23,42,.10)]'

const STAGES: { key: Stage; name: string; hint: string; color: string }[] = [
  { key: 'open', name: 'Asked', hint: 'Waiting for votes', color: '#94A3B8' },
  { key: 'planned', name: 'Planned', hint: 'On the list', color: '#0EA5E9' },
  { key: 'building', name: 'Building', hint: 'Being made now', color: 'var(--color-primary)' },
  { key: 'done', name: 'Shipped', hint: 'In your app', color: '#059669' },
]

/** Where a post is on its way from asked to shipped. */
function StatusTrack({ post }: { post: Post }) {
  const at = STAGES.findIndex((x) => x.key === post.status)
  if (at < 0) return null
  return (
    <ol aria-label={`Progress: ${statusLabel(post)}`} className="mt-2.5 flex items-center gap-1">
      {STAGES.map((st, i) => (
        <li key={st.key} className="flex items-center gap-1" aria-current={i === at ? 'step' : undefined}>
          <span className={cx('h-1.5 rounded-full transition-all duration-500', i === at ? 'w-6' : 'w-3')}
            style={{ background: i <= at ? STAGES[at].color : '#E2E8F0' }} />
          {i === at && <span className="text-[11px] font-medium" style={{ color: st.color }}>{st.name}</span>}
        </li>
      ))}
    </ol>
  )
}

/** One row of filter chips; each shows how many posts it would leave. */
function Chips<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; text: string; count: number }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      <span aria-hidden="true" className="w-10 text-[13px] text-ink-muted">{label}</span>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cx('rounded-full px-2.5 py-1.5 text-[13px] ring-1 sm:px-3', value === o.value ? 'bg-primary-bg font-semibold text-primary ring-primary/40' : 'bg-surface text-ink ring-outline hover:bg-slate-50')}>
          {o.text} <span className="tabular-nums opacity-80">{o.count}</span>
        </button>
      ))}
    </div>
  )
}

function Avatar({ name, team }: { name: string; team?: boolean }) {
  const colors = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#14B8A6', '#F97316']
  const bg = team ? 'var(--color-primary)' : colors[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length]
  return (
    <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white" style={{ background: bg }}>
      {name.trim()[0]?.toUpperCase() ?? '?'}
    </span>
  )
}

function AnonymousToggle({ id, checked, onChange }: { id: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-ink-muted">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-3.5 w-3.5 accent-[var(--color-primary)]" />
      Anonymous
    </label>
  )
}

type Remove = (type: 'post' | 'comment', id: string) => Promise<void>

function DeleteButton({ what, onConfirm }: { what: 'post' | 'comment'; onConfirm: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  return (
    <button type="button" disabled={busy} className="text-red-600 hover:underline disabled:opacity-40"
      onClick={async () => {
        if (!window.confirm(`Delete this ${what}? It disappears from the board and cannot be brought back.`)) return
        setBusy(true)
        try { await onConfirm() } catch (e) { window.alert((e as Error).message) } finally { setBusy(false) }
      }}>
      {busy ? 'Deleting…' : 'Delete'}
    </button>
  )
}

function CommentRow({ c, reply, own, onRemove }: { c: Comment; reply?: boolean; own: boolean; onRemove: Remove }) {
  const waiting = c.status === 'pending'
  return (
    <li className={cx('flex gap-2.5', reply && 'ml-10', waiting && 'opacity-60')}>
      <Avatar name={c.author} team={c.team} />
      <div className="min-w-0">
        <p className="text-[13.5px]">
          <b>{c.author}</b>
          {c.team && <span className="ml-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">Blockerflow</span>}
          <span className="ml-1.5 text-xs text-ink-muted">{ago(c.createdAt)}{c.source === 'github' ? ' · on GitHub' : ''}</span>
          {waiting && <span className="ml-1.5 text-xs font-semibold text-amber-700">· Waiting for review, only you see this</span>}
          {c.status === 'rejected' && <span className="ml-1.5 text-xs font-semibold text-ink-muted">· Not published</span>}
          {own && <span className="ml-1.5 text-xs">· <DeleteButton what="comment" onConfirm={() => onRemove('comment', c.id)} /></span>}
        </p>
        <p className="mt-0.5 whitespace-pre-line break-words text-sm text-ink">{c.body}</p>
      </div>
    </li>
  )
}

function Thread({ post, comments, user, onSignIn, onComment, own, onRemove }: {
  own: Set<string>
  onRemove: Remove
  post: Post
  comments: Comment[]
  user: BoardUser | null | undefined
  onSignIn: () => void
  onComment: (body: string, parentId: string | null, anonymous: boolean) => Promise<void>
}) {
  const [text, setText] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const top = comments.filter((c) => !c.parentId || !comments.some((x) => x.id === c.parentId))
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setBusy(true)
    setErr(null)
    try {
      await onComment(text.trim(), null, anonymous)
      setText('')
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mt-4 border-t border-outline pt-3 motion-safe:animate-unfold">
      {top.length === 0 && <p className="text-sm text-ink-muted">No comments yet. Add the first one.</p>}
      <ul className="space-y-3">
        {top.map((c) => (
          <li key={c.id} className="list-none space-y-3">
            <ul><CommentRow c={c} own={own.has(c.id)} onRemove={onRemove} /></ul>
            <ul className="space-y-3">{comments.filter((r) => r.parentId === c.id).map((r) => <CommentRow key={r.id} c={r} reply own={own.has(r.id)} onRemove={onRemove} />)}</ul>
          </li>
        ))}
      </ul>
      {user ? (
        <>
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <label className="sr-only" htmlFor={`c-${post.id}`}>Add a comment</label>
          <input id={`c-${post.id}`} value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Add a comment…"
            className="min-w-0 flex-1 rounded-xl bg-slate-100 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40" />
          <button type="submit" disabled={busy || !text.trim()} className="rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-40">Post</button>
        </form>
        <div className="mt-1.5"><AnonymousToggle id={`anon-${post.id}`} checked={anonymous} onChange={setAnonymous} /></div>
        </>
      ) : (
        <button type="button" onClick={onSignIn} className="mt-3 text-sm font-semibold text-primary hover:underline">Sign in with Google to comment</button>
      )}
      {err && <p role="alert" className="mt-2 text-sm text-red-700">{err}</p>}
    </div>
  )
}

function PostCard({ post, comments, voted, open, user, onToggle, onVote, onSignIn, onComment, own, onRemove }: {
  own: Set<string>
  onRemove: Remove
  post: Post
  comments: Comment[]
  voted: boolean
  open: boolean
  user: BoardUser | null | undefined
  onToggle: () => void
  onVote: () => void
  onSignIn: () => void
  onComment: (body: string, parentId: string | null, anonymous: boolean) => Promise<void>
}) {
  const hidden = post.status === 'pending' || post.status === 'rejected'
  return (
    <article id={`post-${post.id}`} aria-label={post.title}
      className={cx('grid scroll-mt-24 grid-cols-[56px_1fr] gap-4 rounded-[22px] bg-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,.04),0_8px_24px_rgba(15,23,42,.04)] sm:p-5', hidden && 'ring-1 ring-amber-200')}>
      <button type="button" onClick={onVote} disabled={hidden} aria-pressed={voted}
        aria-label={`${post.kind === 'bug' ? 'Me too' : 'I want this'}, ${post.votes} votes`}
        className={cx('relative flex h-[68px] flex-col items-center justify-center rounded-2xl text-lg font-bold transition duration-200 motion-safe:active:scale-90 disabled:opacity-40',
          voted ? 'bg-primary text-white shadow-[0_6px_16px_-6px_var(--color-primary)]' : 'bg-slate-100 text-ink hover:bg-primary-bg hover:text-primary')}>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className={cx('transition-transform duration-300', voted && '-translate-y-0.5')}>
          <path d="M12 4 3 15h6v5h6v-5h6z" fill="currentColor" />
        </svg>
        <span key={post.votes} className="tabular-nums motion-safe:animate-vote-pop">{post.votes}</span>
        <small className={cx('text-[10px] font-medium', voted ? 'text-white/80' : 'text-ink-muted')}>{post.kind === 'bug' ? 'me too' : 'want'}</small>
        {voted && <span key={`p${post.votes}`} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 hidden text-xs font-bold text-primary motion-safe:block motion-safe:animate-plus-up">+1</span>}
      </button>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
          <span className={cx('rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold', KIND_CHIP[post.kind])}>{post.kind === 'bug' ? 'Bug' : 'Idea'}</span>
          <span className={cx('rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold', STATUS_CHIP[post.status] ?? STATUS_CHIP.open)}>{statusLabel(post)}</span>
          <span>{post.platforms.map((p) => PLATFORM_NAMES[p]).join(', ')}{post.version ? ` · ${post.version}` : ''}</span>
          {post.issue && safeIssueUrl(post.issue.url) && (
            <a href={safeIssueUrl(post.issue.url)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-ink hover:text-primary">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.81.06 1.23.83 1.23.83.72 1.23 1.88.87 2.34.67.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg>
              #{post.issue.number}
            </a>
          )}
          <span>{post.author} · {ago(post.createdAt)}</span>
        </p>
        <h3 className="mt-1.5 break-words text-lg font-semibold tracking-tight text-ink">{post.title}</h3>
        <StatusTrack post={post} />
        {post.body && <p className={cx('mt-1 whitespace-pre-line break-words text-[14.5px] leading-relaxed text-slate-700', !open && 'line-clamp-3')}>{post.body}</p>}
        {hidden && <p className="mt-2 text-xs font-semibold text-amber-700">{post.status === 'pending' ? 'Waiting for review. Only you can see it until it is checked.' : 'This post was not published.'}</p>}
        <div className="mt-2.5 flex gap-4 text-[13px] text-ink-muted">
          <button type="button" onClick={onToggle} aria-expanded={open} className="hover:text-ink">
            💬 {post.comments} {post.comments === 1 ? 'comment' : 'comments'}
          </button>
          <button type="button" className="hover:text-ink" onClick={() => {
            const url = `${window.location.origin}/feedback/#post-${post.id}`
            void navigator.clipboard?.writeText(url)
          }}>Copy link</button>
          {own.has(post.id) && <DeleteButton what="post" onConfirm={() => onRemove('post', post.id)} />}
        </div>
        {open && <Thread post={post} comments={comments} user={user} onSignIn={onSignIn} onComment={onComment} own={own} onRemove={onRemove} />}
      </div>
    </article>
  )
}

function Composer({ posts, user, onSignIn, onPost, onOpen }: {
  posts: Post[]
  user: BoardUser | null | undefined
  onSignIn: () => Promise<void>
  onPost: (p: { kind: Kind; title: string; body: string; platforms: Platform[]; version: string; anonymous: boolean }) => Promise<void>
  onOpen: (id: string) => void
}) {
  const [kind, setKind] = useState<Kind>('bug')
  const [platforms, setPlatforms] = useState<Platform[]>(['android'])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [version, setVersion] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const dupes = useMemo(() => similarPosts(title, posts), [title, posts])
  const iphonePost = useMemo(() => posts.find((p) => p.platforms.includes('iphone') && /iphone/i.test(p.title) && p.status !== 'done'), [posts])
  // The same minimums the server checks, said out loud: a grey button alone left people stuck (owner, 2026-12-11).
  const missing = title.trim().length < 6 ? `The title needs at least 6 characters (${title.trim().length} now).`
    : platforms.length === 0 ? 'Pick at least one platform.'
    : kind === 'bug' && body.trim().length < 15 ? 'Say what happened, in at least a sentence.'
    : null

  const toggle = (p: Platform) => setPlatforms((ps) => (ps.includes(p) ? ps.filter((x) => x !== p) : [...ps, p]))
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      if (!user) await onSignIn()
      await onPost({ kind, title: title.trim(), body: body.trim(), platforms, version: version.trim(), anonymous })
      setSent(true)
      setTitle('')
      setBody('')
      setVersion('')
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <div className="rounded-[22px] bg-surface p-5 shadow-sm">
        <p className="text-2xl" aria-hidden="true">🙏</p>
        <h2 className="mt-2 text-lg font-semibold">Thanks, it is in.</h2>
        <p className="mt-1 text-sm text-ink-muted">We check every post before it goes public, usually within a day. Then it gets a public GitHub issue and you can follow it here.</p>
        <button type="button" onClick={() => setSent(false)} className="mt-4 text-sm font-semibold text-primary hover:underline">Post something else</button>
      </div>
    )
  }

  const field = 'w-full rounded-xl bg-slate-100 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40'
  return (
    <form onSubmit={submit} aria-label="New post" className="rounded-[22px] bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,.04),0_8px_24px_rgba(15,23,42,.05)]">
      <h2 className="text-lg font-semibold">New post</h2>
      <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Kind">
        {([['bug', '🐞 Bug', 'Something is broken', 'ring-rose-500 bg-rose-50'], ['idea', '💡 Idea', 'Something new', 'ring-amber-500 bg-amber-50']] as const).map(([k, name, hint, on]) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
            className={cx('rounded-2xl p-3 text-left text-[13px] text-ink-muted ring-1 ring-outline', kind === k && `ring-2 ${on}`)}>
            <b className="block text-[15px] text-ink">{name}</b>{hint}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Platforms">
        {PLATFORMS.map((p) => p === 'iphone' ? (
          // There is no iPhone app yet (owner 2026-12-11): the chip cannot be picked; the link sends people to vote for it.
          <span key={p} aria-disabled="true" title="There is no iPhone app yet"
            className="cursor-not-allowed rounded-full px-3 py-1 text-[12.5px] text-slate-400 ring-1 ring-outline/70">
            iPhone (soon)
          </span>
        ) : (
          <button key={p} type="button" aria-pressed={platforms.includes(p)} onClick={() => toggle(p)}
            className={cx('rounded-full px-3 py-1 text-[12.5px]', platforms.includes(p) ? 'bg-ink text-white' : 'ring-1 ring-outline text-ink-muted')}>
            {PLATFORM_NAMES[p]}
          </button>
        ))}
      </div>
      {iphonePost && (
        <button type="button" onClick={() => onOpen(iphonePost.id)} className="mt-1.5 text-xs text-ink-muted hover:text-primary">
          No iPhone app yet. <span className="font-semibold text-primary">Vote for it</span> ({iphonePost.votes})
        </button>
      )}
      <label className="mt-3 block">
        <span className="sr-only">Title</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required className={field}
          placeholder={kind === 'bug' ? 'What is broken, in a few words' : 'What would you like Blockerflow to do'} />
      </label>
      {dupes.length > 0 && (
        <div className="mt-2 rounded-2xl bg-primary-bg px-3 py-2.5 text-[13px]">
          <b className="text-primary">Already posted?</b> Vote for it instead:
          {dupes.map((d) => (
            <button key={d.id} type="button" onClick={() => onOpen(d.id)} className="flex w-full justify-between gap-2 py-1 text-left text-ink hover:text-primary">
              <span className="min-w-0 truncate">{d.title}</span><span className="shrink-0">▲ {d.votes}</span>
            </button>
          ))}
        </div>
      )}
      <label className="mt-2 block">
        <span className="sr-only">Details</span>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} rows={4} className={cx(field, 'resize-none')}
          placeholder={kind === 'bug' ? 'What happened, what you expected, and the steps to make it happen again' : 'Why it would help you (optional)'} />
      </label>
      <label className="mt-2 block">
        <span className="sr-only">App version and device</span>
        <input value={version} onChange={(e) => setVersion(e.target.value)} maxLength={80} className={field} placeholder="App version and device (optional)" />
      </label>
      <div className="mt-2"><AnonymousToggle id="anon-new-post" checked={anonymous} onChange={setAnonymous} /></div>
      <button type="submit" disabled={busy || missing !== null}
        className="mt-3 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-white disabled:opacity-40">
        {busy ? 'Posting…' : user ? 'Post' : 'Sign in with Google and post'}
      </button>
      {missing && (title || body) && <p className="mt-2 text-sm text-amber-700">{missing}</p>}
      {err && <p role="alert" className="mt-2 text-sm text-red-700">{err}</p>}
      <p className="mt-3 text-xs leading-relaxed text-ink-muted">
        Every post is checked before it is public, then copied to a public GitHub issue. Your name shows there and here as first name
        and initial, or as Anonymous if you tick it; your email is never shown. Please do not paste links to explicit sites or pictures of them.
      </p>
    </form>
  )
}

/**
 * The roadmap as one track: every post is a dot sitting at its stage, bigger with more votes.
 * On load the track fills from Asked to Shipped and each stage's dots pop in as it is reached.
 */
function Pipeline({ posts, stage, onStage, onOpen }: { posts: Post[]; stage: Stage | null; onStage: (s: Stage | null) => void; onOpen: (id: string) => void }) {
  const by = (k: Stage) => posts.filter((p) => p.status === k)
    .sort((a, b) => (k === 'done' ? cmpVersion(b.shippedIn || '0', a.shippedIn || '0') || b.votes - a.votes : b.votes - a.votes))
  const max = Math.max(1, ...posts.map((p) => p.votes))
  return (
    <section aria-label="Roadmap" className={cx(CARD, 'relative overflow-hidden p-5 sm:p-7')}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight text-ink">From your idea to your phone</h2>
        <p className="text-sm text-ink-muted">Tap a stage to see its posts. Bigger dots have more votes.</p>
      </div>
      <div className="relative mt-6">
        {/* the track, behind the four stage nodes */}
        <div aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[19px] hidden h-1 rounded-full bg-slate-100 sm:block">
          <div className="h-full origin-left rounded-full motion-safe:animate-track-fill"
            style={{ background: 'linear-gradient(90deg,#94A3B8,#0EA5E9 33%,var(--color-primary) 66%,#059669)' }} />
        </div>
        <ol className="relative grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4">
          {STAGES.map((st, i) => {
            const items = by(st.key)
            const active = stage === st.key
            return (
              <li key={st.key} className="min-w-0">
                <button type="button" aria-pressed={active} onClick={() => onStage(active ? null : st.key)}
                  className={cx('group flex w-full flex-col items-center rounded-2xl pb-2 text-center transition', active ? 'bg-slate-50' : 'hover:bg-slate-50')}>
                  <span className={cx('grid h-10 min-w-10 place-items-center rounded-full px-2.5 text-base font-bold text-white ring-4 ring-surface transition-transform duration-300 group-hover:scale-110', active && 'scale-110')}
                    style={{ background: st.color }}>
                    {items.length}
                  </span>
                  <span className="mt-2 text-sm font-semibold text-ink">{st.name}</span>
                  <span className="text-xs text-ink-muted">{st.hint}</span>
                </button>
                <div className="mt-2 flex min-h-7 flex-wrap justify-center gap-1.5 px-1">
                  {items.slice(0, 18).map((p, j) => {
                    const size = 10 + Math.round(12 * Math.sqrt(p.votes / max))
                    return (
                      <button key={p.id} type="button" onClick={() => onOpen(p.id)} aria-label={`Open: ${p.title}, ${p.votes} votes`} title={p.title}
                        className="rounded-full opacity-90 ring-2 ring-surface transition hover:scale-125 hover:opacity-100 focus-visible:scale-125 motion-safe:animate-dot-in"
                        style={{ width: size, height: size, background: st.color, animationDelay: `${300 + i * 330 + j * 40}ms` }} />
                    )
                  })}
                </div>
                <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2">
                  {items.length === 0 && <li className="py-1 text-center text-xs text-ink-muted">Nothing yet</li>}
                  {items.slice(0, 4).map((p) => (
                    <li key={p.id}>
                      <button type="button" onClick={() => onOpen(p.id)} className="flex w-full items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] leading-snug hover:bg-slate-50 hover:text-primary">
                        <span className="line-clamp-2 min-w-0">{p.title}</span>
                        {p.status === 'done'
                          ? <small className="mt-px shrink-0 rounded-full bg-emerald-50 px-1.5 text-[11px] font-semibold tabular-nums text-emerald-700">{p.shippedIn || '✓'}</small>
                          : <small className="mt-px shrink-0 tabular-nums text-ink-muted" aria-label={`${p.votes} votes`}>▲ {p.votes}</small>}
                      </button>
                    </li>
                  ))}
                  {items.length > 4 && (
                    <li><button type="button" onClick={() => onStage(st.key)} className="w-full rounded-lg px-2 py-1 text-left text-xs font-semibold hover:bg-slate-50" style={{ color: st.color }}>
                      +{items.length - 4} more
                    </button></li>
                  )}
                </ul>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

/** The roadmap's shape while the board loads, so the page does not jump when it arrives. */
function PipelineSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading the roadmap" className={cx(CARD, 'p-5 sm:p-7')}>
      <Skel className="h-5 w-56 rounded-full" />
      <div className="relative mt-7">
        <Skel className="absolute left-[12.5%] right-[12.5%] top-[18px] hidden h-1 rounded-full sm:block" />
        <div className="relative grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4">
          {STAGES.map((st) => (
            <div key={st.key} className="flex flex-col items-center">
              <span className="grid h-10 w-10 place-items-center rounded-full opacity-25 ring-4 ring-surface" style={{ background: st.color }} />
              <span className="mt-2 text-sm font-semibold text-ink/40">{st.name}</span>
              <div className="mt-4 w-full space-y-2.5 px-2">{[90, 75, 85].map((w, i) => <Skel key={i} className="h-3 rounded-full" w={w} />)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading posts" className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-4 rounded-[22px] bg-surface p-5 ring-1 ring-outline/60">
          <Skel className="h-14 w-12 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2.5 pt-1"><Skel className="h-4 rounded-full" w={60} /><Skel className="h-3 rounded-full" w={90} /><Skel className="h-3 rounded-full" w={40} /></div>
        </div>
      ))}
    </div>
  )
}

/** The newest release and what it fixed, so a visitor sees at once that posts here turn into updates. */
function JustShipped({ posts, onOpen, onAll }: { posts: Post[]; onOpen: (id: string) => void; onAll: () => void }) {
  const done = posts.filter((p) => p.status === 'done' && /^\d+(\.\d+)+$/.test(p.shippedIn))
  if (done.length === 0) return null
  const latest = done.map((p) => p.shippedIn).sort(cmpVersion)[done.length - 1]
  const items = done.filter((p) => p.shippedIn === latest).sort((a, b) => b.votes - a.votes)
  const onAndroid = items.every((p) => p.platforms.includes('android'))
  return (
    <section aria-label={`Just shipped in ${latest}`} className={cx(CARD, 'relative overflow-hidden p-5 sm:p-6')}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-emerald-400/10 blur-2xl" />
      <div className="relative grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="flex items-center gap-4 sm:block">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-600 text-xl text-white shadow-[0_8px_20px_-8px_#059669] sm:mb-3" aria-hidden="true">✓</span>
          <div>
            <p className="text-sm font-medium text-emerald-700">Just shipped</p>
            <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-ink">{onAndroid ? 'Android ' : ''}{latest}</p>
            <p className="text-sm text-ink-muted">{items.length} {items.length === 1 ? 'fix' : 'fixes and features'}{onAndroid ? ', on Google Play now' : ''}</p>
          </div>
        </div>
        <ul className="grid min-w-0 gap-2 sm:grid-cols-2 sm:border-l sm:border-slate-100 sm:pl-6">
          {items.slice(0, 7).map((p, i) => (
            <li key={p.id} className="min-w-0 motion-safe:animate-dot-in" style={{ animationDelay: `${120 + i * 50}ms` }}>
              <button type="button" onClick={() => onOpen(p.id)}
                className="flex w-full min-w-0 items-center gap-2 rounded-xl bg-emerald-50/70 px-3 py-2 text-left text-[13px] text-emerald-950 ring-1 ring-emerald-100 transition hover:bg-emerald-100">
                <span aria-hidden="true" className="text-emerald-600">✓</span><span className="truncate">{p.title}</span>
              </button>
            </li>
          ))}
          {items.length > 7 && (
            <li><button type="button" onClick={onAll} className="w-full rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50">
              See all {items.length} in {latest}
            </button></li>
          )}
        </ul>
      </div>
    </section>
  )
}

const PLATFORM_COLOR: Record<string, string> = { android: '#22A55B', mac: '#64748B', windows: '#0EA5E9' }

/**
 * The whole board as a mosaic: one square per post, coloured by stage, shipped first. The squares
 * fill in one by one when the page opens and the ones being built breathe. Tapping one opens it.
 */
function Pulse({ posts, stats, onOpen }: { posts: Post[]; stats?: Board['stats']; onOpen: (id: string) => void }) {
  const done = useCountUp(stats?.done, 1100)
  const votes = useCountUp(stats ? posts.reduce((a, p) => a + p.votes, 0) : undefined)
  if (!stats) return (
    <div aria-busy="true" aria-label="Loading the numbers" className={cx(CARD, 'p-6')}>
      <Skel className="h-9 w-40 rounded-xl" />
      <div className="mt-5 flex flex-wrap gap-1.5">{Array.from({ length: 26 }, (_, i) => <Skel key={i} className="h-[22px] w-[22px] rounded-[7px]" />)}</div>
      <Skel className="mt-5 h-3 rounded-full" w={70} />
    </div>
  )
  const order = ['done', 'building', 'planned', 'open'] as const
  const cells = order.flatMap((k) => posts.filter((p) => p.status === k).sort((a, b) => b.votes - a.votes))
  const count = (k: Stage) => posts.filter((p) => p.status === k).length
  const perPlatform = (['android', 'mac', 'windows'] as Platform[]).map((pl) => [pl, posts.filter((p) => p.platforms.includes(pl)).length] as const)
  return (
    <div className={cx(CARD, 'relative overflow-hidden p-5 sm:p-6')}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-emerald-400/10 blur-2xl" />
      <div className="relative flex items-end justify-between gap-4">
        <p className="leading-none">
          <span className="font-display text-[44px] font-bold tabular-nums tracking-tight text-emerald-700">{done}</span>
          <span className="ml-2 text-sm font-medium text-ink-muted">of {stats.posts} posts shipped</span>
        </p>
        <p className="shrink-0 pb-1 text-right text-sm text-ink-muted"><b className="font-display text-lg tabular-nums text-ink">{votes}</b> votes</p>
      </div>
      <ul aria-label="Every post, one square each" className="relative mt-4 flex flex-wrap gap-1.5">
        {cells.map((p, i) => {
          const st = STAGES.find((x) => x.key === p.status)!
          return (
            <li key={p.id} className="motion-safe:animate-dot-in" style={{ animationDelay: `${150 + i * 35}ms` }}>
              <button type="button" onClick={() => onOpen(p.id)} title={p.title} aria-label={`${st.name}: ${p.title}`}
                className={cx('grid h-[22px] w-[22px] place-items-center rounded-[7px] text-[11px] font-bold leading-none text-white transition hover:-translate-y-0.5 hover:scale-125 focus-visible:scale-125',
                  p.status === 'building' && 'motion-safe:animate-pulse')}
                style={{ background: st.color }}>
                {p.status === 'done' && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <ul className="relative mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-ink-muted">
        {[...order].map((k) => {
          const st = STAGES.find((x) => x.key === k)!
          return (
            <li key={k} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px]" style={{ background: st.color }} />
              {st.name} <b className="tabular-nums text-ink">{count(k)}</b>
            </li>
          )
        })}
      </ul>
      <div className="relative mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
        {perPlatform.map(([pl, n]) => (
          <span key={pl} className="flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs text-ink-muted ring-1 ring-slate-100">
            <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: PLATFORM_COLOR[pl] }} />
            {PLATFORM_NAMES[pl]} <b className="tabular-nums text-ink">{n}</b>
          </span>
        ))}
      </div>
    </div>
  )
}

export function Feedback({ client = liveClient }: { client?: FeedbackClient }) {
  usePageMeta('/feedback')
  // The last copy this browser saw paints at once; the live one replaces it a moment later.
  const [board, setBoard] = useState<Board | null>(() => (client === liveClient ? cachedBoard() : null))
  const [loadErr, setLoadErr] = useState<string | null>(null)
  const [user, setUser] = useState<BoardUser | null | undefined>(undefined)
  const [tab, setTab] = useState<Tab>('live')
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const [sort, setSort] = useState<Sort>('top')
  const [stage, setStage] = useState<Exclude<Stage, 'done'> | 'all'>('all')
  const [device, setDevice] = useState<Platform | 'all'>('all')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [voted, setVoted] = useState<Set<string>>(new Set())

  useEffect(() => client.watchUser(setUser), [client])
  // The public board is asked for at once, without waiting for Google sign in to load.
  useEffect(() => {
    let off = false
    client.call<Board>({ op: 'board' }, null)
      .then((b) => {
        if (off) return
        if (client === liveClient) saveBoard(b)
        setBoard((prev) => (prev?.mine ? { ...b, mine: prev.mine } : b))
        setLoadErr(null)
      })
      .catch((e) => { if (!off) setLoadErr(String((e as Error).message)) })
    return () => { off = true }
  }, [client])
  // Signed in: the same board plus own waiting posts and votes.
  useEffect(() => {
    if (!user) return
    let off = false
    client.call<Board>({ op: 'board' }, user)
      .then((b) => {
        if (off) return
        setBoard(b)
        setVoted(new Set(b.mine?.votes ?? []))
      })
      .catch(() => undefined)
    return () => { off = true }
  }, [client, user])

  const allPosts = useMemo(() => (board ? [...(board.mine?.posts ?? []), ...board.posts] : []), [board])
  const clearFilters = () => {
    setKind('all')
    setStage('all')
    setDevice('all')
    setQuery('')
  }

  // A shared link (#post-<id>) opens that post once the board has loaded.
  useEffect(() => {
    if (!board) return
    const m = /^#post-([A-Za-z0-9]+)$/.exec(window.location.hash)
    if (m) open(m[1])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board !== null])

  const open = (id: string) => {
    setOpenId(id)
    const target = allPosts.find((p) => p.id === id)
    if (target) setTab(tabOf(target))
    clearFilters()
    setTimeout(() => document.getElementById(`post-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0)
  }

  const signIn = async () => {
    await client.signIn()
  }

  const allComments = useMemo(() => (board ? [...board.comments, ...(board.mine?.comments ?? [])] : []), [board])

  /** Whether a post passes every filter; [skip] leaves one out, so its own chips can count their options. */
  const matches = (p: Post, skip?: 'kind' | 'stage') => {
    const q = query.trim().toLowerCase()
    return tabOf(p) === tab
      && (skip === 'kind' || kind === 'all' || p.kind === kind)
      && (skip === 'stage' || stage === 'all' || p.status === stage)
      && (device === 'all' || p.platforms.includes(device))
      && (!q || `${p.title} ${p.body}`.toLowerCase().includes(q))
  }
  const shown = allPosts.filter((p) => matches(p)).sort((a, b) => {
    const mineFirst = Number(b.status === 'pending') - Number(a.status === 'pending')
    if (mineFirst) return mineFirst
    const newest = (b.createdAt ?? 0) - (a.createdAt ?? 0)
    return sort === 'top' ? b.votes - a.votes || newest : newest
  })
  const kindPosts = allPosts.filter((p) => matches(p, 'kind'))
  const stagePosts = allPosts.filter((p) => matches(p, 'stage'))
  const filtered = kind !== 'all' || stage !== 'all' || device !== 'all' || query !== ''

  const pickTab = (t: Tab) => {
    setTab(t)
    setStage('all')
  }
  const pickStage = (st: Stage | null) => {
    clearFilters()
    setTab(st === 'done' ? 'closed' : 'live')
    if (!st) return
    if (st !== 'done') setStage(st)
    setTimeout(() => document.getElementById('board-list')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }), 0)
  }

  const own = useMemo(() => new Set(board?.mine?.own ?? []), [board])

  const remove = async (type: 'post' | 'comment', id: string) => {
    if (!user) throw new Error('Sign in with Google first.')
    await client.call({ op: 'delete', type, id }, user)
    setBoard((b) => {
      if (!b) return b
      const keep = <T extends { id: string }>(xs: T[]) => xs.filter((x) => x.id !== id)
      const removed = type === 'comment' ? [...b.comments, ...(b.mine?.comments ?? [])].find((c) => c.id === id) : undefined
      const posts = type === 'post' ? keep(b.posts)
        : b.posts.map((p) => (removed && p.id === removed.postId && removed.status === 'approved' ? { ...p, comments: Math.max(0, p.comments - 1) } : p))
      const mine = b.mine && { ...b.mine, posts: keep(b.mine.posts), comments: keep(b.mine.comments), own: b.mine.own.filter((x) => x !== id) }
      return { ...b, posts, comments: keep(b.comments), mine }
    })
  }

  const vote = async (post: Post) => {
    if (!user) {
      await signIn().catch(() => undefined)
      return
    }
    const was = voted.has(post.id)
    // Optimistic: the count moves at once and is corrected by the server's answer.
    const bump = (n: number, v: Set<string>) => {
      setVoted(v)
      setBoard((b) => b && { ...b, posts: b.posts.map((p) => (p.id === post.id ? { ...p, votes: n } : p)) })
    }
    const next = new Set(voted)
    if (was) next.delete(post.id)
    else next.add(post.id)
    bump(post.votes + (was ? -1 : 1), next)
    try {
      const r = await client.call<{ votes: number; voted: boolean }>({ op: 'vote', postId: post.id }, user)
      const fixed = new Set(next)
      if (r.voted) fixed.add(post.id)
      else fixed.delete(post.id)
      bump(r.votes, fixed)
    } catch {
      bump(post.votes, voted)
    }
  }

  const comment = async (post: Post, body: string, parentId: string | null, anonymous: boolean) => {
    if (!user) throw new Error('Sign in with Google first.')
    const r = await client.call<{ comment: Comment }>({ op: 'comment', postId: post.id, body, parentId, anonymous }, user)
    setBoard((b) => b && { ...b, mine: { posts: b.mine?.posts ?? [], votes: b.mine?.votes ?? [], comments: [...(b.mine?.comments ?? []), r.comment], own: [...(b.mine?.own ?? []), r.comment.id] } })
  }

  const post = async (p: { kind: Kind; title: string; body: string; platforms: Platform[]; version: string; anonymous: boolean }) => {
    // Right after the sign in popup the user state may not have arrived yet; ask the client again.
    const u = user ?? (await new Promise<BoardUser | null>((resolve) => {
      const stop = client.watchUser((x) => { if (x) { resolve(x); setTimeout(() => stop(), 0) } })
      setTimeout(() => resolve(null), 10000)
    }))
    if (!u) throw new Error('Sign in did not finish. Try again.')
    const r = await client.call<{ post: Post }>({ op: 'post', ...p }, u)
    setBoard((b) => b && { ...b, mine: { posts: [r.post, ...(b.mine?.posts ?? [])], comments: b.mine?.comments ?? [], votes: b.mine?.votes ?? [], own: [...(b.mine?.own ?? []), r.post.id] } })
  }

  const stats = board?.stats

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-16">
      <section className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end">
        <div>
          <h1 className="font-display text-4xl font-bold leading-[1.03] tracking-tight text-ink sm:text-5xl">
            Found a gap? Tell us.<br />We fix it in the open.
          </h1>
          <p className="mt-4 max-w-md text-lg text-ink-muted">
            Report a bug, ask for a feature, or vote for what others already said. Every approved post becomes a public GitHub
            issue, and you see here when it ships.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href="#new-post" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_var(--color-primary)] transition hover:-translate-y-0.5">Write a post</a>
            <a href="#board-list" className="rounded-full bg-surface px-5 py-2.5 text-sm font-semibold text-ink ring-1 ring-outline transition hover:bg-slate-50">Vote on posts</a>
          </div>
        </div>
        <Pulse posts={board?.posts ?? []} stats={stats} onOpen={open} />
      </section>

      {board && <div className="mt-8"><JustShipped posts={board.posts} onOpen={open} onAll={() => pickStage('done')} /></div>}
      <div className="mt-6">{board ? <Pipeline posts={board.posts} stage={tab === 'closed' ? 'done' : stage === 'all' ? null : stage} onStage={pickStage} onOpen={open} /> : !loadErr && <PipelineSkeleton />}</div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_330px]">
        <div id="board-list" className="min-w-0 scroll-mt-24">
          <div className="mb-3.5 space-y-3">
            <div role="group" aria-label="Show" className="grid grid-cols-2 gap-2">
              {([['live', 'Not shipped yet'], ['closed', 'Shipped (closed)']] as const).map(([t, text]) => (
                <button key={t} type="button" aria-pressed={tab === t} onClick={() => pickTab(t)}
                  className={cx('flex items-center gap-2 rounded-2xl px-3 py-3 text-left text-sm font-semibold ring-1 sm:px-4', tab === t ? 'bg-primary-bg text-primary ring-primary/40' : 'bg-surface text-ink ring-outline hover:bg-slate-50')}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hidden shrink-0 sm:block">
                    <path d={t === 'live' ? 'M12 3a9 9 0 1 0 9 9M12 7v5l3 2M16 4.1l.01 0M19.9 8l.01 0' : 'M3 4h18v4H3zM5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4'} />
                  </svg>
                  <span>{text}</span> <span className="tabular-nums">{allPosts.filter((p) => tabOf(p) === t).length}</span>
                </button>
              ))}
            </div>
            <Chips label="Type" value={kind} onChange={setKind} options={([['all', 'All'], ['idea', 'Ideas'], ['bug', 'Bugs']] as const)
              .map(([value, text]) => ({ value, text, count: kindPosts.filter((p) => value === 'all' || p.kind === value).length }))} />
            {tab === 'live' && (
              <Chips label="Stage" value={stage} onChange={setStage} options={([['all', 'All'], ['open', 'Asked'], ['planned', 'Planned'], ['building', 'Building']] as const)
                .map(([value, text]) => ({ value, text, count: stagePosts.filter((p) => value === 'all' || p.status === value).length }))} />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <label className="w-full sm:w-auto sm:min-w-[160px] sm:flex-1">
                <span className="sr-only">Search posts</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search posts"
                  className="w-full rounded-xl bg-surface px-3.5 py-2 text-sm ring-1 ring-outline outline-none focus:ring-2 focus:ring-primary/40" />
              </label>
              <label>
                <span className="sr-only">Device</span>
                <select value={device} onChange={(e) => setDevice(e.target.value as Platform | 'all')}
                  className="rounded-xl bg-surface px-3 py-2 text-sm ring-1 ring-outline outline-none focus:ring-2 focus:ring-primary/40">
                  <option value="all">All devices</option>
                  {PLATFORMS.map((p) => <option key={p} value={p}>{PLATFORM_NAMES[p]}</option>)}
                </select>
              </label>
              <label>
                <span className="sr-only">Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}
                  className="rounded-xl bg-surface px-3 py-2 text-sm ring-1 ring-outline outline-none focus:ring-2 focus:ring-primary/40">
                  <option value="top">Most votes</option>
                  <option value="new">Newest</option>
                </select>
              </label>
            </div>
            {board && (
              <p className="flex min-h-6 items-center gap-2 text-[13px] text-ink-muted">
                <span aria-live="polite" aria-atomic="true">{shown.length} {shown.length === 1 ? 'post' : 'posts'}</span>
                {filtered && <button type="button" onClick={clearFilters} className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-ink hover:bg-slate-300/70">Clear filters</button>}
              </p>
            )}
          </div>
          {loadErr && !board && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Could not load the board: {loadErr}</p>}
          {!board && !loadErr && <><span className="sr-only">Loading the board…</span><ListSkeleton /></>}
          {board && shown.length === 0 && (
            <p className="rounded-[22px] bg-surface p-8 text-center text-ink-muted">
              {filtered ? 'No posts match these filters.' : allPosts.length === 0 ? 'No posts yet. Be the first.' : 'Nothing here right now.'}
            </p>
          )}
          <div className="space-y-3">
            {shown.map((p) => (
              <PostCard key={p.id} post={p} voted={voted.has(p.id)} open={openId === p.id} user={user}
                comments={allComments.filter((c) => c.postId === p.id).sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))}
                onToggle={() => setOpenId(openId === p.id ? null : p.id)}
                onVote={() => void vote(p)}
                onSignIn={() => void signIn().catch(() => undefined)}
                onComment={(body, parentId, anonymous) => comment(p, body, parentId, anonymous)}
                own={own} onRemove={remove} />
            ))}
          </div>
        </div>
        <aside id="new-post" className="scroll-mt-24 lg:sticky lg:top-24">
          <Composer posts={board?.posts ?? []} user={user} onSignIn={signIn} onPost={post} onOpen={open} />
          <p className="mt-3 px-2 text-xs text-ink-muted">
            Prefer GitHub? Browse the{' '}
            <a className="font-semibold text-primary hover:underline" href="https://github.com/khaleel-git/blockerflow.net/issues" target="_blank" rel="noopener noreferrer">issues</a>.
            For something private, write to <a className="font-semibold text-primary hover:underline" href="mailto:support@blockerflow.net">support@blockerflow.net</a>.
          </p>
        </aside>
      </div>
      <a href="#new-post" className="fixed bottom-5 right-5 z-30 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_var(--color-primary)] lg:hidden">
        + New post
      </a>
    </div>
  )
}
