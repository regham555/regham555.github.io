const TAU = Math.PI * 2
const LEAVE_MS = 750 // one dot's flight away
const LAND_MS = 800 // one dot's flight in
const SWEEP_MS = 380 // the wind crossing the line, left to right
const GAP_MS = 300 // how long after the first dot leaves the first one lands

const clamp = (value) => Math.min(1, Math.max(0, value))

// Where the ink of a phrase is, as points in the canvas's coordinates.
function sample(phrase, origin) {
  const box = phrase.getBoundingClientRect()
  const style = getComputedStyle(phrase)
  const page = document.createElement('canvas')
  const pad = 12
  page.width = Math.ceil(box.width) + pad * 2
  page.height = Math.ceil(box.height) + pad * 2
  const context = page.getContext('2d', { willReadFrequently: true })
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } =
    context.measureText(phrase.textContent)
  context.fillText(phrase.textContent, pad, pad + (box.height + up - down) / 2)

  const { data } = context.getImageData(0, 0, page.width, page.height)
  const step = parseFloat(style.fontSize) > 44 ? 2 : 1.6
  const points = []
  for (let y = 0; y < page.height; y += step) {
    for (let x = 0; x < page.width; x += step) {
      if (data[(Math.floor(y) * page.width + Math.floor(x)) * 4 + 3] > 110) {
        points.push({
          x: box.left - origin.left + x - pad + 0.5,
          y: box.top - origin.top + y - pad + 0.5,
        })
      }
    }
  }
  return points
}

// A soft-edged dot, drawn once and stamped, since there are thousands.
function stamp(color) {
  const dot = document.createElement('canvas')
  dot.width = 16
  dot.height = 16
  const context = dot.getContext('2d')
  context.fillStyle = color
  context.arc(8, 8, 7.5, 0, TAU)
  context.fill()
  return dot
}

// Blows one phrase away towards the ridge while the next one settles out of
// the same wind. Returns a function that stops it.
export function blow(canvas, from, to, onDone) {
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  const origin = canvas.getBoundingClientRect()
  canvas.width = Math.round(origin.width * ratio)
  canvas.height = Math.round(origin.height * ratio)
  const context = canvas.getContext('2d')
  const style = getComputedStyle(canvas)
  const ink = stamp(style.color)
  const dust = stamp(style.getPropertyValue('--accent'))

  const leaving = sample(from, origin)
  const landing = sample(to, origin)
  const reach = Math.max(...leaving.concat(landing).map((dot) => dot.x), 1)
  const wind = Math.min(150, origin.width * 0.28)
  const scatter = (dot, start) => {
    dot.delay = start + (dot.x / reach) * SWEEP_MS + Math.random() * 140
    dot.driftX = wind * (0.35 + Math.random() * 0.65)
    dot.driftY = 20 + Math.random() * 90
    dot.swirl = 4 + Math.random() * 12
    dot.phase = Math.random() * TAU
  }
  leaving.forEach((dot) => scatter(dot, 0))
  landing.forEach((dot) => scatter(dot, GAP_MS))
  const total = GAP_MS + SWEEP_MS + 140 + LAND_MS

  // `away` is 0 on the letter and 1 out in the wind.
  const put = (dot, side, away, alpha) => {
    const x =
      dot.x + side * dot.driftX * away + Math.sin(dot.phase + away * 5) * dot.swirl * away
    const y =
      dot.y + dot.driftY * away * away + Math.cos(dot.phase + away * 4) * dot.swirl * away
    const size = 1.8 + 1.1 * (1 - away) ** 4
    context.globalAlpha = alpha
    context.drawImage(away > 0.04 ? dust : ink, x - size / 2, y - size / 2, size, size)
  }

  let start
  let frame
  const draw = (now) => {
    start ??= now
    const t = now - start
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, origin.width, origin.height)
    leaving.forEach((dot) => {
      const p = clamp((t - dot.delay) / LEAVE_MS)
      if (p < 1) put(dot, 1, p * p * (2 - p), 1 - p)
    })
    landing.forEach((dot) => {
      const p = clamp((t - dot.delay) / LAND_MS)
      if (p > 0) put(dot, -1, (1 - p) ** 3, Math.min(1, p * 1.6))
    })
    if (t < total) frame = requestAnimationFrame(draw)
    else onDone()
  }
  frame = requestAnimationFrame(draw)

  return () => cancelAnimationFrame(frame)
}
