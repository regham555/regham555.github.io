import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from './shaderEnv.js'

export default function Compass() {
  const ref = useRef(null)
  const still = useReducedMotion()

  useEffect(() => {
    const dial = ref.current
    let aim = 0
    // The needle sits right on the cursor. Only a jump, such as the cursor
    // entering from another side, is caught up over a few frames.
    let behind = 0
    let last = 0
    let frame = 0
    const show = () => dial.style.setProperty('--turn', `${aim - behind}deg`)
    const catchUp = (now) => {
      behind *= Math.exp(-Math.min(50, now - last) / 35)
      last = now
      if (Math.abs(behind) < 0.5) behind = 0
      show()
      frame = behind ? requestAnimationFrame(catchUp) : 0
    }
    const point = (to) => {
      // Always turns the short way round.
      const turn = ((((to - aim) % 360) + 540) % 360) - 180
      aim += turn
      if (Math.abs(turn) > 45 && !still) {
        behind += turn
        if (!frame) {
          last = performance.now()
          frame = requestAnimationFrame(catchUp)
        }
      }
      show()
    }
    const onMove = (event) => {
      if (event.pointerType === 'touch') return
      const box = dial.getBoundingClientRect()
      const x = event.clientX - box.left - box.width / 2
      const y = event.clientY - box.top - box.height / 2
      const out = Math.hypot(x, y)
      // Too close to the middle, the direction would jitter.
      if (out > 4 && out <= box.width / 2) point((Math.atan2(x, -y) * 180) / Math.PI)
    }
    const onFocus = (event) => {
      const link = event.target.closest('a')
      if (link?.matches(':focus-visible')) {
        point([...dial.querySelectorAll('a')].indexOf(link) * 90)
      }
    }
    dial.addEventListener('focusin', onFocus)
    if (!still) dial.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      dial.removeEventListener('focusin', onFocus)
      dial.removeEventListener('pointermove', onMove)
    }
  }, [still])

  return (
    <nav className="compass" aria-label="Where to next" ref={ref}>
      <svg viewBox="-80 -80 160 160" aria-hidden="true">
        <circle className="compass-ticks" r="74" />
        <g className="compass-needle">
          <path className="compass-north" d="M0-34 7 0H-7Z" />
          <path className="compass-south" d="M0 34 7 0H-7Z" />
          <circle r="2.5" />
        </g>
      </svg>
      {/* Clockwise from the top, which the needle relies on. */}
      <a href="/resume.pdf" target="_blank" rel="noreferrer">
        Resume
      </a>
      <Link to="/photos">Photos</Link>
      <Link to="/contact">Contact</Link>
      <Link to="/projects">Work</Link>
    </nav>
  )
}
