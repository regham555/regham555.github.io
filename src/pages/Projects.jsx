import { useEffect, useRef, useState } from 'react'
import Diagram from '../Diagram.jsx'
import { projects, slugOf, upcoming } from '../projects.js'

const panelId = (title) => `plan-${slugOf(title)}`

export default function Projects() {
  const pageRef = useRef(null)
  const [expanded, setExpanded] = useState(() => new Set())

  const toggle = (title) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(title)) {
        next.delete(title)
      } else {
        next.add(title)
      }
      return next
    })

  useEffect(() => {
    const page = pageRef.current
    if (!page) return undefined

    const cards = [...page.querySelectorAll('.project-card')]
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (reduceMotion) {
      cards.forEach((card) => card.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            entry.target.classList.remove('will-reveal')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15 },
    )

    cards.forEach((card) => {
      if (card.getBoundingClientRect().top < window.innerHeight * 0.92) {
        card.classList.add('is-visible')
      } else {
        card.classList.add('will-reveal')
        observer.observe(card)
      }
    })
    return () => observer.disconnect()
  }, [])

  const renderCard = (project, { Title = 'h2', wide = false } = {}) => (
    <article
      className={`project-card${wide ? ' project-card--wide' : ''}`}
      key={project.title}
      id={slugOf(project.title)}
    >
      <div
        className={`project-visual project-visual--${project.tone}`}
        data-morph={slugOf(project.title)}
      >
        {project.diagram ? (
          <Diagram name={project.diagram} />
        ) : (
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path d="m24 20-12 12 12 12M40 20l12 12-12 12M36 14 28 50" />
          </svg>
        )}
      </div>
      <div className="project-meta">
        <span className="status-badge">
          {project.status !== 'Complete' && <span aria-hidden="true" />}
          {project.status ?? 'Coming soon'}
        </span>
        <span className="project-date">{project.date}</span>
      </div>
      <Title className="project-title">{project.title}</Title>
      <p>{project.description}</p>
      <ul className="project-tags" aria-label="Technologies">
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <div className="project-actions" aria-label="Project links">
        <button
          type="button"
          className="project-toggle"
          aria-expanded={expanded.has(project.title)}
          aria-controls={panelId(project.title)}
          onClick={() => toggle(project.title)}
        >
          <span className="project-toggle-icon" aria-hidden="true" />
          {expanded.has(project.title)
            ? 'Hide details'
            : project.status === 'Complete'
              ? 'Results'
              : 'Planned scope'}
        </button>
        {project.codeUrl && (
          <a href={project.codeUrl} target="_blank" rel="noreferrer">
            Code
          </a>
        )}
      </div>
      {expanded.has(project.title) && (
        <div id={panelId(project.title)}>
          <ul className="project-plan">
            {project.plan.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
          {project.tools && (
            <>
              <h3 className="project-tools-title">Tools and flow</h3>
              <ol className="project-plan project-tools">
                {project.tools.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </>
          )}
        </div>
      )}
    </article>
  )

  return (
    <article className="page" ref={pageRef}>
      <p className="kicker">Selected work</p>
      <h1>Projects</h1>

      <div className="project-grid">
        {projects.map((project) => renderCard(project))}
      </div>

      <section className="project-soon" aria-labelledby="coming-soon">
        <h2 id="coming-soon">Coming soon</h2>
        {upcoming.map((project) =>
          renderCard(project, { Title: 'h3', wide: true }),
        )}
      </section>
    </article>
  )
}
