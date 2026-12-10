import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import { GooglePlayBadge } from '../components/GooglePlayBadge'
import { AppScreenshot } from '../components/AppScreenshot'
import { JsonLd } from '../components/JsonLd'
import { ARTICLES, isAndroidGuide } from '../seo/articles'
import { ANDROID_APP, ORGANIZATION } from '../seo/apps'
import { PLAY_STORE_URL, SITE_URL, absoluteUrl } from '../seo/site'

const WHAT_IT_DOES = [
  'Blocks adult websites and searches, checked on your phone: nothing you browse is uploaded.',
  'Separate switches for Instagram and Facebook Reels, YouTube Shorts, Snapchat Spotlight, WhatsApp and Telegram channels and X videos. Messages keep working.',
  'Focus Mode: named, optionally time-boxed sessions that block your chosen apps and sites.',
  'An accountability partner has to agree before a block comes off: a friend by email, a typing challenge, a 24 hour wait or the AI Coach.',
  'Uninstall protection, so removing the app is not a shortcut around it.',
]

const SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    ORGANIZATION,
    ANDROID_APP,
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Android', item: absoluteUrl('/android') },
      ],
    },
  ],
}

/** Its own crawlable page for the Play listing (owner, 2026-12-10: Google had not indexed the Play page). */
export function Android() {
  usePageMeta('/android')
  const androidGuides = ARTICLES.filter(isAndroidGuide)

  return (
    <>
      <JsonLd data={SCHEMA} />
      <section className="mx-auto max-w-3xl px-6 pb-12 pt-20 text-center sm:pt-28">
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Blockerflow for Android on Google Play
        </h1>
        <p className="mt-6 text-lg text-ink-muted">
          A free porn and distraction blocker for Android phones and tablets (Android 7.0 or later),
          with a partner who has to agree before you switch it off.
        </p>
        <div className="mt-8 flex justify-center">
          <GooglePlayBadge />
        </div>
        <p className="mt-4 text-sm text-ink-muted">
          Play Store link:{' '}
          <a href={PLAY_STORE_URL} className="break-all text-primary hover:underline">
            {PLAY_STORE_URL}
          </a>
        </p>
      </section>

      <section className="mx-auto grid max-w-5xl gap-12 px-6 pb-16 lg:grid-cols-[1fr_260px] lg:items-start">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">What the Android app does</h2>
          <ul className="mt-4 space-y-3 text-ink-muted">
            {WHAT_IT_DOES.map((line) => (
              <li key={line} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-12 font-display text-2xl font-semibold text-ink">Set it up</h2>
          <p className="mt-4 text-ink-muted">
            Install it from Google Play, then follow the{' '}
            <Link to="/guide/" className="font-medium text-primary hover:underline">
              setup guide
            </Link>
            : permissions, blocklist, Focus Mode, accountability partner and uninstall protection.
          </p>
        </div>
        <AppScreenshot
          src="/assets/screenshots/01-blocking.png"
          alt="Blockerflow's Blocking tab on an Android phone"
          caption="The Blocking tab"
        />
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <h2 className="font-display text-2xl font-semibold text-ink">Android guides</h2>
        <ul className="mt-4 space-y-2">
          {androidGuides.map((a) => (
            <li key={a.slug}>
              <Link to={`/guides/${a.slug}/`} className="font-medium text-primary hover:underline">
                {a.h1} &rarr;
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
