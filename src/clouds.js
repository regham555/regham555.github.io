const noise = (n) => {
  const value = Math.sin(n * 57.3) * 43758.5453
  return value - Math.floor(value)
}

const PART = 95 // how near the cursor parts a cloud, in px
const STARTLE = 120 // how near it scatters the birds

// [across, down, size, px per second]; positions are shares of the sky.
const CLOUDS = [
  [0.1, 0.35, 1, 5],
  [0.7, 0.13, 0.8, 7],
  [0.93, 0.32, 1.1, 4],
  [0.4, 0.07, 0.7, 8],
]
// Puffs that make up a cloud: x, y and radius. Its underside is flat.
const PUFFS = [
  [-58, 0, 24],
  [-28, -10, 34],
  [10, -18, 42],
  [46, -6, 30],
  [72, 0, 18],
]
// Places in the flock, behind its leader.
const FLOCK = [[0, 0], [-22, -13], [-24, 12], [-46, -25], [-50, 22], [-72, -34]]

function createDots(seed) {
  const dots = []
  for (let i = 0; dots.length < 190; i += 1) {
    const [px, py, radius] = PUFFS[Math.floor(noise(seed + i) * PUFFS.length)]
    const angle = noise(seed + i + 0.3) * 6.3
    const reach = radius * Math.sqrt(noise(seed + i + 0.6))
    const x = px + Math.cos(angle) * reach
    const y = py + Math.sin(angle) * reach
    if (y < 8) dots.push({ x, y, size: 0.7 + noise(i) * 0.8, dx: 0, dy: 0 })
  }
  return dots
}

export function createClouds(canvas) {
  const context = canvas.getContext('2d')
  const clouds = CLOUDS.map(([x, y, scale, speed], i) => ({
    x, y, scale, speed, dots: createDots(i * 400 + 1),
  }))
  const birds = FLOCK.map(([x, y], i) => ({
    seat: { x, y }, x: 0, y: 0, vx: 0, vy: 0, phase: i * 1.7, fear: 0,
  }))
  let width = 0
  let height = 0
  let text = null
  let last = 0
  let day = null // eases from 0 at night to 1
  let leader = null
  let trips = 0

  // The clouds thin out behind the words; the birds fly on at full strength.
  const clear = (x, y) =>
    x > text.left - 16 && x < text.right + 16 &&
    y > text.top - 16 && y < text.bottom + 16
      ? 0.14
      : 1

  const seat = (bird) => {
    bird.x = leader.x + bird.seat.x
    bird.y = leader.y + bird.seat.y
    bird.vx = 0
    bird.vy = 0
  }

  const drawClouds = (step, cursor) => {
    clouds.forEach((cloud) => {
      const reach = 100 * cloud.scale
      cloud.x += (cloud.speed * step) / width
      if (cloud.x * width > width + reach) cloud.x = -reach / width
      const cx = cloud.x * width
      const cy = cloud.y * height
      cloud.dots.forEach((dot) => {
        const x = cx + dot.x * cloud.scale
        const y = cy + dot.y * cloud.scale
        let goalX = 0
        let goalY = 0
        if (cursor) {
          const away = Math.hypot(x - cursor.x, y - cursor.y) || 1
          if (away < PART) {
            goalX = ((x - cursor.x) / away) * (PART - away) * 0.5
            goalY = ((y - cursor.y) / away) * (PART - away) * 0.5
          }
        }
        dot.dx += (goalX - dot.dx) * 0.1
        dot.dy += (goalY - dot.dy) * 0.1
        const left = x + dot.dx
        const top = y + dot.dy
        context.globalAlpha = (0.34 + 0.26 * day) * clear(left, top)
        context.beginPath()
        context.arc(left, top, dot.size, 0, 6.3)
        context.fill()
      })
    })
  }

  const drawBirds = (now, step, cursor) => {
    leader.x += 34 * step
    const drift = Math.sin(now / 2600) * 14
    // Back in from the left as soon as the last of them is out of sight.
    if (leader.x > width + 85) {
      trips += 1
      leader = { x: -10, y: height * (0.1 + 0.2 * noise(trips)) }
      birds.forEach(seat)
    }
    context.lineWidth = 1.5
    birds.forEach((bird) => {
      if (step) {
        const goalX = leader.x + bird.seat.x
        const goalY = leader.y + bird.seat.y + drift
        bird.vx += (goalX - bird.x) * 1.6 * step
        bird.vy += (goalY - bird.y) * 1.6 * step
        if (cursor) {
          const away = Math.hypot(bird.x - cursor.x, bird.y - cursor.y) || 1
          if (away < STARTLE) {
            const push = (STARTLE - away) * 18 * step
            bird.vx += ((bird.x - cursor.x) / away) * push
            bird.vy += ((bird.y - cursor.y) / away) * push - 90 * step
            bird.fear = 1
          }
        }
        const drag = Math.exp(-2.2 * step)
        bird.vx *= drag
        bird.vy *= drag
        bird.x += bird.vx * step
        bird.y += bird.vy * step
        bird.fear *= Math.exp(-0.9 * step)
        bird.phase += (5 + 13 * bird.fear) * step
      }
      const flap = Math.sin(bird.phase) * 4
      const { x, y } = bird
      context.globalAlpha = 0.85 * day
      context.beginPath()
      context.moveTo(x - 8, y - flap)
      context.quadraticCurveTo(x - 3, y - 4, x, y)
      context.quadraticCurveTo(x + 3, y - 4, x + 8, y - flap)
      context.stroke()
    })
  }

  return {
    // `box` is where the words are, relative to the canvas.
    layout(box) {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      text = box
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (!leader) {
        leader = { x: width * 0.72, y: height * 0.08 }
        birds.forEach(seat)
      }
    },

    draw({ night, now, cursor, still }) {
      const step = still ? 0 : Math.min(0.05, Math.max(0, now - last) / 1000)
      last = now
      const goal = night ? 0 : 1
      day = day === null || still ? goal : day + (goal - day) * 0.05
      context.clearRect(0, 0, width, height)
      const { color } = getComputedStyle(canvas)
      context.fillStyle = color
      context.strokeStyle = color
      const near = still ? null : cursor
      drawClouds(step, near)
      if (day > 0.01) drawBirds(now, step, near)
      context.globalAlpha = 1
    },
  }
}
