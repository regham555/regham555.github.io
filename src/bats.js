const noise = (n) => {
  const value = Math.sin(n * 91.7) * 43758.5453
  return value - Math.floor(value)
}

const STARTLE = 85 // how near the cursor sends a bat off, in px

// The branch, drawn 260 wide from the left edge. Each limb is a cubic curve
// with its thickness at both ends.
const LIMBS = [
  [[-12, 20], [70, 6], [130, 44], [262, 14], 8, 1.2],
  [[92, 23], [118, 26], [130, 44], [168, 50], 3.4, 0.9],
  [[60, 20], [84, 14], [96, 4], [122, 2], 3, 0.8],
  [[172, 27], [196, 24], [206, 36], [236, 40], 2.6, 0.8],
]
const LEAVES = [[122, 2, -0.3], [108, 4, 0.9], [168, 50, 0.5], [262, 14, -0.1], [246, 17, 0.9], [236, 40, 0.4], [212, 18, -0.9]]
// Where the bats hang: which limb, and how far along it.
const ROOSTS = [[0, 0.24], [1, 0.72], [0, 0.45], [3, 0.8]]

const along = ([a, b, c, d], t) => {
  const s = 1 - t
  const mix = (i) =>
    s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]
  return { x: mix(0), y: mix(1) }
}

const bark = LIMBS.flatMap((limb, n) =>
  Array.from({ length: n ? 150 : 620 }, (_, i) => {
    // More grains where the wood is thicker.
    const t = noise(n * 900 + i) ** (n ? 1.1 : 1.35)
    const { x, y } = along(limb, t)
    const thick = limb[4] + (limb[5] - limb[4]) * t
    return {
      x,
      y: y + (noise(n * 900 + i + 0.4) - 0.5) * thick,
      size: 0.6 + noise(i + 0.7) * 0.6,
    }
  }),
)

export function createBats(canvas) {
  const context = canvas.getContext('2d')
  const bats = ROOSTS.map(([limb, t], i) => ({
    seat: along(LIMBS[limb], t),
    x: 0, y: 0, vx: 0, vy: 0,
    phase: i * 2.1,
    out: 0, // seconds left in the air before heading home
    rest: 3 + i * 5, // seconds until it next goes out by itself
    flying: false,
  }))
  let width = 0
  let height = 0
  let scale = 0 // 0 where there is no room for a branch
  let top = 0
  let last = 0
  let dark = null

  const home = (bat) => ({ x: bat.seat.x * scale, y: top + bat.seat.y * scale })
  const roost = (bat) => {
    Object.assign(bat, home(bat), { vx: 0, vy: 0, flying: false, out: 0 })
  }

  const drawBranch = () => {
    context.globalAlpha = 0.62 * dark
    bark.forEach((grain) => {
      context.beginPath()
      context.arc(grain.x * scale, top + grain.y * scale, grain.size, 0, 6.3)
      context.fill()
    })
    LEAVES.forEach(([x, y, turn]) => {
      context.save()
      context.translate(x * scale, top + y * scale)
      context.rotate(turn)
      context.scale(scale, scale)
      context.beginPath()
      context.moveTo(0, 0)
      context.quadraticCurveTo(6, -5, 14, 0)
      context.quadraticCurveTo(6, 5, 0, 0)
      context.fill()
      context.restore()
    })
  }

  // Upside down, wrapped in its wings.
  const drawHanging = (now, bat, still) => {
    context.rotate(still ? 0 : Math.sin(now / 1100 + bat.phase) * 0.07)
    context.beginPath()
    context.moveTo(-1.5, 0)
    context.lineTo(-1.8, 5)
    context.moveTo(1.5, 0)
    context.lineTo(1.8, 5)
    context.stroke()
    // Two folded wings with a seam between them, broad at the shoulders.
    context.beginPath()
    ;[-1, 1].forEach((side) => {
      context.moveTo(side * 0.7, 3)
      context.bezierCurveTo(side * 5, 3, side * 9.5, 13, side * 6.5, 23)
      context.quadraticCurveTo(side * 5, 18, side * 3.4, 18.5)
      context.quadraticCurveTo(side * 2, 16, side * 0.7, 18)
      context.closePath()
    })
    context.fill()
    context.beginPath()
    context.arc(0, 21.5, 3.3, 0, 6.3)
    ;[-1, 1].forEach((side) => {
      context.moveTo(side * 3.2, 21.5)
      context.lineTo(side * 3.6, 29)
      context.lineTo(side * 0.4, 24.4)
      context.closePath()
    })
    context.fill()
    context.globalCompositeOperation = 'destination-out'
    context.beginPath()
    context.arc(-1.3, 21.8, 0.75, 0, 6.3)
    context.moveTo(2.05, 21.8)
    context.arc(1.3, 21.8, 0.75, 0, 6.3)
    context.fill()
  }

  const drawFlying = (bat) => {
    const beat = Math.sin(bat.phase)
    context.rotate(Math.max(-0.4, Math.min(0.4, bat.vx * 0.002)))
    context.beginPath()
    ;[-1, 1].forEach((side) => {
      const tip = -5 - 8 * beat
      context.moveTo(0, -3)
      context.quadraticCurveTo(side * 8, -7 - 4 * beat, side * 18, tip)
      context.quadraticCurveTo(side * 13, tip + 5, side * 12, tip + 10)
      context.quadraticCurveTo(side * 9, 1 - 2 * beat, side * 6, 5 - beat)
      context.quadraticCurveTo(side * 3, 2, 0, 6)
    })
    context.fill()
    context.beginPath()
    context.ellipse(0, 0, 2.6, 5, 0, 0, 6.3)
    context.moveTo(-2.6, -4)
    context.lineTo(-2.6, -9)
    context.lineTo(0, -5.5)
    context.lineTo(2.6, -9)
    context.lineTo(2.6, -4)
    context.fill()
  }

  const move = (bat, step, cursor) => {
    const seat = home(bat)
    const away = cursor
      ? Math.hypot(bat.x - cursor.x, bat.y + 10 - cursor.y) || 1
      : Infinity
    if (away < STARTLE) {
      if (!bat.flying) bat.vy = 90 // drops off the branch first
      bat.flying = true
      bat.out = 5 + 3 * noise(bat.phase)
    }
    if (!bat.flying) {
      bat.rest -= step
      if (bat.rest > 0) return
      bat.flying = true
      bat.vy = 90
      bat.out = 4 + 4 * noise(bat.phase)
    }

    bat.out -= step
    bat.phase += 17 * step
    let goal = seat
    if (bat.out > 0) {
      const turn = bat.phase / 17
      const range = Math.min(width * 0.42, 420)
      goal = {
        x: seat.x + range * (0.45 + 0.55 * Math.sin(turn * 0.9 + bat.seat.x)),
        y: Math.max(24, seat.y + height * 0.12 + height * 0.11 * Math.sin(turn * 2.3)),
      }
    }
    bat.vx += (goal.x - bat.x) * 5 * step
    bat.vy += (goal.y - bat.y) * 5 * step
    if (away < STARTLE) {
      const push = (STARTLE - away) * 26 * step
      bat.vx += ((bat.x - cursor.x) / away) * push
      bat.vy += ((bat.y - cursor.y) / away) * push
    }
    const drag = Math.exp(-3 * step)
    bat.vx *= drag
    bat.vy *= drag
    bat.x += bat.vx * step
    bat.y += bat.vy * step
    if (
      bat.out <= 0 &&
      Math.hypot(bat.x - seat.x, bat.y - seat.y) < 4 &&
      Math.hypot(bat.vx, bat.vy) < 30
    ) {
      roost(bat)
      bat.rest = 9 + 14 * noise(bat.phase)
    }
  }

  return {
    // `box` is where the words are, relative to the canvas.
    layout(box, page) {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (box.left > 170) {
        // In the margin beside the words.
        scale = Math.min(1.15, (box.left - 24) / 276)
        top = 6
      } else {
        // In the gap above them, which only Home has.
        scale = page ? 0 : Math.max(0, Math.min(0.72, (box.top - 6) / 78))
        top = 2
      }
      bats.forEach(roost)
    },

    draw({ night, now, cursor, still }) {
      const step = still ? 0 : Math.min(0.05, Math.max(0, now - last) / 1000)
      last = now
      const goal = night ? 1 : 0
      dark = dark === null || still ? goal : dark + (goal - dark) * 0.05
      context.clearRect(0, 0, width, height)
      if (dark < 0.01 || !scale) return
      const { color } = getComputedStyle(canvas)
      context.fillStyle = color
      context.strokeStyle = color
      drawBranch()
      context.globalAlpha = 0.95 * dark
      bats.forEach((bat) => {
        if (still) roost(bat)
        else move(bat, step, night ? cursor : null)
        context.save()
        context.translate(bat.x, bat.y)
        context.scale(Math.max(0.7, scale), Math.max(0.7, scale))
        if (bat.flying) drawFlying(bat)
        else drawHanging(now, bat, still)
        context.restore()
      })
      context.globalAlpha = 1
    },
  }
}
