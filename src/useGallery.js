import { useCallback, useEffect, useRef, useState } from 'react'
import { isMorphing } from './morph.js'

// A slide takes one screen of scrolling to come up, so it moves exactly as far
// as the page would, and then rests for a moment.
const STEP = 1.1 // screens of scrolling per slide
const HOLD = 1 - 1 / STEP // share of each step where the photo simply stays
const STAGGER = 0.22 // how far the last photo of a group trails the first
const CORNER = 18 // px, while a slide is moving
const ZOOM = 1.5 // steps an album's cover takes to grow from its grid
const REST = 0.35 // steps the title then has to itself
const CENTER = 0.4 // the cover's share of the grid

const clamp = (value) => Math.min(1, Math.max(0, value))
const ease = (t) => t * t * (3 - 2 * t)

// Keeps one stage on screen while the page scrolls past it, and turns the
// scroll position into a blend between neighbouring slides.
export function useGallery(ref, items, still) {
  const [current, setCurrent] = useState(0)
  const jump = useRef(null)

  useEffect(() => {
    if (still) return undefined
    const root = ref.current
    const stage = root.querySelector('.gallery-stage')
    const slides = [...root.querySelectorAll('.gallery-slide')]
    const bar = root.querySelector('.gallery-progress')
    const grids = slides.map((slide) => slide.querySelector('.gallery-grid'))
    // The step at which each slide has fully come up.
    const starts = []
    let end = 0
    items.forEach(({ cover }) => {
      starts.push(end)
      end += cover ? 1 + ZOOM + REST : 1
    })
    end = starts.at(-1)
    let position = 0
    let frame = 0
    let step = 1
    let origin = 0

    const goal = () =>
      Math.min(end, Math.max(0, (window.scrollY - origin) / step))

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

    // Where each photo of a grid sits, from the middle of the screen.
    let plans = []
    const measure = () => {
      plans = grids.map((grid) => {
        if (!grid) return null
        const { offsetWidth: width, offsetHeight: height } = grid
        const cells = [...grid.querySelectorAll('.gallery-cell')]
        const gap = cells[0].offsetLeft
        return {
          center: grid.querySelector('.gallery-center'),
          // Leaves the same gap around the cover as between the others.
          rest: CENTER - (2 * gap) / Math.min(width, height),
          cells: cells.map((cell) => ({
            cell,
            x: cell.offsetLeft + cell.offsetWidth / 2 - width / 2,
            y: cell.offsetTop + cell.offsetHeight / 2 - height / 2,
          })),
        }
      })
    }

    // Grows the cover to the full screen and drives the others out ahead of it.
    const explode = ({ center, rest, cells }, amount) => {
      const scale = rest ** (1 - amount) // an even pace to the eye
      const growth = scale / rest
      center.style.transform = `scale(${scale})`
      center.style.borderRadius = `${(6 * (1 - amount)) / scale}px`
      cells.forEach(({ cell, x, y }) => {
        const out = growth - 1
        cell.style.transform = `translate(${x * out}px, ${y * out}px) scale(${growth ** 0.35})`
      })
    }

    const draw = () => {
      slides.forEach((slide, i) => {
        // How far this slide has risen, and how far the next has covered it.
        const enter = i === 0 ? 1 : clamp((position - starts[i] + 1 - HOLD) / (1 - HOLD))
        const next = starts[i + 1] ?? Infinity
        const leave = clamp((position - next + 1 - HOLD) / (1 - HOLD))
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
        const text = clamp((enter - 0.6) / 0.4) * clamp(1 - leave / 0.35)
        if (plans[i]) {
          const zoom = clamp((position - starts[i]) / ZOOM)
          explode(plans[i], zoom)
          slide.style.setProperty('--text', text * clamp((zoom - 0.8) / 0.2))
          slide.style.setProperty('--cue', text * clamp(1 - zoom / 0.2))
        } else {
          slide.style.setProperty('--text', text)
        }
      })
      bar.style.transform = `scaleX(${position / end})`
      setCurrent(starts.findLastIndex((start) => start - 0.5 <= position))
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
      root.style.height = `${height + step * end}px`
      const top = parseFloat(getComputedStyle(stage).top) || 0
      measure()
      origin = root.getBoundingClientRect().top + window.scrollY - top
      position = goal()
      draw()
    }

    jump.current = (index, smooth) => {
      window.scrollTo({
        top: origin + starts[index] * step,
        behavior: smooth ? 'smooth' : 'instant',
      })
      if (smooth) return
      position = goal()
      draw()
      // A preview growing into the cover is entrance enough.
      if (!isMorphing()) stage.animate([{ opacity: 0 }, { opacity: 1 }], 500)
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
  }, [ref, items, still])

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
