import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { OPEN_CONSENT_EVENT } from './ConsentBanner'
import { Wordmark } from './Wordmark'
import { BrandIcon } from './BrandIcon'
import { LISTINGS, MAC_GUIDE_PATH, PLAY_STORE_URL, SOCIALS, WINDOWS_STORE_URL } from '../seo/site'

const linkClass = 'text-ink-muted transition-colors hover:text-ink'

/** An outside link with its brand mark in front, as AppAgg's footer does. */
function External({ href, name }: { href: string; name: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 ${linkClass}`}>
      <BrandIcon name={name} />
      {name}
    </a>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">{children}</ul>
    </div>
  )
}

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-outline bg-surface">
      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-12 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Wordmark />
          <p className="mt-3 text-sm text-ink-muted">
            A free blocker for Android, Mac and Windows, with a partner who has to agree before you switch it off.
          </p>
          <p className="mt-5 text-xs font-semibold text-ink">Listed on</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {LISTINGS.map((l) => (
              <a
                key={l.name}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-outline px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-primary hover:text-ink"
              >
                {l.name} &rarr;
              </a>
            ))}
          </div>
        </div>
        <Group title="Get the app">
          <li><External href={PLAY_STORE_URL} name="Google Play" /></li>
          <li><External href={WINDOWS_STORE_URL} name="Microsoft Store" /></li>
          <li><Link to={MAC_GUIDE_PATH} className={`inline-flex items-center gap-2 ${linkClass}`}><BrandIcon name="Mac" />Mac</Link></li>
        </Group>
        <Group title="Get help">
          <li><Link to="/android/" className={linkClass}>Android app</Link></li>
          <li><Link to="/guide/" className={linkClass}>Setup</Link></li>
          <li><Link to="/guides/" className={linkClass}>Guides</Link></li>
          <li><Link to="/blogs/" className={linkClass}>Blog</Link></li>
          <li><Link to="/dashboard/" className={linkClass}>Dashboard</Link></li>
          <li><Link to="/feedback/" className={linkClass}>Request a feature</Link></li>
          <li><Link to="/feedback/" className={linkClass}>Report a bug</Link></li>
          <li><a href="mailto:support@blockerflow.net" className={linkClass}>Contact support</a></li>
        </Group>
        <Group title="Follow">
          {SOCIALS.map((s) => (
            <li key={s.name}><External href={s.url} name={s.name} /></li>
          ))}
        </Group>
        <Group title="Legal">
          <li><Link to="/privacy/" className={linkClass}>Privacy Policy</Link></li>
          <li><Link to="/terms/" className={linkClass}>Terms &amp; Conditions</Link></li>
          <li>
            <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className={linkClass}>
              Analytics settings
            </button>
          </li>
        </Group>
      </div>
      <div className="border-t border-outline">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-6 py-5 text-xs text-ink-muted sm:flex-row sm:justify-between">
          <p>&copy; {year} Blockerflow</p>
          <p>
            <Link to="/support/" className={linkClass}>Support the project</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <a href="https://khaleel.eu" target="_blank" rel="noopener noreferrer" className={linkClass}>Made by Khaleel</a>
          </p>
        </div>
      </div>
    </footer>
  )
}
