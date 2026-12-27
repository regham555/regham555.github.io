import { useCallback, useEffect, useRef, useState } from 'react'

const STEP = 0.85 // screens of scrolling per slide
const HOLD = 0.4 // share of each step where the photo simply stays
const FEATHER = 45 // softness of the rising edge, in % of the screen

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

    // Reveals an element from the bottom up, with a soft edge.
    const rise = (element, amount) => {
      const edge = ease(amount) * (100 + FEATHER)
      element.style.maskImage =
        amount < 1
          ? `linear-gradient(to top, #000 ${edge - FEATHER}%, transparent ${edge}%)`
          : 'none'
    }

    const draw = () => {
      slides.forEach((slide, i) => {
        // How far this slide has risen, and how far the next has covered it.
        const enter = i === 0 ? 1 : clamp((position - i + 1 - HOLD) / (1 - HOLD))
        const leave = clamp((position - i - HOLD) / (1 - HOLD))
        const visible = enter > 0 && leave < 1
        slide.classList.toggle('is-visible', visible)
        if (!visible) return

        const panels = slide.querySelectorAll('.gallery-panel')
        if (panels.length > 1) {
          // Photos that share the screen rise one after another.
          const lag = 0.4 / (panels.length - 1)
          panels.forEach((panel, k) => rise(panel, clamp((enter - lag * k) / 0.6)))
        } else {
          rise(slide, enter)
        }
        slide.style.setProperty(
          '--zoom',
          1 + 0.05 * (1 - ease(enter)) + 0.04 * ease(leave),
        )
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
