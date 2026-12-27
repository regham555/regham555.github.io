const noise = (n) => {
  const value = Math.sin(n * 78.233) * 43758.5453
  return value - Math.floor(value)
}
const clamp = (value) => Math.min(1, Math.max(0, value))

const GAP = 26 // px kept clear beside the text
const NARROW = 110 // margins slimmer than this stay empty

const PALETTES = {
  day: {
    rock: '#b0634d', snow: '#d99a7c', pine: '#6c7a4e', trunk: '#8a5b42',
    river: '#5f8fa3', hill: '#a67c4a', goat: '#7d4a2c', horn: '#3d2a1d',
  },
  night: {
    rock: '#a8604c', snow: '#f0dcc8', pine: '#6f8a68', trunk: '#80604f',
    river: '#7fa9c9', hill: '#8d7256', goat: '#c08a62', horn: '#e6d5bf',
  },
}

// Draws dots into a canvas of their own once, so a frame only copies it.
function createSprite(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * 2)
  canvas.height = Math.ceil(height * 2)
  const context = canvas.getContext('2d')
  context.scale(2, 2)
  paint((x, y, size, color, alpha = 1) => {
    context.globalAlpha = alpha
    context.fillStyle = color
    context.beginPath()
    context.arc(x, y, size, 0, 6.3)
    context.fill()
  })
  return { canvas, width, height }
}

function peaks(width, seed, colors) {
  const height = width * 0.8
  const summits = [
    [0.3 + 0.2 * noise(seed), 0.98, 1.5],
    [0.72 + 0.1 * noise(seed + 1), 0.6, 1.7],
    [0.08, 0.55, 1.6],
  ]
  // The land falls away towards the text.
  const top = (x) =>
    Math.max(0, ...summits.map(([sx, tall, steep]) => tall - Math.abs(x - sx) * steep)) *
    clamp((1 - x) * 5) *
    (0.93 + 0.07 * noise(Math.floor(x * 46) + seed))
  return createSprite(width, height, (dot) => {
    for (let i = 0; i < width * 7; i += 1) {
      const x = noise(seed + i * 1.7)
      const tall = top(x)
      const down = noise(seed + i * 2.3) ** 1.7 // more grains near the ridge
      if (tall < 0.05) continue
      const y = height * (1 - tall * (1 - down))
      const snow = tall * (1 - down) > 0.62
      dot(x * width, y, 0.6 + 0.6 * noise(i), snow ? colors.snow : colors.rock, 0.85 - 0.6 * down)
    }
  })
}

function pines(width, seed, colors) {
  const height = width * 0.62
  const count = 4 + Math.floor(noise(seed) * 2)
  return createSprite(width, height, (dot) => {
    for (let t = 0; t < count; t += 1) {
      const tall = height * (0.55 + 0.4 * noise(seed + t * 3))
      const cx = width * (0.1 + (0.74 * (t + 0.4 * noise(seed + t))) / count)
      const base = height - 5 - 8 * noise(seed + t * 5)
      for (let i = 0; i < tall * 3.2; i += 1) {
        const up = noise(seed + t * 100 + i * 1.3)
        // Three skirts of branches, each narrower than the one below.
        const skirt = (up * 3) % 1
        const reach = tall * 0.24 * (1 - up * 0.72) * (1 - skirt * 0.62)
        const x = cx + (noise(seed + t * 50 + i * 2.1) * 2 - 1) * reach
        dot(x, base - tall * (0.12 + 0.88 * up), 0.6 + 0.5 * noise(i), colors.pine, 0.8)
      }
      for (let i = 0; i < 12; i += 1) {
        dot(cx + noise(i) * 3 - 1.5, base - tall * 0.13 * noise(i + 9), 0.8, colors.trunk)
      }
    }
    for (let i = 0; i < width * 0.7; i += 1) {
      const x = noise(seed + i * 3.1)
      dot(x * width * 0.95, height - 4 - 7 * noise(i + seed), 0.7, colors.pine, 0.5 * (1 - x))
    }
  })
}

function hills(width, seed, colors) {
  const height = width * 0.34
  return createSprite(width, height, (dot) => {
    for (let i = 0; i < width * 3.6; i += 1) {
      const x = noise(seed + i * 1.9)
      const back = i % 2
      const wave = back
        ? 0.85 * Math.sin(Math.PI * clamp(x * 1.15)) ** 1.3
        : 0.6 * Math.sin(Math.PI * clamp(x * 0.8 + 0.22)) ** 1.2 * clamp((1 - x) * 5)
      const down = noise(seed + i * 2.7) ** 1.8
      dot(x * width, height * (1 - wave * (1 - down)), 0.6 + 0.5 * noise(i), colors.hill, 0.8 - 0.55 * down)
    }
  })
}

// A Himalayan goat facing left, feet at 0. The head turns about the shoulder.
const SHOULDER = { x: -20, y: -42 }
function createGoat() {
  const body = new Path2D()
  body.ellipse(2, -35, 29, 14, 0, 0, 6.3)
  body.ellipse(-14, -38, 15, 15, 0, 0, 6.3)
  ;[[-24, 5], [-15, 5], [18, 5.5], [25, 5]].forEach(([x, w]) => body.rect(x, -28, w, 28))
  body.ellipse(31, -42, 5, 2.5, -0.7, 0, 6.3)
  const head = new Path2D()
  head.moveTo(-10, -48)
  head.lineTo(-29, -68)
  head.lineTo(-37, -61)
  head.lineTo(-28, -32)
  head.closePath()
  head.ellipse(-38, -65, 11, 6, -0.45, 0, 6.3)
  head.rect(-43, -60, 3.5, 7) // beard
  const context = document.createElement('canvas').getContext('2d')
  const fill = (path) => {
    const dots = []
    for (let y = -80; y <= 0; y += 2.1) {
      for (let x = -56; x <= 40; x += 2.1) {
        const at = [x + noise(x * 9 + y) * 1.4, y + noise(y * 7 + x) * 1.4]
        if (context.isPointInPath(path, ...at)) dots.push(at)
      }
    }
    return dots
  }
  // Horns sweep up and back.
  const horns = Array.from({ length: 30 }, (_, i) => {
    const t = (i >> 1) / 14
    return [-34 + 16 * t + (i % 2) * 2.4, -70 - 13 * Math.sin(t * 2.3)]
  })
  return { body: fill(body), head: fill(head), horns }
}

// The landscape beside the trail: peaks, then pines, then a river and low
// hills, with stars, fireflies and a campfire once night has fallen.
export function createScenery(canvas) {
  const context = canvas.getContext('2d')
  const goat = createGoat()
  let width = 0
  let height = 0
  let plan = null
  let things = []
  let stars = []
  let flies = []
  let river = null
  let sparks = []
  let palette = PALETTES.day
  let state = { shown: 0, dusk: 0, dark: false, goatNear: 0 }
  let night = 0 // eases towards its goal
  let frame = 0
  let last = 0

  // Parallax: at half height everything is where the plan puts it.
  const onScreen = (y, depth) =>
    (y - window.scrollY - height / 2) * depth + height / 2

  const build = () => {
    things = []
    river = null
    const { left, right, start, end } = plan
    const roomLeft = left - GAP
    const roomRight = width - right - GAP
    if (Math.min(roomLeft, roomRight) < NARROW) return
    const at = (share) => start + (end - start) * share
    const add = (make, share, side, size, depth, seed) => {
      const room = side < 0 ? roomLeft : roomRight
      const sprite = make(Math.min(420, room) * size, seed, palette)
      things.push({ sprite, side, depth, y: at(share) })
    }
    add(peaks, 0.06, -1, 1, 0.8, 11)
    add(peaks, 0.05, 1, 0.8, 0.72, 23)
    add(peaks, 0.31, -1, 0.85, 0.74, 37)
    add(peaks, 0.36, 1, 0.95, 0.82, 53)
    add(pines, 0.42, -1, 0.95, 1.12, 61)
    add(pines, 0.47, 1, 0.8, 0.95, 67)
    add(pines, 0.53, -1, 0.75, 0.9, 71)
    add(pines, 0.58, 1, 1, 1.14, 83)
    add(pines, 0.64, -1, 1, 1.1, 97)
    add(hills, 0.74, -1, 1, 0.9, 101)
    add(hills, 0.86, -1, 0.85, 1.08, 113)
    add(hills, 0.98, -1, 1, 0.95, 127)
    river = {
      top: at(0.64),
      bottom: end + height,
      x: right + GAP + roomRight * 0.56,
      sway: Math.min(80, roomRight * 0.24),
      wide: Math.min(44, roomRight * 0.15),
    }
  }

  const drawRiver = (now) => {
    const { top, bottom, x, sway, wide } = river
    const length = bottom - top
    const spread = 1500
    context.fillStyle = palette.river
    // Only the stretch on screen, with the grains running downstream.
    for (let i = 0; i < 1300; i += 1) {
      const lane = noise(i) * 2 - 1
      const speed = 30 + 34 * (1 - Math.abs(lane))
      const y = ((noise(i + 700) * spread + (now / 1000) * speed) % spread) +
        Math.floor((window.scrollY - 200) / spread) * spread
      for (const page of [y, y + spread]) {
        const along = page - top
        if (along < 0 || along > length) continue
        const screen = page - window.scrollY
        if (screen < 0 || screen > height) continue
        const bend = Math.sin(page / 210) * sway + Math.sin(page / 97) * sway * 0.25
        const swell = wide * (0.35 + 0.65 * clamp(along / 500))
        context.globalAlpha = state.shown * (0.35 + 0.45 * (1 - Math.abs(lane))) * clamp(along / 160)
        context.fillRect(x + bend + lane * swell, screen, 1.7, 3)
      }
    }
  }

  const drawGoat = (now) => {
    const { goat: spot, right } = plan
    const room = width - right - GAP
    if (room < 150) return
    const x = right + GAP + room * 0.52
    const y = onScreen(spot, 1)
    if (y < -20 || y > height + 90) return
    const dots = (list, size) =>
      list.forEach(([dx, dy]) => context.fillRect(dx, dy, size, size))
    context.save()
    context.translate(x, y)
    context.globalAlpha = state.shown * 0.85
    context.fillStyle = palette.rock
    // The ledge runs out of the edge of the screen.
    for (let i = 0; i < 520; i += 1) {
      const along = noise(i + 40) * (width - x + 58) - 58
      const thick = 12 + 34 * clamp((along + 58) / 110)
      const down = noise(i + 90) ** 1.8
      context.globalAlpha = state.shown * (0.85 - 0.65 * down)
      context.fillRect(along, 1 + down * thick + 2 * noise(Math.floor(along / 7)), 1.6, 1.6)
    }
    context.globalAlpha = state.shown * 0.9
    context.fillStyle = palette.goat
    dots(goat.body, 1.6)
    // Grazes until the hiker comes by, then looks up.
    const chew = (1 - state.goatNear) * 0.05 * Math.sin(now / 260)
    context.translate(SHOULDER.x, SHOULDER.y)
    context.rotate(-1.25 * (1 - state.goatNear) + chew)
    context.translate(-SHOULDER.x, -SHOULDER.y)
    dots(goat.head, 1.6)
    context.fillStyle = palette.horn
    dots(goat.horns, 2)
    context.restore()
  }

  const glow = (x, y, radius, color, alpha) => {
    const light = context.createRadialGradient(x, y, 0, x, y, radius)
    light.addColorStop(0, `rgb(${color} / ${alpha})`)
    light.addColorStop(1, `rgb(${color} / 0)`)
    context.globalAlpha = 1
    context.fillStyle = light
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  const drawFire = (now, step) => {
    const lit = clamp((state.dusk - 0.72) / 0.2)
    const { x } = plan.fire
    const y = plan.fire.y - window.scrollY
    if (!lit || y < -40 || y > height + 120) {
      sparks = []
      return
    }
    const flicker = 0.85 + 0.1 * Math.sin(now / 90) + 0.05 * Math.sin(now / 37)
    glow(x, y - 10, 120 * lit, '255 150 60', 0.3 * lit * flicker)
    context.lineCap = 'round'
    context.lineWidth = 4
    context.strokeStyle = '#7a4a30'
    context.beginPath()
    context.moveTo(x - 15, y)
    context.lineTo(x + 13, y - 6)
    context.moveTo(x + 15, y)
    context.lineTo(x - 13, y - 6)
    context.stroke()
    for (let owed = 95 * step * lit + Math.random(); owed >= 1; owed -= 1) {
      sparks.push({ x: (Math.random() + Math.random() - 1) * 12, age: 0, life: 0.45 + Math.random() * 0.55 })
    }
    sparks = sparks.filter((spark) => (spark.age += step) < spark.life)
    sparks.forEach((spark) => {
      const t = spark.age / spark.life
      context.globalAlpha = (1 - t) * 0.95
      context.fillStyle = t < 0.3 ? '#ffd982' : t < 0.65 ? '#ff9d45' : '#e2603a'
      context.beginPath()
      context.arc(x + spark.x * (1 - t * 0.85), y - 5 - 40 * t * (0.6 + spark.life * 0.5), 2.6 * (1 - t) + 0.7, 0, 6.3)
      context.fill()
    })
  }

  const drawSky = (now) => {
    context.fillStyle = '#f7ecdb'
    stars.forEach(({ x, y, size, phase }) => {
      context.globalAlpha = night * 0.8 * (0.65 + 0.35 * Math.sin(now / 900 + phase))
      context.beginPath()
      context.arc(x, y, size, 0, 6.3)
      context.fill()
    })
    const out = night * clamp((state.dusk - 0.68) / 0.15)
    if (!out) return
    flies.forEach(({ x, y, phase }) => {
      const t = now / 1000
      const left = x + 34 * Math.sin(t * 0.32 + phase) + 12 * Math.sin(t * 0.9 + phase * 3)
      const top = y + 26 * Math.sin(t * 0.41 + phase * 2)
      const pulse = Math.max(0, Math.sin(t * 1.3 + phase * 5))
      if (pulse > 0.02) glow(left, top, 11, '255 217 130', 0.85 * out * pulse)
    })
  }

  const draw = (now) => {
    const step = Math.min(0.05, Math.max(0, now - last) / 1000)
    last = now
    const goal = state.dark ? clamp((state.dusk - 0.4) / 0.25) : 0
    night += (goal - night) * 0.06
    if (Math.abs(goal - night) < 0.005) night = goal
    context.clearRect(0, 0, width, height)
    if (night) drawSky(now)
    things.forEach(({ sprite, side, depth, y }) => {
      const top = onScreen(y, depth) - sprite.height
      if (top > height || top < -sprite.height) return
      context.globalAlpha = state.shown * 0.8
      context.save()
      // Every sprite is drawn for the left side and mirrored for the right.
      if (side > 0) {
        context.translate(width, 0)
        context.scale(-1, 1)
      }
      context.drawImage(sprite.canvas, 0, top, sprite.width, sprite.height)
      context.restore()
    })
    if (river) drawRiver(now)
    drawGoat(now)
    drawFire(now, step)
    context.globalAlpha = 1
  }

  const loop = (now) => {
    draw(now)
    frame = state.shown > 0.02 ? requestAnimationFrame(loop) : 0
    if (!frame) context.clearRect(0, 0, width, height)
  }

  return {
    // Positions are on the page: the trail's ends, the text's edges, the goat
    // and the campfire.
    layout(next) {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      plan = next
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const free = ({ x }) => x < plan.left - GAP || x > plan.right + GAP
      stars = Array.from({ length: 170 }, (_, i) => ({
        x: noise(i + 1) * width,
        y: noise(i + 300) * height,
        size: 0.5 + 1.1 * noise(i + 600) ** 3,
        phase: noise(i + 900) * 6.3,
      })).filter(free)
      flies = Array.from({ length: 34 }, (_, i) => ({
        x: noise(i + 20) * width,
        y: height * (0.3 + 0.65 * noise(i + 60)),
        phase: noise(i + 80) * 6.3,
      })).filter(({ x }) => free({ x: x - 40 }) && free({ x: x + 40 }))
      build()
    },
    update(next) {
      const recolor = next.dark !== state.dark
      state = next
      if (recolor) {
        palette = next.dark ? PALETTES.night : PALETTES.day
        build()
      }
      if (!frame && state.shown > 0.02) frame = requestAnimationFrame(loop)
    },
    stop() {
      cancelAnimationFrame(frame)
    },
  }
}
