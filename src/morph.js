const WAIT_MS = 600 // the longest the old page is held for the new one's photo

let active = false

export const isMorphing = () => active

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// The page marks what each preview grows into with the same data-morph. A photo
// counts once it has loaded, so that it never grows as an empty box.
async function arrival(id) {
  const start = performance.now()
  let target = null
  while (performance.now() - start < WAIT_MS) {
    target = document.querySelector(`main [data-morph="${id}"]`)
    if (target && (target.tagName !== 'IMG' || target.naturalWidth)) break
    await pause(16)
  }
  await pause(16) // the page's own effects, such as scrolling, run after it shows
  return target
}

// Changes page with `update` while `from` grows into its place there. Returns
// false, having done nothing, where the browser or the reader rules it out.
export function morph(from, id, update) {
  if (
    active ||
    !document.startViewTransition ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return false
  }
  const root = document.documentElement
  let target = null
  active = true
  root.classList.add('is-morphing')
  from.style.viewTransitionName = 'morph'

  const transition = document.startViewTransition(async () => {
    from.style.viewTransitionName = ''
    update()
    target = await arrival(id)
    if (target) target.style.viewTransitionName = 'morph'
  })
  const finish = () => {
    active = false
    root.classList.remove('is-morphing')
    from.style.viewTransitionName = ''
    if (target) target.style.viewTransitionName = ''
  }
  transition.ready.catch(() => {}) // skipped, as in a hidden tab
  transition.finished.then(finish, finish)
  return true
}
