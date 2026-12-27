import { useEffect, useRef } from 'react'

const LINES = ['Ram', 'Ghimire']
const FONT = '600 100px Fraunces, Georgia, serif'
const LETTERS = LINES.join('').length
const RISE_MS = 600 // each letter comes up in this time,
const RISE_LAG = 45
const HOLD_MS = 450 // the name rests,
const FLY_MS = 900 // then flies to the header as the black lifts
const FLY_LAG = 20
const REST_MS = RISE_MS + RISE_LAG * (LETTERS - 1)
const LEAVE_MS = REST_MS + HOLD_MS
const END_MS = LEAVE_MS + FLY_MS + FLY_LAG * (LETTERS - 1)
const MAX_WAIT_MS = 800

const clamp = (value) => Math.min(1, Math.max(0, value))
const mix = (from, to, part) => from + (to - from) * part
const easeOut = (t) => 1 - (1 - t) ** 4
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

// Where each letter sits in the opening: two lines of equal width, centered.
function placeOnScreen(ctx, width, height) {
  const lines = LINES.map((text) => {
    const ink = ctx.measureText(text)
    const wide = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight
    return {
      text,
      left: ink.actualBoundingBoxLeft / wide,
      top: ink.actualBoundingBoxAscent / wide,
      tall: (ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent) / wide,
      wide,
    }
  })
  // Everything here is measured against the width of the name.
  const gap = 0.05
  const total = lines.reduce((sum, line) => sum + line.tall, gap)
  const size = Math.min(width * 0.76, (height * 0.6) / total)

  let y = (height - total * size) / 2
  return lines.flatMap(({ text, left, top, tall, wide }) => {
    const scale = size / wide
    const baseline = y + top * size
    y += (tall + gap) * size
    return [...text].map((letter, i) => ({
      letter,
      from: {
        x:
          (width - size) / 2 +
          left * size +
          ctx.measureText(text.slice(0, i)).width * scale,
        y: baseline,
        scale,
      },
    }))
  })
}

// Where the same letters sit in the header.
function findInHeader(ctx, mark) {
  const node = mark.firstChild
  const size = parseFloat(getComputedStyle(mark).fontSize) / 100
  const ascent = ctx.measureText('R').fontBoundingBoxAscent * size
  const range = document.createRange()
  return [...node.data].flatMap((letter, i) => {
    if (letter === ' ') return []
    range.setStart(node, i)
    range.setEnd(node, i + 1)
    const box = range.getBoundingClientRect()
    return [{ x: box.left, y: box.top + ascent, scale: size }]
  })
}

// The name in white on black, which then flies to its place in the header while
// the black lifts off the page. Any click, key or scroll skips ahead.
export default function Intro({ onRest, onDone }) {
  const root = useRef(null)

  useEffect(() => {
    const view = root.current
    const canvas = view.firstChild
    const ctx = canvas.getContext('2d')
    const mark = document.querySelector('.mark')
    let letters = []
    let width = 0
    let height = 0
    let ratio = 1
    let time = 0
    let last = 0
    let speed = 1
    let frame = 0
    let live = true
    let rested = false

    const layout = () => {
      width = view.clientWidth
      height = view.clientHeight
      ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.font = FONT
      const spots = findInHeader(ctx, mark)
      letters = placeOnScreen(ctx, width, height).map((item, i) => ({
        ...item,
        to: spots[i],
      }))
    }

    const write = (color, top, bottom) => {
      if (bottom <= top) return
      ctx.save()
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.beginPath()
      ctx.rect(0, top, width, bottom - top)
      ctx.clip()
      ctx.fillStyle = color
      letters.forEach(({ letter, from, to }, i) => {
        const up = easeOut(clamp((time - i * RISE_LAG) / RISE_MS))
        const flown = easeInOut(clamp((time - LEAVE_MS - i * FLY_LAG) / FLY_MS))
        const scale = mix(from.scale, to.scale, flown) * ratio
        ctx.globalAlpha = up
        ctx.setTransform(
          scale,
          0,
          0,
          scale,
          mix(from.x, to.x, flown) * ratio,
          (mix(from.y, to.y, flown) + (1 - up) * 60) * ratio,
        )
        ctx.fillText(letter, 0, 0)
      })
      ctx.restore()
    }

    const draw = () => {
      const lifted = easeInOut(clamp((time - LEAVE_MS) / (END_MS - LEAVE_MS)))
      const edge = height * (1 - lifted)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, canvas.width, edge * ratio)
      // White over the black, and the header's own color where it has lifted.
      write('#fff', 0, edge)
      write(getComputedStyle(mark).color, edge, height)
    }

    const tick = (now) => {
      // A slow frame while the page loads shouldn't swallow the motion.
      time += Math.min(50, now - last) * speed
      last = now
      if (time >= END_MS) {
        onDone()
        return
      }
      draw()
      if (time >= REST_MS && !rested) {
        rested = true
        onRest()
      }
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (!live || frame) return
      layout()
      draw()
      // From here the canvas brings its own black.
      view.style.background = 'none'
      document.documentElement.classList.remove('is-intro')
      mark.style.visibility = 'hidden'
      window.addEventListener('resize', layout)
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    document.fonts.load(FONT, LINES.join('')).then(start, start)
    const id = setTimeout(start, MAX_WAIT_MS)

    const skip = (event) => {
      // The name lands in the header, so the page stays at the top until then.
      if (/wheel|touchmove/.test(event.type) && event.cancelable) {
        event.preventDefault()
      }
      speed = 2
      time = Math.max(time, LEAVE_MS)
    }
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove']
    events.forEach((name) =>
      window.addEventListener(name, skip, { passive: false }),
    )

    return () => {
      live = false
      clearTimeout(id)
      cancelAnimationFrame(frame)
      mark.style.visibility = ''
      window.removeEventListener('resize', layout)
      events.forEach((name) => window.removeEventListener(name, skip))
    }
  }, [onRest, onDone])

  return (
    <div className="intro-name" ref={root} aria-hidden="true">
      <canvas />
    </div>
  )
}
