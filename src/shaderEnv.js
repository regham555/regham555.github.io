import { useSyncExternalStore } from 'react'

function subscribeTheme(onChange) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-night'],
  })
  return () => observer.disconnect()
}

const isDark = () => document.documentElement.dataset.theme === 'dark'

const isNight = () => 'night' in document.documentElement.dataset

export const useNight = () => useSyncExternalStore(subscribeTheme, isNight)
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
