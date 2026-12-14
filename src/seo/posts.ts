import type { VideoKey } from './videos'

/**
 * Blog posts, kept as data like the guides so the page, the llms.txt copy and the sitemap all
 * read the same text.
 *
 * Claims about Blockerflow are checked against the guides in articles.ts. Claims about other
 * products are checked against their own pages and dated, because prices change: see `checked`.
 */

/** A picture or interactive block placed after a section's text. */
export type PostVisual = 'models' | 'cost' | 'screens' | 'compare' | 'free' | 'chooser' | 'video' | 'roundup'

export interface PostSection {
  /** Anchor for the table of contents. */
  id: string
  heading: string
  paragraphs: string[]
  bullets?: string[]
  steps?: string[]
  visual?: PostVisual
}

export type PostTopic = 'Comparisons' | 'Faith' | 'Habits' | 'Product'

export interface Post {
  slug: string
  /** Browser tab and search result title, 65 characters at most. */
  title: string
  /** Search result snippet, 160 characters at most. */
  description: string
  h1: string
  topic: PostTopic
  /** Short line above the card title on the blog home. */
  kicker: string
  published: string
  updated: string
  readMinutes: number
  /** Three short takeaways shown in a box at the top. */
  summary: string[]
  intro: string
  video?: VideoKey
  sections: PostSection[]
  faq: { question: string; answer: string }[]
  /** Card colours on the blog home: two stops of a gradient. */
  accent: [string, string]
}

/** When the competitor facts in a post were last checked. */
export const COVENANT_EYES_CHECKED = 'December 2026'

/** Covenant Eyes' prices on its own website, as checked. */
export const COVENANT_EYES_PRICE = { monthly: 18, yearly: 198 }

/** One row of the side by side table. `true` and `false` render as a tick or a cross. */
export interface CompareRow {
  feature: string
  blockerflow: string | boolean
  covenantEyes: string | boolean
}

export const COMPARE_ROWS: CompareRow[] = [
  { feature: 'Price', blockerflow: 'Free', covenantEyes: `About $${COVENANT_EYES_PRICE.monthly} a month or $${COVENANT_EYES_PRICE.yearly} a year` },
  { feature: 'Blocks adult websites', blockerflow: true, covenantEyes: true },
  { feature: 'How accountability works', blockerflow: 'A partner stands in front of the off switch', covenantEyes: 'A partner reads reports of what was on screen' },
  { feature: 'Explicit pictures on screen', blockerflow: 'Checked and blocked on the device', covenantEyes: 'Blurred and flagged in a report' },
  { feature: 'Friend approves before protection goes off', blockerflow: true, covenantEyes: false },
  { feature: 'Screenshots sent to a partner', blockerflow: false, covenantEyes: 'Blurred screenshots in reports' },
  { feature: '24 hour delay option', blockerflow: true, covenantEyes: false },
  { feature: 'Blocks only Reels and Shorts, keeps the app', blockerflow: true, covenantEyes: false },
  { feature: 'Browsing checked on the device', blockerflow: true, covenantEyes: 'Screenshots are scanned and blurred on the device' },
  { feature: 'Android', blockerflow: true, covenantEyes: true },
  { feature: 'Windows and Mac', blockerflow: true, covenantEyes: true },
  { feature: 'iPhone', blockerflow: false, covenantEyes: true },
]

/** Free Android options other than Blockerflow, for the "other free blockers" section. */
export const FREE_OPTIONS = [
  {
    name: 'Private DNS with a family filter',
    what: 'Android Settings, Network, Private DNS. Enter a family filter hostname such as family-filter-dns.cleanbrowsing.org.',
    good: 'Free, works in every app, nothing to install.',
    catch: 'Anyone can switch it back off in the same settings screen in a few seconds.',
  },
  {
    name: 'Google SafeSearch',
    what: 'Filters explicit results in Google Search.',
    good: 'Free and already there.',
    catch: 'Only covers Google Search. Typing an address or using another search engine skips it.',
  },
  {
    name: 'Blockerflow',
    what: 'Blocks adult sites and searches, Reels and Shorts, and any app or site you add.',
    good: 'Free, with a partner, a 24 hour wait or a typing challenge before you can switch it off.',
    catch: 'No iPhone version yet.',
  },
]

/** When the products in the roundup were last checked on their own sites. */
export const ROUNDUP_CHECKED = 'December 2026'

/** Products in the roundup table, in column order. `free` marks the ones with no paid plan needed. */
export const ROUNDUP_PRODUCTS = [
  { key: 'blockerflow', name: 'Blockerflow', free: true },
  { key: 'acutis', name: 'Acutis Firewall', free: true },
  { key: 'dns', name: 'Family DNS filter', free: true },
  { key: 'blockerx', name: 'BlockerX', free: false },
  { key: 'canopy', name: 'Canopy', free: false },
  { key: 'covenantEyes', name: 'Covenant Eyes', free: false },
] as const

export type RoundupKey = (typeof ROUNDUP_PRODUCTS)[number]['key']

export interface RoundupRow {
  feature: string
  values: Record<RoundupKey, string | boolean>
}

/**
 * Each value is from the product's own page, read December 2026: blockerx.net (home page prices, its
 * pricing page was a placeholder), canopy.us/pricing, f-droid.org (Acutis Firewall), CleanBrowsing's family
 * filter as in the Covenant Eyes post, and the Covenant Eyes facts above. Products whose pages could not be
 * read (BlockP, HaramBlur) are left out rather than described from memory.
 */
export const ROUNDUP_ROWS: RoundupRow[] = [
  {
    feature: 'Free without a trial',
    values: { blockerflow: true, acutis: true, dns: true, blockerx: '3 day trial', canopy: '7 day trial', covenantEyes: false },
  },
  {
    feature: 'Price',
    values: {
      blockerflow: 'Free',
      acutis: 'Free',
      dns: 'Free',
      blockerx: 'About $110 a year at its sale price',
      canopy: 'From $8.33 a month, billed yearly',
      covenantEyes: `About $${COVENANT_EYES_PRICE.yearly} a year`,
    },
  },
  {
    feature: 'Blocks adult websites',
    values: { blockerflow: true, acutis: true, dns: true, blockerx: true, canopy: true, covenantEyes: true },
  },
  {
    feature: 'Explicit pictures',
    values: {
      blockerflow: 'Checked on the device',
      acutis: false,
      dns: false,
      blockerx: 'Says it identifies them',
      canopy: 'AI filtering',
      covenantEyes: 'Blurred in reports',
    },
  },
  {
    feature: 'Accountability partner',
    values: {
      blockerflow: 'Before it comes off',
      acutis: false,
      dns: false,
      blockerx: 'Paid plans',
      canopy: true,
      covenantEyes: 'Reports afterwards',
    },
  },
  {
    feature: 'Blocks Reels and Shorts only',
    values: { blockerflow: true, acutis: false, dns: false, blockerx: false, canopy: false, covenantEyes: false },
  },
  {
    feature: 'Platforms',
    values: {
      blockerflow: 'Android, Windows, Mac',
      acutis: 'Android 10 or newer',
      dns: 'Any device',
      blockerx: 'Android, iPhone, Windows, Mac, Chrome',
      canopy: 'Android, iPhone, Windows, Mac, Chrome',
      covenantEyes: 'Android, iPhone, Windows, Mac',
    },
  },
]

export const POSTS: Post[] = [
  {
    slug: 'best-free-porn-blockers',
    title: 'Best Free Porn Blockers in 2026: Which Are Really Free',
    description:
      'We checked six porn blockers for what is free and what is a trial: Blockerflow, Acutis Firewall, family DNS, BlockerX, Canopy and Covenant Eyes.',
    h1: 'The best free porn blockers in 2026, and which ones are really free',
    topic: 'Comparisons',
    kicker: 'Roundup',
    published: '2026-12-14T14:30:00+01:00',
    updated: '2026-12-14T16:30:00+01:00',
    readMinutes: 7,
    accent: ['#059669', '#0EA5E9'],
    summary: [
      'Three of the six are free with no trial: Blockerflow, Acutis Firewall and a family DNS filter.',
      'Only Blockerflow of the free ones checks explicit pictures and puts a partner in front of the off switch.',
      'If you need iPhone, the paid ones cover it and Blockerflow does not yet.',
    ],
    intro:
      'Search for a free porn blocker and most of what comes up is a free download with a paid plan behind it. So we checked six options on their own websites in December 2026 and sorted them by what you get without paying. One note first: we make Blockerflow, which is one of the six. Read it with that in mind; we say plainly where something else is the better pick.',
    sections: [
      {
        id: 'short-answer',
        heading: 'The short answer',
        paragraphs: [
          'There is no single best blocker for everyone. If you want one that is free on Android, Windows and Mac, checks explicit pictures on the device, and asks a partner before it can be switched off, Blockerflow is built for that. If you only need simple site blocking on Android and want open source, Acutis Firewall is a good free choice. If you need iPhone, or a parent dashboard, a paid app such as Canopy or Covenant Eyes fits better.',
        ],
      },
      {
        id: 'how-we-checked',
        heading: 'How we checked',
        paragraphs: [
          'Every fact about another product comes from that product\'s own website or store listing, read in December 2026, not from memory or other reviews. We compared platforms, what works without paying, website blocking, picture checking, accountability, and how hard protection is to switch off. Products whose own pages we could not read are left out rather than guessed at. Blockerflow facts are checked against the app itself.',
        ],
      },
      {
        id: 'free-or-trial',
        heading: 'Free, or a free trial?',
        paragraphs: [
          'Many blockers are free to install and then ask for a subscription for the parts that matter, such as image detection, a partner or uninstall protection. That is fair for a paid product, but it is not free. In this roundup, free means it keeps working at full strength without paying, with no trial running out.',
        ],
      },
      {
        id: 'at-a-glance',
        heading: 'The six at a glance',
        paragraphs: [
          'Ticks and crosses are what each product says on its own site. Prices change, so check the product before you buy.',
        ],
        visual: 'roundup',
      },
      {
        id: 'blockerflow',
        heading: 'Blockerflow: free, with pictures checked and a partner at the switch',
        paragraphs: [
          'Blockerflow blocks adult websites and searches from a list of over a million sites, and checks the screen for explicit pictures with an image model that runs on your own device. It can also block only Reels, Shorts and Spotlight while the rest of each app keeps working.',
          'What makes it hard to switch off is the accountability partner. Before protection comes off, one of these has to agree:',
        ],
        bullets: [
          'Friend: a person approves or denies by email, from any email app, with nothing to install.',
          'Time Delay: a wait of 24 hours, 48 hours, 3 days or 7 days.',
          'Typing challenge or AI Coach: a pause to think before you decide.',
          'Password: one someone else keeps.',
        ],
      },
      {
        id: 'acutis',
        heading: 'Acutis Firewall: free and open source, sites only',
        paragraphs: [
          'Acutis Firewall is a free, open source Android app on F-Droid, under the MIT License, for Android 10 or newer. It runs a local VPN on the phone that answers not found for adult websites, so it works across apps as well as browsers, with no account, ads or tracking.',
          'It blocks by web address only. It does not look at pictures, and it has no partner to stop it being turned off. It is a good choice if you want something simple and open source, and the self control is yours.',
        ],
      },
      {
        id: 'dns',
        heading: 'A family DNS filter: free, no app, easy to undo',
        paragraphs: [
          'Android can send every web address lookup to a filtering service. A family filter such as CleanBrowsing answers nothing for adult sites, in every app, with nothing to install:',
        ],
        steps: [
          'Open Settings, Network and internet, Private DNS.',
          'Choose Private DNS provider hostname.',
          'Enter family-filter-dns.cleanbrowsing.org and save.',
        ],
      },
      {
        id: 'dns-catch',
        heading: 'The catch with DNS',
        paragraphs: [
          'Anyone can switch it back off in the same screen in a few seconds, and it never sees pictures. It is a good first layer for a family phone, but on its own it will not hold on a bad night.',
        ],
      },
      {
        id: 'windows-mac',
        heading: 'Free options on Windows and Mac',
        paragraphs: [
          'Acutis Firewall is Android only, so on a computer the free choices are different.',
        ],
        bullets: [
          'Blockerflow: free on Windows and Mac, with adult site blocking and the picture check. On Windows the picture check is built in; on a Mac it needs macOS 14 or newer and Screen Recording allowed.',
          'Cold Turkey Blocker: its free version blocks the websites you list, with timed blocks, on Windows and Mac. Locking a block so it cannot be stopped, uninstall prevention and blocking apps are in Pro, a one time purchase with a 7 day trial.',
          'A family DNS filter: set it in the network settings of Windows or macOS. Free, but as easy to undo as on a phone.',
        ],
      },
      {
        id: 'paid',
        heading: 'The paid ones: BlockerX, Canopy and Covenant Eyes',
        paragraphs: [
          'These three are good products that cost money after a trial or from the start. Here is what the money buys.',
        ],
        bullets: [
          'BlockerX: a 3 day free trial, then about $110 a year or $200 once at the sale prices on its site. It says it identifies explicit images, and its paid plans include an accountability partner.',
          'Canopy: a 7 day free trial and no free plan, from $8.33 a month billed yearly. Built for parents, with AI filtering of pornographic content and a camera filter for a child\'s phone.',
          `Covenant Eyes: about $${COVENANT_EYES_PRICE.yearly} a year. Its partner model is reports afterwards: screenshots are blurred and your partner reviews them.`,
          'All three run on iPhone, which Blockerflow does not yet.',
        ],
      },
      {
        id: 'choose',
        heading: 'Which one should you pick?',
        paragraphs: [],
        bullets: [
          'You want it free and hard to switch off: Blockerflow, with a Friend or Time Delay as your partner.',
          'You want free and open source, and simple site blocking is enough: Acutis Firewall.',
          'You want a quick filter on a family phone with nothing to install: a family DNS filter.',
          'You need iPhone: one of the paid three. Canopy if it is for a child, Covenant Eyes if you want reports for an adult partner.',
        ],
      },
    ],
    faq: [
      {
        question: 'What is the best completely free porn blocker?',
        answer:
          'Of the six we checked, Blockerflow is the only free one that checks explicit pictures and asks an accountability partner before it can be switched off. It runs on Android, Windows and Mac. Acutis Firewall and a family DNS filter are free too, but block by web address only.',
      },
      {
        question: 'Is BlockerX free?',
        answer:
          'BlockerX offers a 3 day free trial. Its site lists a yearly plan and a one time lifetime plan; we did not find a free plan.',
      },
      {
        question: 'Is Canopy free?',
        answer:
          'No. Canopy says it is a paid app with a 7 day free trial and no free plan.',
      },
      {
        question: 'Do free porn blockers work on iPhone?',
        answer:
          'Of the free options here, only a DNS filter works on iPhone. Blockerflow and Acutis Firewall are not on iPhone. BlockerX, Canopy and Covenant Eyes are, as paid apps.',
      },
      {
        question: 'Can a VPN get around a free porn blocker?',
        answer:
          'It depends on how it blocks. A VPN can route around a DNS filter. On Android, Blockerflow reads the address in supported browsers and checks pictures on the screen, so a VPN does not hide the page from it. On Windows a VPN that skips the system proxy also skips the blocker, which our guide to making Blockerflow hard to bypass on Windows covers.',
      },
    ],
  },
  {
    slug: 'free-covenant-eyes-alternative-android',
    title: 'Best Free Porn Blocker for Android: Covenant Eyes Alternative',
    description:
      'Looking for a free Covenant Eyes alternative? Compare price, accountability and features, and see the best free porn blocker for Android in 2026.',
    h1: 'The best free porn blocker for Android, and a free alternative to Covenant Eyes',
    topic: 'Comparisons',
    kicker: 'Comparison',
    published: '2026-12-14T09:00:00+01:00',
    updated: '2026-12-14T09:00:00+01:00',
    readMinutes: 7,
    accent: ['#4F46E5', '#0EA5E9'],
    video: 'covenantAlt',
    summary: [
      `Covenant Eyes works, but it costs about $${COVENANT_EYES_PRICE.yearly} a year, and it tells your partner after the fact.`,
      'Blockerflow is free, and puts your partner in front of the off switch, before anything happens.',
      'Pick Covenant Eyes if you need iPhone or want screenshot reports. Pick Blockerflow if you are on Android and want it free.',
    ],
    intro:
      'Covenant Eyes is the name most people hear first, often from a pastor, a counsellor or a friend in recovery. It has helped a lot of people. It is also a subscription, and for a student, a young family or anyone outside a rich country, the price is a real barrier. This guide compares the two approaches honestly, shows what each costs, and lists the free porn blockers for Android that actually hold up.',
    sections: [
      {
        id: 'two-models',
        heading: 'Two ways a blocker can keep you accountable',
        paragraphs: [
          'Every accountability app answers one question: when do the people who care about you get involved?',
          'Covenant Eyes answers "afterwards". Its Screen Accountability takes screenshots at random, scans them for explicit content, blurs them on the device, and sends a report to the partner you chose. The conversation happens after the fact.',
          'Blockerflow answers "before". It blocks the content, and then guards the off switch. Turning off the adult content blocker or uninstalling the app has to go through your partner first: a friend who approves by email, a 24 hour wait, or a typing challenge. The conversation happens before the relapse, at the one moment it can still change the outcome.',
          'Neither is wrong. Some people need the honesty of a report. Many more relapse because a blocker came off in two taps at one in the morning, and for them the gate matters more than the report.',
        ],
        visual: 'models',
      },
      {
        id: 'cost',
        heading: 'What Covenant Eyes costs',
        paragraphs: [
          `When we checked in ${COVENANT_EYES_CHECKED}, Covenant Eyes cost about $${COVENANT_EYES_PRICE.monthly} a month or $${COVENANT_EYES_PRICE.yearly} a year on its own website, a little more through the app stores, with a lifetime option as well. One plan covers a household. Prices change, so check their site for the current figure.`,
          'Recovery is rarely quick. Over five years, the yearly plan comes to around a thousand dollars. Blockerflow costs nothing, and is kept free by donations.',
        ],
        visual: 'cost',
      },
      {
        id: 'blockerflow',
        heading: 'Blockerflow: a free Covenant Eyes alternative for Android',
        paragraphs: [
          'Blockerflow is a free blocker for Android, Windows and Mac. On Android it blocks adult websites and adult image and video searches across browsers and apps, and it can block only the short video feeds (Instagram Reels, YouTube Shorts, Snapchat Spotlight, Facebook Reels) while leaving messages and normal videos working.',
          'The part that makes it a real alternative is the accountability partner. You choose one of four:',
        ],
        bullets: [
          'Friend: a trusted person gets an email with approve and deny links and a six digit PIN. They do not need the app, and your phone never receives the PIN, so it cannot be found on the device.',
          'Time Delay: every change waits 24 hours. Urges rarely last that long.',
          'Myself: you type out a long list of random words before anything changes. Often you change your mind halfway through.',
          'AI Coach: you explain your reason and a strict coach decides. If it cannot be reached, it offers the 24 hour timer instead, never a free pass.',
        ],
        visual: 'screens',
      },
      {
        id: 'side-by-side',
        heading: 'Blockerflow and Covenant Eyes side by side',
        paragraphs: [
          'Tap "Only the differences" to hide the rows where they are the same.',
        ],
        visual: 'compare',
      },
      {
        id: 'other-free',
        heading: 'Other free porn blockers for Android',
        paragraphs: [
          'If you want something free, these are the honest options. The first two cost nothing and are worth turning on whatever else you use. Their weakness is the same: they are easy to switch off, which is exactly when they are needed most.',
        ],
        visual: 'free',
      },
      {
        id: 'choose',
        heading: 'Which one should you choose?',
        paragraphs: [
          'Answer three questions and we will tell you, even if the answer is not us.',
        ],
        visual: 'chooser',
      },
      {
        id: 'video',
        heading: 'The comparison in 78 seconds',
        paragraphs: [
          'The same comparison as a short video: how each app handles accountability, what each costs over five years, and which one fits you.',
        ],
        visual: 'video',
      },
      {
        id: 'setup',
        heading: 'Set it up in five minutes',
        paragraphs: [],
        steps: [
          'Install Blockerflow from Google Play and complete setup, which includes granting the Accessibility Service permission.',
          'On the Blocking tab, switch on the adult content blocker, and any feeds you want gone.',
          'Tap Edit on Accountability partner and choose Friend or Time Delay. Save Partner.',
          'Open Settings with the gear and switch on Uninstall protection, then approve the device admin request.',
          'In the Advanced group, switch on Block unsupported browsers so a second browser cannot get around it.',
        ],
      },
    ],
    faq: [
      {
        question: 'Is there a free version of Covenant Eyes?',
        answer:
          'Covenant Eyes offers a free Victory app with recovery content, but its blocking and Screen Accountability need a paid plan. If you need blocking with accountability for free on Android, Blockerflow is built for that.',
      },
      {
        question: 'Does Blockerflow send screenshots to my partner?',
        answer:
          'No. Blockerflow does not take screenshots or send reports. Your partner is involved before protection can be switched off, not afterwards. If you specifically want screenshot reports, Covenant Eyes does that.',
      },
      {
        question: 'Does my accountability partner need to install anything?',
        answer:
          'No. A Friend partner gets an email with approve and deny links and a PIN, so any email app works.',
      },
      {
        question: 'Can I just uninstall Blockerflow?',
        answer:
          'Not on impulse. With Uninstall protection on, Android refuses to remove the app, and turning that off goes through your accountability partner. There is a clean route in Settings if you really want it gone.',
      },
      {
        question: 'Is Blockerflow on iPhone?',
        answer:
          'Not yet. It runs on Android, Windows and Mac.',
      },
      {
        question: 'How is Blockerflow free?',
        answer:
          'Donations keep it free. It has no third party advertising SDKs and does not sell your data.',
      },
    ],
  },
]

/** Posts planned next, shown on the blog home as coming soon. Not linked, not in the sitemap. */
export const UPCOMING: { title: string; topic: PostTopic }[] = [
  { title: 'Why blockers get switched off at 1am, and what to put in the way', topic: 'Habits' },
  { title: 'Christian accountability without a monthly subscription', topic: 'Faith' },
  { title: 'Lowering the gaze on a smartphone: a practical guide for Muslims', topic: 'Faith' },
  { title: 'Reels, Shorts and the slide: how short video feeds lead to porn', topic: 'Habits' },
]

export const POST_TOPICS: PostTopic[] = ['Comparisons', 'Faith', 'Habits', 'Product']

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug)
}

/** Readable date, fixed to English so the prerendered page and the browser agree. */
export function formatPostDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}
