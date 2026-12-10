import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Android } from './Android'
import { getRouteMeta } from '../seo/routes'

const PLAY = 'https://play.google.com/store/apps/details?id=eu.khaleel.blockerflow'

function schema() {
  const tag = document.querySelector('script[type="application/ld+json"]')
  return JSON.parse(tag!.textContent!)
}

describe('Android page', () => {
  it('is its own indexed page titled for Google Play', () => {
    const meta = getRouteMeta('/android')
    expect(meta.path).toBe('/android')
    expect(meta.noindex).toBeFalsy()
    render(<MemoryRouter><Android /></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Blockerflow for Android on Google Play')
  })

  it('links to the Play listing with the badge and as a plain link', () => {
    render(<MemoryRouter><Android /></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Get Blockerflow on Google Play' })).toHaveAttribute('href', PLAY)
    expect(screen.getByRole('link', { name: PLAY })).toHaveAttribute('href', PLAY)
  })

  it('gives search engines the Play install URL and the sameAs pages', () => {
    render(<MemoryRouter><Android /></MemoryRouter>)
    const graph = schema()['@graph']
    const app = graph.find((n: { '@type': string }) => n['@type'] === 'MobileApplication')
    expect(app.installUrl).toBe(PLAY)
    expect(app.aggregateRating).toBeUndefined() // only with the owner's OK to use the Play numbers
    const org = graph.find((n: { '@type': string }) => n['@type'] === 'Organization')
    expect(org.sameAs).toEqual(expect.arrayContaining([PLAY, 'https://www.youtube.com/@Get_BlockerFlow', 'https://www.facebook.com/blockerflow/']))
    expect(org.sameAs).not.toContain('https://x.com/oo_khaleel')
    expect(org.sameAs.some((u: string) => u.startsWith('https://apps.microsoft.com/'))).toBe(true)
  })

  it('lists the Android guides but not the Mac or Windows one', () => {
    render(<MemoryRouter><Android /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /block porn on android/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /mac/i })).toBeNull()
    expect(screen.queryByRole('link', { name: /windows/i })).toBeNull()
  })
})
