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

  it('links to the AppAgg listing instead of FoundrList', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: /Listed on AppAgg/ })).toHaveAttribute(
      'href',
      'https://appagg.com/windows/productivity/blockerflow-44581061.html?hl=en',
    )
    expect(document.body.innerHTML).not.toContain('foundrlist')
  })
})
