import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import { OffSwitchToy } from '../components/blog/OffSwitchToy'
import { JsonLd } from '../components/JsonLd'
import { POSTS, POST_TOPICS, UPCOMING, formatPostDate, type Post, type PostTopic } from '../seo/posts'
import { SITE_NAME, SITE_URL, absoluteUrl } from '../seo/site'

/** A small animated chart on the featured card, echoing the cost infographic inside the post. */
function CardChart() {
  return (
    <div aria-hidden="true" className="flex h-28 items-end gap-3">
      {[92, 60, 3].map((h, i) => (
        <div
          key={i}
          className={`w-10 origin-bottom rounded-t-xl ${['bg-rose-300/90', 'bg-amber-200/90', 'bg-emerald-300'][i]} motion-safe:animate-[blog-grow_1s_cubic-bezier(.65,0,.35,1)_both]`}
          style={{ height: `${Math.max(h, 6)}%`, animationDelay: `${i * 150}ms` }}
        />
      ))}
      <span className="mb-1 font-display text-sm font-bold text-white">$0</span>
    </div>
  )
}

function FeaturedCard({ post }: { post: Post }) {
  return (
    <Link
      to={`/blogs/${post.slug}/`}
      className="group relative block overflow-hidden rounded-[32px] p-8 text-white shadow-[0_30px_80px_-30px_rgba(79,70,229,.7)] transition motion-safe:hover:-translate-y-1 sm:p-10"
      style={{ background: `linear-gradient(135deg, ${post.accent[0]}, ${post.accent[1]})` }}
    >
      <div aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl transition group-hover:scale-125" />
      <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/80">
            <span className="rounded-full bg-white/20 px-3 py-1">Featured</span>
            <span>{post.kicker}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readMinutes} min read</span>
          </p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-bold leading-tight sm:text-4xl">{post.h1}</h2>
          <p className="mt-4 max-w-xl text-white/85">{post.description}</p>
          <p className="mt-6 inline-flex items-center gap-2 font-semibold">
            Read the comparison
            <span aria-hidden="true" className="transition group-hover:translate-x-1">&rarr;</span>
          </p>
        </div>
        <CardChart />
      </div>
    </Link>
  )
}

function PostCard({ post }: { post: Post }) {
  return (
    <Link
      to={`/blogs/${post.slug}/`}
      className="group flex flex-col rounded-3xl border border-outline bg-surface p-6 transition hover:border-primary motion-safe:hover:-translate-y-0.5"
    >
      <span aria-hidden="true" className="h-1.5 w-16 rounded-full" style={{ background: `linear-gradient(90deg, ${post.accent[0]}, ${post.accent[1]})` }} />
      <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-primary">{post.kicker}</p>
      <h3 className="mt-2 font-display text-xl font-semibold text-ink">{post.h1}</h3>
      <p className="mt-2 flex-1 text-sm text-ink-muted">{post.description}</p>
      <p className="mt-4 text-xs text-ink-muted">
        {formatPostDate(post.published)} · {post.readMinutes} min read
      </p>
    </Link>
  )
}

export function Blog() {
  usePageMeta('/blogs')
  const [topic, setTopic] = useState<PostTopic | 'All'>('All')
  const [query, setQuery] = useState('')

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return POSTS.filter(
      (p) =>
        (topic === 'All' || p.topic === topic) &&
        (!q || `${p.h1} ${p.description} ${p.kicker}`.toLowerCase().includes(q)),
    )
  }, [topic, query])
  const upcoming = UPCOMING.filter((u) => topic === 'All' || u.topic === topic)
  const filtering = topic !== 'All' || query.trim() !== ''
  const [featured, ...rest] = shown

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${SITE_NAME} blog`,
    url: absoluteUrl('/blogs'),
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    blogPost: POSTS.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.h1,
      url: absoluteUrl(`/blogs/${p.slug}`),
      datePublished: p.published,
    })),
  }

  return (
    <>
      <JsonLd data={schema} />
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(700px 380px at 10% 10%,#c7d2fe 0%,transparent 60%),radial-gradient(600px 400px at 95% 30%,#bae6fd 0%,transparent 60%),radial-gradient(500px 300px at 50% 110%,#fbcfe8 0%,transparent 60%)',
          }}
        />
        <div className="mx-auto grid max-w-5xl gap-12 px-6 pb-16 pt-16 sm:pt-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The Blockerflow blog</p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Notes from the <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">off switch</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-ink-muted">
              Honest comparisons, habits that hold, and faith in a phone shaped world. Written by the
              people who build Blockerflow, including when the answer is someone else's app.
            </p>
          </div>
          <OffSwitchToy />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="z-[5] sm:sticky sm:top-[73px] -mx-6 flex flex-col gap-3 border-b border-outline bg-bg/85 px-6 py-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
            {(['All', ...POST_TOPICS] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={topic === t}
                onClick={() => setTopic(t)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  topic === t ? 'bg-ink text-white' : 'bg-surface text-ink-muted ring-1 ring-outline hover:text-ink'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <label className="relative block sm:w-64">
            <span className="sr-only">Search the blog</span>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts"
              className="w-full rounded-full border border-outline bg-surface py-2 pl-9 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-10">
          {featured ? (
            <>
              {filtering ? <PostCard post={featured} /> : <FeaturedCard post={featured} />}
              {rest.length > 0 && (
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {rest.map((p) => (
                    <PostCard key={p.slug} post={p} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="rounded-3xl border border-dashed border-outline px-6 py-12 text-center text-ink-muted">
              Nothing published here yet. {upcoming.length > 0 && 'It is on the desk, below.'}
            </p>
          )}
        </div>

        {upcoming.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-semibold text-ink">On the desk</h2>
            <p className="mt-1 text-ink-muted">Being written now.</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {upcoming.map((u, i) => (
                <li
                  key={u.title}
                  className="relative overflow-hidden rounded-3xl border border-outline bg-surface p-6"
                  style={{ transform: `rotate(${i % 2 ? 0.6 : -0.6}deg)` }}
                >
                  <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">{u.topic} · coming soon</p>
                  <p className="mt-2 font-display text-lg font-semibold text-ink">{u.title}</p>
                  <div aria-hidden="true" className="mt-4 space-y-2">
                    <div className="skel h-2.5 w-full rounded-full" />
                    <div className="skel h-2.5 w-4/5 rounded-full" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  )
}
