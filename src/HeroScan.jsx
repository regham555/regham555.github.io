import { useEffect, useRef } from 'react'
import { kickCursor } from './kick.js'
import { usePoured } from './poured.js'
import { useReducedMotion } from './shaderEnv.js'

const SWEEP_MS = 4800 // from the viewer to the horizon
const PING_MS = 3600 // for all the rings of a new flag to cross the range
const RINGS = 5 // that a new flag sends out
const RING_GAP = 0.05 // in widths of the range
const GLOW = 0.3 // how far behind the front the lines are still brighter
const REST = 0.6 // how strong the lines stay
const FLOW_MS = 4500 // for a line to spread to where the next one was
const SHADES = 10
const FRONT = 160 // points along the front

const TOUCH = 16 // px from a line that sets it off
const FUSE_MS = 160 // from the touch to the explosion
const BLAST_MS = 1900
const WAVE_MS = 6000 // for the short to cross the range
const WAVE_JITTER_MS = 140
const BURN_MS = 1200
const FLICKER_MS = 48
const PATCH = 5 // cells that flicker together
const MOST_SPARKS = 420
const BURST = 130 // sparks from the explosion itself
const GLINTS = 16 // stars that twinkle around it
const ARCS = 9 // at once, jumping between burning lines
const ARC_REACH = [24, 120] // px
const GRAVITY = 520 // px/s²

const WIDE = 1000 // more than the patches in a row, to number them all

const noise = (n) => {
  const value = Math.sin(n * 78.233 + 4.7) * 43758.5453
  return value - Math.floor(value)
}

// Adds the line through a cell where `values`, one for each corner, reach `level`.
function cross(path, places, values, level, width, height) {
  let pen = false
  for (let i = 0; i < 4; i += 1) {
    const next = (i + 1) % 4
    if (values[i] < level === values[next] < level) continue
    const t = (level - values[i]) / (values[next] - values[i])
    const x = (places[i].x + (places[next].x - places[i].x) * t) * width
    const y = (places[i].y + (places[next].y - places[i].y) * t) * height
    path[pen ? 'lineTo' : 'moveTo'](x, y)
    pen = !pen
  }
}

// Adds the contour lines that cross a cell, once they have spread by `phase`.
// Returns whether there were any.
function trace(path, { places, reach, least, most }, phase, width, height) {
  const first = Math.ceil(least - phase)
  let n = first
  for (; n + phase <= most; n += 1) {
    cross(path, places, reach, n + phase, width, height)
  }
  return n > first
}

// How far a point is from the stretch the cursor just covered.
function distanceTo(x, y, a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const long = dx * dx + dy * dy
  const t = long
    ? Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / long))
    : 0
  return Math.hypot(x - a.x - dx * t, y - a.y - dy * t)
}

// Distances on the map, where the ground is less deep than it is wide.
const DEEP = 0.7
const between = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * DEEP)
const farthest = (from) =>
  Math.max(
    ...[0, 1].flatMap((x) => [0, 1].map((y) => between(from, { x, y }))),
  )
// A wave starts fast and slows down. `waveTime` is the inverse of `waveAt`.
const waveAt = (t) => t ** 0.75
const waveTime = (part) => part ** (1 / 0.75)

// A burning line strikes, stutters on and off, blacks out, then flares and dies.
// Returns its strength and heat: 0 is still green, 1 an ember and 2 white-hot.
function flicker(patch, passed) {
  const t = passed / BURN_MS
  if (t < 0.07) return { alpha: 1, heat: 2 }
  if (t > 0.9) return { alpha: (1 - t) / 0.1, heat: 1 }
  if (t > 0.8) return { alpha: 1, heat: 2 }
  if (t > 0.68) return { alpha: 0.05, heat: 0 }
  const beat = noise(patch * 7.3 + Math.floor(passed / FLICKER_MS) * 13.1)
  if (beat < 0.3 + 0.3 * t) return { alpha: 0.05, heat: 0 }
  return { alpha: 0.7 + 0.3 * beat, heat: beat > 0.84 ? 2 : beat > 0.5 ? 1 : 0 }
}

const inReach = (a, b) => {
  const long = Math.hypot(a.x - b.x, a.y - b.y)
  return long > ARC_REACH[0] && long < ARC_REACH[1]
}

// A jagged bolt from one point to another, different on every beat.
function bolt(path, from, to, seed) {
  const long = Math.hypot(to.x - from.x, to.y - from.y)
  const steps = Math.max(3, Math.round(long / 11))
  path.moveTo(from.x, from.y)
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps
    const off = (noise(seed + i * 3.7) - 0.5) * long * 0.32
    path.lineTo(
      from.x + (to.x - from.x) * t - ((to.y - from.y) / long) * off,
      from.y + (to.y - from.y) * t + ((to.x - from.x) / long) * off,
    )
  }
  path.lineTo(to.x, to.y)
}

// A survey of the ridge: a bright front crosses the ground on arrival and leaves
// contour lines behind, which keep spreading from the peaks. Touching one sets
// it off: it kicks the cursor back and explodes, and the short runs through all
// of the others until none are left. A new flag sends out rings that cross the
// range and are gone. `calm` keeps the lines safe.
export default function HeroScan({ range, time, from, calm }) {
  const ref = useRef(null)
  const still = useReducedMotion()
  const calmRef = useRef(calm)
  // Kept apart from the drawing, which starts over when the light changes.
  const scan = useRef({
    began: null,
    blast: null, // what burnt the lines
    ping: null, // a new flag's rings, while they spread
    sparks: [],
  })
  const wake = useRef(null)
  // The lines belong to the mountain, so they go as it turns into a chip.
  const shown = Math.max(0, 1 - usePoured() * 8)

  useEffect(() => {
    calmRef.current = calm
  }, [calm])

  useEffect(() => {
    if (!from) return
    const began = performance.now()
    scan.current.ping = { from, began, reach: farthest(from) }
    wake.current?.()
  }, [from])

  useEffect(() => {
    const state = scan.current
    const canvas = ref.current
    const context = canvas.getContext('2d')
    let width = 0
    let height = 0
    let frame = 0
    let last = null // where the cursor was
    state.began ??= performance.now()

    const cells = range.survey(time).map((cell) => ({
      ...cell,
      jitter: noise(cell.row * 31.7 + cell.column) * WAVE_JITTER_MS,
      patch:
        Math.floor(cell.row / PATCH) * WIDE + Math.floor(cell.column / PATCH),
      crossed: false, // by a line, when it was last drawn
      sparked: null, // the blast it has thrown sparks for
    }))
    // The lines are hidden from here on, so they stop moving until it's back.
    const onRidge = () => window.scrollY < 200
    const swept = (now) =>
      still ? Infinity : ((now - state.began) / SWEEP_MS) * (1 + GLOW)

    const drawFront = (places, alpha, thick = 1.5) => {
      context.beginPath()
      let pen = false
      places.forEach(([x, y]) => {
        if (x < 0 || x > 1 || y < 0 || y > 1) {
          pen = false
          return
        }
        const spot = range.locate(x, y, time)
        context[pen ? 'lineTo' : 'moveTo'](spot.x * width, spot.y * height)
        pen = true
      })
      context.globalAlpha = alpha * 0.18
      context.lineWidth = thick * 5
      context.stroke()
      context.globalAlpha = alpha
      context.lineWidth = thick
      context.stroke()
    }

    // A ring on the ground, as far from `from` on the map all around.
    const drawRing = (from, at, alpha, thick) =>
      drawFront(
        Array.from({ length: FRONT + 1 }, (_, i) => {
          const angle = (i / FRONT) * Math.PI * 2
          return [
            from.x + Math.cos(angle) * at,
            from.y + (Math.sin(angle) * at) / DEEP,
          ]
        }),
        alpha,
        thick,
      )

    // The fireball, which is over before the wave has gone far.
    const drawBlast = ({ from, began }, now, white, ember) => {
      const t = (now - began) / BLAST_MS
      if (t < 0 || t >= 1) return
      const spot = range.locate(from.x, from.y, time)
      const x = spot.x * width
      const y = spot.y * height
      const size = 20 + 70 * (1 - (1 - t) ** 3)
      const fire = context.createRadialGradient(x, y, 0, x, y, size)
      fire.addColorStop(0, white)
      fire.addColorStop(0.35, ember)
      fire.addColorStop(1, `${ember}00`) // the same color, see-through
      context.globalAlpha = (1 - t) ** 1.5 * 0.9
      context.fillStyle = fire
      context.beginPath()
      context.arc(x, y, size, 0, Math.PI * 2)
      context.fill()
      // Jagged rays break out of it.
      const rays = new Path2D()
      const beat = Math.floor(now / FLICKER_MS)
      for (let i = 0; i < 9; i += 1) {
        const angle = (i + noise(i * 5.1 + beat)) * 0.7
        const long = size * (0.7 + 0.7 * noise(i * 9.7 + beat))
        const end = { x: x + Math.cos(angle) * long, y: y + Math.sin(angle) * long }
        bolt(rays, { x, y }, end, beat * 3.1 + i)
      }
      context.strokeStyle = white
      context.lineWidth = 1.4
      context.globalAlpha = 1 - t
      context.stroke(rays)
      // Four-pointed stars flash up around it, each at its own moment.
      const stars = new Path2D()
      for (let i = 0; i < GLINTS; i += 1) {
        const own = (t - noise(i * 3.3 + 1) * 0.65) / 0.35
        if (own <= 0 || own >= 1) continue
        const angle = noise(i * 7.9) * Math.PI * 2
        const away = 14 + 84 * noise(i * 11.3)
        const cx = x + Math.cos(angle) * away
        const cy = y + Math.sin(angle) * away * 0.8
        const arm = (4 + 8 * noise(i * 2.7)) * Math.sin(own * Math.PI)
        const waist = arm * 0.16
        for (let n = 0; n < 8; n += 1) {
          const turn = (n * Math.PI) / 4
          const long = n % 2 ? waist : arm
          stars[n ? 'lineTo' : 'moveTo'](
            cx + Math.cos(turn) * long,
            cy + Math.sin(turn) * long,
          )
        }
        stars.closePath()
      }
      context.globalAlpha = 1
      context.fillStyle = white
      context.fill(stars)
    }

    const drawSparks = (now, white, ember) => {
      state.sparks = state.sparks.filter(({ born, life }) => now - born < life)
      context.lineWidth = 1.4
      state.sparks.forEach(({ x, y, vx, vy, born, life, weight, drag, seed }) => {
        const t = (now - born) / 1000
        if (t < 0) return
        // Sparks of the explosion shoot out, then slow down and hang.
        const at = (s) => {
          const far = drag ? (1 - Math.exp(-drag * s)) / drag : s
          return [x + vx * far, y + vy * far + (weight * s * s) / 2]
        }
        const twinkle = seed ? noise(seed + Math.floor(now / 60)) : 1
        context.strokeStyle = seed && twinkle > 0.55 ? white : ember
        context.globalAlpha = (1 - (now - born) / life) * (0.35 + 0.65 * twinkle)
        context.beginPath()
        context.moveTo(...at(Math.max(0, t - 0.04)))
        context.lineTo(...at(t))
        context.stroke()
      })
    }

    const draw = (now) => {
      frame = 0
      const style = getComputedStyle(canvas)
      const green = style.color
      const ember = style.getPropertyValue('--ember').trim()
      const white = style.getPropertyValue('--white-hot').trim()
      const at = swept(now)
      const phase = still ? 0 : ((now - state.began) / FLOW_MS) % 1
      const { blast } = state
      const spent =
        blast && now > blast.began + WAVE_MS + WAVE_JITTER_MS + BURN_MS
      let busy = blast ? !spent : !still && onRidge()

      let ring = null
      if (state.ping) {
        const t = still ? 1 : Math.max(0, now - state.ping.began) / PING_MS
        const { from, reach } = state.ping
        // Far enough for the last ring to reach the end as well.
        const at = waveAt(t) * (reach + (RINGS - 1) * RING_GAP)
        ring = { from, at, paths: Array.from({ length: RINGS }, () => new Path2D()) }
        if (t >= 1) state.ping = null
        busy = true
      }

      context.clearRect(0, 0, width, height)
      const heats = Array.from({ length: 3 }, () =>
        Array.from({ length: SHADES }, () => new Path2D()),
      )
      const live = [] // burning lines that arcs can jump between
      if (ring && !still) {
        cells.forEach(({ corners, places }) => {
          const away = corners.map((corner) => between(corner, ring.from))
          const near = Math.min(...away)
          const far = Math.max(...away)
          ring.paths.forEach((path, n) => {
            const level = ring.at - n * RING_GAP
            if (level < near || level > far) return
            cross(path, places, away, level, width, height)
          })
        })
      }
      cells.forEach((cell) => {
        const behind = at - (1 - cell.y)
        if (behind < 0) return
        let alpha = REST + (1 - REST) * Math.max(0, 1 - behind / GLOW) ** 1.6
        let paths = heats[0]

        if (blast) {
          const wait = waveTime(between(cell, blast.from) / blast.reach) * WAVE_MS
          const passed = now - blast.began - wait - cell.jitter
          if (passed >= BURN_MS) {
            cell.crossed = false
            return
          }
          if (passed >= 0) {
            const spark = still
              ? { alpha: alpha * (1 - passed / BURN_MS), heat: 0 }
              : flicker(cell.patch, passed)
            alpha = spark.alpha
            paths = heats[spark.heat]
            if (cell.crossed && spark.heat) live.push(cell.middle)
            if (cell.sparked !== blast) {
              cell.sparked = blast
              if (!still && cell.crossed && Math.random() < 0.12) {
                throwSparks(cell.middle.x * width, cell.middle.y * height, now)
              }
            }
          }
        }
        const shade = Math.min(SHADES - 1, Math.floor(alpha * SHADES))
        cell.crossed = trace(paths[shade], cell, phase, width, height)
      })

      const stroke = (paths, color, thick) => {
        context.strokeStyle = color
        context.lineWidth = thick
        paths.forEach((path, i) => {
          context.globalAlpha = (i + 1) / SHADES
          context.stroke(path)
        })
      }
      stroke(heats[0], green, 1.25)
      if (live.length) {
        // Wide faint strokes under the hot ones stand in for a glow.
        const glow = new Path2D()
        heats[1].concat(heats[2]).forEach((path) => glow.addPath(path))
        const arcs = new Path2D()
        const beat = Math.floor(now / FLICKER_MS)
        const pick = (n) => live[Math.floor(noise(n) * live.length)]
        for (let i = 0; i < ARCS; i += 1) {
          const seed = beat * 17.3 + i * 5.9
          const place = ({ x, y }) => ({ x: x * width, y: y * height })
          const a = place(pick(seed))
          // The short is spread out, so look for a neighbor a few times.
          let b = a
          for (let n = 1; n < 12 && !inReach(a, b); n += 1) {
            b = place(pick(seed + n * 2.1))
          }
          if (inReach(a, b)) bolt(arcs, a, b, seed)
        }
        glow.addPath(arcs)
        context.strokeStyle = ember
        ;[
          [14, 0.07],
          [6, 0.16],
        ].forEach(([thick, alpha]) => {
          context.lineWidth = thick
          context.globalAlpha = alpha
          context.stroke(glow)
        })
        stroke(heats[1], ember, 2)
        stroke(heats[2], white, 2.6)
        context.strokeStyle = white
        context.globalAlpha = 0.95
        context.lineWidth = 1.3
        context.stroke(arcs)
      }
      if (at < 1) {
        const places = Array.from({ length: FRONT + 1 }, (_, i) => [
          i / FRONT,
          1 - at,
        ])
        context.strokeStyle = green
        drawFront(places, Math.min(1, (1 - at) * 6))
      }
      if (ring) {
        context.strokeStyle = green
        ring.paths.forEach((path, n) => {
          const alpha = 1 - (0.5 * n) / RINGS
          context.globalAlpha = alpha * 0.16
          context.lineWidth = 7
          context.stroke(path)
          context.globalAlpha = alpha
          context.lineWidth = n ? 1.3 : 1.8
          context.stroke(path)
        })
      }
      if (blast && !still) {
        const t = (now - blast.began) / WAVE_MS
        if (t > 0 && t < 1) {
          context.strokeStyle = ember
          const at = waveAt(t) * blast.reach
          drawRing(blast.from, at, Math.min(1, (1 - t) * 1.6), 2)
        }
        drawBlast(blast, now, white, ember)
      }
      drawSparks(now, white, ember)
      if (busy || state.sparks.length) run()
    }

    const run = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const throwSparks = (x, y, when) => {
      const count = 2 + Math.floor(Math.random() * 3)
      for (let i = 0; i < count; i += 1) {
        if (state.sparks.length >= MOST_SPARKS) return
        // Most fly off and fall, in bursts at the strike and the last flare. A
        // few are embers that drift up.
        const drifts = Math.random() < 0.2
        const burst = Math.random() < 0.5 ? 0 : 0.8
        state.sparks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * (drifts ? 50 : 420),
          vy: drifts ? -30 - Math.random() * 50 : -80 - Math.random() * 280,
          weight: drifts ? -30 : GRAVITY,
          born: when + (burst + Math.random() * 0.15) * BURN_MS,
          life: (drifts ? 900 : 320) + Math.random() * 480,
        })
      }
    }

    const throwBurst = (x, y, when) => {
      for (let i = 0; i < BURST; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = 60 + 330 * Math.random() ** 1.6
        state.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          weight: 45,
          drag: 1.9,
          seed: 1 + Math.random() * 500,
          born: when + Math.random() * 420,
          life: 1200 + Math.random() * 1700,
        })
      }
    }

    const explode = (cell, event, from) => {
      const now = performance.now()
      const began = now + (still ? 0 : FUSE_MS)
      const spot = { x: cell.x, y: cell.y }
      state.blast = { from: spot, began, reach: farthest(spot) }
      if (!still) {
        if (event.pointerType === 'mouse') kickCursor(event, from, last)
        throwBurst(cell.middle.x * width, cell.middle.y * height, began)
      }
      run()
    }

    const onMove = (event) => {
      const box = canvas.getBoundingClientRect()
      const next = { x: event.clientX - box.left, y: event.clientY - box.top }
      const from = last ?? next
      last = next
      const now = performance.now()
      if (
        calmRef.current ||
        state.blast ||
        state.ping ||
        swept(now) < 1 ||
        window.scrollY > 40 ||
        // A finger on the ridge is most likely scrolling.
        event.pointerType === 'touch' ||
        // Lines run under the buttons, which are only there to be pressed.
        event.target.closest?.('a, button')
      ) {
        return
      }
      let nearest = null
      let least = TOUCH
      cells.forEach((cell) => {
        if (!cell.crossed) return
        const away = distanceTo(
          cell.middle.x * width,
          cell.middle.y * height,
          from,
          next,
        )
        if (away < least) {
          least = away
          nearest = cell
        }
      })
      if (nearest) explode(nearest, event, from)
    }

    const layout = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.lineCap = 'round'
      // Resizing clears the canvas, so it is drawn again before it shows.
      cancelAnimationFrame(frame)
      draw(performance.now())
    }

    const resize = new ResizeObserver(layout)
    resize.observe(canvas)
    const theme = new MutationObserver(run)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', run, { passive: true })
    wake.current = run
    return () => {
      wake.current = null
      resize.disconnect()
      theme.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', run)
      cancelAnimationFrame(frame)
    }
  }, [range, time, still])

  return <canvas className="hero-scan" ref={ref} style={{ opacity: shown }} />
}
