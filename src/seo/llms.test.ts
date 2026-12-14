// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { ARTICLES } from './articles'
import { POSTS } from './posts'
import { articleMarkdown, llmsFullTxt, llmsTxt, postMarkdown, robotsTxt } from './llms'

describe('AI crawler files', () => {
  it('robots.txt allows everyone and names the AI crawlers', () => {
    const txt = robotsTxt()
    expect(txt).toMatch(/^User-agent: \*\nAllow: \//)
    for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) expect(txt).toContain(`User-agent: ${bot}`)
    // Only Cloudflare's /cdn-cgi/ is kept out, in every group.
    expect(txt.match(/^Disallow: .*/gm)).toEqual(['Disallow: /cdn-cgi/', 'Disallow: /cdn-cgi/'])
    expect(txt).toContain('Sitemap: https://blockerflow.net/sitemap.xml')
  })

  it('llms.txt links every guide to its markdown copy', () => {
    const txt = llmsTxt()
    expect(txt.startsWith('# Blockerflow\n\n> ')).toBe(true)
    for (const a of ARTICLES) expect(txt).toContain(`https://blockerflow.net/guides/${a.slug}.md`)
  })

  it('a guide in markdown carries its steps and FAQ', () => {
    for (const a of ARTICLES) {
      const md = articleMarkdown(a)
      expect(md).toContain(`# ${a.h1}`)
      for (const f of a.faq) expect(md).toContain(f.answer)
    }
    expect(llmsFullTxt().split('\n---\n').length).toBe(ARTICLES.length + POSTS.length + 1)
  })

  it('a blog post in markdown carries its comparison table and FAQ, and llms.txt links it', () => {
    const txt = llmsTxt()
    for (const p of POSTS) {
      expect(txt).toContain(`https://blockerflow.net/blogs/${p.slug}.md`)
      const md = postMarkdown(p)
      expect(md).toContain(`# ${p.h1}`)
      for (const f of p.faq) expect(md).toContain(f.answer)
    }
    expect(postMarkdown(POSTS.find((p) => p.slug === 'free-covenant-eyes-alternative-android')!)).toContain('| Feature | Blockerflow | Covenant Eyes |')
    expect(postMarkdown(POSTS.find((p) => p.slug === 'best-free-porn-blockers')!)).toContain('| Feature | Blockerflow | Acutis Firewall |')
  })
})
