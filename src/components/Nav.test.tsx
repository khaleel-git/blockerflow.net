import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Nav } from './Nav'

describe('Nav', () => {
  it('links the wordmark to home', () => {
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Blockerflow home' })).toHaveAttribute('href', '/')
  })

  it('links to the guide, privacy, and terms routes', () => {
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Setup' })).toHaveAttribute('href', '/guide/')
    expect(screen.getByRole('link', { name: 'Guides' })).toHaveAttribute('href', '/guides/')
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/')
    expect(screen.getByRole('link', { name: 'Feedback: report a bug or request a feature' })).toHaveAttribute('href', '/feedback/')
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/dashboard/')
  })

  it('links the Google Play badge to the store listing', () => {
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    )
    expect(
      screen.getByRole('link', { name: 'Get Blockerflow on Google Play' }),
    ).toHaveAttribute('href', 'https://play.google.com/store/apps/details?id=eu.khaleel.blockerflow')
  })

  it('links the Mac badge to the install guide', () => {
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Get Blockerflow for Mac' })).toHaveAttribute(
      'href',
      '/guides/how-to-install-blockerflow-on-mac/',
    )
  })

  it('links the Windows badge to the Microsoft Store listing', () => {
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Get Blockerflow for Windows' })).toHaveAttribute(
      'href',
      'https://apps.microsoft.com/store/detail/9MSPSNKXFG4W?cid=DevShareMCLPCS',
    )
  })

  it('has a Support button that opens the support page', () => {
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Support Blockerflow' })).toHaveAttribute('href', '/support/')
  })
})
