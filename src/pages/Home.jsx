import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Greeting from '../Greeting.jsx'
import Lightbox from '../Lightbox.jsx'
import { getAlbum } from '../photos.js'
import { timeline } from '../timeline.js'
import TimelineEntry from '../TimelineEntry.jsx'
import { useTrail } from '../useTrail.js'

// The shader library is large, so it loads after the page itself.
const HeroRidge = lazy(() => import('../HeroRidge.jsx'))

const trek = getAlbum(timeline.find((item) => item.album).album).photos

export default function Home() {
  const trailRef = useRef(null)
  const sectionRef = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  const [photoAt, setPhotoAt] = useState(null)
  useTrail(trailRef)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <article className="intro home">
      <section className="hero">
        <div className="hero-ridge" aria-hidden="true">
          <Suspense fallback={null}>
            <HeroRidge />
          </Suspense>
        </div>
        <canvas className="hero-pour" aria-hidden="true" />
        <h1>
          <Greeting />
        </h1>
        <p>
          I&apos;ve spent my career finding the gap between &ldquo;it works&rdquo;
          and &ldquo;it actually holds up&rdquo;: in banking systems, data
          pipelines, and AI models. Now I&apos;m taking that closer to the
          hardware, studying electrical engineering at Stony Brook with a focus
          on firmware and embedded systems.
        </p>
        <p className="hero-role">
          Looking for roles as an <strong>Embedded Systems Engineer</strong> or{' '}
          <strong>RTL Design Engineer</strong>.
        </p>
        <button
          type="button"
          className={scrolled ? 'hero-next is-hidden' : 'hero-next'}
          onClick={() => sectionRef.current.scrollIntoView()}
        >
          Experience <span aria-hidden="true">↓</span>
        </button>
      </section>

      <section
        className="timeline-section"
        aria-labelledby="timeline-heading"
        ref={sectionRef}
      >
        <h2 id="timeline-heading">Experience</h2>
        <div className="trail" ref={trailRef}>
          <canvas className="trail-contours" aria-hidden="true" />
          <canvas className="trail-dust" aria-hidden="true" />
          <svg className="trail-map" aria-hidden="true" focusable="false">
            <path className="trail-path" />
            <path className="trail-walked" />
            <g className="trail-prints" />
            <g className="trail-hiker">
              <circle className="trail-glow" r="15" />
              <circle className="trail-dot" r="6" />
            </g>
          </svg>
          <ol className="timeline">
            {timeline.map((item) => (
              <TimelineEntry
                key={`${item.company}-${item.role}`}
                item={item}
                photos={item.photos?.map((src) => {
                  const index = trek.findIndex((photo) => photo.src === src)
                  return { photo: trek[index], index }
                })}
                onOpenPhoto={setPhotoAt}
              />
            ))}
          </ol>
          <div className="trail-end">
            <div className="trail-flag" aria-hidden="true">
              <svg viewBox="0 0 48 52" width="48" height="52">
                <path className="trail-pole" d="M24 51V4" />
                <path className="trail-pennant" d="M25 5 46 12 25 20Z" />
              </svg>
            </div>
            <div className="trail-end-copy">
              <p className="trail-end-title">Where it started</p>
              <p className="trail-end-links">
                <Link to="/projects">See my work</Link>
                <Link to="/contact">Get in touch</Link>
              </p>
            </div>
          </div>
        </div>
      </section>
      {photoAt !== null && (
        <Lightbox
          photos={trek}
          index={photoAt}
          onClose={() => setPhotoAt(null)}
          onNavigate={(step) =>
            setPhotoAt((current) => (current + step + trek.length) % trek.length)
          }
        />
      )}
    </article>
  )
}
