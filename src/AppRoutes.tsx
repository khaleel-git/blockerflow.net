import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Guide } from './pages/Guide'
import { Android } from './pages/Android'
import { Guides } from './pages/Guides'
import { Article } from './pages/Article'
import { Support } from './pages/Support'
import { Privacy } from './pages/Privacy'
import { Terms } from './pages/Terms'
import { NotFound } from './pages/NotFound'
import { Marketing } from './pages/Marketing'
import { Dashboard } from './pages/Dashboard'
import { Admin } from './pages/Admin'
import { Feedback } from './pages/Feedback'
import { Blog } from './pages/Blog'
import { BlogPost } from './pages/BlogPost'

/** A new page should open at the top, not at the previous page's scroll position. A #hash opens at that section. */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // Wait a tick so the page behind the link has rendered before looking for the section.
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 0)
      return () => clearTimeout(t)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export function AppRoutes() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/android" element={<Android />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/guides/:slug" element={<Article />} />
        <Route path="/blogs" element={<Blog />} />
        <Route path="/blogs/:slug" element={<BlogPost />} />
        <Route path="/support" element={<Support />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/marketing" element={<Marketing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
