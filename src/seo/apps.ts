import { MAC_DOWNLOAD_URL, PLAY_STORE_URL, SAME_AS, SITE_NAME, SITE_URL, WINDOWS_STORE_URL, absoluteUrl } from './site'

const ICON = `${SITE_URL}/assets/icon-512.png`
const DESCRIPTION =
  'Free porn blocker: blocks adult sites and searches, checks explicit pictures on the device, blocks Reels and Shorts, backed by an accountability partner and uninstall protection.'

/** The same claims as the home page and the privacy policy, nothing more. */
const FEATURES = [
  'Blocks adult websites from a list of over 1.1 million domains, checked on the device',
  'Checks the screen for explicit pictures with an image model that runs on the device; pictures are not uploaded, unless you add a pixelated screenshot to a report on Android',
  'Blocks Instagram and Facebook Reels, YouTube Shorts and Snapchat Spotlight while messages keep working',
  'Accountability partner: a friend by email, a password, a time delay, a typing challenge or an AI coach before protection comes off',
  'Uninstall protection',
  'Focus Mode sessions',
  'Free, with no ads and no subscription',
]
const FREE = { '@type': 'Offer', price: '0', priceCurrency: 'USD' }

/** The organisation behind the apps, with its pages elsewhere (Play, Microsoft Store, YouTube). */
export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: ICON,
  sameAs: SAME_AS,
}

/** The Android app on Google Play: installUrl points crawlers at the Play listing. */
export const ANDROID_APP = {
  '@type': 'MobileApplication',
  '@id': `${SITE_URL}/#android`,
  name: `${SITE_NAME} for Android`,
  operatingSystem: 'Android 7.0 or later',
  applicationCategory: 'LifestyleApplication',
  description: DESCRIPTION,
  featureList: FEATURES,
  url: absoluteUrl('/android'),
  installUrl: PLAY_STORE_URL,
  downloadUrl: PLAY_STORE_URL,
  sameAs: PLAY_STORE_URL,
  image: ICON,
  offers: FREE,
  publisher: { '@id': ORGANIZATION['@id'] },
}

export const WINDOWS_APP = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#windows`,
  name: `${SITE_NAME} for Windows`,
  operatingSystem: 'Windows',
  applicationCategory: 'LifestyleApplication',
  description: DESCRIPTION,
  featureList: FEATURES,
  url: `${SITE_URL}/`,
  installUrl: WINDOWS_STORE_URL,
  downloadUrl: WINDOWS_STORE_URL,
  sameAs: WINDOWS_STORE_URL,
  image: ICON,
  offers: FREE,
  publisher: { '@id': ORGANIZATION['@id'] },
}

export const MAC_APP = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#macos`,
  name: `${SITE_NAME} for Mac`,
  operatingSystem: 'macOS 12.3 or later',
  applicationCategory: 'LifestyleApplication',
  description: DESCRIPTION,
  featureList: FEATURES,
  url: absoluteUrl('/guides/how-to-install-blockerflow-on-mac'),
  downloadUrl: MAC_DOWNLOAD_URL,
  image: ICON,
  offers: FREE,
  publisher: { '@id': ORGANIZATION['@id'] },
}
