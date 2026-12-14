// Plain text versions of the site for AI assistants and answer engines (the llms.txt convention,
// https://llmstxt.org). Built from the same data as the pages, so they cannot drift from them.
import { ARTICLES, type Article, type ArticleNotice } from './articles'
import { COMPARE_ROWS, COVENANT_EYES_CHECKED, FREE_OPTIONS, POSTS, ROUNDUP_CHECKED, ROUNDUP_PRODUCTS, ROUNDUP_ROWS, type Post } from './posts'
import { ROUTE_META } from './routes'
import { VIDEOS } from './videos'
import { MAC_GUIDE_PATH, PLAY_STORE_URL, SITE_URL, WINDOWS_STORE_URL, YOUTUBE_URL, absoluteUrl } from './site'

/** Crawlers that fetch pages for AI search answers and model training. All are allowed. */
export const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'CCBot',
  'Meta-ExternalAgent',
  'Amazonbot',
  'DuckAssistBot',
  'MistralAI-User',
]

export function robotsTxt(): string {
  const ai = AI_CRAWLERS.map((bot) => `User-agent: ${bot}`).join('\n')
  // /cdn-cgi/ is Cloudflare's, not the site's: its email-protection link shows up as a 404 in
  // Search Console when crawled. Each group repeats it, because a crawler named in a group of its
  // own ignores the * group.
  const rules = 'Allow: /\nDisallow: /cdn-cgi/\n'
  return (
    `User-agent: *\n${rules}\n` +
    `# AI search and assistant crawlers are welcome to read and cite this site.\n${ai}\n${rules}\n` +
    `Sitemap: ${SITE_URL}/sitemap.xml\n`
  )
}

/** Where a guide's markdown copy is served. */
export function articleMarkdownPath(slug: string): string {
  return `/guides/${slug}.md`
}

const SUMMARY =
  'Blockerflow is a free blocker for Android, Windows and Mac. It blocks porn and adult content, ' +
  'and distracting social video feeds such as Instagram Reels, YouTube Shorts and Snapchat Spotlight, ' +
  'backed by an accountability partner and uninstall protection so it cannot be switched off on impulse.'

function notice(n: ArticleNotice): string {
  return `> **${n.title}**\n> ${n.body}\n>\n> \`\`\`\n> ${n.command}\n> \`\`\`\n>\n> ${n.after}`
}

/** One guide as markdown, with the same content as its page. */
export function articleMarkdown(a: Article): string {
  const out = [`# ${a.h1}`, '', `Source: ${absoluteUrl(`/guides/${a.slug}`)}`, '', a.intro]
  if (a.download) out.push('', `Download: [${a.download.label}](${a.download.href}). ${a.download.note}`)
  if (a.notice) out.push('', notice(a.notice))
  for (const s of a.sections) {
    out.push('', `## ${s.heading}`)
    for (const p of s.paragraphs) out.push('', p)
    if (s.steps) out.push('', ...s.steps.map((step, i) => `${i + 1}. ${step}`))
    if (s.notice) out.push('', notice(s.notice))
  }
  if (a.faq.length) {
    out.push('', '## Frequently asked questions')
    for (const f of a.faq) out.push('', `### ${f.question}`, '', f.answer)
  }
  return out.join('\n') + '\n'
}

/** Where a blog post's markdown copy is served. */
export function postMarkdownPath(slug: string): string {
  return `/blogs/${slug}.md`
}

function cell(v: string | boolean): string {
  return v === true ? 'Yes' : v === false ? 'No' : v
}

/** The text a post's interactive pictures carry, so a reader of the markdown copy misses nothing. */
function visualMarkdown(p: Post, visual: Post['sections'][number]['visual']): string[] {
  switch (visual) {
    case 'compare':
      return [
        '| Feature | Blockerflow | Covenant Eyes |',
        '|---|---|---|',
        ...COMPARE_ROWS.map((r) => `| ${r.feature} | ${cell(r.blockerflow)} | ${cell(r.covenantEyes)} |`),
        '',
        `Covenant Eyes details checked ${COVENANT_EYES_CHECKED}.`,
      ]
    case 'roundup':
      return [
        `| Feature | ${ROUNDUP_PRODUCTS.map((x) => x.name).join(' | ')} |`,
        `|---|${ROUNDUP_PRODUCTS.map(() => '---').join('|')}|`,
        ...ROUNDUP_ROWS.map((r) => `| ${r.feature} | ${ROUNDUP_PRODUCTS.map((x) => cell(r.values[x.key])).join(' | ')} |`),
        '',
        `Details from each product's own website, checked ${ROUNDUP_CHECKED}.`,
      ]
    case 'free':
      return FREE_OPTIONS.flatMap((o) => [`- **${o.name}**: ${o.what} Good: ${o.good} Catch: ${o.catch}`])
    case 'video':
      return p.video ? [`Video: ${VIDEOS[p.video].youtube ?? absoluteUrl(VIDEOS[p.video].src)}`] : []
    default:
      return []
  }
}

/** One blog post as markdown, with the same content as its page. */
export function postMarkdown(p: Post): string {
  const out = [`# ${p.h1}`, '', `Source: ${absoluteUrl(`/blogs/${p.slug}`)}`, '', ...p.summary.map((s) => `- ${s}`), '', p.intro]
  for (const s of p.sections) {
    out.push('', `## ${s.heading}`)
    for (const para of s.paragraphs) out.push('', para)
    if (s.bullets) out.push('', ...s.bullets.map((b) => `- ${b}`))
    if (s.steps) out.push('', ...s.steps.map((step, i) => `${i + 1}. ${step}`))
    const extra = visualMarkdown(p, s.visual)
    if (extra.length) out.push('', ...extra)
  }
  out.push('', '## Frequently asked questions')
  for (const f of p.faq) out.push('', `### ${f.question}`, '', f.answer)
  return out.join('\n') + '\n'
}

function pageTitle(path: string): string {
  return ROUTE_META.find((r) => r.path === path)?.title ?? path
}

/** The index: what Blockerflow is and where to read more, each guide linking to its markdown copy. */
export function llmsTxt(): string {
  const guides = ARTICLES.map(
    (a) => `- [${a.h1}](${SITE_URL}${articleMarkdownPath(a.slug)}): ${a.description}`,
  )
  return [
    '# Blockerflow',
    '',
    `> ${SUMMARY}`,
    '',
    'Blockerflow is free to download. Blocking happens on the device: browsing history is not sent anywhere.',
    '',
    '## Get the app',
    '',
    `- [Android, on Google Play](${PLAY_STORE_URL})`,
    `- [Windows, on the Microsoft Store](${WINDOWS_STORE_URL})`,
    `- [Mac, download and install steps](${SITE_URL}${MAC_GUIDE_PATH})`,
    '',
    '## Guides',
    '',
    `- [${pageTitle('/guide')}](${absoluteUrl('/guide')}): the five setup steps for the Android app.`,
    ...guides,
    '',
    '## Blog',
    '',
    ...POSTS.map((p) => `- [${p.h1}](${SITE_URL}${postMarkdownPath(p.slug)}): ${p.description}`),
    '',
    '## Optional',
    '',
    `- [Full text of every guide](${SITE_URL}/llms-full.txt)`,
    `- [Privacy policy](${absoluteUrl('/privacy')}): what the app does and does not send off the device.`,
    `- [Terms](${absoluteUrl('/terms')})`,
    `- [Support Blockerflow](${absoluteUrl('/support')}): donations keep the app free.`,
    `- [Demo videos on YouTube](${YOUTUBE_URL})`,
    '',
  ].join('\n')
}

/** Every guide in one file, for assistants that read a whole site in a single fetch. */
export function llmsFullTxt(): string {
  return [`# Blockerflow\n\n> ${SUMMARY}\n`, ...ARTICLES.map(articleMarkdown), ...POSTS.map(postMarkdown)].join('\n---\n\n')
}
