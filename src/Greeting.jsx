import { useEffect, useRef, useState } from 'react'
import { blow } from './greetingDust.js'

const variants = [
  { lang: 'en', label: 'English', text: "Hello — I'm Ram." },
  { lang: 'es', label: 'Spanish', text: '¡Hola! — Yo soy Ram.' },
  { lang: 'hi', label: 'Hindi', text: 'नमस्ते — मैं राम हूँ।' },
]

const HOLD_MS = 5000

export default function Greeting({ paused }) {
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  // A click hands control to the visitor, so stop cycling underneath them.
  const [manual, setManual] = useState(false)
  const slot = useRef(null)
  const canvas = useRef(null)
  const shown = useRef(0)

  useEffect(() => {
    if (paused || hovered || manual) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    const id = setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % variants.length)
    }, HOLD_MS)

    return () => clearInterval(id)
  }, [paused, hovered, manual])

  useEffect(() => {
    const last = shown.current
    shown.current = index
    if (
      last === index ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }

    const el = slot.current
    const phrases = el.querySelectorAll('.greeting')
    // While the dust flies it stands in for the text.
    el.classList.add('is-dust')
    const stop = blow(canvas.current, phrases[last], phrases[index], () =>
      el.classList.remove('is-dust'),
    )
    return () => {
      stop()
      el.classList.remove('is-dust')
    }
  }, [index])

  const next = variants[(index + 1) % variants.length]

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
      <span className="greeting-slot" aria-hidden="true" ref={slot}>
        {variants.map((variant, i) => (
          <span
            key={variant.lang}
            lang={variant.lang}
            className={i === index ? 'greeting is-active' : 'greeting'}
          >
            {variant.text}
          </span>
        ))}
        <canvas className="greeting-dust" ref={canvas} />
      </span>
      <span className="sr-only">
        Hello — I&apos;m Ram. Greet me in another language.
      </span>
    </button>
  )
}
