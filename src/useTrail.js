import { useEffect } from 'react'
import { layBoard, layGrains, traceCorners, traceX } from './circuit.js'
import { drawContours } from './contours.js'
import { createDust } from './dust.js'
import { createPour } from './pour.js'
import { setPoured } from './poured.js'
import { createScenery } from './scenery.js'

const SINGLE_COLUMN = 640 // below this the timeline is a single column
const LOOSE_FROM = 0.62 // the finished chip rests before its grains leave
const STRETCH = 24 // px of loose grains that show at once
// The trail is a circuit at the top, by today, and a dusty path at the start.
const LOOSENS = [0.48, 0.82]

// Position inside the timeline, ignoring the reveal animation's transforms.
function centerOf(element, root) {
  let x = element.offsetWidth / 2
  let y = element.offsetHeight / 2
  for (let node = element; node && node !== root; node = node.offsetParent) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x, y }
}

const SAMPLES = 32 // per bend

// Every bend starts and ends vertically, so the trail never climbs back up and
// each height on the page matches exactly one point on it. The samples stand in
// for getPointAtLength, which is far too slow to call on every frame.
// `looseAt` says how far each height has turned from a trace into a path, 0 to 1.
function createCurve(points, looseAt) {
  const samples = [{ ...points[0], length: 0 }]
  let d = `M${points[0].x} ${points[0].y}`

  points.slice(1).forEach((to, i) => {
    const from = points[i]
    const middle = (from.y + to.y) / 2
    // Walk up to the flag from the side instead of down through it.
    const c1 = { x: from.x, y: middle }
    const c2 = to.flag ? { x: from.x, y: to.y } : { x: to.x, y: middle }
    const on = (axis, t) => {
      const u = 1 - t
      return (
        u * u * u * from[axis] +
        3 * u * u * t * c1[axis] +
        3 * u * t * t * c2[axis] +
        t * t * t * to[axis]
      )
    }
    const steps = Array.from({ length: SAMPLES }, (_, n) => (n + 1) / SAMPLES)
    if (!to.flag) {
      // The trace's corners need a sample of their own to stay sharp.
      traceCorners(from, to).forEach((corner) => {
        let low = 0
        let high = 1
        for (let n = 0; n < 20; n += 1) {
          const t = (low + high) / 2
          if (on('y', t) < corner) low = t
          else high = t
        }
        steps.push(high)
      })
      steps.sort((a, b) => a - b)
    }

    steps.forEach((t) => {
      const last = samples.at(-1)
      const y = on('y', t)
      const loose = to.flag ? 1 : looseAt(y)
      const x = on('x', t) * loose + traceX(from, to, y) * (1 - loose)
      d += `L${x.toFixed(2)} ${y.toFixed(2)}`
      samples.push({
        x,
        y,
        length: last.length + Math.hypot(x - last.x, y - last.y),
      })
    })
  })

  // The point where `key` ('y' or 'length') reaches `value`.
  const find = (key, value) => {
    let low = 0
    let high = samples.length - 1
    while (high - low > 1) {
      const middle = (low + high) >> 1
      if (samples[middle][key] < value) low = middle
      else high = middle
    }
    const a = samples[low]
    const b = samples[high]
    const span = b[key] - a[key]
    const t = span ? Math.min(1, Math.max(0, (value - a[key]) / span)) : 1
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      length: a.length + (b.length - a.length) * t,
    }
  }

  return { d, find, total: samples.at(-1).length }
}

// Pours the ridge into a dot, then walks the dot along a winding trail through
// the company logos to the flag as the page scrolls. The ref goes on the timeline list's wrapper, `.trail`.
export function useTrail(ref) {
  useEffect(() => {
    const root = ref.current
    const items = [...root.querySelectorAll('.timeline-item')]
    const logos = items.map((item) => item.querySelector('.company-logo'))
    const lines = root.querySelectorAll('.trail-line')
    const walked = root.querySelector('.trail-walked')
    const comet = root.querySelector('.trail-comet')
    const reach = root.querySelector('#trail-reach rect')
    const fades = root.querySelectorAll('.trail-map linearGradient')
    const board = root.querySelector('.trail-board')
    const hiker = root.querySelector('.trail-hiker')
    const grains = root.querySelector('.trail-grains')
    const contours = root.querySelector('.trail-contours')
    const dust = createDust(root.querySelector('.trail-dust'))
    const scenery = createScenery(root.querySelector('.trail-scenery'))
    const finish = root.querySelector('.trail-end')
    const flag = root.querySelector('.trail-flag')
    const hero = document.querySelector('.hero')
    const featured = document.querySelector('.featured')
    const stage = hero.parentElement
    const ridge = hero.querySelector('.hero-ridge')
    const pour = createPour(hero.querySelector('.hero-pour'))
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let stops = []
    let start = 0
    let end = 1
    let curve = null
    let position = null // where the dot is now, as a height in the trail
    let poured = 0 // how much of the ridge has gathered into the dot, 0 to 1
    let frame = 0
    let shown = 0 // stretches of grains visible so far
    let parts = [] // of the circuit, from the top down
    let looseAt = () => 0
    let mapped = '' // size and theme the contour lines were last drawn for
    let sized = '' // window and hero size the other canvases were set up for
    let spot = null // the dot, relative to the timeline

    const drawMap = () => {
      const { theme } = document.documentElement.dataset
      const key = `${contours.offsetWidth}x${contours.offsetHeight} ${theme}`
      if (still || key === mapped) return
      mapped = key
      drawContours(contours)
    }

    const draw = () => {
      const point = curve.find('y', position)
      const { length } = point
      spot = point
      walked.style.strokeDasharray = `${length} ${curve.total + 10}`
      const tail = Math.min(64, length) * poured
      comet.style.strokeDasharray = `0 ${length - tail} ${tail} ${curve.total + 10}`
      reach.setAttribute('height', Math.max(0, point.y - start))
      hiker.setAttribute(
        'transform',
        `translate(${point.x} ${point.y}) scale(${poured})`,
      )

      const steps = Math.min(
        grains.children.length,
        still ? Infinity : Math.max(0, Math.floor((length - 4) / STRETCH)),
      )
      for (; shown < steps; shown += 1) {
        grains.children[shown].classList.add('is-shown')
      }
      for (; shown > steps; shown -= 1) {
        grains.children[shown - 1].classList.remove('is-shown')
      }
      parts.forEach(({ at, part }) => {
        part.classList.toggle('is-live', position >= at)
      })

      let nearest = 0
      stops.forEach((y, i) => {
        const reached = position >= y - 24
        items[i].classList.toggle('is-reached', reached)
        // Stays on, so entries already read don't dim when scrolling back up.
        if (reached) items[i].classList.add('is-arrived')
        if (Math.abs(y - position) < Math.abs(stops[nearest] - position)) {
          nearest = i
        }
      })
      items.forEach((item, i) => {
        item.classList.toggle(
          'is-current',
          i === nearest && position >= stops[0] - 60,
        )
      })
      finish.classList.toggle('is-reached', position >= end - 12)

      if (still) return
      setPoured(poured)
      const leaving = Math.max(0, (poured - LOOSE_FROM) / (1 - LOOSE_FROM))
      pour.draw(leaving)
      ridge.style.opacity = 1 - 0.65 * leaving
      contours.style.opacity = poured
      contours.style.transform = `translateY(${-Math.min(180, window.scrollY * 0.07)}px)`
      // The page's background deepens along the trail, see `--dusk` in the CSS.
      const dusk = Math.round((100 * (position - start)) / (end - start))
      const page = document.documentElement
      page.style.setProperty('--dusk', `${dusk}%`)
      scenery.update({
        shown: poured,
        dusk: dusk / 100,
        dark: page.dataset.theme === 'dark',
        goatNear: Math.min(1, Math.max(0, 1.7 - Math.abs(position - stops[1] - 110) / 100)),
      })
    }

    // The ridge pours while the start of the trail rises to the marker; from
    // there the dot walks, keeping pace with the marker.
    const target = () => {
      const top = root.getBoundingClientRect().top + window.scrollY
      const marker = window.innerHeight * 0.55
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      // The trail's end sits too low on the page to reach the marker, so the
      // walk finishes at the last scrollable pixel instead.
      const from = Math.max(1, top + start - marker)
      const to = Math.max(from + 1, Math.min(top + end - marker, maxScroll))
      const progress = (window.scrollY - from) / (to - from)
      return {
        position: start + Math.min(1, Math.max(0, progress)) * (end - start),
        poured: Math.min(1, Math.max(0, window.scrollY / from)),
      }
    }

    const walk = (now) => {
      const before = position
      const goal = target()
      position += (goal.position - position) * 0.16
      poured += (goal.poured - poured) * 0.16
      if (Math.abs(goal.position - position) < 0.5) position = goal.position
      if (Math.abs(goal.poured - poured) < 0.002) poured = goal.poured
      draw()
      const box = root.getBoundingClientRect()
      dust.kick(
        box.left + spot.x,
        box.top + window.scrollY + spot.y,
        // Dust comes off the path, not off the circuit.
        Math.abs(position - before) * looseAt(position),
        now,
      )
      const dusty = dust.draw(now)
      const done = position === goal.position && poured === goal.poured
      frame = done && !dusty ? 0 : requestAnimationFrame(walk)
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(walk)
    }

    const layout = () => {
      // The observer can report once more while the page is being left.
      if (!root.isConnected) return
      const wide = window.innerWidth > SINGLE_COLUMN
      const centers = logos.map((logo) => centerOf(logo, root))
      const middle = root.offsetWidth / 2
      const flagBase = centerOf(flag, root)
      flagBase.y += flag.offsetHeight / 2
      flagBase.flag = true
      const box = root.getBoundingClientRect()
      // The hero stays in place until its stage has scrolled by. One taller than
      // the window first scrolls to its end, where the ridge is.
      const rest = stage.getBoundingClientRect().top + window.scrollY
      const fits = window.innerHeight - hero.offsetHeight
      hero.style.top = `${Math.min(rest, fits)}px`
      const heroEnd = stage.getBoundingClientRect().bottom - box.top
      const cardEnd = featured.getBoundingClientRect().bottom - box.top
      // Leave the ridge, run behind the featured project, pass beside the
      // heading, then reach the first logo.
      const first = wide ? middle : centers[0].x
      const points = [{ x: first, y: heroEnd }, { x: first, y: cardEnd }]
      if (wide) points.push({ x: middle + 88, y: cardEnd * 0.45 })
      centers.forEach((center, i) => {
        points.push(center)
        const next = centers[i + 1] ?? flagBase
        // Swing towards the side with the date, which is empty lower down.
        const side = i % 2 === 0 ? 1 : -1
        points.push({
          x: wide ? middle + side * 62 : center.x + side * 15,
          y: center.y + (next.y - center.y) * 0.52,
        })
      })
      points.push(flagBase)

      stops = centers.map((center) => center.y)
      start = points[0].y
      end = points.at(-1).y
      const [from, to] = LOOSENS.map((part) => start + (end - start) * part)
      looseAt = (y) => {
        const part = Math.min(1, Math.max(0, (y - from) / (to - from)))
        return part * part * (3 - 2 * part)
      }
      curve = createCurve(points, looseAt)
      lines.forEach((line) => line.setAttribute('d', curve.d))
      fades.forEach((fade) => {
        fade.setAttribute('y1', from)
        fade.setAttribute('y2', to)
      })
      reach.setAttribute('y', start)
      const vias = points.filter(
        (point) => !centers.includes(point) && point.y > 0 && !point.flag,
      )
      parts = layBoard({ curve, chips: centers, vias, looseAt, group: board })
      layGrains({ curve, looseAt, stretch: STRETCH, group: grains })
      shown = 0
      drawMap()

      const goal = target()
      position = still ? end : goal.position
      poured = still ? 1 : goal.poured
      // Opening an entry changes the trail but not the canvases.
      const size = `${window.innerWidth}x${window.innerHeight} ${hero.offsetHeight}`
      const text = root.getBoundingClientRect()
      const top = text.top + window.scrollY
      if (!still) {
        scenery.layout({
          left: text.left,
          right: text.right,
          start: top + start,
          end: top + end,
          goat: top + stops[1] + 150,
          fire: {
            x: wide ? text.left + flagBase.x + 130 : text.right - 34,
            y: top + flagBase.y,
          },
        })
      }
      if (size !== sized) {
        sized = size
        dust.layout()
        pour.layout((canvas) => ({
          x: box.left + points[0].x - canvas.left,
          y: hero.getBoundingClientRect().bottom - canvas.top,
        }))
      }
      draw()
    }

    const resize = new ResizeObserver(layout)
    resize.observe(root)
    resize.observe(hero)
    layout()

    if (still) return () => resize.disconnect()

    root.classList.add('is-enhanced')
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          reveal.unobserve(entry.target)
        })
      },
      { threshold: 0.05, rootMargin: '0px 0px -8% 0px' },
    )
    items.forEach((item) => reveal.observe(item))
    window.addEventListener('scroll', onScroll, { passive: true })
    // The canvases take their colors from the theme.
    const theme = new MutationObserver(() => {
      draw()
      drawMap()
    })
    theme.observe(document.documentElement, {
      attributeFilter: ['data-theme'],
    })

    return () => {
      resize.disconnect()
      reveal.disconnect()
      theme.disconnect()
      cancelAnimationFrame(frame)
      scenery.stop()
      setPoured(0)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.style.removeProperty('--dusk')
    }
  }, [ref])
}
