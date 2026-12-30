import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Featured from '../Featured.jsx'
import Greeting from '../Greeting.jsx'
import { startTime } from '../daylight.js'
import { useFlags } from '../flags.js'
import HeroFlags from '../HeroFlags.jsx'
import HeroPeaks from '../HeroPeaks.jsx'
import HeroScan from '../HeroScan.jsx'
import Lightbox from '../Lightbox.jsx'
import { getAlbum } from '../photos.js'
import { timeline } from '../timeline.js'
import TimelineEntry from '../TimelineEntry.jsx'
import { createRange } from '../range.js'
import Sky from '../Sky.jsx'
import { useSmallScreen } from '../shaderEnv.js'
import { useTrail } from '../useTrail.js'

// The shader library is large, so it loads after the page itself.
const HeroRidge = lazy(() => import('../HeroRidge.jsx'))

const trek = getAlbum(timeline.find((item) => item.album).album).photos

export default function Home() {
  const { intro } = useOutletContext()
  const trailRef = useRef(null)
  const workRef = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  const [photoAt, setPhotoAt] = useState(null)
  const small = useSmallScreen()
  const range = useMemo(() => createRange(small ? 0.5 : 1), [small])
  const [time, setTime] = useState(startTime)
  const [place, setPlace] = useState(null)
  const [ridgeUp, setRidgeUp] = useState(false)
  const onRidge = useCallback(() => setRidgeUp(true), [])
  const { flags, plant, remove, clear } = useFlags()
  // The ridge parts around the cursor, so it stays closed under a new flag
  // until the cursor moves on.
  const [planted, setPlanted] = useState(null)
  // Set by planting; until then the scan sweeps the whole ridge once.
  const [scanFrom, setScanFrom] = useState(null)
  const cardWasOpen = useRef(false)
  useTrail(trailRef)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!planted) return undefined
    const onMove = ({ clientX, clientY }) => {
      if (Math.hypot(clientX - planted.x, clientY - planted.y) > 130) {
        setPlanted(null)
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [planted])

  const onHeroClick = (event) => {
    // A tap that closes a place's card shouldn't also plant a flag.
    if (!ridgeUp || cardWasOpen.current) return
    if (event.target.closest('a, button, nav, h1, p, [role="slider"]')) return
    const hero = event.currentTarget.querySelector('.hero-ridge')
    const box = hero.getBoundingClientRect()
    const spot = range.pick(
      event.clientX - box.left,
      event.clientY - box.top,
      box.width,
      box.height,
      time,
    )
    if (!spot) return
    plant(spot)
    setScanFrom(spot)
    setPlanted({ x: event.clientX, y: event.clientY })
  }

  const plantSomewhere = () => {
    const part = (Math.random() + flags.length * 0.618) % 1
    const spot = { x: 0.25 + part * 0.5, y: 0.3 + Math.random() * 0.2 }
    plant(spot)
    setScanFrom(spot)
  }

  return (
    <article className="intro home">
      {/* Taller than the hero, which stays in place while the ridge changes. */}
      <div className="hero-stage">
        {/* Planting has a button below for keyboards and screen readers. */}
        <section
          className="hero"
          onPointerDown={() => {
            cardWasOpen.current = place !== null
          }}
          onClick={onHeroClick}
        >
          <Sky onTime={setTime} />
          <div className="hero-ridge" aria-hidden="true">
            <Suspense fallback={null}>
              {/* Starting it is heavy, so it waits until the opening is still. */}
              {intro !== 'arriving' && (
                <HeroRidge
                  range={range}
                  time={time}
                  calm={place !== null || planted !== null}
                  onReady={onRidge}
                />
              )}
            </Suspense>
            {ridgeUp && intro === null && (
              <HeroScan
                range={range}
                time={time}
                from={scanFrom}
                calm={place !== null || planted !== null}
              />
            )}
          </div>
          <canvas className="hero-pour" aria-hidden="true" />
          {ridgeUp && (
            <HeroFlags
              flags={flags}
              range={range}
              time={time}
              hidden={scrolled}
              onRemove={remove}
            />
          )}
          {ridgeUp && (
            <HeroPeaks
              range={range}
              time={time}
              hidden={scrolled}
              open={place}
              setOpen={setPlace}
            />
          )}
          <h1>
            <Greeting paused={intro !== null} />
          </h1>
          <p>
            I&apos;m an electrical engineering master&apos;s student at Stony
            Brook, moving from software to the hardware beneath it. I spent over
            three years building data pipelines and banking APIs. Now I
            design and verify digital logic in SystemVerilog.
          </p>
          <p className="hero-role">
            Looking for roles as an <strong>RTL Design Engineer</strong> or{' '}
            <strong>Design Verification Engineer</strong>.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className={scrolled ? 'hero-next is-hidden' : 'hero-next'}
              onClick={() => workRef.current.scrollIntoView()}
            >
              See my work <span aria-hidden="true">↓</span>
            </button>
            {ridgeUp && (
              <button
                type="button"
                className={scrolled ? 'hero-next is-hidden' : 'hero-next'}
                title="Or click anywhere on the ridge"
                onClick={plantSomewhere}
              >
                Plant a flag
              </button>
            )}
            {ridgeUp && flags.length > 0 && (
              <button
                type="button"
                className={scrolled ? 'hero-next is-hidden' : 'hero-next'}
                aria-label="Clear flags"
                onClick={clear}
              >
                Clear
              </button>
            )}
          </div>
        </section>
      </div>

      <div className="featured-frame" ref={workRef}>
        <Featured />
      </div>

      <section className="timeline-section" aria-labelledby="timeline-heading">
        <h2 id="timeline-heading">Experience</h2>
        <div className="trail" ref={trailRef}>
          <canvas className="trail-contours" aria-hidden="true" />
          <canvas className="trail-scenery" aria-hidden="true" />
          <canvas className="trail-dust" aria-hidden="true" />
          <svg className="trail-map" aria-hidden="true" focusable="false">
            <defs>
              {/* The trace fades out where the trail turns to dust. */}
              {['idle', 'live', 'loose'].map((name) => (
                <linearGradient
                  key={name}
                  id={`trail-${name}`}
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  x2="0"
                >
                  <stop offset="0" />
                  <stop offset="1" />
                </linearGradient>
              ))}
              <clipPath id="trail-reach">
                <rect x="-2000" width="5000" height="0" />
              </clipPath>
            </defs>
            <path className="trail-line trail-path" />
            <path className="trail-line trail-trace" />
            <path className="trail-line trail-walked" />
            <g className="trail-board" />
            <g className="trail-grains" />
            <g clipPath="url(#trail-reach)">
              <path className="trail-line trail-signal" />
            </g>
            <path className="trail-line trail-comet" />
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
