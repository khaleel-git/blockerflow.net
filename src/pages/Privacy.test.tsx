import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Privacy } from './Privacy'

describe('Privacy', () => {
  it('renders the required section headings', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'On-device processing' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What leaves your device' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'AI Coach' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Accountability Partner' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cloud settings sync' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Permissions' })).toBeInTheDocument()
  })

  it('explains streaks, screen time and the backup file, and that none of it is sent', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Streaks and screen time (Android)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Backup file' })).toBeInTheDocument()
    expect(screen.getByText(/Nothing of it is sent anywhere/)).toBeInTheDocument()
    expect(screen.getByText(/Blockerflow never receives it/)).toBeInTheDocument()
    expect(screen.queryByText(/country your device connects from/i)).not.toBeInTheDocument()
  })

  // Matches Android 1.0.38 (68): Google compares this page with the Data safety form.
  it('says what happens to the pixelated screenshot and the stop records', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(screen.queryByText(/never sent anywhere/)).not.toBeInTheDocument()
    expect(screen.queryByText(/for at most an hour, then deleted/)).not.toBeInTheDocument()
    expect(screen.getByText(/one coarse pixelated copy of that screen is also kept on your phone/)).toBeInTheDocument()
    expect(screen.getByText(/is replaced at the next picture block/)).toBeInTheDocument()
    expect(screen.getByText(/Why protection stopped/)).toBeInTheDocument()
    expect(screen.getByText(/newly installed apps that were blocked automatically/)).toBeInTheDocument()
  })

  // The permissions in the merged manifest of Android 1.0.38 (68).
  it('names every Android permission and the emails a partner gets', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    for (const name of ['Accessibility Service', 'Internet', 'Device Admin', 'Foreground Service', 'Notifications', 'Query All Packages',
      'Ignore battery optimizations', 'Run at startup', 'Request delete packages', 'Network state, wake lock and data sync service',
      'Added by Google and Android libraries'])
      expect(screen.getByRole('cell', { name })).toBeInTheDocument()
    expect(screen.getByText(/has not checked in for 2 days/)).toBeInTheDocument()
    expect(screen.getByText(/Gemini API to draft a reply/)).toBeInTheDocument()
  })

  // New since Android 1.0.38 (68): what 1.0.39 (73) reads and keeps. 73 has no limits for YouTube.
  it('covers own keywords, the limits and the screenshot that deletes itself', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Your own keywords (Android)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Limits (Android)' })).toBeInTheDocument()
    expect(screen.getByText(/you can limit social apps/)).not.toHaveTextContent('YouTube')
    expect(screen.queryByText(/Messages are never read/)).not.toBeInTheDocument()
    expect(screen.getByText(/From version 1\.0\.39 it is deleted within about an hour/)).toBeInTheDocument()
    expect(screen.getByText(/the limits you set for social apps/)).toBeInTheDocument()
  })

  it('sets the document title', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(document.title).toBe('Privacy Policy — Blockerflow')
  })

  it('discloses that an unreadable Gemini answer may be logged with a quoted reason', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(
      screen.getByText(/written to the server's error log/),
    ).toBeInTheDocument()
  })

  it('discloses the Firestore profile fields synced on sign-in', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(
      screen.getByText(/email, display name, and photo URL/),
    ).toBeInTheDocument()
  })

  it("discloses that the accountability partner's email is synced as part of settings", () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(screen.getByText(/accountability partner mode and email/)).toBeInTheDocument()
  })

  it('discloses the device records, the block counts and their 30 day deletion, and the dashboard', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(screen.getByText(/no device name, computer name, phone number/)).toBeInTheDocument()
    expect(screen.getByText(/Never which site, app or search was blocked/)).toBeInTheDocument()
    expect(screen.getByText(/deleted automatically after 30 days/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'blockerflow.net/dashboard' })[0]).toHaveAttribute('href', '/dashboard/')
  })

  it('discloses that signing out does not delete already-synced data', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(
      screen.getByText(/does not delete what was already written to Firestore/),
    ).toBeInTheDocument()
  })

  it('renders a Your choices section describing how to request data deletion', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Your choices' })).toBeInTheDocument()
  })

  it('covers the Windows page check, list update signatures and wrong block reports', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(screen.getByText(/Chromium browsers show only the title/)).toBeInTheDocument()
    expect(screen.getByText(/learned_sites.json on Windows/)).toBeInTheDocument()
    expect(screen.getByText(/ECDSA P 256/)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Wrong block reports and Contact support' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/On Android and Mac the report\s+opens in your email app/)).toBeInTheDocument()
    expect(screen.getByText(/Microsoft Store apps for the signed in/)).toBeInTheDocument()
    expect(screen.getByText(/taskkill naming it/)).toBeInTheDocument()
  })

  // READ_CALENDAR comes with Android version 69: Google wants every permission named here.
  it('says what the Android app does with the calendar', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>,
    )
    expect(
      screen.getByRole('heading', { name: 'Day planner, calendar and Minimal home (Android)' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/never reads guest lists, notes or places/)).toBeInTheDocument()
    expect(screen.getByText('Calendar (read only)')).toBeInTheDocument()
  })
})
