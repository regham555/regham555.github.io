import { useEffect, useRef, useState } from 'react'
import { createBats } from './bats.js'
import { createClouds } from './clouds.js'
import { clock, lightAt, nameOf, REST, startTime } from './daylight.js'
import { useDark, useReducedMotion } from './shaderEnv.js'
import { createStars } from './stars.js'
import { setTheme } from './theme.js'

const STEPS = 40 // how finely the ridge follows the light, per day or night
const RADIUS = 25
const WIDE = 1000 // from here a page has margins that can hold the sky

// The sun and moon are made of grains, like the ridge.
const grains = Array.from({ length: 150 }, (_, i) => {
  const radius = RADIUS * Math.sqrt((i + 0.5) / 150)
  const angle = i * 2.39996
  const x = radius * Math.cos(angle)
  const y = radius * Math.sin(angle)
  return { x, y, dim: Math.hypot(x - 11, y + 7) < RADIUS * 0.86 }
})

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const rgba = (color, alpha) => `rgb(${color.map(Math.round).join(' ')} / ${alpha})`

function place(progress, width, height) {
  const arc = Math.sin(Math.PI * clamp(progress)) ** 0.6
  return {
    x: width * (0.94 - 0.88 * progress),
    y: width > 640 ? height * (0.42 - 0.37 * arc) : 24,
  }
}

// On a page the sun slips through the gap between the header and the text, and
// only sinks once it is out in the margins.
function placeBeside(progress, width, height, column) {
  const x = width * (0.94 - 0.88 * progress)
  if (width < WIDE) return { x, y: 24 }
  const out = Math.max(0, column.left - x, x - column.right) / column.left
  return { x, y: 26 + (height * 0.42 - 26) * clamp(out) ** 1.6 }
}

// `page` puts the sky behind a page of text instead of inside Home's opening.
export default function Sky({ page = false, onTime }) {
  const dark = useDark()
  const still = useReducedMotion()
  const rootRef = useRef(null)
  const api = useRef(null)
  const [label, setLabel] = useState(() => nameOf(startTime()))
  const [progress, setProgress] = useState(() => startTime() % 1)
  const [touched, setTouched] = useState(clock.touched)

  useEffect(() => {
    const root = rootRef.current
    const body = root.querySelector('.sky-body')
    const stars = createStars(root.querySelector('.sky-stars'))
    const clouds = createClouds(root.querySelector('.sky-clouds'))
    const bats = createBats(root.querySelector('.sky-bats'))
    let time = startTime()
    let column = { left: 0, right: 0 }
    let width = 1
    let height = 1
    let cursor = null
    let drag = null
    let frame = 0
    let tween = 0
    let onScreen = true
    let ready = false // nothing can be drawn before the first layout

    const spotAt = (part) =>
      page
        ? placeBeside(part, width, height, column)
        : place(part, width, height)

    const paint = (now) => {
      const night = time >= 1 ? clamp(Math.min(time - 1, 2 - time) / 0.08) : 0
      clouds.draw({ night: time >= 1, now, cursor, still })
      bats.draw({ night: time >= 1, now, cursor, still })
      return stars.draw({ night, now, cursor, still }) || !still
    }
    const loop = (now) => {
      frame = paint(now) && onScreen ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (ready && !frame) frame = requestAnimationFrame(loop)
    }

    const show = () => {
      const part = time >= 1 ? time - 1 : time
      const spot = spotAt(part)
      const light = lightAt(time)
      clock.time = time
      body.style.transform = `translate(${spot.x}px, ${spot.y}px)`
      root.style.setProperty('--x', `${spot.x}px`)
      root.style.setProperty('--y', `${spot.y}px`)
      root.style.setProperty('--glow', rgba(light.glow, light.shine * (page ? 0.7 : 1)))
      root.style.setProperty('--horizon', rgba(light.horizon, light.haze * (page ? 0.35 : 1)))
      setLabel(nameOf(time))
      setProgress(part)
      onTime?.(Math.min(1.999, Math.round(time * STEPS) / STEPS))
      wake()
    }

    const glide = (to, duration, done) => {
      cancelAnimationFrame(tween)
      const from = time
      const start = performance.now()
      const step = (now) => {
        const t = still ? 1 : clamp((now - start) / duration)
        time = from + (to - from) * (1 - (1 - t) ** 3)
        if (t < 1) {
          show()
          tween = requestAnimationFrame(step)
        } else if (done) {
          done()
        } else {
          show()
        }
      }
      step(start)
    }

    // The other one rises on the right.
    const rise = (night) => {
      drag = null
      time = night ? 1 : 0
      setTheme(night ? 'dark' : 'light')
      glide(time + REST, 1100)
    }
    // Sets whatever is up, then brings on the other.
    const swap = () => {
      const night = time >= 1
      glide(night ? 1.999 : 0.999, 600, () => rise(!night))
    }

    // The parts of the sky to keep clear, relative to it.
    const aroundWords = (box) => {
      const parts = [...root.parentElement.querySelectorAll('h1, p')].map(
        (el) => el.getBoundingClientRect(),
      )
      return {
        left: Math.min(...parts.map((r) => r.left)) - box.left,
        right: Math.max(...parts.map((r) => r.right)) - box.left,
        top: parts[0].top - box.top,
        bottom: parts.at(-1).bottom - box.top,
      }
    }
    const besideColumn = (box) => {
      const text = document.querySelector('.page').getBoundingClientRect()
      return {
        left: text.left,
        right: text.right,
        // A wide page scrolls over the sky; a narrow one carries it along.
        top: width < WIDE ? text.top - box.top : 0,
        bottom: height,
      }
    }

    const layout = () => {
      // The observer can report once more while the page is being left.
      if (!root.isConnected) return
      width = root.offsetWidth
      height = root.offsetHeight
      const box = root.getBoundingClientRect()
      const text = page ? besideColumn(box) : aroundWords(box)
      column = text
      stars.layout(text, page)
      clouds.layout(text)
      bats.layout(text, page)
      ready = true
      show()
    }

    const onDown = (event) => {
      if (event.button) return
      cancelAnimationFrame(tween)
      body.setPointerCapture(event.pointerId)
      const part = time >= 1 ? time - 1 : time
      drag = {
        from: event.clientX,
        grip: event.clientX - spotAt(part).x,
        moved: false,
      }
      clock.touched = true
      setTouched(true)
    }
    const onMove = (event) => {
      if (!drag) return
      if (Math.abs(event.clientX - drag.from) > 4) drag.moved = true
      if (!drag.moved) return
      const part = (0.94 - (event.clientX - drag.grip) / width) / 0.88
      const night = time >= 1
      if (part >= 1) {
        rise(!night)
        return
      }
      time = (night ? 1 : 0) + clamp(part, 0, 0.999)
      show()
    }
    const onUp = () => {
      const tapped = drag && !drag.moved
      drag = null
      if (tapped) swap()
    }
    const onKey = (event) => {
      const step = { ArrowLeft: 0.05, ArrowRight: -0.05 }[event.key]
      if (event.key === 'Enter' || event.key === ' ') swap()
      else if (step) {
        cancelAnimationFrame(tween)
        const night = time >= 1
        const part = (night ? time - 1 : time) + step
        if (part >= 1) rise(!night)
        else {
          time = (night ? 1 : 0) + clamp(part, 0, 0.999)
          show()
        }
      } else return
      clock.touched = true
      setTouched(true)
      event.preventDefault()
    }
    const onCursor = (event) => {
      if (event.pointerType === 'touch') return
      const box = root.getBoundingClientRect()
      cursor = { x: event.clientX - box.left, y: event.clientY - box.top }
      wake()
    }

    api.current = {
      follow(night) {
        if (time >= 1 !== night) {
          time = night ? 1 : 0
          glide(time + REST, 900)
        }
      },
    }

    const resize = new ResizeObserver(layout)
    resize.observe(root)
    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) wake()
    })
    sight.observe(root)
    body.addEventListener('pointerdown', onDown)
    body.addEventListener('pointermove', onMove)
    body.addEventListener('pointerup', onUp)
    body.addEventListener('pointercancel', onUp)
    body.addEventListener('keydown', onKey)
    window.addEventListener('pointermove', onCursor, { passive: true })
    return () => {
      api.current = null
      resize.disconnect()
      sight.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(tween)
      body.removeEventListener('pointerdown', onDown)
      body.removeEventListener('pointermove', onMove)
      body.removeEventListener('pointerup', onUp)
      body.removeEventListener('pointercancel', onUp)
      body.removeEventListener('keydown', onKey)
      window.removeEventListener('pointermove', onCursor)
    }
  }, [onTime, page, still])

  // The header's theme button moves the sky too.
  useEffect(() => api.current?.follow(dark), [dark])

  return (
    <div className={page ? 'sky sky--page' : 'sky'} ref={rootRef}>
      <canvas className="sky-stars" aria-hidden="true" />
      <canvas className="sky-clouds" aria-hidden="true" />
      <canvas className="sky-bats" aria-hidden="true" />
      <div
        className="sky-body"
        role="slider"
        tabIndex={0}
        aria-label="Time of day"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-valuetext={label}
      >
        <svg viewBox="-32 -32 64 64" aria-hidden="true">
          {grains.map(({ x, y, dim }, i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="1.35"
              opacity={dark && dim ? 0.16 : 1}
            />
          ))}
        </svg>
        <span className={touched ? 'sky-hint is-done' : 'sky-hint'} aria-hidden="true">
          Drag the {dark ? 'moon' : 'sun'}
        </span>
      </div>
    </div>
  )
}
