import { useMemo } from 'react'

const STEPS = 40 // points per stretch, so the trail follows the ground

export default function HeroFlags({ flags, range, time, hidden, onRemove }) {
  const { spots, trail } = useMemo(() => {
    const line = flags.slice(1).flatMap((to, i) => {
      const from = flags[i]
      return Array.from({ length: STEPS + 1 }, (_, step) => {
        const t = step / STEPS
        return range.locate(
          from.x + (to.x - from.x) * t,
          from.y + (to.y - from.y) * t,
          time,
        )
      })
    })
    return {
      spots: flags.map(({ x, y }) => range.locate(x, y, time)),
      trail: line.map(({ x, y }) => `${x * 100},${y * 100}`).join(' '),
    }
  }, [flags, range, time])

  return (
    <div className={hidden ? 'hero-flags is-hidden' : 'hero-flags'}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={trail} />
      </svg>
      {spots.map((spot, i) => (
        <button
          key={`${flags[i].x} ${flags[i].y}`}
          type="button"
          className="flag"
          style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
          aria-label={`Remove flag ${i + 1}`}
          title="Remove flag"
          onClick={() => onRemove(i)}
        >
          <svg viewBox="0 0 28 36" aria-hidden="true">
            <path className="trail-pole" d="M8 35V4" />
            <path className="flag-cloth" d="M9 4 24 9.5 9 15Z" />
          </svg>
        </button>
      ))}
    </div>
  )
}
