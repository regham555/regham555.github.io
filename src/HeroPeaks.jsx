import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getAlbum } from './photos.js'

const ALBUM = 'langtang-and-gosaikunda'
const photos = getAlbum(ALBUM).photos

// `x` is the position along the range, see SUMMITS in range.js.
const PLACES = [
  { name: 'Gosaikunda', note: 'Lake, 4,380 m', x: 0.2, src: '/photos/trek7.jpg' },
  { name: 'Langtang Valley', note: '3,500 m', x: 0.49, src: '/photos/trek1.jpg' },
  { name: 'Tserko Ri', note: '5,000 m', x: 0.75, src: '/photos/trek2.jpg' },
].map((place) => ({
  ...place,
  photo: photos.find((photo) => photo.src === place.src),
}))

export default function HeroPeaks({ range, time, hidden, open, setOpen }) {
  const ref = useRef(null)
  const spots = useMemo(
    () => PLACES.map(({ x }) => range.crest(x, 0.05, time)),
    [range, time],
  )

  useEffect(() => {
    if (open === null) return undefined
    const close = (event) => {
      if (event.key === 'Escape' || event.type === 'pointerdown') {
        if (event.type === 'pointerdown' && ref.current.contains(event.target)) {
          return
        }
        setOpen(null)
      }
    }
    window.addEventListener('keydown', close)
    window.addEventListener('pointerdown', close)
    return () => {
      window.removeEventListener('keydown', close)
      window.removeEventListener('pointerdown', close)
    }
  }, [open, setOpen])

  return (
    <ul
      className={hidden ? 'hero-peaks is-hidden' : 'hero-peaks'}
      ref={ref}
      aria-label="Places on the ridge"
    >
      {PLACES.map(({ name, note, photo }, i) => (
        <li
          key={name}
          className={open === i ? 'peak is-open' : 'peak'}
          style={{ left: `${spots[i].x * 100}%`, top: `${spots[i].y * 100}%` }}
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setOpen(i)
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') setOpen(null)
          }}
        >
          <button
            type="button"
            className="peak-pin"
            aria-expanded={open === i}
            aria-label={name}
            onClick={() => setOpen(i)}
          >
            <span className="peak-name" aria-hidden="true">
              {name}
            </span>
          </button>
          {open === i && (
            <Link
              className="peak-card"
              to={`/photos/${ALBUM}`}
              style={{ '--shift': `${-100 * Math.min(0.92, Math.max(0.08, spots[i].x))}%` }}
            >
              <img src={photo.thumb} alt={photo.caption} />
              <strong>{name}</strong>
              <span>{note}</span>
            </Link>
          )}
        </li>
      ))}
    </ul>
  )
}
