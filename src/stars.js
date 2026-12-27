const noise = (n) => {
  const value = Math.sin(n * 91.7) * 43758.5453
  return value - Math.floor(value)
}

const FIGURES = [
  {
    name: 'Summit',
    points: [[-1, 0.6], [-0.45, -0.1], [-0.2, 0.15], [0.3, -0.75], [1, 0.6]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
  },
  {
    name: 'Base camp',
    points: [[-0.9, 0.55], [0, -0.6], [0.9, 0.55], [0.28, 0.55]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 3]],
  },
  {
    name: 'Silicon',
    points: [
      [-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45],
      [-0.9, -0.2], [-0.45, -0.2], [-0.9, 0.2], [-0.45, 0.2],
      [0.9, -0.2], [0.45, -0.2], [0.9, 0.2], [0.45, 0.2],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [6, 7], [8, 9], [10, 11]],
  },
]

const REACH = 120 // how far the cursor links loose stars, in px

export function createStars(canvas) {
  const context = canvas.getContext('2d')
  let width = 0
  let height = 0
  let stars = []
  let figures = []

  return {
    // `text` is the box to leave dark, relative to the canvas.
    layout(text, page) {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      const amount = Math.min(170, Math.round((width * height) / 6500))
      stars = Array.from({ length: amount }, (_, i) => ({
        x: noise(i + 1) * width,
        y: noise(i + 500) ** 1.25 * height * 0.66,
        size: 0.5 + noise(i + 900) ** 3 * 1.2,
        phase: noise(i + 1300) * 6.3,
      })).filter(
        ({ x, y }) =>
          x < text.left - 12 ||
          x > text.right + 12 ||
          y < text.top - 12 ||
          y > text.bottom + 12,
      )

      // Figures only go where the space beside the text can hold them.
      const right = width - text.right
      const middle = width > 1000 ? 44 : 0
      const spots = [
        [text.right + right * 0.8, height * 0.17, Math.min(56, right * 0.13)],
        page
          ? [text.left * 0.45, height * 0.58, Math.min(52, text.left * 0.27)]
          : [width * 0.6, height * 0.575, middle],
        [text.left * 0.5, height * 0.17, Math.min(56, text.left * 0.3)],
      ]
      figures = spots
        .map(([x, y, size], i) => ({ ...FIGURES[i], x, y, size, shown: 0 }))
        .filter(({ size }) => size > 32)
    },

    // Returns whether a figure is still fading in or out.
    draw({ night, now, cursor, still }) {
      context.clearRect(0, 0, width, height)
      if (night <= 0) return false
      const { color } = getComputedStyle(canvas)
      context.fillStyle = color
      context.strokeStyle = color
      context.lineWidth = 1
      let moving = false

      stars.forEach(({ x, y, size, phase }) => {
        const twinkle = still ? 0.8 : 0.65 + 0.35 * Math.sin(now / 900 + phase)
        context.globalAlpha = 0.75 * night * twinkle
        context.beginPath()
        context.arc(x, y, size, 0, 6.3)
        context.fill()
        if (!cursor) return
        const distance = Math.hypot(x - cursor.x, y - cursor.y)
        if (distance > REACH) return
        context.globalAlpha = 0.3 * night * (1 - distance / REACH)
        context.beginPath()
        context.moveTo(cursor.x, cursor.y)
        context.lineTo(x, y)
        context.stroke()
      })

      figures.forEach((figure) => {
        const { points, lines, x, y, size, name } = figure
        const near =
          cursor && Math.hypot(cursor.x - x, cursor.y - y) < size * 1.7
        const goal = near ? 1 : 0
        figure.shown += (goal - figure.shown) * (still ? 1 : 0.09)
        if (Math.abs(goal - figure.shown) < 0.01) figure.shown = goal
        else moving = true
        const at = ([px, py]) => [x + px * size, y + py * size]

        // Lines draw themselves from star to star.
        context.globalAlpha = 0.65 * night
        lines.forEach(([from, to], i) => {
          const part = Math.min(
            1,
            Math.max(0, figure.shown * (lines.length * 0.5 + 1) - i * 0.5),
          )
          if (!part) return
          const [ax, ay] = at(points[from])
          const [bx, by] = at(points[to])
          context.beginPath()
          context.moveTo(ax, ay)
          context.lineTo(ax + (bx - ax) * part, ay + (by - ay) * part)
          context.stroke()
        })
        points.forEach((point) => {
          context.globalAlpha = night * (0.7 + 0.3 * figure.shown)
          context.beginPath()
          context.arc(...at(point), 1.5 + figure.shown * 0.7, 0, 6.3)
          context.fill()
        })
        if (figure.shown > 0.5) {
          context.globalAlpha = night * (figure.shown - 0.5) * 1.6
          context.font = '500 12px Outfit, system-ui, sans-serif'
          context.textAlign = 'center'
          context.fillText(name, x, y + size * 0.6 + 24)
        }
      })
      context.globalAlpha = 1
      return moving
    },
  }
}
