import { VIDEOS } from '../seo/videos'
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../AppRoutes'
import { COMPARE_ROWS, POSTS } from '../seo/posts'
import { ROUTE_META } from '../seo/routes'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

const CE_SLUG = 'free-covenant-eyes-alternative-android'

describe('blog home', () => {
  it('lists every post and filters by topic and search', () => {
    renderAt('/blogs')
    expect(screen.getByRole('heading', { level: 1, name: /Notes from the off switch/ })).toBeInTheDocument()
    for (const p of POSTS) expect(screen.getByRole('link', { name: new RegExp(p.h1.slice(0, 30)) })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Faith' }))
    expect(screen.queryByRole('link', { name: new RegExp(POSTS[0].h1.slice(0, 30)) })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'All' }))
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search the blog' }), { target: { value: 'covenant' } })
    expect(screen.getByRole('link', { name: new RegExp(POSTS[0].h1.slice(0, 30)) })).toBeInTheDocument()
  })

  it('never lets the protection switch go off', () => {
    renderAt('/blogs')
    const toggle = screen.getByRole('switch', { name: 'Try to switch protection off' })
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('Not so fast')).toBeInTheDocument()
  })
})

describe('blog posts', () => {
  it.each(POSTS.map((p) => [p.slug, p.h1]))('renders %s with its FAQ and structured data', (slug, h1) => {
    const { container } = renderAt(`/blogs/${slug}`)
    const post = POSTS.find((p) => p.slug === slug)!
    expect(screen.getByRole('heading', { level: 1, name: h1 })).toBeInTheDocument()
    for (const f of post.faq) expect(screen.getByText(f.question)).toBeInTheDocument()
    expect(container.querySelector('script[type="application/ld+json"]')).not.toBeNull()
    if (post.video) {
      const yt = VIDEOS[post.video].youtube
      if (yt) expect(container.querySelector(`a[href="${yt}"]`)).not.toBeNull()
      else expect(container.querySelector('video[src^="/assets/videos/"]')).not.toBeNull()
    }
    expect(document.title).toBe(ROUTE_META.find((m) => m.path === `/blogs/${slug}`)!.title)
  })

  it('the comparison table can hide the rows that are the same', () => {
    renderAt(`/blogs/${CE_SLUG}`)
    const same = COMPARE_ROWS.filter((r) => r.blockerflow === r.covenantEyes)
    expect(same.length).toBeGreaterThan(0)
    expect(screen.getByRole('rowheader', { name: same[0].feature })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Only the differences' }))
    expect(screen.queryByRole('rowheader', { name: same[0].feature })).toBeNull()
  })

  it('the chooser gives an answer after three questions', () => {
    renderAt(`/blogs/${CE_SLUG}`)
    fireEvent.click(screen.getByRole('button', { name: 'Android' }))
    fireEvent.click(screen.getByRole('button', { name: 'A say before it comes off' }))
    fireEvent.click(screen.getByRole('button', { name: 'Nothing' }))
    expect(screen.getByText(/Free, on Android, and your partner stands/)).toBeInTheDocument()
  })

  it('the roundup table can keep only the free products', () => {
    renderAt('/blogs/best-free-porn-blockers')
    expect(screen.getByRole('columnheader', { name: /Canopy/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Only the free ones' }))
    expect(screen.queryByRole('columnheader', { name: /Canopy/ })).toBeNull()
    expect(screen.getByRole('columnheader', { name: /Acutis Firewall/ })).toBeInTheDocument()
  })

  it('does not use dash punctuation in post copy', () => {
    expect(JSON.stringify(POSTS)).not.toMatch(/ - | -- |—|–/)
  })

  it('shows not found for an unknown post', () => {
    renderAt('/blogs/does-not-exist')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
