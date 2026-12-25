import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Feedback, ago, cmpVersion } from './Feedback'
import { BoardTab, type Queue } from './AdminBoard'
import { similarPosts, statusLabel, type Board, type BoardUser, type FeedbackClient, type Post } from '../lib/feedback/api'
import { getRouteMeta } from '../seo/routes'

const post = (p: Partial<Post>): Post => ({
  id: 'p1aaaaaaaaaa', kind: 'idea', title: 'Blockerflow for iPhone', body: 'Please', platforms: ['iphone'], version: '',
  author: 'Ayesha R.', status: 'open', votes: 5, comments: 0, createdAt: Date.now() - 86_400_000, shippedIn: '', issue: null, ...p,
})

const board: Board = {
  posts: [
    post({ id: 'iphoneaaaaaa', votes: 87, status: 'planned', issue: { number: 14, url: 'https://github.com/khaleel-git/blockerflow.net/issues/14' }, comments: 1 }),
    post({ id: 'servicebbbbb', kind: 'bug', title: 'Accessibility service turns off overnight', body: 'Every morning it is off.', platforms: ['android'], votes: 23, status: 'building' }),
    post({ id: 'upicccccccccc', title: 'Pause for a UPI payment', status: 'done', shippedIn: '1.0.36', votes: 9 }),
  ],
  comments: [{ id: 'c1aaaaaaaaaa', postId: 'iphoneaaaaaa', parentId: null, author: 'Khaleel', body: 'On the roadmap.', team: true, source: 'board', createdAt: Date.now(), status: 'approved' }],
  stats: { posts: 3, done: 1, bugs: 1, ideas: 2 },
}

const user: BoardUser = { uid: 'u1', displayName: 'Test User', getIdToken: async () => 'tok' }

function fake(signedIn: boolean, reply: (b: Record<string, unknown>) => unknown = () => ({})) {
  const call = vi.fn(async (b: Record<string, unknown>) => {
    if (b.op === 'board') return structuredClone({ ...board, ...(signedIn ? { mine: { posts: [], comments: [], votes: ['servicebbbbb'], own: ['servicebbbbb', 'c1aaaaaaaaaa'] } } : {}) })
    const r = reply(b)
    if (r instanceof Error) throw r
    return r
  })
  const client: FeedbackClient = {
    call: call as unknown as FeedbackClient['call'],
    watchUser: (cb) => { cb(signedIn ? user : null); return () => {} },
    signIn: vi.fn(async () => {}),
  }
  return { client, call }
}

// jsdom has no scrolling.
Element.prototype.scrollIntoView = vi.fn()

const renderPage = (client: FeedbackClient) => render(<MemoryRouter><Feedback client={client} /></MemoryRouter>)

describe('Feedback page', () => {
  it('reads the board signed out and shows posts, roadmap and stats', async () => {
    const { client, call } = fake(false)
    renderPage(client)
    expect(await screen.findByRole('article', { name: 'Accessibility service turns off overnight' })).toBeInTheDocument()
    expect(call).toHaveBeenCalledWith({ op: 'board' }, null)
    const road = screen.getByRole('region', { name: 'Roadmap' })
    expect(within(road).getByText('Blockerflow for iPhone')).toBeInTheDocument()
    expect(within(road).getByText('1.0.36')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '#14' })).toHaveAttribute('href', 'https://github.com/khaleel-git/blockerflow.net/issues/14')
    expect(screen.getByText('Fixing')).toBeInTheDocument()
  })

  it('sorts by votes and filters bugs', async () => {
    const { client } = fake(false)
    renderPage(client)
    await screen.findAllByRole('article')
    expect(screen.getAllByRole('article')[0]).toHaveAccessibleName('Blockerflow for iPhone')
    fireEvent.click(within(screen.getByRole('group', { name: 'Type' })).getByRole('button', { name: /^Bugs/ }))
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })

  it('asks to sign in instead of voting when signed out', async () => {
    const { client, call } = fake(false)
    renderPage(client)
    fireEvent.click(await screen.findByRole('button', { name: /I want this, 87 votes/ }))
    await waitFor(() => expect(client.signIn).toHaveBeenCalled())
    expect(call).not.toHaveBeenCalledWith(expect.objectContaining({ op: 'vote' }), expect.anything())
  })

  it('votes signed in and keeps the server count', async () => {
    const { client, call } = fake(true, (b) => (b.op === 'vote' ? { votes: 88, voted: true } : {}))
    renderPage(client)
    fireEvent.click(await screen.findByRole('button', { name: /I want this, 87 votes/ }))
    await waitFor(() => expect(call).toHaveBeenCalledWith({ op: 'vote', postId: 'iphoneaaaaaa' }, user))
    expect(await screen.findByRole('button', { name: /I want this, 88 votes/ })).toHaveAttribute('aria-pressed', 'true')
    // The vote the server already had is shown as pressed.
    expect(screen.getByRole('button', { name: /Me too, 23 votes/ })).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens a thread with the team reply and posts a comment that waits for review', async () => {
    const { client, call } = fake(true, (b) => (b.op === 'comment'
      ? { comment: { id: 'c2bbbbbbbbbb', postId: 'iphoneaaaaaa', parentId: null, author: 'Test U.', body: 'Me too', team: false, source: 'board', createdAt: Date.now(), status: 'pending' } }
      : {}))
    renderPage(client)
    fireEvent.click(await screen.findByRole('button', { name: '💬 1 comment' }))
    expect(screen.getByText('On the roadmap.')).toBeInTheDocument()
    expect(screen.getByText('Blockerflow')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Add a comment'), { target: { value: 'Me too' } })
    fireEvent.click(within(screen.getByRole('article', { name: 'Blockerflow for iPhone' })).getByRole('button', { name: 'Post' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith({ op: 'comment', postId: 'iphoneaaaaaa', body: 'Me too', parentId: null, anonymous: false }, user))
    expect(await screen.findByText(/Waiting for review, only you see this/)).toBeInTheDocument()
  })

  it('suggests an existing post while typing a similar title, then posts', async () => {
    const { client, call } = fake(true, (b) => (b.op === 'post' ? { post: post({ id: 'newxxxxxxxxx', kind: 'bug', title: String(b.title), status: 'pending', votes: 0 }) } : {}))
    renderPage(client)
    await screen.findAllByRole('article')
    const form = screen.getByRole('form', { name: 'New post' })
    fireEvent.change(within(form).getByPlaceholderText(/What is broken/), { target: { value: 'Accessibility service off every morning' } })
    expect(within(form).getByText('Already posted?')).toBeInTheDocument()
    fireEvent.change(within(form).getByPlaceholderText(/What happened/), { target: { value: 'It switches off at night on my Redmi.' } })
    fireEvent.click(within(form).getByRole('button', { name: 'Post' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith({
      op: 'post', kind: 'bug', title: 'Accessibility service off every morning', body: 'It switches off at night on my Redmi.', platforms: ['android'], version: '', anonymous: false,
    }, user))
    expect(await screen.findByText('Thanks, it is in.')).toBeInTheDocument()
    expect(screen.getAllByText('Waiting for review. Only you can see it until it is checked.')).toHaveLength(1)
  })

  it('shows the server error when posting fails', async () => {
    const { client } = fake(true, () => new Error('That is the limit for today. Try again tomorrow.'))
    renderPage(client)
    await screen.findAllByRole('article')
    const form = screen.getByRole('form', { name: 'New post' })
    fireEvent.click(within(form).getByRole('radio', { name: /Idea/ }))
    fireEvent.change(within(form).getByPlaceholderText(/What would you like/), { target: { value: 'Dark mode for Windows' } })
    fireEvent.click(within(form).getByRole('button', { name: 'Post' }))
    expect(await within(form).findByRole('alert')).toHaveTextContent('limit for today')
  })

  it('has indexable meta within limits', () => {
    const m = getRouteMeta('/feedback')
    expect(m.noindex).toBeFalsy()
    expect(m.title.length).toBeLessThanOrEqual(65)
    expect(m.description.length).toBeLessThanOrEqual(160)
  })
})

describe('Board filters', () => {
  const titles = () => screen.queryAllByRole('article').map((a) => a.getAttribute('aria-label'))
  const press = (group: string, name: RegExp) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name }))

  it('opens on posts that are not shipped and keeps shipped ones in the archive tab', async () => {
    renderPage(fake(false).client)
    await screen.findAllByRole('article')
    expect(titles()).toEqual(['Blockerflow for iPhone', 'Accessibility service turns off overnight'])
    const show = screen.getByRole('group', { name: 'Show' })
    expect(within(show).getByRole('button', { name: /Not shipped yet 2/ })).toHaveAttribute('aria-pressed', 'true')
    press('Show', /Shipped \(closed\) 1/)
    expect(titles()).toEqual(['Pause for a UPI payment'])
    expect(screen.queryByRole('group', { name: 'Stage' })).toBeNull()
  })

  it('combines type, stage and device, with counts that follow the other filters', async () => {
    renderPage(fake(false).client)
    await screen.findAllByRole('article')
    press('Type', /^Ideas 1$/)
    expect(titles()).toEqual(['Blockerflow for iPhone'])
    press('Stage', /^Building 0$/)
    expect(titles()).toEqual([])
    expect(screen.getByText('No posts match these filters.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(titles()).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull()
    fireEvent.change(screen.getByLabelText('Device'), { target: { value: 'iphone' } })
    expect(titles()).toEqual(['Blockerflow for iPhone'])
    press('Type', /^Bugs 0$/)
    expect(titles()).toEqual([])
  })

  it('goes to the archive from the roadmap and when a shipped post is opened', async () => {
    renderPage(fake(false).client)
    await screen.findAllByRole('article')
    const road = screen.getByRole('region', { name: 'Roadmap' })
    fireEvent.click(within(road).getByRole('button', { name: /Shipped/ }))
    expect(titles()).toEqual(['Pause for a UPI payment'])
    fireEvent.click(within(road).getByRole('button', { name: /Planned/ }))
    expect(titles()).toEqual(['Blockerflow for iPhone'])
    fireEvent.click(within(road).getByRole('button', { name: /^Open: Pause for a UPI payment/ }))
    expect(titles()).toEqual(['Pause for a UPI payment'])
  })

  it('archives declined posts and keeps my waiting post in the open tab', async () => {
    const { client, call } = fake(true)
    call.mockImplementation(async () => ({
      ...structuredClone(board),
      posts: [...board.posts, post({ id: 'declinedeeee', title: 'Not for us', status: 'declined', votes: 1 })],
      mine: { posts: [post({ id: 'waitingfffff', title: 'My new post', status: 'pending' })], comments: [], votes: [], own: ['waitingfffff'] },
    }))
    renderPage(client)
    await screen.findByRole('article', { name: 'My new post' })
    expect(titles()).not.toContain('Not for us')
    press('Show', /Shipped \(closed\)/)
    expect(titles()).toEqual(['Pause for a UPI payment', 'Not for us'])
  })
})

describe('Anonymous option', () => {
  it('sends anonymous: true for a comment and a post when ticked', async () => {
    const { client, call } = fake(true, (b) => (b.op === 'comment'
      ? { comment: { id: 'c3bbbbbbbbbb', postId: 'iphoneaaaaaa', parentId: null, author: 'Anonymous', body: 'Same', team: false, source: 'board', createdAt: Date.now(), status: 'pending' } }
      : b.op === 'post' ? { post: post({ id: 'newyyyyyyyyy', status: 'pending', author: 'Anonymous' }) } : {}))
    renderPage(client)
    const card = await screen.findByRole('article', { name: 'Blockerflow for iPhone' })
    fireEvent.click(within(card).getByRole('button', { name: '💬 1 comment' }))
    fireEvent.click(within(card).getByLabelText('Anonymous'))
    fireEvent.change(within(card).getByLabelText('Add a comment'), { target: { value: 'Same' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Post' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith({ op: 'comment', postId: 'iphoneaaaaaa', body: 'Same', parentId: null, anonymous: true }, user))
    const form = screen.getByRole('form', { name: 'New post' })
    fireEvent.click(within(form).getByRole('radio', { name: /Idea/ }))
    fireEvent.change(within(form).getByPlaceholderText(/What would you like/), { target: { value: 'Dark mode for Windows' } })
    fireEvent.click(within(form).getByLabelText('Anonymous'))
    fireEvent.click(within(form).getByRole('button', { name: 'Post' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith(expect.objectContaining({ op: 'post', title: 'Dark mode for Windows', anonymous: true }), user))
  })
})

describe('Delete', () => {
  it('shows Delete only on my own post and comment and removes them after confirming', async () => {
    const { client, call } = fake(true, () => ({ ok: true }))
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderPage(client)
    const mine = await screen.findByRole('article', { name: 'Accessibility service turns off overnight' })
    const other = screen.getByRole('article', { name: 'Blockerflow for iPhone' })
    expect(within(other).queryByRole('button', { name: 'Delete' })).toBeNull()
    fireEvent.click(within(other).getByRole('button', { name: '💬 1 comment' }))
    fireEvent.click(within(other).getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith({ op: 'delete', type: 'comment', id: 'c1aaaaaaaaaa' }, user))
    await waitFor(() => expect(screen.queryByText('On the roadmap.')).toBeNull())
    expect(within(other).getByRole('button', { name: '💬 0 comments' })).toBeInTheDocument()
    fireEvent.click(within(mine).getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith({ op: 'delete', type: 'post', id: 'servicebbbbb' }, user))
    await waitFor(() => expect(screen.queryByRole('article', { name: 'Accessibility service turns off overnight' })).toBeNull())
  })
  it('does nothing when the confirm is cancelled', async () => {
    const { client, call } = fake(true)
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderPage(client)
    const mine = await screen.findByRole('article', { name: 'Accessibility service turns off overnight' })
    fireEvent.click(within(mine).getByRole('button', { name: 'Delete' }))
    expect(call).not.toHaveBeenCalledWith(expect.objectContaining({ op: 'delete' }), expect.anything())
  })
})

describe('iPhone chip', () => {
  it('cannot be picked and links to the iPhone app post instead', async () => {
    const { client } = fake(true)
    renderPage(client)
    await screen.findAllByRole('article')
    const form = screen.getByRole('form', { name: 'New post' })
    expect(within(form).queryByRole('button', { name: 'iPhone' })).toBeNull()
    expect(within(form).getByText('iPhone (soon)')).toHaveAttribute('aria-disabled', 'true')
    expect(within(form).getByRole('button', { name: /No iPhone app yet. Vote for it/ })).toBeInTheDocument()
  })
})

describe('Feedback form hints', () => {
  it('says why Post is not ready instead of only greying it out', async () => {
    const { client } = fake(true)
    renderPage(client)
    await screen.findAllByRole('article')
    const form = screen.getByRole('form', { name: 'New post' })
    fireEvent.change(within(form).getByPlaceholderText(/What is broken/), { target: { value: 'test' } })
    fireEvent.change(within(form).getByPlaceholderText(/What happened/), { target: { value: 'test test test test' } })
    expect(within(form).getByText('The title needs at least 6 characters (4 now).')).toBeInTheDocument()
    expect(within(form).getByRole('button', { name: 'Post' })).toBeDisabled()
    fireEvent.change(within(form).getByPlaceholderText(/What is broken/), { target: { value: 'test post' } })
    expect(within(form).queryByText(/needs at least/)).toBeNull()
    expect(within(form).getByRole('button', { name: 'Post' })).toBeEnabled()
    fireEvent.change(within(form).getByPlaceholderText(/What happened/), { target: { value: 'short' } })
    expect(within(form).getByText('Say what happened, in at least a sentence.')).toBeInTheDocument()
  })
})

describe('feedback helpers', () => {
  it('similarPosts matches on shared words, not on filler', () => {
    expect(similarPosts('iPhone version please', board.posts).map((p) => p.id)).toEqual(['iphoneaaaaaa'])
    expect(similarPosts('Blockerflow on iPhone', board.posts)).toEqual([])
    expect(similarPosts('accessibility service stops overnight', board.posts).map((p) => p.id)).toEqual(['servicebbbbb'])
  })
  it('statusLabel says Fixed for bugs and Shipped for ideas', () => {
    expect(statusLabel({ kind: 'bug', status: 'done', shippedIn: '1.0.37' })).toBe('Fixed in 1.0.37')
    expect(statusLabel({ kind: 'idea', status: 'done', shippedIn: '' })).toBe('Shipped')
    expect(statusLabel({ kind: 'idea', status: 'declined', shippedIn: '' })).toBe('Not planned')
  })
  it('ago reads like a person', () => {
    const now = Date.UTC(2026, 11, 11, 12)
    expect(ago(now - 60_000, now)).toBe('just now')
    expect(ago(now - 3 * 86_400_000, now)).toBe('3 days ago')
    expect(ago(null, now)).toBe('')
  })
})

describe('Flagged on GitHub', () => {
  const owner = { uid: 'o' } as never
  const flagged = {
    id: '8051', isIssue: false, login: 'some-stranger', issueNumber: 33, body: 'Open PowerShell and paste this', createdAt: Date.now(),
    url: 'https://github.com/khaleel-git/blockerflow.net/issues/33#issuecomment-8051',
    ai: { verdict: 'dangerous', reason: 'Contains a command that downloads and runs unknown code. Do not run it.', kind: '', duplicateOf: '' },
  }
  const show = (github?: unknown[]) => {
    const call = vi.fn(async (_u: unknown, b: Record<string, unknown>) => (b.op === 'queue' ? { posts: [], comments: [], all: [], github } : { ok: true }))
    render(<BoardTab call={call as never} user={owner} />)
    return call
  }

  it('warns about a comment and deletes it only after I confirm', async () => {
    const call = show([flagged])
    const card = await screen.findByRole('article', { name: 'GitHub comment by some-stranger' })
    expect(within(card).getByText('Dangerous.')).toBeInTheDocument()
    expect(within(card).getByText(/downloads and runs unknown code/)).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'Open on GitHub' })).toHaveAttribute('href', flagged.url)
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    fireEvent.click(within(card).getByRole('button', { name: 'Delete on GitHub' }))
    expect(call).not.toHaveBeenCalledWith(owner, expect.objectContaining({ op: 'githubDelete' }))
    confirm.mockReturnValue(true)
    fireEvent.click(within(card).getByRole('button', { name: 'Delete on GitHub' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith(owner, { op: 'githubDelete', type: 'comment', id: '8051' }))
    confirm.mockRestore()
  })

  it('marks a comment as fine', async () => {
    const call = show([flagged])
    fireEvent.click(await screen.findByRole('button', { name: "It's fine" }))
    await waitFor(() => expect(call).toHaveBeenCalledWith(owner, { op: 'githubAllow', type: 'comment', id: '8051' }))
  })

  it('has no delete button for an issue, and no link to anywhere but this project', async () => {
    show([{ ...flagged, id: 'issue-40', isIssue: true, issueNumber: 40, url: 'https://example.com/issues/40' }])
    const card = await screen.findByRole('article', { name: 'GitHub issue by some-stranger' })
    expect(within(card).queryByRole('button', { name: 'Delete on GitHub' })).toBeNull()
    expect(within(card).queryByRole('link')).toBeNull()
  })

  it('stays away when nothing is flagged or the server does not send it yet', async () => {
    show(undefined)
    await screen.findByText('Nothing to review.')
    expect(screen.queryByText('Flagged on GitHub')).toBeNull()
  })
})

describe('Admin board tab', () => {
  const owner = { uid: 'o', email: 'owner@example.com', displayName: 'O', getIdToken: async () => 't' }
  const queue: Queue = {
    posts: [{ ...post({ id: 'pendaaaaaaaa', title: 'Spammy?', status: 'pending' }), email: 'a@example.com', uid: 'ua', githubPending: false, mergedInto: '',
      ai: { verdict: 'spam', reason: 'link drop', kind: 'other', duplicateOf: '' } }],
    comments: [{ id: 'cmaaaaaaaaaa', postId: 'iphoneaaaaaa', parentId: null, author: 'B', body: 'nice', team: false, source: 'board', createdAt: 1, status: 'pending',
      email: 'b@example.com', uid: 'ub', ai: { verdict: 'ok', reason: 'fine', kind: 'other', duplicateOf: '' }, postTitle: 'Blockerflow for iPhone' }],
    all: [{ ...board.posts[0], email: 'c@example.com', uid: 'uc', githubPending: false, mergedInto: '', ai: null }],
  }
  it('shows the Gemini verdict and approves, rejects and sets status', async () => {
    const call = vi.fn(async (_u: unknown, b: Record<string, unknown>) => (b.op === 'queue' ? queue : { ok: true }))
    render(<BoardTab call={call as never} user={owner} />)
    expect(await screen.findByText(/Gemini: spam/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Approve + GitHub issue' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith(owner, { op: 'approve', type: 'post', id: 'pendaaaaaaaa' }))
    await waitFor(() => expect(call.mock.calls.filter(([, b]) => b.op === 'queue').length).toBeGreaterThan(1))
    const c = screen.getByRole('article', { name: 'Comment by B' })
    // Buttons stay locked while the approve call and the reload run; on a slow machine that takes a while.
    await waitFor(() => expect(within(c).getByRole('button', { name: 'Reject' })).toBeEnabled())
    fireEvent.click(within(c).getByRole('button', { name: 'Reject' }))
    await waitFor(() => expect(call).toHaveBeenCalledWith(owner, { op: 'reject', type: 'comment', id: 'cmaaaaaaaaaa' }))
    fireEvent.change(screen.getByLabelText('Status of Blockerflow for iPhone'), { target: { value: 'done' } })
    fireEvent.change(screen.getByLabelText('Shipped in'), { target: { value: '1.0.37' } })
    const save = within(screen.getByRole('article', { name: 'Published Blockerflow for iPhone' })).getByRole('button', { name: 'Save' })
    await waitFor(() => expect(save).toBeEnabled())
    fireEvent.click(save)
    await waitFor(() => expect(call).toHaveBeenCalledWith(owner, { op: 'status', id: 'iphoneaaaaaa', status: 'done', shippedIn: '1.0.37' }))
  })

  it('shows loading shapes until the board arrives, then the newest release', async () => {
    let release!: (b: Board) => void
    const call = vi.fn((b: Record<string, unknown>) => (b.op === 'board' ? new Promise<Board>((r) => { release = r }) : Promise.resolve({})))
    const client: FeedbackClient = { call: call as unknown as FeedbackClient['call'], watchUser: (cb) => { cb(null); return () => {} }, signIn: vi.fn(async () => {}) }
    renderPage(client)
    expect(screen.getByLabelText('Loading the roadmap')).toBeInTheDocument()
    expect(screen.getByLabelText('Loading posts')).toBeInTheDocument()
    expect(screen.getByLabelText('Loading the numbers')).toBeInTheDocument()
    release(structuredClone({ ...board, posts: [...board.posts, post({ id: 'olderdddddd', title: 'Older fix', status: 'done', shippedIn: '1.0.9' })] }))
    const shipped = await screen.findByRole('region', { name: 'Just shipped in 1.0.36' })
    expect(within(shipped).getByRole('button', { name: /Pause for a UPI payment/ })).toBeInTheDocument()
    expect(within(shipped).queryByText('Older fix')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Loading posts')).not.toBeInTheDocument()
  })

  it('compares versions part by part', () => {
    expect(cmpVersion('1.0.37', '1.0.9')).toBeGreaterThan(0)
    expect(['1.0.9', '1.0.37', '1.0.34'].sort(cmpVersion)).toEqual(['1.0.9', '1.0.34', '1.0.37'])
  })
})
