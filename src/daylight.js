// Time on Home runs from 0 to 2: 0 is sunrise and 1 sunset, then the moon
// rises at 1 and sets at 2. Each half crosses the sky from right to left.
export const REST = 0.12 // where the sun or moon waits until it is moved

// Kept while moving between pages, so each one opens at the same time of day.
export const clock = { time: null, touched: false }

export function startTime() {
  const night = document.documentElement.dataset.theme === 'dark'
  const known = clock.time !== null && clock.time >= 1 === night
  return known ? clock.time : (night ? 1 : 0) + REST
}

const rgb = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t)

// [time, horizon, horizon strength, glow, glow strength, ridge valley, peak, snow]
// The sky only hints at the hour. The ridge is shown in gray, see `.hero-canvas`.
const KEYS = [
  [0, '#d9d3c4', 0.3, '#ece3cf', 0.35, '#4a1c20', '#d67558', '#ea9474'],
  [REST, '#d5dace', 0.28, '#e9e8d8', 0.35, '#401a12', '#cc6f55', '#e38d6e'],
  [0.4, '#cfd8d2', 0.3, '#eeeedd', 0.35, '#3a2018', '#c67a5c', '#df9676'],
  [0.65, '#d0d8d0', 0.3, '#edeada', 0.35, '#3e1f16', '#ca7355', '#e19070'],
  [0.86, '#d3cbb8', 0.34, '#e6d7b8', 0.4, '#451622', '#d2603f', '#ec8450'],
  [0.999, '#c4b5a2', 0.38, '#d8bf9c', 0.4, '#3b1428', '#c24e3c', '#e06a45'],
  [1, '#2a302b', 0.4, '#c8cec4', 0.07, '#5a2430', '#d98a78', '#f0c8b4'],
  [1 + REST, '#1e2622', 0.4, '#ced6cc', 0.08, '#6b2a1d', '#f0a585', '#f7e3cf'],
  [1.5, '#18211f', 0.5, '#ced8d6', 0.1, '#4a3044', '#cfa0a0', '#eef0f6'],
  [1.85, '#232b28', 0.45, '#d0d5ce', 0.08, '#5a2c40', '#dc9a90', '#f4e2dc'],
  [2, '#343530', 0.4, '#dcd8c8', 0.08, '#6b2a28', '#ef9c7c', '#f9d8c0'],
].map(([time, horizon, haze, glow, shine, valley, peak, snow]) => ({
  time,
  horizon: rgb(horizon),
  haze,
  glow: rgb(glow),
  shine,
  valley: rgb(valley),
  peak: rgb(peak),
  snow: rgb(snow),
}))

export function lightAt(time) {
  const next = Math.max(
    1,
    KEYS.findIndex((key) => key.time >= time),
  )
  const a = KEYS[next - 1]
  const b = KEYS[next]
  const t = Math.min(1, Math.max(0, (time - a.time) / (b.time - a.time)))
  const number = (key) => a[key] + (b[key] - a[key]) * t
  return {
    night: time >= 1,
    horizon: mix(a.horizon, b.horizon, t),
    haze: number('haze'),
    glow: mix(a.glow, b.glow, t),
    shine: number('shine'),
    valley: mix(a.valley, b.valley, t),
    peak: mix(a.peak, b.peak, t),
    snow: mix(a.snow, b.snow, t),
  }
}

export function nameOf(time) {
  const names =
    time < 1
      ? [
          [0.08, 'Sunrise'],
          [0.35, 'Morning'],
          [0.65, 'Midday'],
          [0.85, 'Afternoon'],
          [1, 'Sunset'],
        ]
      : [
          [1.08, 'Moonrise'],
          [1.35, 'Evening'],
          [1.65, 'Midnight'],
          [1.9, 'Before dawn'],
          [2, 'Moonset'],
        ]
  return names.find(([end]) => time <= end)[1]
}
