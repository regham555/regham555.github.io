import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from './shaderEnv.js'

export default function Compass() {
  const ref = useRef(null)
  const still = useReducedMotion()

  useEffect(() => {
    const dial = ref.current
    let angle = 0
    // Always turns the short way round.
    const point = (to) => {
      angle += ((((to - angle) % 360) + 540) % 360) - 180
      dial.style.setProperty('--turn', `${angle}deg`)
    }
    const onMove = (event) => {
      if (event.pointerType === 'touch') return
      const box = dial.getBoundingClientRect()
      const x = event.clientX - box.left - box.width / 2
      const y = event.clientY - box.top - box.height / 2
      if (Math.hypot(x, y) > 6) point((Math.atan2(x, -y) * 180) / Math.PI)
    }
    const onFocus = (event) => {
      const link = event.target.closest('a')
      if (link) point([...dial.querySelectorAll('a')].indexOf(link) * 90)
    }
    dial.addEventListener('focusin', onFocus)
    if (!still) window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      dial.removeEventListener('focusin', onFocus)
      window.removeEventListener('pointermove', onMove)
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
