import { useSyncExternalStore } from 'react'

function subscribeTheme(onChange) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  return () => observer.disconnect()
}

const isDark = () => document.documentElement.dataset.theme === 'dark'

export const useDark = () => useSyncExternalStore(subscribeTheme, isDark)

const media = (text) => {
  const query = window.matchMedia(text)
  return [
    (onChange) => {
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => query.matches,
  ]
}

const reducedMotion = media('(prefers-reduced-motion: reduce)')
const smallScreen = media('(max-width: 640px)')
const tallScreen = media('(max-aspect-ratio: 1/1)')

export const useReducedMotion = () => useSyncExternalStore(...reducedMotion)
export const useTallScreen = () => useSyncExternalStore(...tallScreen)
export const useSmallScreen = () => useSyncExternalStore(...smallScreen)

// The height of the ridge is read from these colors. Light mode needs darker
// ones to show on paper, so it reads the red channel, where terracotta spans
// about the same range as the dark palette's luminance.
export const ridgePalettes = {
  dark: {
    peak: '#f5ae8c',
    valley: '#6b2a1d',
    shading: 0.7,
    source: 'luminance',
  },
  light: { peak: '#c4705c', valley: '#401a12', shading: 0, source: 'red' },
}
