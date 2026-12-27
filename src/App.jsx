import { useCallback, useEffect, useState } from 'react'
import {
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import Intro from './Intro.jsx'
import Menu from './Menu.jsx'
import Sky from './Sky.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import Home from './pages/Home.jsx'
import Projects from './pages/Projects.jsx'
import Contact from './pages/Contact.jsx'
import Photos from './pages/Photos.jsx'

// Home has its own sky above the ridge, and photos fill their page.
const SKY_PAGES = /^\/(projects|contact)\/?$/

function Layout() {
  const location = useLocation()
  // 'arriving' until the name rests on screen, 'resting' until it lands.
  const [intro, setIntro] = useState(() =>
    // Set in index.html, so the page is black from its first paint.
    document.documentElement.classList.contains('is-intro') ? 'arriving' : null,
  )
  const restIntro = useCallback(() => setIntro('resting'), [])
  const endIntro = useCallback(() => setIntro(null), [])

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1))
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    // Landing on a new page should feel instant even though anchors glide.
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, location.hash])

  return (
    <>
      {intro && <Intro onRest={restIntro} onDone={endIntro} />}
      {SKY_PAGES.test(location.pathname) && <Sky page />}
      <div className="shell">
        <header className="top">
          <NavLink to="/" className="mark" end>
            Ram Ghimire
          </NavLink>
          <div className="top-right">
            <ThemeToggle />
            <Menu />
          </div>
        </header>
        <main>
          <div className="page-frame">
            <Outlet context={{ intro }} />
          </div>
        </main>
      </div>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/photos" element={<Photos />} />
        <Route path="/photos/:slug" element={<Photos />} />
      </Route>
    </Routes>
  )
}
