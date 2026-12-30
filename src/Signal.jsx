import { useEffect, useRef } from 'react'
import { createSignal } from './signal.js'

const clamp = (value) => Math.min(1, Math.max(0, value))

// Noise that settles into a clean digital signal as the email comes into view,
// or at once when the email is pointed at.
export default function Signal() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const signal = createSignal(canvas)
    if (!signal) return undefined // without WebGL the space stays empty
    const email = canvas.parentElement.querySelector('.footer-call a')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let seen = false
    let pointed = false
    let clean = still ? 1 : 0
    let last = 0

    const goal = () => {
      if (pointed) return 1
      // Starts as the wave enters the screen and is done at the page's end.
      const left =
        document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY
      const { top } = canvas.getBoundingClientRect()
      const run = Math.max(1, window.innerHeight - top + left)
      return clamp((1 - left / run - 0.25) / 0.7)
    }

    const paint = (now) => signal.draw({ clean, seconds: still ? 0 : now / 1000 })

    const step = (now) => {
      const passed = Math.min(50, now - last)
      last = now
      clean += (goal() - clean) * (1 - Math.exp(-passed / 220))
      paint(now)
      frame = requestAnimationFrame(step)
    }

    const run = () => {
      const go = seen && !still
      if (go && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(step)
      } else if (!go && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const point = ({ type }) => {
      pointed = type === 'pointerenter' || type === 'focus'
    }
    const events = ['pointerenter', 'pointerleave', 'focus', 'blur']
    events.forEach((name) => email.addEventListener(name, point))

    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      run()
    })
    view.observe(canvas)
    const refresh = () => {
      signal.layout()
      paint(performance.now())
    }
    const resize = new ResizeObserver(refresh)
    resize.observe(canvas)
    const theme = new MutationObserver(refresh)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })

    return () => {
      cancelAnimationFrame(frame)
      events.forEach((name) => email.removeEventListener(name, point))
      view.disconnect()
      resize.disconnect()
      theme.disconnect()
      signal.stop()
    }
  }, [])

  return <canvas className="footer-signal" ref={ref} aria-hidden="true" />
}
