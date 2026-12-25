import { useCallback, useEffect, useState, type ButtonHTMLAttributes } from 'react'
import type { DashboardUser } from '../lib/dashboard/firebase'
import { PLATFORM_NAMES, safeIssueUrl, statusLabel, type Comment, type Post } from '../lib/feedback/api'

/**
 * Moderation of the public feedback board (/feedback). Nothing users write is public until it is
 * approved here; approving a post opens its GitHub issue. The server checks the admin on every call.
 */

type Ai = { verdict: string; reason: string; kind: string; duplicateOf: string } | null
export type AdminPost = Post & { email: string; uid: string; ai: Ai; githubPending: boolean; mergedInto: string }
export type AdminComment = Comment & { email: string; uid: string; ai: Ai; postTitle: string }
/** Something a stranger wrote directly on GitHub that the check did not like. It is already public there. */
export interface GithubFlag { id: string; isIssue: boolean; login: string; issueNumber: number; url: string; body: string; ai: NonNullable<Ai>; createdAt: number }
export interface Queue { posts: AdminPost[]; comments: AdminComment[]; all: AdminPost[]; github?: GithubFlag[] }
export type FeedbackCall = <T>(user: DashboardUser, body: Record<string, unknown>) => Promise<T>

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
const STATUSES = ['open', 'planned', 'building', 'done', 'declined', 'rejected'] as const

function Btn({ tone = 'solid', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'solid' | 'outline' | 'danger' }) {
  const look = {
    solid: 'bg-primary text-white hover:opacity-90',
    outline: 'border border-outline bg-surface text-ink hover:bg-primary-bg',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }[tone]
  return <button type="button" {...p} className={cx('rounded-full px-3.5 py-1.5 text-sm font-semibold disabled:opacity-40', look, className)} />
}

function Verdict({ ai }: { ai: Ai }) {
  if (!ai) return <p className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-ink-muted">Gemini check running…</p>
  const good = ai.verdict === 'ok'
  return (
    <p className={cx('rounded-xl px-3 py-2 text-xs leading-snug', good ? 'bg-emerald-50 text-emerald-800' : ai.verdict === 'unsure' ? 'bg-amber-50 text-amber-800' : 'bg-rose-50 text-rose-800')}>
      <b>Gemini: {ai.verdict.replace('_', ' ')}.</b> {ai.reason}
      {ai.duplicateOf && <> Looks like a duplicate.</>}
    </p>
  )
}

export function BoardTab({ call, user }: { call: FeedbackCall; user: DashboardUser }) {
  const [q, setQ] = useState<Queue | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const load = useCallback(() => call<Queue>(user, { op: 'queue' }).then(setQ).catch((e) => setErr(String(e.message))), [call, user])
  useEffect(() => { void load() }, [load])

  const run = async (key: string, body: Record<string, unknown>, done?: (r: unknown) => void) => {
    setBusy(key)
    setErr(null)
    try {
      const r = await call(user, body)
      done?.(r)
      await load()
    } catch (e) {
      setErr(String((e as Error).message))
    } finally {
      setBusy(null)
    }
  }

  if (!q) return err ? <p role="alert" className="mt-4 text-red-700">{err}</p> : <p className="mt-6 text-ink-muted">Loading the board…</p>
  const titleOf = (id: string) => q.all.find((p) => p.id === id)?.title ?? id

  return (
    <div className="mt-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          {q.posts.length} posts and {q.comments.length} comments waiting. Approving a post opens a GitHub issue; closing the issue marks it done here.
        </p>
        <Btn tone="outline" disabled={busy === 'sync'} onClick={() => run('sync', { op: 'sync' }, (r) => {
          const s = r as { updated: number; replies: number }
          setNote(`Synced: ${s.updated} status changes, ${s.replies} new replies from GitHub.`)
        })}>Sync with GitHub now</Btn>
      </div>
      {note && <p className="rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{note}</p>}
      {err && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}

      {!!q.github?.length && (
        <section aria-label="Flagged on GitHub" className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-600"><path d="M12 9v4m0 4h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
            Flagged on GitHub
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs text-rose-800">{q.github.length}</span>
          </h2>
          {q.github.map((g) => <FlaggedOnGithub key={g.id} g={g} busy={busy} run={run} />)}
        </section>
      )}

      <section aria-label="Waiting for review" className="space-y-3">
        <h2 className="text-lg font-semibold">Waiting for review</h2>
        {q.posts.length + q.comments.length === 0 && <p className="rounded-3xl bg-surface p-6 text-center text-ink-muted">Nothing to review.</p>}
        {q.posts.map((p) => <PendingPost key={p.id} p={p} busy={busy} run={run} titleOf={titleOf} all={q.all} />)}
        {q.comments.map((c) => (
          <article key={c.id} aria-label={`Comment by ${c.author}`} className="grid gap-4 rounded-3xl bg-surface p-5 lg:grid-cols-[1fr_240px_auto]">
            <div className="min-w-0">
              <p className="text-xs text-ink-muted">Comment on <b className="text-ink">{c.postTitle}</b> · {c.author} · {c.email}</p>
              <p className="mt-1 whitespace-pre-line break-words text-sm">{c.body}</p>
            </div>
            <Verdict ai={c.ai} />
            <div className="flex flex-wrap items-start gap-1.5">
              <Btn disabled={!!busy} onClick={() => run(c.id, { op: 'approve', type: 'comment', id: c.id })}>Approve</Btn>
              <Btn tone="outline" disabled={!!busy} onClick={() => run(c.id, { op: 'reject', type: 'comment', id: c.id })}>Reject</Btn>
              <Btn tone="danger" disabled={!!busy} onClick={() => window.confirm(`Block ${c.email} from the board?`) && run(c.id, { op: 'block', uid: c.uid })}>Block user</Btn>
            </div>
          </article>
        ))}
      </section>

      <section aria-label="All posts" className="space-y-3">
        <h2 className="text-lg font-semibold">All posts</h2>
        {q.all.map((p) => <PublishedPost key={p.id} p={p} busy={busy} run={run} />)}
      </section>
    </div>
  )
}

type Run = (key: string, body: Record<string, unknown>, done?: (r: unknown) => void) => Promise<void>

const PROJECT_URL = /^https:\/\/github\.com\/khaleel-git\/blockerflow\.net\/(issues|pull)\/\d+(#[\w-]+)?$/

function FlaggedOnGithub({ g, busy, run }: { g: GithubFlag; busy: string | null; run: Run }) {
  const what = g.isIssue ? 'issue' : 'comment'
  const verdict = g.ai.verdict.replace('_', ' ')
  return (
    <article aria-label={`GitHub ${what} by ${g.login}`} className="rounded-3xl bg-surface p-5 ring-1 ring-rose-200">
      <p className="text-xs text-ink-muted">
        {g.isIssue ? `New issue #${g.issueNumber}` : `Comment on issue #${g.issueNumber}`} · {g.login} · {new Date(g.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · already public
      </p>
      <p className={cx('mt-2 rounded-xl px-3 py-2 text-sm', g.ai.verdict === 'unsure' ? 'bg-amber-50 text-amber-800' : 'bg-rose-50 text-rose-800')}>
        <b>{verdict[0].toUpperCase() + verdict.slice(1)}.</b> {g.ai.reason}
      </p>
      <p className="mt-3 whitespace-pre-line break-words text-sm">{g.body}</p>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {!g.isIssue && (
          <Btn tone="danger" disabled={!!busy} onClick={() => window.confirm(`Delete this comment by ${g.login} on GitHub? This cannot be undone.`) && run(g.id, { op: 'githubDelete', type: 'comment', id: g.id })}>Delete on GitHub</Btn>
        )}
        <Btn tone="outline" disabled={!!busy} onClick={() => run(g.id, { op: 'githubAllow', type: 'comment', id: g.id })}>It's fine</Btn>
        {PROJECT_URL.test(g.url) && (
          <a href={g.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-outline bg-surface px-3.5 py-1.5 text-sm font-semibold text-ink hover:bg-primary-bg">Open on GitHub</a>
        )}
      </div>
    </article>
  )
}

function PendingPost({ p, busy, run, titleOf, all }: { p: AdminPost; busy: string | null; run: Run; titleOf: (id: string) => string; all: AdminPost[] }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(p.title)
  const [body, setBody] = useState(p.body)
  const [into, setInto] = useState(p.ai?.duplicateOf ?? '')
  return (
    <article aria-label={`Post ${p.title}`} className="grid gap-4 rounded-3xl bg-surface p-5 lg:grid-cols-[1fr_240px_auto]">
      <div className="min-w-0">
        <p className="text-xs text-ink-muted">
          <span className={cx('mr-1.5 rounded-full px-2 py-0.5 font-semibold', p.kind === 'bug' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700')}>{p.kind === 'bug' ? 'Bug' : 'Idea'}</span>
          {p.platforms.map((x) => PLATFORM_NAMES[x]).join(', ')}{p.version && ` · ${p.version}`} · {p.author} · {p.email}
        </p>
        {editing ? (
          <div className="mt-2 space-y-2">
            <input aria-label="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl bg-slate-100 px-3 py-2 text-sm" />
            <textarea aria-label="Text" value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="w-full rounded-xl bg-slate-100 px-3 py-2 text-sm" />
            <Btn disabled={!!busy} onClick={() => run(p.id, { op: 'edit', id: p.id, fields: { title, body } }, () => setEditing(false))}>Save</Btn>
          </div>
        ) : (
          <>
            <h3 className="mt-1 break-words font-semibold">{p.title}</h3>
            <p className="mt-0.5 whitespace-pre-line break-words text-sm text-slate-700">{p.body}</p>
          </>
        )}
        {p.ai?.duplicateOf && <p className="mt-2 text-xs text-primary">Possible duplicate of: {titleOf(p.ai.duplicateOf)}</p>}
      </div>
      <Verdict ai={p.ai} />
      <div className="flex max-w-xs flex-wrap items-start gap-1.5">
        <Btn disabled={!!busy} onClick={() => run(p.id, { op: 'approve', type: 'post', id: p.id })}>Approve + GitHub issue</Btn>
        <Btn tone="outline" disabled={!!busy} onClick={() => setEditing(!editing)}>Edit</Btn>
        <Btn tone="outline" disabled={!!busy} onClick={() => run(p.id, { op: 'reject', type: 'post', id: p.id })}>Reject</Btn>
        <Btn tone="danger" disabled={!!busy} onClick={() => window.confirm(`Block ${p.email} from the board?`) && run(p.id, { op: 'block', uid: p.uid })}>Block user</Btn>
        <div className="flex w-full gap-1.5">
          <select aria-label="Merge into" value={into} onChange={(e) => setInto(e.target.value)} className="min-w-0 flex-1 rounded-full border border-outline bg-surface px-2 text-xs">
            <option value="">Merge into…</option>
            {all.filter((x) => x.status !== 'merged' && x.status !== 'rejected').map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
          </select>
          <Btn tone="outline" disabled={!!busy || !into} onClick={() => run(p.id, { op: 'merge', id: p.id, into })}>Merge</Btn>
        </div>
      </div>
    </article>
  )
}

function PublishedPost({ p, busy, run }: { p: AdminPost; busy: string | null; run: Run }) {
  const [status, setStatus] = useState(p.status)
  const [shippedIn, setShippedIn] = useState(p.shippedIn)
  const [reply, setReply] = useState('')
  return (
    <article aria-label={`Published ${p.title}`} className="rounded-3xl bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-ink-muted">
            {p.kind === 'bug' ? 'Bug' : 'Idea'} · ▲ {p.votes} · 💬 {p.comments} · {p.author} · {p.email}
            {p.issue && safeIssueUrl(p.issue.url) && <> · <a className="font-semibold text-primary" href={safeIssueUrl(p.issue.url)!} target="_blank" rel="noopener noreferrer">#{p.issue.number}</a></>}
            {p.githubPending && <span className="ml-1 font-semibold text-amber-700">· GitHub issue not opened yet (next sync retries)</span>}
            {p.mergedInto && <span className="ml-1">· merged</span>}
          </p>
          <h3 className="mt-0.5 break-words font-semibold">{p.title}</h3>
          <p className="text-xs text-ink-muted">{statusLabel(p)}</p>
        </div>
        {p.status !== 'merged' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <select aria-label={`Status of ${p.title}`} value={status} onChange={(e) => setStatus(e.target.value as Post['status'])}
              className="rounded-full border border-outline bg-surface px-3 py-1.5 text-sm">
              {STATUSES.map((s) => <option key={s} value={s}>{statusLabel({ kind: p.kind, status: s, shippedIn: '' })}</option>)}
            </select>
            {status === 'done' && <input aria-label="Shipped in" placeholder="Version, e.g. 1.0.37" value={shippedIn} onChange={(e) => setShippedIn(e.target.value)}
              className="w-36 rounded-full border border-outline px-3 py-1.5 text-sm" />}
            <Btn disabled={!!busy || (status === p.status && shippedIn === p.shippedIn)} onClick={() => run(p.id, { op: 'status', id: p.id, status, shippedIn })}>Save</Btn>
          </div>
        )}
      </div>
      {p.status !== 'merged' && p.status !== 'rejected' && (
        <div className="mt-3 flex gap-2">
          <input aria-label={`Reply to ${p.title}`} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply as Blockerflow (public, also on GitHub)"
            className="min-w-0 flex-1 rounded-xl bg-slate-100 px-3 py-2 text-sm" />
          <Btn disabled={!!busy || !reply.trim()} onClick={() => run(p.id, { op: 'reply', postId: p.id, body: reply }, () => setReply(''))}>Reply</Btn>
        </div>
      )}
    </article>
  )
}
