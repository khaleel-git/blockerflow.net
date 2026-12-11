/**
 * The feedback board's server calls (feedbackApi Cloud Function). Reading the board needs no
 * sign in and no Firebase SDK; posting, voting and commenting load the same Google sign in as the
 * dashboard on demand, so visitors who only read never download it.
 */

export type Kind = 'bug' | 'idea'
export type Platform = 'android' | 'mac' | 'windows' | 'iphone'
export type Status = 'pending' | 'open' | 'planned' | 'building' | 'done' | 'declined' | 'rejected' | 'merged' | 'deleted'

export interface Post {
  id: string
  kind: Kind
  title: string
  body: string
  platforms: Platform[]
  version: string
  author: string
  status: Status
  votes: number
  comments: number
  createdAt: number | null
  shippedIn: string
  issue: { number: number; url: string } | null
}

export interface Comment {
  id: string
  postId: string
  parentId: string | null
  author: string
  body: string
  team: boolean
  source: 'board' | 'github'
  createdAt: number | null
  status: string
}

export interface Board {
  posts: Post[]
  comments: Comment[]
  stats: { posts: number; done: number; bugs: number; ideas: number }
  /** Signed in only: own waiting items, own votes, and ids of everything the caller wrote (deletable). */
  mine?: { posts: Post[]; comments: Comment[]; votes: string[]; own: string[] }
}

export interface BoardUser {
  uid: string
  displayName: string | null
  getIdToken: () => Promise<string>
}

/** What the page needs from the outside world; tests pass a fake. */
export interface FeedbackClient {
  call: <T>(body: Record<string, unknown>, user?: BoardUser | null) => Promise<T>
  watchUser: (cb: (u: BoardUser | null) => void) => () => void
  signIn: () => Promise<void>
}

const env = import.meta.env
export const FEEDBACK_URL = (env.VITE_FUNCTIONS_BASE_URL ?? 'https://us-central1-blockerflow-34d42.cloudfunctions.net/') + 'feedbackApi'

export async function callFeedback<T>(body: Record<string, unknown>, user?: BoardUser | null): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`
  const res = await fetch(FEEDBACK_URL, { method: 'POST', headers, body: JSON.stringify(body) })
  const json = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`)
  return json
}

const auth = () => import('../dashboard/firebase')

/** Sign in is only loaded once something asks for the user. */
export const liveClient: FeedbackClient = {
  call: callFeedback,
  watchUser: (cb) => {
    let stop: (() => void) | null = null
    let cancelled = false
    auth().then((m) => { if (!cancelled) stop = m.watchUser(cb) }).catch(() => cb(null))
    return () => { cancelled = true; stop?.() }
  },
  signIn: () => auth().then((m) => m.signIn()),
}

const STOP = new Set('a an and the to of in on for is it my i me with not when app blockerflow please add can be does do at or this that'.split(' '))
const words = (s: string) => new Set(s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !STOP.has(w)))

/** Posts whose titles share most words with [title]: "already reported?" while someone types. */
export function similarPosts(title: string, posts: Post[], max = 3): Post[] {
  const a = words(title)
  if (a.size < 2) return []
  return posts
    .map((p) => {
      const b = words(p.title)
      let common = 0
      for (const w of a) if (b.has(w)) common++
      return { p, score: common / Math.min(a.size, Math.max(b.size, 1)) }
    })
    .filter((x) => x.score >= 0.5)
    .sort((x, y) => y.score - x.score || y.p.votes - x.p.votes)
    .slice(0, max)
    .map((x) => x.p)
}

export const PLATFORM_NAMES: Record<Platform, string> = { android: 'Android', mac: 'Mac', windows: 'Windows', iphone: 'iPhone' }

export function statusLabel(p: Pick<Post, 'kind' | 'status' | 'shippedIn'>): string {
  switch (p.status) {
    case 'planned': return 'Planned'
    case 'building': return p.kind === 'bug' ? 'Fixing' : 'Building'
    case 'done': return `${p.kind === 'bug' ? 'Fixed' : 'Shipped'}${p.shippedIn ? ` in ${p.shippedIn}` : ''}`
    case 'declined': return 'Not planned'
    case 'pending': return 'Waiting for review'
    case 'rejected': return 'Not published'
    case 'deleted': return 'Deleted'
    default: return 'Open'
  }
}

/** Only links to this project's own GitHub issues are shown as links. */
export const safeIssueUrl = (url: string | undefined) => (url && url.startsWith('https://github.com/khaleel-git/blockerflow.net/issues/') ? url : null)
