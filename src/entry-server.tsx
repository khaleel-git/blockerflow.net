import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppRoutes } from './AppRoutes'
import { ROUTE_META, NOT_FOUND_META, type RouteMeta } from './seo/routes'
import { renderHead } from './seo/head'
import { ROUTE_VIDEOS } from './seo/routeVideos'
import { ARTICLES } from './seo/articles'
import { POSTS } from './seo/posts'
import { articleMarkdown, articleMarkdownPath, llmsFullTxt, llmsTxt, postMarkdown, postMarkdownPath, robotsTxt } from './seo/llms'

export { ROUTE_META, NOT_FOUND_META, ROUTE_VIDEOS, renderHead }

/** Plain text files for AI crawlers and assistants, keyed by the path they are served at. */
export function aiFiles(): Record<string, string> {
  return {
    '/robots.txt': robotsTxt(),
    '/llms.txt': llmsTxt(),
    '/llms-full.txt': llmsFullTxt(),
    ...Object.fromEntries(ARTICLES.map((a) => [articleMarkdownPath(a.slug), articleMarkdown(a)])),
    ...Object.fromEntries(POSTS.map((p) => [postMarkdownPath(p.slug), postMarkdown(p)])),
  }
}
export type { RouteMeta }

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <AppRoutes />
    </StaticRouter>,
  )
}
