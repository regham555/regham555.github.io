const LIFE = 1100 // ms a grain takes to settle and fade
const MAX_GRAINS = 160

// Kicks up grains behind the dot. Positions are in page coordinates, so the
// dust stays where it fell while the page scrolls under the fixed canvas.
export function createDust(canvas) {
  const context = canvas.getContext('2d')
  let ratio = 1
  let grains = []
  let owed = 0

  return {
    layout() {
      ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(canvas.offsetWidth * ratio)
      canvas.height = Math.round(canvas.offsetHeight * ratio)
    },
    kick(x, y, distance, now) {
      owed = Math.min(12, owed + distance * 0.22)
      for (; owed >= 1 && grains.length < MAX_GRAINS; owed -= 1) {
        grains.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          driftX: (Math.random() - 0.5) * 44,
          lift: 6 + Math.random() * 16,
          size: 0.7 + Math.random() * 1.1,
          born: now,
        })
      }
    },
    // Returns whether any dust is still in the air.
    draw(now) {
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, canvas.width, canvas.height)
      grains = grains.filter((grain) => now - grain.born < LIFE)
      if (!grains.length) return false
      context.setTransform(ratio, 0, 0, ratio, 0, -window.scrollY * ratio)
      context.fillStyle = getComputedStyle(canvas).color
      grains.forEach((grain) => {
        const t = Math.max(0, now - grain.born) / LIFE
        const out = 1 - (1 - t) ** 3
        context.globalAlpha = 0.75 * (1 - t)
        context.beginPath()
        context.arc(
          grain.x + grain.driftX * out,
          // Up quickly, then slowly back down to the trail.
          grain.y - grain.lift * Math.sin(Math.PI * Math.sqrt(t)) + 6 * t,
          grain.size,
          0,
          Math.PI * 2,
        )
        context.fill()
      })
      context.globalAlpha = 1
      return true
    },
  }
}
