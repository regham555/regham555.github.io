import { Link } from 'react-router-dom'
import Diagram from './Diagram.jsx'
import { albums } from './photos.js'
import { projects, slugOf, upcoming } from './projects.js'

// Goes to one project or album. The menu grows the part marked `morph-from` into
// the part of that page with the same data-morph.
function Item({ to, id, className = '', children, ...props }) {
  return (
    <Link
      to={to}
      className={`preview-item ${className}`}
      data-morph={id}
      tabIndex={-1}
      draggable={false}
      {...props}
    >
      {children}
    </Link>
  )
}

// A picture of public/resume.pdf, so make a new one when the resume changes.
export function ResumePreview() {
  return <img className="preview-page" src="/previews/resume.webp" alt="" />
}

export function WorkPreview() {
  return [...projects, ...upcoming].map(
    ({ title, diagram, tone, date, status }) => (
      <Item
        key={title}
        to={`/projects#${slugOf(title)}`}
        id={slugOf(title)}
        className="preview-project"
      >
        <div className={`morph-from project-visual project-visual--${tone}`}>
          <Diagram name={diagram} />
        </div>
        <p className="preview-title">{title}</p>
        <p className="preview-note">
          {status} · {date}
        </p>
      </Item>
    ),
  )
}

export function PhotosPreview() {
  return albums.map(({ slug, title, date, cover, photos }) => {
    const first = photos.find(({ src }) => src === cover)
    const rest = photos.filter((photo) => photo !== first).slice(0, 3)
    return (
      <Item
        key={slug}
        to={`/photos/${slug}`}
        id={slug}
        // The page opens on the full cover, so have it ready.
        onPointerEnter={() => {
          new Image().src = cover
        }}
      >
        <div className="preview-photos">
          {[first, ...rest].map(({ src, thumb }) => (
            <img
              key={src}
              className={src === cover ? 'morph-from' : undefined}
              src={thumb}
              alt=""
            />
          ))}
        </div>
        <p className="preview-title">{title}</p>
        <p className="preview-note">
          {photos.length} photos · {date}
        </p>
      </Item>
    )
  })
}

const CONTACTS = [
  ['Email', 'The best way to reach me'],
  ['Substack', 'Notes and longer pieces'],
  ['GitHub', 'Projects and source for this site'],
]

export function ContactPreview() {
  return CONTACTS.map(([name, note]) => (
    <div key={name} className="preview-contact">
      <p className="preview-title">{name}</p>
      <p className="preview-note">{note}</p>
    </div>
  ))
}
