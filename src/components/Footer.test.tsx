import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Footer } from './Footer'

describe('Footer', () => {
  it('links to guide, privacy, and terms', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Setup' })).toHaveAttribute('href', '/guide/')
    expect(screen.getByRole('link', { name: 'Support the project' })).toHaveAttribute('href', '/support/')
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/dashboard/')
    expect(screen.getByRole('link', { name: 'Guides' })).toHaveAttribute('href', '/guides/')
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy/')
    expect(screen.getByRole('link', { name: 'Terms & Conditions' })).toHaveAttribute('href', '/terms/')
  })

  it('links back to khaleel.eu', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Made by Khaleel' })).toHaveAttribute(
      'href',
      'https://khaleel.eu',
    )
  })

  it('links the listings, the stores and every social page', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )
    const href = (name: string | RegExp) => screen.getByRole('link', { name }).getAttribute('href')
    expect(href(/AppAgg/)).toBe('https://appagg.com/windows/productivity/blockerflow-44581061.html?hl=en')
    expect(href(/FoundrList/)).toBe('https://www.foundrlist.com/product/blockerflow')
    expect(href('Google Play')).toBe('https://play.google.com/store/apps/details?id=eu.khaleel.blockerflow')
    expect(href('Microsoft Store')).toMatch(/^https:\/\/apps\.microsoft\.com\//)
    expect(href('YouTube')).toBe('https://www.youtube.com/@Get_BlockerFlow')
    expect(href('Instagram')).toBe('https://www.instagram.com/get_blockerflow/')
    expect(href('Facebook')).toBe('https://www.facebook.com/blockerflow/')
    expect(href('TikTok')).toBe('https://www.tiktok.com/@blockerflow')
    expect(href('LinkedIn')).toBe('https://www.linkedin.com/company/blockerflow/')
    expect(href('X (Twitter)')).toBe('https://x.com/oo_khaleel')
    expect(href('GitHub')).toBe('https://github.com/khaleel-git/blockerflow.net')
  })
})
