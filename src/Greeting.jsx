import { useEffect, useRef, useState } from 'react'

const variants = [
  { lang: 'en', label: 'English', greeting: 'Hello', name: 'Ram' },
  { lang: 'es', label: 'Spanish', greeting: '¡Hola!', name: 'Ram' },
  { lang: 'hi', label: 'Hindi', greeting: 'नमस्ते', name: 'राम' },
]

const ROTATE_MS = 2000

// The melt: the phrase warps and pools for MELT_MS while the languages
// cross-fade, then the filter is removed so the text is drawn sharp again.
const MELT_MS = 500
const MELT_SCALE = 26 // peak displacement, in px
const MELT_BLUR = 2.4 // peak blur before the alpha threshold, in px
const MELT_DROP = 4 // how far the letters sag at the peak, in px

function useMelt(index) {
  const slot = useRef(null)
  const turbulence = useRef(null)
  const displace = useRef(null)
  const blur = useRef(null)
  const drop = useRef(null)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return undefined
    }
    const el = slot.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    turbulence.current?.setAttribute('seed', String(1 + Math.floor(Math.random() * 90)))
    el.style.filter = 'url(#greeting-melt)'
    const start = performance.now()
    let frame

    const tick = (now) => {
      // The first frame can carry a timestamp from just before `start`.
      const p = Math.min(1, Math.max(0, now - start) / MELT_MS)
      // Rises fast, drains slowly: 0 at both ends, so the melt starts and
      // finishes on a sharp frame.
      const k = Math.sin(Math.PI * p) ** 1.5
      displace.current?.setAttribute('scale', (MELT_SCALE * k).toFixed(2))
      blur.current?.setAttribute('stdDeviation', (MELT_BLUR * k).toFixed(2))
      drop.current?.setAttribute('dy', (MELT_DROP * k).toFixed(2))
      // Stretch the noise as the melt goes on, so the warp reads as drips
      // running down rather than a fixed ripple.
      turbulence.current?.setAttribute(
        'baseFrequency',
        `0.006 ${(0.03 - 0.012 * p).toFixed(4)}`,
      )
      if (p < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        el.style.filter = ''
      }
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      el.style.filter = ''
    }
  }, [index])

  return { slot, turbulence, displace, blur, drop }
}

export default function Greeting() {
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  // A click hands control to the visitor, so stop cycling underneath them.
  const [manual, setManual] = useState(false)

  useEffect(() => {
    if (hovered || manual) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    const id = setInterval(() => {
      setIndex((current) => (current + 1) % variants.length)
    }, ROTATE_MS)

    return () => clearInterval(id)
  }, [hovered, manual])

  const next = variants[(index + 1) % variants.length]
  const melt = useMelt(index)

  return (
    <button
      type="button"
      className="greeting-button"
      title={`Say it in ${next.label}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => {
        setManual(true)
        setIndex((current) => (current + 1) % variants.length)
      }}
    >
      {/* Every phrase shares one grid cell, so the heading is as wide as the
          longest translation and nothing reflows when the language changes. */}
      <svg className="greeting-filter" aria-hidden="true" focusable="false">
        <filter
          id="greeting-melt"
          x="-5%"
          y="-25%"
          width="110%"
          height="170%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            ref={melt.turbulence}
            type="fractalNoise"
            baseFrequency="0.006 0.03"
            numOctaves="1"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            ref={melt.displace}
            in="SourceGraphic"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
            result="warped"
          />
          <feOffset ref={melt.drop} in="warped" dx="0" dy="0" result="sagged" />
          <feGaussianBlur ref={melt.blur} in="sagged" stdDeviation="0" result="soft" />
          {/* Pull the softened edges back to a hard outline, so the letters
              pool together like a liquid instead of looking blurry. */}
          <feColorMatrix
            in="soft"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
          />
        </filter>
      </svg>
      <span className="greeting-slot" aria-hidden="true" ref={melt.slot}>
        {variants.map((variant, i) => (
          <span
            key={variant.lang}
            className={i === index ? 'greeting is-active' : 'greeting'}
          >
            <span className="word" lang={variant.lang}>
              {variant.greeting}
            </span>{' '}
            — I&apos;m{' '}
            <span className="word" lang={variant.lang}>
              {variant.name}
            </span>
            .
          </span>
        ))}
      </span>
      <span className="sr-only">
        Hello — I&apos;m Ram. Greet me in another language.
      </span>
    </button>
  )
}
