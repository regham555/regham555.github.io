import { Link } from 'react-router-dom'
import Diagram from './Diagram.jsx'
import { projects, slugOf } from './projects.js'

const project = projects.find(({ feature }) => feature)

// The trail runs from the ridge into this card and out of it again, so the card
// covers the line. useTrail.js looks for `.featured`.
export default function Featured() {
  const { title, tone, diagram, feature } = project
  return (
    <section className="featured" aria-labelledby="featured-title">
      <div className={`project-visual project-visual--${tone}`}>
        <Diagram name={diagram} />
      </div>
      <div className="featured-copy">
        <p className="kicker">Featured project</p>
        <h2 id="featured-title">
          <Link to={`/projects#${slugOf(title)}`}>{title}</Link>
        </h2>
        <p>{feature.line}</p>
        <span className="featured-more" aria-hidden="true">
          See the full project →
        </span>
      </div>
      <dl className="featured-results">
        {feature.results.map(([value, meaning]) => (
          <div key={meaning}>
            <dt>{meaning}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
