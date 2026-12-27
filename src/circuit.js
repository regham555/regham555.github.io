const SVG = 'http://www.w3.org/2000/svg'
const CHIP = 24 // half a logo
const LANE = 9 // between the trace and the ones beside it

const noise = (n) => {
  const value = Math.sin(n * 91.7 + 3.1) * 43758.5453
  return value - Math.floor(value)
}

const make = (name, attributes) => {
  const element = document.createElementNS(SVG, name)
  Object.entries(attributes).forEach(([key, value]) =>
    element.setAttribute(key, value),
  )
  return element
}

// A trace runs straight and only turns at 45 degrees, halfway down.
export function traceX(from, to, y) {
  const across = to.x - from.x
  const height = to.y - from.y
  const turn = Math.min(Math.abs(across), height * 0.9)
  const part = (y - (from.y + (height - turn) / 2)) / (turn || 1)
  return from.x + across * Math.min(1, Math.max(0, part))
}

export function traceCorners(from, to) {
  const height = to.y - from.y
  const turn = Math.min(Math.abs(to.x - from.x), height * 0.9)
  const top = from.y + (height - turn) / 2
  return [top, top + turn]
}

// Short pins on all four sides turn a logo into a chip.
function pins({ x, y }) {
  let d = ''
  ;[-15, -5, 5, 15].forEach((at) => {
    d += `M${x - CHIP} ${y + at}h-6M${x + CHIP} ${y + at}h6`
  })
  ;[-12, 0, 12].forEach((at) => {
    d += `M${x + at} ${y - CHIP}v-6M${x + at} ${y + CHIP}v6`
  })
  return d
}

// A second trace beside the main one. It leaves a chip (or enters it, with
// `down` -1), keeps its distance for a while, then ends in a via.
function lane(curve, chip, side, reach, down) {
  const pinY = chip.y + down * (CHIP + 6)
  const pinX = chip.x + side * 12
  const points = [`M${pinX} ${pinY}`]
  const last = pinY + down * reach
  for (let gone = 8; gone < reach; gone += 4) {
    const y = pinY + down * gone
    points.push(`L${curve.find('y', y).x + side * LANE} ${y}`)
  }
  const x = curve.find('y', last).x + side * (LANE + 9)
  points.push(`L${x} ${last + down * 9}`)
  return { d: points.join(''), x, y: last + down * 9 }
}

// Everything on the board except the main trace: `parts` each light up once
// the signal is past `at`. Where the trail is loose, grains replace them.
export function layBoard({ curve, chips, vias, looseAt, group }) {
  const parts = []
  const add = (at, loose, ...elements) => {
    const part = make('g', { class: 'trail-part', opacity: 1 - loose })
    part.append(...elements)
    parts.push({ at, part })
  }
  const via = (x, y, r = 3) => make('circle', { cx: x, cy: y, r })

  chips.forEach((chip, i) => {
    const loose = looseAt(chip.y)
    if (loose < 0.9) add(chip.y - CHIP, loose, make('path', { d: pins(chip) }))
    const next = chips[i + 1]
    if (!next) return
    const room = next.y - chip.y - 2 * (CHIP + 6)
    ;[-1, 1].forEach((side) => {
      const seed = i * 4 + side
      const out = room * (0.16 + 0.2 * noise(seed))
      const into = room * (0.14 + 0.2 * noise(seed + 50))
      if (looseAt(chip.y + out) < 0.7) {
        const { d, x, y } = lane(curve, chip, side, out, 1)
        add(y, looseAt(y), make('path', { d }), via(x, y))
      }
      if (looseAt(next.y) < 0.7) {
        const { d, x, y } = lane(curve, next, side, into, -1)
        add(next.y - CHIP, looseAt(y), make('path', { d }), via(x, y))
      }
    })
  })
  vias.forEach(({ x, y }) => {
    if (looseAt(y) < 0.8) add(y, looseAt(y), via(x, y, 4))
  })

  parts.sort((a, b) => a.at - b.at)
  group.replaceChildren(...parts.map(({ part }) => part))
  return parts
}

// Loose grains along the trail, in short stretches that show one by one.
export function layGrains({ curve, looseAt, stretch, group }) {
  const stretches = []
  for (let from = 0; from < curve.total; from += stretch) {
    let d = ''
    for (let i = 0; i < stretch / 1.2; i += 1) {
      const seed = from * 3.7 + i
      const { x, y } = curve.find('length', from + noise(seed) * stretch)
      const loose = looseAt(y)
      if (noise(seed + 0.3) > loose) continue
      // The sum of two spreads them thinly at the edges.
      const spread = (noise(seed + 0.5) + noise(seed + 0.7) - 1) * (3 + 11 * loose)
      d += `M${(x + spread).toFixed(1)} ${(y + (noise(seed + 0.9) - 0.5) * 6).toFixed(1)}h0`
    }
    stretches.push(make('path', { d }))
  }
  group.replaceChildren(...stretches)
}
