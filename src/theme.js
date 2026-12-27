const root = document.documentElement

export const NIGHTFALL = 60 // how far along the trail night falls, in %

// Whether evening on the trail may turn a light page dark. Asking for daylight
// that far along switches it off, or the page would turn straight back.
export const nightfall = { allowed: true }

let turning = 0

export function setTheme(theme) {
  const along = parseFloat(root.style.getPropertyValue('--dusk')) || 0
  nightfall.allowed = theme === 'dark' || along < NIGHTFALL - 6
  if (!nightfall.allowed) setNight(false)
  root.dataset.theme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Storage can be unavailable in private windows; the theme still applies.
  }
}

// Night on the trail changes the colors but not the visitor's chosen theme.
export function setNight(on) {
  if (on === 'night' in root.dataset) return
  root.classList.add('is-turning')
  clearTimeout(turning)
  turning = setTimeout(() => root.classList.remove('is-turning'), 900)
  if (on) root.dataset.night = ''
  else delete root.dataset.night
}
