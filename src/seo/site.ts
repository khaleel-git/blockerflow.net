export const SITE_URL = 'https://blockerflow.net'
export const SITE_NAME = 'Blockerflow'
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=eu.khaleel.blockerflow'
export const MAC_GUIDE_PATH = '/guides/how-to-install-blockerflow-on-mac/'
/** The Microsoft Store listing for the Windows app. */
export const WINDOWS_STORE_URL = 'https://apps.microsoft.com/store/detail/9MSPSNKXFG4W?cid=DevShareMCLPCS'
const MAC_RELEASE = 'https://github.com/khaleel-git/blockerflow.net/releases/download/mac-v1.5.1'
/** The .dmg attached to the mac-v1.5.1 GitHub release of this repository. */
export const MAC_DOWNLOAD_URL = `${MAC_RELEASE}/Blockerflow-mac-1.5.1.dmg`
/** Takes the download mark off the uninstaller, which Apple has not notarized, and opens it. */
export const MAC_ALLOW_UNINSTALLER_COMMAND = 'xattr -cr ~/Downloads/"Uninstall Blockerflow.app" && open ~/Downloads/"Uninstall Blockerflow.app"'
/** The uninstaller on the same release: an app with a window, and the same script for Terminal. */
export const MAC_UNINSTALLER_URL = `${MAC_RELEASE}/Uninstall-Blockerflow.zip`
export const MAC_UNINSTALL_COMMAND = `bash -c "$(curl -fsSL ${MAC_RELEASE}/uninstall-blockerflow.sh)"`
/** The YouTube channel with the demo films. */
export const YOUTUBE_URL = 'https://www.youtube.com/@Get_BlockerFlow'
/** Blockerflow's social pages (owner, 2026-12-10), in the footer's order. */
export const SOCIALS = [
  { name: 'YouTube', url: YOUTUBE_URL },
  { name: 'Instagram', url: 'https://www.instagram.com/blockerflow_net/' },
  { name: 'Facebook', url: 'https://www.facebook.com/blockerflow/' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@blockerflow' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/blockerflow/' },
  { name: 'X (Twitter)', url: 'https://x.com/oo_khaleel' },
  { name: 'GitHub', url: 'https://github.com/khaleel-git/blockerflow.net' },
]
/** Directories that list Blockerflow. */
export const LISTINGS = [
  { name: 'AppAgg', url: 'https://appagg.com/windows/productivity/blockerflow-44581061.html?hl=en' },
  { name: 'FoundrList', url: 'https://www.foundrlist.com/product/blockerflow' },
]
/**
 * Blockerflow's own pages elsewhere, for search engines (schema.org sameAs). Not the X account (the
 * founder's own) or the GitHub repository (the website's code).
 */
export const SAME_AS = [
  PLAY_STORE_URL,
  WINDOWS_STORE_URL,
  ...SOCIALS.filter((s) => !['X (Twitter)', 'GitHub'].includes(s.name)).map((s) => s.url),
]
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
