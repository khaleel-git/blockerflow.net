import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../AppRoutes'
import { ARTICLES } from '../seo/articles'
import { ROUTE_META } from '../seo/routes'
import { DONATE_URL, MAC_ALLOW_UNINSTALLER_COMMAND, MAC_DOWNLOAD_URL, MAC_GUIDE_PATH, MAC_UNINSTALLER_URL, MAC_UNINSTALL_COMMAND } from '../seo/site'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('guide articles', () => {
  it.each(ARTICLES.map((a) => [a.slug, a.h1]))('renders %s with its media', (slug, h1) => {
    const { container } = renderAt(`/guides/${slug}`)
    const media = ARTICLES.find((a) => a.slug === slug)!.media
    expect(screen.getByRole('heading', { level: 1, name: h1 })).toBeInTheDocument()
    if (media?.kind === 'video') {
      expect(container.querySelector('video[src^="/assets/videos/"]')).not.toBeNull()
    } else if (media?.kind === 'screenshot') {
      expect(screen.getByRole('img', { name: media.alt })).toHaveAttribute('src', media.src)
    } else {
      // Guides with no clip and no matching screenshot run full width, with neither.
      expect(container.querySelector('video')).toBeNull()
      expect(container.querySelector('img[src^="/assets/screenshots/"]')).toBeNull()
    }
    expect(container.querySelector('script[type="application/ld+json"]')).not.toBeNull()
  })

  it('describes every piece of media it does show', () => {
    for (const a of ARTICLES) {
      if (!a.media) continue
      expect(a.media.caption, a.slug).not.toHaveLength(0)
      if (a.media.kind === 'screenshot') {
        expect(a.media.src, a.slug).toMatch(/^\/assets\/screenshots\/.+\.png$/)
        expect(a.media.alt, a.slug).not.toHaveLength(0)
      }
    }
  })

  it('sets the document title from the route metadata', () => {
    renderAt('/guides/how-to-block-porn-on-android')
    expect(document.title).toBe(
      ROUTE_META.find((m) => m.path === '/guides/how-to-block-porn-on-android')!.title,
    )
  })

  it('shows not found for an unknown guide', () => {
    renderAt('/guides/does-not-exist')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('keeps titles and descriptions within search result limits', () => {
    for (const m of ROUTE_META) {
      expect(m.title.length, m.path).toBeLessThanOrEqual(65)
      expect(m.description.length, m.path).toBeLessThanOrEqual(160)
    }
  })

  it('does not use dash punctuation in guide copy', () => {
    const text = JSON.stringify(ARTICLES)
    expect(text).not.toMatch(/ - | -- |—|–/)
  })

  it('puts the .dmg download link on the Mac install guide, at the top and at the end', () => {
    renderAt(MAC_GUIDE_PATH)
    const links = screen.getAllByRole('link', { name: 'Download Blockerflow for Mac' })
    expect(links).toHaveLength(2)
    for (const l of links) expect(l).toHaveAttribute('href', MAC_DOWNLOAD_URL)
    expect(MAC_DOWNLOAD_URL).toMatch(/^https:\/\/github\.com\/khaleel-git\/blockerflow\.net\/releases\/download\/mac-v[\d.]+\/Blockerflow-mac-[\d.]+\.dmg$/)
  })

  it('shows no download button on guides that have no file', () => {
    renderAt('/guides/how-to-block-porn-on-android')
    expect(screen.queryByRole('link', { name: 'Download Blockerflow for Mac' })).toBeNull()
  })

  it('shows the macOS damaged app command exactly once, with a copy button', () => {
    renderAt(MAC_GUIDE_PATH)
    const notes = screen.getAllByRole('note')
    const damaged = notes.filter((n) => n.textContent?.includes('xattr -cr /Applications/Blockerflow.app'))
    expect(damaged).toHaveLength(1)
    expect(document.body.textContent?.match(/xattr -cr \/Applications\/Blockerflow\.app/g)?.length).toBe(1)
  })

  it('shows the Screen Recording reset command exactly once, for people whose image check will not turn on', () => {
    renderAt(MAC_GUIDE_PATH)
    const notes = screen.getAllByRole('note')
    expect(notes).toHaveLength(5) // damaged warning, Screen Recording reset, no internet after deleting, uninstall, uninstaller not opened
    const reset = notes.filter((n) => n.textContent?.includes('tccutil reset ScreenCapture eu.khaleel.blockerflow'))
    expect(reset).toHaveLength(1)
    expect(document.body.textContent?.match(/tccutil reset ScreenCapture/g)?.length).toBe(1)
    expect(screen.getAllByRole('button', { name: 'Copy' })).toHaveLength(5)
  })

  it('tells Mac users how to get the internet back after deleting the running app (1.2.4)', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(screen.getByRole('heading', { name: 'Quitting, and if the internet stops' })).toBeInTheDocument()
    const net = screen.getAllByRole('note').filter((n) => n.textContent?.includes('networksetup -setwebproxystate Wi-Fi off'))
    expect(net).toHaveLength(1)
    expect(document.body.textContent).toContain('Version 1.5.1, 93 MB')
  })

  it('shows the command that allows the Mac uninstaller when macOS does not open it', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(screen.getByRole('heading', { name: 'macOS does not open the uninstaller' })).toBeInTheDocument()
    expect(MAC_ALLOW_UNINSTALLER_COMMAND).toContain('xattr -cr ~/Downloads/"Uninstall Blockerflow.app"')
    expect(screen.getAllByRole('note').filter((n) => n.textContent?.includes(MAC_ALLOW_UNINSTALLER_COMMAND))).toHaveLength(1)
  })

  it('offers the Mac uninstaller as a download and as one Terminal command', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(screen.getByRole('heading', { name: 'Uninstall Blockerflow' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Download the uninstaller' })).toHaveAttribute('href', MAC_UNINSTALLER_URL)
    expect(MAC_UNINSTALLER_URL).toMatch(/\/mac-v[\d.]+\/Uninstall-Blockerflow\.zip$/)
    expect(MAC_UNINSTALL_COMMAND).toMatch(/^bash -c "\$\(curl -fsSL https:\/\/github\.com\/khaleel-git\/blockerflow\.net\/releases\/download\/mac-v[\d.]+\/uninstall-blockerflow\.sh\)"$/)
    expect(screen.getAllByRole('note').filter((n) => n.textContent?.includes(MAC_UNINSTALL_COMMAND))).toHaveLength(1)
  })

  it('tells Mac users that 1.2.9 and older get no new lists, and what stays on the Mac (1.5.0)', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(document.body.textContent).toContain('versions 1.2.9 and older stopped getting new lists on 12 December 2026')
    expect(document.body.textContent).toContain('stay on this Mac. They are not uploaded')
  })

  it('explains the macOS 14 startup fix of Mac 1.2.9', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(document.body.textContent).toContain('Version 1.2.9 fixes a startup problem on macOS 14 and older')
  })

  it('explains Force SafeSearch of Mac 1.2.8', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(document.body.textContent).toContain('Version 1.2.8 turns Block image & video search into Force SafeSearch')
  })

  it('explains the block screen reasons and websites only Blocklist of Mac 1.2.7', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(document.body.textContent).toContain('The website Blocklist now takes only websites')
  })

  it('explains the Focus Mode address fix of Mac 1.2.6', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(document.body.textContent).toContain('Version 1.2.6 fixes Focus Mode for web addresses pasted in full.')
  })

  it('explains the per-site picture rules of Mac 1.2.5', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(document.body.textContent).toContain('Since version 1.2.5 the check depends on the site in front.')
  })

  it('shows the same support card as the home page on the Mac guide, with one PayPal link', () => {
    renderAt(MAC_GUIDE_PATH)
    expect(screen.getByRole('heading', { name: 'Blockerflow is free. Help me keep it that way.' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Donate via PayPal' })).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Donate via PayPal' })).toHaveAttribute('href', DONATE_URL)
    expect(screen.getByText('Apple Developer ID')).toBeInTheDocument()
    expect(DONATE_URL).toBe('https://www.paypal.com/paypalme/Khaleeleu')
  })

  it('shows no donation request on the Android guides', () => {
    renderAt('/guides/how-to-block-porn-on-android')
    expect(screen.queryByRole('link', { name: 'Donate via PayPal' })).toBeNull()
  })

  // A nowrap command inside a flex box once made the whole Mac guide wider than a phone screen (505px).
  // The command must be allowed to shrink and wrap, and the text column must be allowed to shrink.
  it('lets the copy command box shrink and wrap so the guide fits a phone screen', () => {
    const { container } = renderAt(MAC_GUIDE_PATH)
    const code = container.querySelector('[role="note"] code')!
    expect(code.className).toContain('min-w-0')
    expect(code.className).toContain('break-all')
    expect(code.className).not.toContain('whitespace-nowrap')
    expect(container.querySelector('h1')!.parentElement!.className).toContain('min-w-0')
  })
})
