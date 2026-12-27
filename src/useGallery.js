import { useCallback, useEffect, useRef, useState } from 'react'

// A slide takes one screen of scrolling to come up, so it moves exactly as far
// as the page would, and then rests for a moment.
const STEP = 1.1 // screens of scrolling per slide
const HOLD = 1 - 1 / STEP // share of each step where the photo simply stays
const STAGGER = 0.22 // how far the last photo of a group trails the first
const CORNER = 18 // px, while a slide is moving

const clamp = (value) => Math.min(1, Math.max(0, value))
const ease = (t) => t * t * (3 - 2 * t)

// Keeps one stage on screen while the page scrolls past it, and turns the
// scroll position into a blend between neighbouring slides.
export function useGallery(ref, items, still) {
  const count = items.length
  const [current, setCurrent] = useState(0)
  const jump = useRef(null)

  useEffect(() => {
    if (still) return undefined
    const root = ref.current
    const stage = root.querySelector('.gallery-stage')
    const slides = [...root.querySelectorAll('.gallery-slide')]
    const bar = root.querySelector('.gallery-progress')
    let position = 0
    let frame = 0
    let step = 1
    let origin = 0

    const goal = () =>
      Math.min(count - 1, Math.max(0, (window.scrollY - origin) / step))

    // Brings an element up from below, its photo trailing slightly behind.
    const rise = (element, amount) => {
      const below = 100 * (1 - amount)
      element.style.transform = below ? `translateY(${below}%)` : ''
      element.style.borderRadius = below
        ? `${CORNER * Math.min(1, below / 12)}px`
        : ''
      element.style.setProperty('--drift', `${-0.14 * below}%`)
    }

    // Pushes a slide back into the dark while the next one covers it.
    const sink = (slide, amount) => {
      const depth = ease(amount)
      slide.style.transform = `translateY(${-2 * depth}%) scale(${1 - 0.12 * depth})`
      slide.style.borderRadius = `${CORNER * Math.min(1, amount * 8)}px`
      slide.style.opacity = 1 - 0.65 * depth
    }

    const draw = () => {
      slides.forEach((slide, i) => {
        // How far this slide has risen, and how far the next has covered it.
        const enter = i === 0 ? 1 : clamp((position - i + 1 - HOLD) / (1 - HOLD))
        const leave = clamp((position - i - HOLD) / (1 - HOLD))
        const visible = enter > 0 && leave < 1
        slide.classList.toggle('is-visible', visible)
        if (!visible) {
          slide.style.opacity = ''
          return
        }

        const panels = slide.querySelectorAll('.gallery-panel')
        // Stacked photos come up as one sheet, or gaps would open between them.
        const group = panels.length > 1 && panels[0].offsetTop === panels[1].offsetTop
        if (group) {
          // Photos that share the screen come up one after another.
          const lag = STAGGER / (panels.length - 1)
          panels.forEach((panel, k) =>
            rise(panel, clamp((enter - lag * k) / (1 - STAGGER))),
          )
        }
        if (leave > 0 || group) sink(slide, leave)
        else {
          slide.style.opacity = ''
          rise(slide, enter)
        }
        slide.style.setProperty(
          '--text',
          clamp((enter - 0.6) / 0.4) * clamp(1 - leave / 0.35),
        )
      })
      bar.style.transform = `scaleX(${position / (count - 1)})`
      setCurrent(Math.round(position))
    }

    const tick = () => {
      const target = goal()
      position += (target - position) * 0.14
      if (Math.abs(target - position) < 0.001) position = target
      draw()
      frame = position === target ? 0 : requestAnimationFrame(tick)
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const layout = () => {
      const height = stage.offsetHeight
      step = height * STEP
      root.style.height = `${height + step * (count - 1)}px`
      const top = parseFloat(getComputedStyle(stage).top) || 0
      origin = root.getBoundingClientRect().top + window.scrollY - top
      position = goal()
      draw()
    }

    jump.current = (index, smooth) => {
      window.scrollTo({
        top: origin + index * step,
        behavior: smooth ? 'smooth' : 'instant',
      })
      if (smooth) return
      position = goal()
      draw()
      stage.animate([{ opacity: 0 }, { opacity: 1 }], 500)
    }

    const resize = new ResizeObserver(layout)
    resize.observe(stage)
    layout()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      jump.current = null
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [ref, items, count, still])

  // Has the neighbouring photos ready to show before they come up.
  useEffect(() => {
    const slides = ref.current.querySelectorAll('.gallery-slide')
    for (let i = Math.max(0, current - 1); i <= current + 2; i += 1) {
      slides[i]?.querySelectorAll('img[src]').forEach((image) => {
        image.decode().catch(() => {})
      })
    }
  }, [ref, items, current])

  const goTo = useCallback(
    (index, smooth = false) => {
      if (jump.current) {
        jump.current(index, smooth)
        return
      }
      ref.current
        ?.querySelectorAll('.gallery-slide')
        [index]?.scrollIntoView({ behavior: 'instant' })
    },
    [ref],
  )

  return { current, goTo }
}
