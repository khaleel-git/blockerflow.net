import { MAC_DOWNLOAD_URL, PLAY_STORE_URL, SAME_AS, SITE_NAME, SITE_URL, WINDOWS_STORE_URL, absoluteUrl } from './site'

const ICON = `${SITE_URL}/assets/icon-512.png`
const DESCRIPTION =
  'Blocks adult content and distracting social video feeds, backed by an accountability partner and uninstall protection.'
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
  url: absoluteUrl('/guides/how-to-install-blockerflow-on-mac'),
  downloadUrl: MAC_DOWNLOAD_URL,
  image: ICON,
  offers: FREE,
  publisher: { '@id': ORGANIZATION['@id'] },
}
