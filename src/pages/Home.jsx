import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Greeting from '../Greeting.jsx'
import { timeline } from '../timeline.js'

export default function Home() {
  const timelineRef = useRef(null)

  useEffect(() => {
    const element = timelineRef.current
    if (!element) return undefined

    const items = [...element.querySelectorAll('.timeline-item')]
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    // End the rail at the last logo instead of letting it run down through the
    // padding below the final entry.
    const setLineEnd = () => {
      const logo = items.at(-1)?.querySelector('.company-logo')
      if (!logo) return
      const bounds = element.getBoundingClientRect()
      const inset = bounds.bottom - logo.getBoundingClientRect().top
      // Before layout settles this can measure as the full timeline, which
      // would collapse the rail. Keep the last sane value instead.
      if (inset <= 0 || inset >= bounds.height) return
      element.style.setProperty('--timeline-end', `${inset}px`)
    }

    setLineEnd()

    if (reduceMotion) {
      items.forEach((item) => item.classList.add('is-visible'))
      element.style.setProperty('--timeline-progress', '1')
      window.addEventListener('resize', setLineEnd)
      return () => window.removeEventListener('resize', setLineEnd)
    }

    element.classList.add('is-enhanced')

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.05, rootMargin: '0px 0px -8% 0px' },
    )

    items.forEach((item) => {
      if (item.getBoundingClientRect().top < window.innerHeight * 0.92) {
        item.classList.add('is-visible')
      } else {
        observer.observe(item)
      }
    })

    let frame
    const updateTimeline = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        setLineEnd()
        const rect = element.getBoundingClientRect()
        const marker = window.innerHeight * 0.55
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        )
        // The line fills between the scroll positions where the timeline's top
        // and bottom pass the marker. The bottom sits too close to the end of
        // the page to ever reach the marker, so stop at the last scrollable
        // pixel instead and let the fill complete there.
        const from = window.scrollY + rect.top - marker
        const to = Math.min(from + rect.height, maxScroll)
        const span = Math.max(1, to - from)
        const progress = Math.min(1, Math.max(0, (window.scrollY - from) / span))
        element.style.setProperty('--timeline-progress', progress)

        let nearest
        let nearestDistance = Infinity
        items.forEach((item) => {
          const itemRect = item.getBoundingClientRect()
          const distance = Math.abs(
            itemRect.top + itemRect.height / 2 - marker,
          )
          if (distance < nearestDistance) {
            nearest = item
            nearestDistance = distance
          }
        })
        items.forEach((item) => {
          item.classList.toggle('is-current', item === nearest)
        })
      })
    }

    updateTimeline()
    window.addEventListener('scroll', updateTimeline, { passive: true })
    window.addEventListener('resize', updateTimeline)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateTimeline)
      window.removeEventListener('resize', updateTimeline)
    }
  }, [])

  return (
    <article className="intro">
      <h1>
        <Greeting />
      </h1>
      <p>
        I&apos;ve spent my career finding the gap between &ldquo;it works&rdquo;
        and &ldquo;it actually holds up&rdquo;: in banking systems, data
        pipelines, and AI models. Now I&apos;m taking that closer to the
        hardware, studying electrical engineering at Stony Brook with a focus
        on firmware and embedded systems.
      </p>

      <section className="timeline-section" aria-labelledby="timeline-heading">
        <h2 id="timeline-heading">Experience</h2>
        <ol className="timeline" ref={timelineRef}>
          {timeline.map((item) => (
            <li
              key={`${item.company}-${item.role}`}
              className={
                item.hideWhen
                  ? 'timeline-item timeline-item--no-when'
                  : 'timeline-item'
              }
            >
              <div className="timeline-mark">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.company}
                  >
                    <img
                      className="company-logo"
                      src={item.logo}
                      alt=""
                      width="48"
                      height="48"
                    />
                  </a>
                ) : (
                  <img
                    className="company-logo"
                    src={item.logo}
                    alt=""
                    width="48"
                    height="48"
                  />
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
                    {item.href.startsWith('/') &&
                    !item.href.toLowerCase().endsWith('.pdf') ? (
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
          ))}
        </ol>
      </section>
    </article>
  )
}
