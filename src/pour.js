const TAU = Math.PI * 2

// Repeatable pseudo-random numbers, so the grains keep their places on resize.
const noise = (n) => {
  const value = Math.sin(n * 127.1) * 43758.5453
  return value - Math.floor(value)
}

const ease = (t) => t * t * (3 - 2 * t)

// Grains that slide off the ridge and gather into one point. `draw` takes the
// progress (0 = all on the ridge, 1 = all gathered), so scrolling drives it.
export function createPour(canvas) {
  const context = canvas.getContext('2d')
  let width = 0
  let height = 0
  let target = { x: 0, y: 0 }
  let grains = []

  return {
    layout(getTarget) {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      target = getTarget(canvas.getBoundingClientRect())

      const reach = Math.max(target.x, width - target.x)
      grains = Array.from({ length: width > 640 ? 1100 : 450 }, (_, i) => {
        const x = noise(i + 1) * width
        const y = target.y * (0.3 + 0.65 * noise(i + 2000))
        // Grains near the middle leave first and the far edges follow.
        const far = Math.abs(x - target.x) / reach
        return {
          x,
          y,
          delay: 0.45 * far + 0.12 * noise(i + 4000),
          size: 0.7 + 0.8 * noise(i + 6000),
        }
      })
    },
    draw(progress) {
      context.clearRect(0, 0, width, height)
      if (progress <= 0 || progress >= 1) return
      context.fillStyle = getComputedStyle(canvas).color
      grains.forEach((grain) => {
        const t = (progress - grain.delay) / 0.43
        if (t <= 0 || t >= 1) return
        const k = ease(t)
        // Slide down the slope first, then run in towards the point.
        const bendX = grain.x + (target.x - grain.x) * 0.35
        const a = (1 - k) * (1 - k)
        const b = 2 * k * (1 - k)
        const c = k * k
        context.globalAlpha = Math.min(1, t * 6, (1 - t) * 8) * 0.9
        context.beginPath()
        context.arc(
          a * grain.x + b * bendX + c * target.x,
          a * grain.y + b * target.y + c * target.y,
          grain.size,
          0,
          TAU,
        )
        context.fill()
      })
      context.globalAlpha = 1
    },
  }
}
