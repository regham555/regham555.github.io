import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import Lightbox from '../Lightbox.jsx'
import { albums } from '../photos.js'
import { useReducedMotion, useTallScreen } from '../shaderEnv.js'
import { useGallery } from '../useGallery.js'

// One long sequence: each album opens with a title over its cover photo, then
// shows its photos in groups that fill the screen.
function buildSlides(layout) {
  return albums.flatMap((album) => {
    const find = (src) => album.photos.find((photo) => photo.src === src)
    const groups = album[layout].map((group) => group.map(find))
    const order = groups.flat()
    return [
      { album, order, cover: find(album.cover) },
      ...groups.map((photos) => ({ album, order, photos })),
    ]
  })
}

const layouts = { wide: buildSlides('wide'), tall: buildSlides('tall') }

function count({ order, photos }) {
  const first = order.indexOf(photos[0]) + 1
  const last = first + photos.length - 1
  return `${first === last ? first : `${first}–${last}`} / ${order.length}`
}

export default function Photos() {
  const { slug } = useParams()
  const ref = useRef(null)
  const still = useReducedMotion()
  const slides = useTallScreen() ? layouts.tall : layouts.wide
  const openings = useMemo(
    () => albums.map((album) => slides.findIndex((s) => s.album === album)),
    [slides],
  )
  const { current: position, goTo } = useGallery(ref, slides, still)
  const current = Math.min(position, slides.length - 1)
  const active = slides[current]
  const [opened, setOpened] = useState(null)

  useEffect(() => {
    const index = albums.findIndex((album) => album.slug === slug)
    if (index < 0) return undefined
    // After the layout has scrolled the new page to the top.
    const frame = requestAnimationFrame(() => goTo(openings[index]))
    return () => cancelAnimationFrame(frame)
  }, [slug, goTo, openings])

  useEffect(() => {
    if (still || opened) return undefined
    const onKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'ArrowRight') {
        goTo(Math.min(slides.length - 1, current + 1), true)
      } else if (event.key === 'ArrowLeft') {
        goTo(Math.max(0, current - 1), true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, goTo, still, opened, slides])

  return (
    <article className={still ? 'gallery gallery--still' : 'gallery'} ref={ref}>
      <h1 className="sr-only">Photography</h1>
      <div className="gallery-stage">
        <ol className="gallery-slides">
          {slides.map(({ album, order, cover, photos }, i) => {
            const near = still || Math.abs(i - current) <= 2
            return cover ? (
              <li key={album.slug} className="gallery-slide gallery-slide--title">
                <img
                  className="gallery-cover"
                  src={near ? cover.src : undefined}
                  alt=""
                  decoding="async"
                />
                <div className="gallery-title">
                  <p>{album.date}</p>
                  <h2>{album.title}</h2>
                  <p>{album.summary}</p>
                </div>
                {!still && (
                  <p className="gallery-cue" aria-hidden="true">
                    Scroll ↓
                  </p>
                )}
              </li>
            ) : (
              <li
                key={photos[0].src}
                className={
                  photos.length > 1
                    ? 'gallery-slide gallery-slide--group'
                    : 'gallery-slide'
                }
              >
                {photos.map((photo) => (
                  <button
                    key={photo.src}
                    type="button"
                    className="gallery-panel"
                    aria-label={`View ${photo.place} full size`}
                    onClick={() =>
                      setOpened({ photos: order, index: order.indexOf(photo) })
                    }
                    onFocus={(event) => {
                      // Tabbing to a photo that is off stage brings it on.
                      if (i !== current && event.target.matches(':focus-visible')) {
                        goTo(i)
                      }
                    }}
                  >
                    <img
                      src={near ? photo.src : undefined}
                      alt={photo.caption}
                      decoding="async"
                      loading={still ? 'lazy' : undefined}
                      style={{
                        backgroundImage: near ? `url(${photo.thumb})` : undefined,
                        objectPosition: photo.focus,
                        backgroundPosition: photo.focus,
                      }}
                    />
                    <span className="gallery-caption">
                      <span className="gallery-place">{photo.place}</span>
                      <span className="gallery-note">{photo.caption}</span>
                      <time>{photo.date}</time>
                    </span>
                  </button>
                ))}
              </li>
            )
          })}
        </ol>

        <nav className="gallery-albums" aria-label="Albums">
          {albums.map((album, i) => (
            <button
              key={album.slug}
              type="button"
              aria-current={active.album === album ? 'true' : undefined}
              onClick={() => goTo(openings[i])}
            >
              {album.title}
            </button>
          ))}
        </nav>
        {!still && (
          <>
            <p className="gallery-count" aria-hidden="true">
              {active.photos && count(active)}
            </p>
            <div className="gallery-progress" aria-hidden="true" />
          </>
        )}
      </div>

      {opened && (
        <Lightbox
          photos={opened.photos}
          index={opened.index}
          onClose={() => setOpened(null)}
          onNavigate={(step) =>
            setOpened(({ photos, index }) => ({
              photos,
              index: (index + step + photos.length) % photos.length,
            }))
          }
        />
      )}
    </article>
  )
}
