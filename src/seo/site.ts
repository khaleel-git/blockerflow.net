export const SITE_URL = 'https://blockerflow.net'
export const SITE_NAME = 'Blockerflow'
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=eu.khaleel.blockerflow'
export const MAC_GUIDE_PATH = '/guides/how-to-install-blockerflow-on-mac/'
/** The Microsoft Store listing for the Windows app. */
export const WINDOWS_STORE_URL = 'https://apps.microsoft.com/store/detail/9MSPSNKXFG4W?cid=DevShareMCLPCS'
/** The .dmg attached to the mac-v1.2.9 GitHub release of this repository. */
export const MAC_DOWNLOAD_URL =
  'https://github.com/khaleel-git/blockerflow.net/releases/download/mac-v1.2.9/Blockerflow-mac-1.2.9.dmg'
/** The YouTube channel with the demo films. */
export const YOUTUBE_URL = 'https://www.youtube.com/@Get_BlockerFlow'
/**
 * Blockerflow's own pages elsewhere, for search engines (schema.org sameAs). The Facebook page is
 * missing: add its URL here once the owner gives it.
 */
export const SAME_AS = [PLAY_STORE_URL, WINDOWS_STORE_URL, YOUTUBE_URL]
export const ANDROID_PATH = '/android/'
export const DONATE_URL = 'https://www.paypal.com/paypalme/Khaleeleu'
export const FUNDING_ISSUE_URL = 'https://github.com/khaleel-git/blockerflow.net/issues/1'
export const OG_IMAGE = `${SITE_URL}/assets/feature-graphic.png`
/**
 * When the guide pages were first published. Schema dates carry a time and a UTC offset: Google
 * reports a bare date as "missing a timezone" on video uploadDate.
 */
export const PUBLISHED = '2026-10-08T09:00:00+02:00'
/** When the guides were last revised and their current videos were uploaded. */
export const UPDATED = '2026-10-11T12:00:00+02:00'

/** Cloudflare Pages redirects every page to its trailing slash URL, so that is the canonical form. */
export function absoluteUrl(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}/`
}
