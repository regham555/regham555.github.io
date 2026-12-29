import { Link } from 'react-router-dom'
import Sketch from './Sketch.jsx'

const isPage = (href) =>
  href.startsWith('/') && !href.toLowerCase().endsWith('.pdf')

export default function TimelineEntry({ item, photos, onOpenPhoto }) {
  return (
    <li
      className={
        item.hideWhen ? 'timeline-item timeline-item--no-when' : 'timeline-item'
      }
    >
      <div className="timeline-mark">
        <img
          className="company-logo"
          src={item.logo}
          alt=""
          width="48"
          height="48"
        />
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
        {item.note && <p>{item.note}</p>}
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
      </div>
    </li>
  )
}
