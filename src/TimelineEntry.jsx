import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import Sketch from './Sketch.jsx'

const isPage = (href) =>
  href.startsWith('/') && !href.toLowerCase().endsWith('.pdf')

function Fold({ open, id, children }) {
  return (
    <div className={open ? 'fold is-open' : 'fold'} id={id}>
      <div>{children}</div>
    </div>
  )
}

export default function TimelineEntry({ item, photos, onOpenPhoto }) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const toggle = () => setOpen((current) => !current)

  const logo = (
    <img
      className="company-logo"
      src={item.logo}
      alt=""
      width="48"
      height="48"
    />
  )

  return (
    <li
      className={
        item.hideWhen ? 'timeline-item timeline-item--no-when' : 'timeline-item'
      }
    >
      <div className="timeline-mark">
        {item.details ? (
          // The labelled button below does the same for keyboards and readers.
          <button
            type="button"
            className="logo-toggle"
            onClick={toggle}
            tabIndex={-1}
            aria-hidden="true"
          >
            {logo}
          </button>
        ) : (
          logo
        )}
      </div>
      {item.hideWhen ? null : (
        <p className="timeline-when">
          <time dateTime={item.start}>{item.startLabel}</time>
          <span aria-hidden="true"> – </span>
          {item.end === 'present' ? (
            <span>Present</span>
          ) : (
            <time dateTime={item.end}>{item.endLabel}</time>
          )}
        </p>
      )}
      {item.sketch && <Sketch name={item.sketch} />}
      {photos && (
        <div className="timeline-photos">
          {photos.map(({ photo, index }) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => onOpenPhoto(index)}
              aria-label={`View ${photo.place} full size`}
            >
              <img src={photo.thumb} alt={photo.caption} decoding="async" />
            </button>
          ))}
        </div>
      )}
      <div className="timeline-copy">
        <h3>
          {item.roleUrl ? (
            <a href={item.roleUrl} target="_blank" rel="noreferrer">
              {item.role}
            </a>
          ) : (
            item.role
          )}
        </h3>
        <p className="company">
          {item.url ? (
            <a href={item.url} target="_blank" rel="noreferrer">
              {item.company}
            </a>
          ) : (
            item.company
          )}
        </p>
        {/* The details say the same as the note in full, so they replace it. */}
        {(item.note || item.details) && (
          <div>
            {item.note && (
              <Fold open={!open}>
                <p>{item.note}</p>
              </Fold>
            )}
            {item.details && (
              <Fold open={open} id={detailsId}>
                <ul className="timeline-details">
                  {item.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </Fold>
            )}
          </div>
        )}
        {item.href && (
          <p className="timeline-link">
            {isPage(item.href) ? (
              <Link to={item.href}>{item.hrefLabel}</Link>
            ) : (
              <a href={item.href} target="_blank" rel="noreferrer">
                {item.hrefLabel}
              </a>
            )}
          </p>
        )}
        {item.stack && (
          <ul className="stack">
            {item.stack.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        )}
        {item.details && (
          <p className="timeline-more">
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls={detailsId}
              aria-label={`${open ? 'Less' : 'More'} about ${item.role}, ${item.company}`}
            >
              {open ? 'Less' : 'More'} <span aria-hidden="true">{open ? '−' : '+'}</span>
            </button>
          </p>
        )}
      </div>
    </li>
  )
}
