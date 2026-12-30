export const STAGES = 4
const LANE = 2 // points kept low around each block, for the wiring
const FLOOR = 0.36
const STEP = 0.09 // between the heights a block can have

const noise = (n) => {
  const value = Math.sin(n * 53.7 + 1.3) * 43758.5453
  return value - Math.floor(value)
}

// Cuts the map in two until the pieces are the size of blocks on a die.
function cut(block, seed, blocks) {
  const { left, top, width, height } = block
  const most = 26 + 30 * noise(seed + 0.5)
  if (width <= most && height <= most * 0.6) {
    blocks.push({ ...block, seed })
    return
  }
  const part = 0.36 + 0.28 * noise(seed)
  if (width > height * 1.5) {
    const at = Math.round(width * part)
    cut({ ...block, width: at }, seed * 2, blocks)
    cut({ ...block, left: left + at, width: width - at }, seed * 2 + 1, blocks)
  } else {
    const at = Math.round(height * part)
    cut({ ...block, height: at }, seed * 2, blocks)
    cut({ ...block, top: top + at, height: height - at }, seed * 2 + 1, blocks)
  }
}

// Height maps of the range turning into the floorplan of a chip. Every block
// stands about as tall as the ground it replaces, so summits become towers. The
// blocks spread out from the middle, where the trail begins.
export function layChip(heights, columns, rows) {
  const blocks = []
  cut({ left: 0, top: 0, width: columns, height: rows }, 1, blocks)
  const far = ({ left, width, seed }) =>
    Math.abs((left + width / 2) / columns - 0.5) + 0.16 * noise(seed + 9)
  blocks.sort((a, b) => far(a) - far(b))

  const relief = Float32Array.from(heights)
  const lanes = new Uint8Array(heights.length) // 1 where the map is wiring
  return Array.from({ length: STAGES }, (_, stage) => {
    const from = Math.round((blocks.length * stage) / STAGES)
    const to = Math.round((blocks.length * (stage + 1)) / STAGES)
    blocks.slice(from, to).forEach(({ left, top, width, height, seed }) => {
      let sum = 0
      let most = 0
      for (let y = top; y < top + height; y += 1) {
        for (let x = left; x < left + width; x += 1) {
          const value = heights[y * columns + x]
          sum += value
          most = Math.max(most, value)
        }
      }
      const ground = (sum / (width * height)) * 0.35 + most * 0.65
      const roof = Math.max(FLOOR + STEP, Math.round(ground / STEP) * STEP)
      const memory = noise(seed + 4) > 0.6 // drawn as rows of cells
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const edge = Math.min(x, y, width - 1 - x, height - 1 - y)
          const at = (top + y) * columns + left + x
          const groove = memory && edge > LANE + 1 && x % 6 < 2
          lanes[at] = edge < LANE || groove ? 1 : 0
          relief[at] = lanes[at] ? FLOOR : roof
        }
      }
    })
    return { relief: Float32Array.from(relief), lanes: lanes.slice() }
  })
}
