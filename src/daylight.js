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
const KEYS = [
  [0, '#e8966e', 0.42, '#ffbe8c', 0.55, '#4a1c20', '#d67558', '#ea9474'],
  [REST, '#ecb28c', 0.24, '#fac896', 0.42, '#401a12', '#cc6f55', '#e38d6e'],
  [0.4, '#b0cdd6', 0.36, '#ffe2aa', 0.4, '#3a2018', '#c67a5c', '#df9676'],
  [0.65, '#b9ced0', 0.34, '#ffdc9c', 0.42, '#3e1f16', '#ca7355', '#e19070'],
  [0.86, '#e07846', 0.42, '#f08c50', 0.5, '#451622', '#d2603f', '#ec8450'],
  [0.999, '#a8463c', 0.48, '#d25032', 0.55, '#3b1428', '#c24e3c', '#e06a45'],
  [1, '#5a3246', 0.5, '#c8beaa', 0.12, '#5a2430', '#d98a78', '#f0c8b4'],
  [1 + REST, '#2c3660', 0.42, '#d6d0be', 0.16, '#6b2a1d', '#f0a585', '#f7e3cf'],
  [1.5, '#1e2c5c', 0.55, '#c8d7f0', 0.2, '#4a3044', '#cfa0a0', '#eef0f6'],
  [1.85, '#463c6e', 0.5, '#d2cdd7', 0.16, '#5a2c40', '#dc9a90', '#f4e2dc'],
  [2, '#96505a', 0.45, '#e6b496', 0.16, '#6b2a28', '#ef9c7c', '#f9d8c0'],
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
