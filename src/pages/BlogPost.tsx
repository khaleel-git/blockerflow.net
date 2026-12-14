import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import { GooglePlayBadge } from '../components/GooglePlayBadge'
import { JsonLd } from '../components/JsonLd'
import { FeedbackBanner } from '../components/FeedbackBanner'
import { PostVisualBlock } from '../components/blog/PostVisuals'
import { POSTS, formatPostDate, getPost } from '../seo/posts'
import { OG_IMAGE, SITE_NAME, SITE_URL, absoluteUrl } from '../seo/site'
import { VIDEOS, videoSchema } from '../seo/videos'
import { NotFound } from './NotFound'

/** A thin bar at the top of the window that fills as the reader scrolls. */
function ReadingProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent">
      <div className="h-full origin-left bg-gradient-to-r from-indigo-600 to-sky-400" style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}

/** Which section heading is nearest the top of the window, for the table of contents. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -65% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids])
  return active
}

export function BlogPost() {
  const { slug = '' } = useParams()
  const post = getPost(slug)
  usePageMeta(post ? `/blogs/${post.slug}` : '/404')
  const ids = post ? post.sections.map((s) => s.id) : []
  const active = useActiveSection(ids)

  if (!post) return <NotFound />

  const url = absoluteUrl(`/blogs/${post.slug}`)
  const image = post.video ? `${SITE_URL}${VIDEOS[post.video].poster}` : OG_IMAGE
  const others = POSTS.filter((p) => p.slug !== post.slug)

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.h1,
        description: post.description,
        image,
        datePublished: post.published,
        dateModified: post.updated,
        mainEntityOfPage: url,
        author: { '@type': 'Person', name: 'Khaleel', url: 'https://khaleel.eu' },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      },
      ...(post.video ? [videoSchema(post.video)] : []),
      {
        '@type': 'FAQPage',
        mainEntity: post.faq.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blogs') },
          { '@type': 'ListItem', position: 3, name: post.h1, item: url },
        ],
      },
    ],
  }

  return (
    <>
      <ReadingProgress />
      <JsonLd data={schema} />

      <header className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-90"
          style={{ background: `radial-gradient(700px 360px at 0% 0%, ${post.accent[0]}33, transparent 60%), radial-gradient(600px 360px at 100% 20%, ${post.accent[1]}33, transparent 60%)` }}
        />
        <div className="mx-auto max-w-5xl px-6 pb-10 pt-12 sm:pt-16">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
            <Link to="/" className="hover:text-ink">Home</Link>
            <span className="mx-2">/</span>
            <Link to="/blogs/" className="hover:text-ink">Blog</Link>
          </nav>
          <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-primary">{post.kicker}</p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">{post.h1}</h1>
          <p className="mt-5 text-sm text-ink-muted">
            By Khaleel, developer of Blockerflow · {formatPostDate(post.published)}
            {formatPostDate(post.updated) !== formatPostDate(post.published) && <> · Updated {formatPostDate(post.updated)}</>}
            {' '}· {post.readMinutes} min read
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-12 px-6 pb-24 lg:grid-cols-[1fr_220px]">
        <article className="min-w-0">
          <div className="rounded-3xl border border-primary/20 bg-primary-bg p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">The short version</p>
            <ul className="mt-3 space-y-2">
              {post.summary.map((s) => (
                <li key={s} className="flex gap-3 text-ink">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-10 text-lg leading-relaxed text-ink-muted">{post.intro}</p>
          <GooglePlayBadge variant="compact" className="mt-6" />

          {post.sections.map((section) => (
            <section key={section.id} id={section.id} className="mt-14 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="mt-4 leading-relaxed text-ink-muted">{p}</p>
              ))}
              {section.bullets && (
                <ul className="mt-5 space-y-3">
                  {section.bullets.map((b) => {
                    const [lead, ...restParts] = b.split(': ')
                    return (
                      <li key={b} className="rounded-2xl border border-outline bg-surface px-5 py-4 text-ink-muted">
                        {restParts.length ? (
                          <>
                            <span className="font-semibold text-ink">{lead}:</span> {restParts.join(': ')}
                          </>
                        ) : (
                          b
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
              {section.steps && (
                <ol className="mt-5 space-y-3">
                  {section.steps.map((step, i) => (
                    <li key={step} className="flex gap-4 text-ink-muted">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-white">{i + 1}</span>
                      <span className="pt-1">{step}</span>
                    </li>
                  ))}
                </ol>
              )}
              {section.visual && <PostVisualBlock visual={section.visual} video={post.video} />}
            </section>
          ))}

          <section className="mt-16">
            <h2 className="font-display text-2xl font-semibold text-ink">Frequently asked questions</h2>
            <div className="mt-4 space-y-3">
              {post.faq.map((f) => (
                <details key={f.question} className="group rounded-2xl border border-outline bg-surface p-5 open:border-primary/40">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold text-ink">
                    {f.question}
                    <span aria-hidden="true" className="text-primary transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-ink-muted">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-14 overflow-hidden rounded-[32px] bg-ink px-8 py-12 text-center text-white">
            <h2 className="font-display text-3xl font-bold">Free, and hard to switch off</h2>
            <p className="mx-auto mt-3 max-w-md text-white/75">
              Block porn, Reels and Shorts on Android, with a partner standing in front of the off switch.
            </p>
            <div className="mt-7 flex justify-center">
              <GooglePlayBadge />
            </div>
            <p className="mt-4 text-sm text-white/60">
              Also on <Link to="/guides/how-to-install-blockerflow-on-mac/" className="underline hover:text-white">Mac</Link> and Windows.
            </p>
          </section>

          <FeedbackBanner className="mt-10" />

          <section className="mt-14">
            <h2 className="font-display text-xl font-semibold text-ink">Keep reading</h2>
            <ul className="mt-4 space-y-2">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link to={`/blogs/${p.slug}/`} className="font-medium text-primary hover:underline">{p.h1} &rarr;</Link>
                </li>
              ))}
              <li><Link to="/guides/accountability-partner-porn-blocker/" className="font-medium text-primary hover:underline">How the accountability partner works &rarr;</Link></li>
              <li><Link to="/guides/how-to-block-porn-on-android/" className="font-medium text-primary hover:underline">How to block porn on Android &rarr;</Link></li>
              <li><Link to="/blogs/" className="font-medium text-primary hover:underline">All blog posts &rarr;</Link></li>
            </ul>
          </section>
        </article>

        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">On this page</p>
            <ol className="mt-3 space-y-1 border-l border-outline">
              {post.sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm transition ${
                      active === s.id ? 'border-primary font-semibold text-ink' : 'border-transparent text-ink-muted hover:text-ink'
                    }`}
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      </div>
    </>
  )
}
