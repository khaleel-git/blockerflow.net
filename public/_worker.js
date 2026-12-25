// Host-level redirects to the canonical domain.
//
// Pages' own `_redirects` file cannot do this: its source is a path, and domain-level redirects
// are explicitly unsupported there. A Redirect Rule on the zone would also work, but keeping it
// here means the rule lives with the site it belongs to and ships with the same deploy.
//
// Putting a `_worker.js` in the output directory turns on Pages' advanced mode, where this Worker
// receives every request and anything it does not answer itself must be handed to the static
// asset server explicitly. `env.ASSETS.fetch` is that asset server, the same one that serves the
// site when no Worker is present, so directory indexes and the custom 404 keep working.
const CANONICAL_HOST = 'blockerflow.net'

// blockerflow.khaleel.eu is the site's old address. It is attached to the Pages project again
// (it was briefly removed on 2026-10-09), so without this entry it served a full duplicate of the
// site. Redirecting carries its old links and any ranking over to blockerflow.net.
const REDIRECT_HOSTS = new Set(['www.blockerflow.net', 'blockerflow.khaleel.eu'])

// The Android live docs used to be public at /status.html. Since 2026-11-13 they are admin only and
// live in the admin page's Docs tab (the file is no longer in this public repo), so old links and
// bookmarks go there; the admin page asks for the owner's Google sign-in.
const MOVED_TO_ADMIN = new Set(['/status', '/status/', '/status.html'])

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (REDIRECT_HOSTS.has(url.hostname)) {
      url.protocol = 'https:'
      url.hostname = CANONICAL_HOST
      url.port = ''
      // 301, not 302: this move is permanent, and search engines only pass ranking on for a
      // permanent redirect.
      return Response.redirect(url.toString(), 301)
    }

    if (MOVED_TO_ADMIN.has(url.pathname)) {
      return Response.redirect(`${url.origin}/admin/?tab=docs`, 302)
    }

    // No other site may show these pages inside its own (tricked clicks on the dashboard), and only over HTTPS.
    const page = await env.ASSETS.fetch(request)
    const res = new Response(page.body, page)
    res.headers.set('X-Frame-Options', 'DENY')
    res.headers.set('Strict-Transport-Security', 'max-age=31536000')
    res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    return res
  },
}
