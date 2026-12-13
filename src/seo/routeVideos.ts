import { ARTICLES } from './articles'
import { POSTS } from './posts'
import { videoSchema, type VideoKey } from './videos'

/** Which video each page shows, by route path. Feeds the video entries in the sitemap. */
const KEYS: Record<string, VideoKey> = {
  '/': 'homePitch',
  '/guide': 'setupGuide',
  ...Object.fromEntries(
    ARTICLES.flatMap((a) => (a.media?.kind === 'video' ? [[`/guides/${a.slug}`, a.media.video]] : [])),
  ),
  ...Object.fromEntries(POSTS.flatMap((p) => (p.video ? [[`/blogs/${p.slug}`, p.video]] : []))),
}

export const ROUTE_VIDEOS = Object.fromEntries(Object.entries(KEYS).map(([path, key]) => [path, videoSchema(key)]))
