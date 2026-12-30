const PEAK_MS = 70 // until it is knocked back the farthest
const END_MS = 460
const FAR = 30 // px

const ARROW = `<svg viewBox="0 0 17 24" width="17" height="24" aria-hidden="true">
  <path d="M1 1v18.2l4.3-4.1 2.7 6.5 3-1.3-2.7-6.3h6.1Z"
    fill="#000" stroke="#fff" stroke-width="1.4" stroke-linejoin="round" />
</svg>`

let active = false

// Knocks the cursor back the way it came. A page can't move the real one, so it
// is hidden while a copy springs back to where it is.
export function kickCursor(event, from, to) {
  if (active) return
  active = true
  const root = document.documentElement
  const copy = document.createElement('div')
  copy.className = 'kicked-cursor'
  copy.innerHTML = ARROW
  document.body.append(copy)
  root.classList.add('is-kicked')

  let x = event.clientX
  let y = event.clientY
  const dx = from.x - to.x
  const dy = from.y - to.y
  const long = Math.hypot(dx, dy)
  // Standing still, it is thrown up and off the ridge.
  const back = long ? { x: dx / long, y: dy / long } : { x: 0, y: -1 }

  const follow = (move) => {
    x = move.clientX
    y = move.clientY
  }
  window.addEventListener('pointermove', follow, { passive: true })

  const began = performance.now()
  const step = (now) => {
    const passed = Math.max(0, now - began)
    if (passed >= END_MS) {
      window.removeEventListener('pointermove', follow)
      root.classList.remove('is-kicked')
      copy.remove()
      active = false
      return
    }
    const u = passed / PEAK_MS
    const off = FAR * u * Math.exp(1 - u)
    copy.style.transform = `translate(${x + back.x * off}px, ${y + back.y * off}px)`
    requestAnimationFrame(step)
  }
  step(began)
}
