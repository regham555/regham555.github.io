import { layChip } from './chip.js'
import { lightAt } from './daylight.js'

const COLUMNS = 320
const ROWS = 200

// The camera settings of the particle field, shared with `project` below.
export const CAMERA = { rotationX: -62, zoom: 1.6, offsetY: 0.36, depth: 0.75 }
const CELL = 2 // of the contour lines, in points of the height map
const LEVELS = 18
const RINGS = 32 // lines for each width of the range away from a source
const RELIEF = 0.6 // how much the lines still follow the ground
const BINS = 600 // across the screen, with a margin on both sides
// The same camera swung overhead, where the finished chip is seen from.
export const OVERHEAD = { rotationX: -36, zoom: 0.72, offsetY: 0.24, depth: 0.3 }
// Lower on phones, where the text reaches further down.
export const OVERHEAD_SMALL = { ...OVERHEAD, rotationX: -54, offsetY: 0.27 }
const PERSPECTIVE = 1.1 // fixed inside the shader library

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
  return mix(
    mix(hash(left, top), hash(left + 1, top), u),
    mix(hash(left, top + 1), hash(left + 1, top + 1), u),
    smooth(y - top),
  )
}

// Position, height and width of each summit, seen from above: x runs left to
// right and y from the horizon towards the viewer. Tserko Ri (5,000 m) stands
// above Gosaikunda (4,380 m), with Langtang Valley (3,500 m) between them.
const SUMMITS = [
  [0.75, 0.27, 0.4, 0.085],
  [0.65, 0.3, 0.17, 0.07],
  [0.86, 0.26, 0.25, 0.075],
  [0.2, 0.27, 0.19, 0.09],
  [0.1, 0.3, 0.13, 0.07],
  [0.32, 0.31, 0.15, 0.075],
  [0.49, 0.3, 0.12, 0.09],
]

// Where the scan's lines spread out from: the three named places, and spots
// nearer to the viewer, where whole rings can be seen.
const SOURCES = [
  SUMMITS[0],
  SUMMITS[3],
  SUMMITS[6],
  [0.33, 0.6],
  [0.61, 0.66],
  [0.86, 0.58],
]

// The distance to the nearest source, rounded off where two are equally near.
function awayFromSources(x, y) {
  const sum = SOURCES.reduce(
    (total, [sx, sy]) =>
      total + Math.exp(-Math.hypot(x - sx, (y - sy) * 0.7) / 0.04),
    0,
  )
  return -0.04 * Math.log(sum)
}

function terrain(x, y) {
  let height = 0.33 + 0.13 * noise(x * 5 + 3, y * 4 + 9)
  // Creases that sharpen the slopes the higher they climb.
  const crease = 1 - Math.abs(2 * noise(x * 17, y * 11) - 1)
  SUMMITS.forEach(([sx, sy, tall, wide]) => {
    const distance = Math.hypot(x - sx, (y - sy) * 0.7) / wide
    const slope = Math.exp(-(distance ** 1.25))
    height += tall * slope * (0.8 + 0.28 * crease)
  })
  return Math.min(1, height)
}

const toLinear = (value) => {
  const v = value / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const toSrgb = (v) =>
  255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)

// The field reads heights back out of the colors, from red by day (where
// terracotta has the most range) and from brightness at night.
function shade(light, height) {
  const climb = Math.min(1, height / 0.78)
  const snow = smooth(Math.min(1, Math.max(0, (height - 0.62) / 0.16)))
  const color = [0, 1, 2].map((i) =>
    mix(
      mix(toLinear(light.valley[i]), toLinear(light.peak[i]), climb),
      toLinear(light.snow[i]),
      snow,
    ),
  )
  const level = light.night
    ? color[0] * 0.299 + color[1] * 0.587 + color[2] * 0.114
    : color[0]
  return { color, level }
}

// `lift` flattens the range on tall screens, where the text needs the room.
export function createRange(lift) {
  const heights = new Float32Array(COLUMNS * ROWS)
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      const height = terrain(column / (COLUMNS - 1), row / (ROWS - 1))
      heights[row * COLUMNS + column] = 0.42 + (height - 0.42) * lift
    }
  }

  // The range as it turns into a chip, a few more blocks in each one.
  const chips = layChip(heights, COLUMNS, ROWS)

  // `stage` 0 is the bare range and the last one the finished chip.
  const image = (time, stage = 0) => {
    const light = lightAt(time)
    const canvas = document.createElement('canvas')
    canvas.width = COLUMNS
    canvas.height = ROWS
    const context = canvas.getContext('2d')
    const pixels = context.createImageData(COLUMNS, ROWS)
    const { relief, lanes } = stage ? chips[stage - 1] : { relief: heights }
    relief.forEach((height, i) => {
      const { color } = shade(light, height)
      // Lanes sink into the page. By day green and blue can whiten them, as
      // only red counts as height; at night they are dark already.
      if (lanes?.[i]) {
        if (light.night) color.fill(0.004)
        else color.fill(1, 1)
      }
      pixels.data.set([...color.map(toSrgb), 255], i * 4)
    })
    context.putImageData(pixels, 0, 0)
    return canvas.toDataURL()
  }

  const heightAt = (x, y) => {
    const column = Math.round(x * (COLUMNS - 1))
    const row = Math.round(y * (ROWS - 1))
    return heights[row * COLUMNS + column]
  }

  // Where a point of the range lands on screen, from 0 to 1 each way. This
  // repeats the projection of ParticleField in shaders 5.2.
  const project = (x, y, light, height = heightAt(x, y)) => {
    const { level } = shade(light, height)
    const z = (level - 0.5) * CAMERA.depth
    const angle = (CAMERA.rotationX * Math.PI) / 180
    const up = (y - 0.5) * Math.cos(angle) + z * Math.sin(angle)
    const near = -(y - 0.5) * Math.sin(angle) + z * Math.cos(angle)
    const scale =
      CAMERA.zoom / Math.min(2.6, Math.max(0.35, 1 - near * PERSPECTIVE))
    return {
      x: 0.5 + (x - 0.5) * scale,
      y: 0.5 + up * scale + CAMERA.offsetY,
    }
  }

  // The highest point on screen around `x`, which is where a summit shows.
  const crest = (x, reach, time) => {
    const light = lightAt(time)
    let best = { x: 0, y: Infinity }
    for (let dx = -reach; dx <= reach; dx += 0.004) {
      for (let y = 0.05; y < 0.6; y += 0.01) {
        const point = project(x + dx, y, light)
        if (point.y < best.y) best = point
      }
    }
    return best
  }

  const locate = (x, y, time) => project(x, y, lightAt(time))

  // The place on the range shown at a point of the screen, in px, or null for
  // the open sky.
  const pick = (left, top, width, height, time) => {
    const light = lightAt(time)
    let best = null
    let nearest = 14
    for (let row = 0; row < ROWS; row += 1) {
      for (let column = 0; column < COLUMNS; column += 2) {
        const x = column / (COLUMNS - 1)
        const y = row / (ROWS - 1)
        const point = project(x, y, light)
        const distance = Math.hypot(
          point.x * width - left,
          point.y * height - top,
        )
        if (distance < nearest) {
          nearest = distance
          best = { x, y }
        }
      }
    }
    return best
  }

  // The ground in small cells as it shows on screen, for the contour lines of the
  // survey scan. Each also keeps its place on the map, which stays the same as
  // the light changes.
  const survey = (time) => {
    const light = lightAt(time)
    const columns = Math.floor((COLUMNS - 1) / CELL)
    const rows = Math.floor((ROWS - 1) / CELL)
    const grid = []
    // Walking away from the viewer, ground below the skyline so far is hidden.
    const skyline = new Float32Array(BINS).fill(Infinity)
    const binOf = (x) => Math.round(((x + 0.25) / 1.5) * BINS)
    for (let row = rows; row >= 0; row -= 1) {
      const line = []
      for (let column = 0; column <= columns; column += 1) {
        const x = (column * CELL) / (COLUMNS - 1)
        const y = (row * CELL) / (ROWS - 1)
        const height = heights[row * CELL * COLUMNS + column * CELL]
        const point = project(x, y, light, height)
        const horizon = skyline[binOf(point.x)] ?? Infinity
        line.push({ x, y, height, point, seen: point.y < horizon + 0.004 })
      }
      line.slice(1).forEach((to, i) => {
        const from = line[i]
        const first = Math.max(0, binOf(from.point.x))
        const last = Math.min(BINS - 1, binOf(to.point.x))
        for (let bin = first; bin <= last; bin += 1) {
          const y = Math.max(from.point.y, to.point.y)
          skyline[bin] = Math.min(skyline[bin], y)
        }
      })
      grid[row] = line
    }

    let low = Infinity
    let high = -Infinity
    heights.forEach((height) => {
      low = Math.min(low, height)
      high = Math.max(high, height)
    })
    const step = (high - low) / LEVELS
    const cells = []
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const corners = [
          grid[row][column],
          grid[row][column + 1],
          grid[row + 1][column + 1],
          grid[row + 1][column],
        ]
        if (!corners.some(({ seen }) => seen)) continue
        const places = corners.map(({ point }) => point)
        if (places.every(({ x, y }) => x < 0 || x > 1 || y > 1)) continue
        // Downhill and away from a source both count, so lines that follow this
        // are contours that open into rings.
        const reach = corners.map(
          ({ x, y, height }) =>
            awayFromSources(x, y) * RINGS - ((height - low) / step) * RELIEF,
        )
        cells.push({
          row,
          column,
          x: corners[0].x,
          y: corners[0].y,
          middle: {
            x: places.reduce((sum, { x }) => sum + x, 0) / 4,
            y: places.reduce((sum, { y }) => sum + y, 0) / 4,
          },
          places,
          corners: corners.map(({ x, y }) => ({ x, y })),
          reach, // of the corners, counted in lines
          least: Math.min(...reach),
          most: Math.max(...reach),
        })
      }
    }
    return cells
  }

  return { image, crest, locate, pick, survey }
}
