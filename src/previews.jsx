import Diagram from './Diagram.jsx'
import { albums } from './photos.js'
import { projects, upcoming } from './projects.js'

// A picture of public/resume.pdf, so make a new one when the resume changes.
export function ResumePreview() {
  return <img className="preview-page" src="/previews/resume.webp" alt="" />
}

export function WorkPreview() {
  return [...projects, ...upcoming].map(
    ({ title, diagram, tone, date, status }) => (
      <div key={title} className="preview-project">
        <div className={`project-visual project-visual--${tone}`}>
          <Diagram name={diagram} />
        </div>
        <p className="preview-title">{title}</p>
        <p className="preview-note">
          {status} · {date}
        </p>
      </div>
    ),
  )
}

export function PhotosPreview() {
  return albums.map(({ slug, title, date, cover, photos }) => {
    const first = photos.find(({ src }) => src === cover)
    const rest = photos.filter((photo) => photo !== first).slice(0, 3)
    return (
      <div key={slug}>
        <div className="preview-photos">
          {[first, ...rest].map(({ src, thumb }) => (
            <img key={src} src={thumb} alt="" />
          ))}
        </div>
        <p className="preview-title">{title}</p>
        <p className="preview-note">
          {photos.length} photos · {date}
        </p>
      </div>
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
