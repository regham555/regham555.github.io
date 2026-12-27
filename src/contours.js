const CELL = 12
const LEVELS = [0.26, 0.32, 0.38, 0.44, 0.5, 0.56, 0.62, 0.68, 0.74]

const hash = (x, y) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return value - Math.floor(value)
}
const smooth = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t

function noise(x, y) {
  const left = Math.floor(x)
  const top = Math.floor(y)
  const u = smooth(x - left)
  const v = smooth(y - top)
  return mix(
    mix(hash(left, top), hash(left + 1, top), u),
    mix(hash(left, top + 1), hash(left + 1, top + 1), u),
    v,
  )
}

const elevation = (x, y) =>
  0.75 * noise(x / 300, y / 300) + 0.25 * noise(x / 130 + 40, y / 130 + 40)

// Draws trail-map contour lines once; scrolling only moves the canvas.
export function drawContours(canvas) {
  const width = canvas.offsetWidth
  const height = canvas.offsetHeight
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  const context = canvas.getContext('2d')
  context.scale(ratio, ratio)
  context.strokeStyle = getComputedStyle(canvas).color
  context.lineCap = 'round'

  const columns = Math.ceil(width / CELL) + 1
  const rows = Math.ceil(height / CELL) + 1
  const grid = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) =>
      elevation(column * CELL, row * CELL),
    ),
  )

  LEVELS.forEach((level, index) => {
    context.lineWidth = index % 4 === 0 ? 1.6 : 0.9
    context.beginPath()
    for (let row = 0; row < rows - 1; row += 1) {
      for (let column = 0; column < columns - 1; column += 1) {
        const x = column * CELL
        const y = row * CELL
        const corners = [
          [x, y, grid[row][column]],
          [x + CELL, y, grid[row][column + 1]],
          [x + CELL, y + CELL, grid[row + 1][column + 1]],
          [x, y + CELL, grid[row + 1][column]],
        ]
        // Where the line crosses each edge of the cell, joined in pairs.
        const crossings = []
        corners.forEach(([ax, ay, a], i) => {
          const [bx, by, b] = corners[(i + 1) % 4]
          if (a > level === b > level) return
          const t = (level - a) / (b - a)
          crossings.push([mix(ax, bx, t), mix(ay, by, t)])
        })
        for (let i = 0; i + 1 < crossings.length; i += 2) {
          context.moveTo(...crossings[i])
          context.lineTo(...crossings[i + 1])
        }
      }
    }
    context.stroke()
  })
}
