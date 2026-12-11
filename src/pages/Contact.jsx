export default function Contact() {
  return (
    <article className="page">
      <p className="kicker">Reach me</p>
      <h1>Contact</h1>
      <p className="lede">
        Have a question, opportunity, or technical idea? Email is the best way
        to reach me.
      </p>

      <section className="contact-card" aria-labelledby="contact-email">
        <div className="contact-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3.5 6.5h17v11h-17z" />
            <path d="m4 7 8 6 8-6" />
          </svg>
        </div>
        <div className="contact-copy">
          <p>Preferred contact</p>
          <h2 id="contact-email">
            <a href="mailto:ramghimire@proton.me">ramghimire@proton.me</a>
          </h2>
        </div>
      </section>

      <div className="contact-details">
        <section>
          <p className="detail-label">Writing</p>
          <h2>
            <a
              href="https://substack.com/@ramghimire"
              target="_blank"
              rel="noreferrer"
            >
              Substack
            </a>
          </h2>
          <p>Notes and longer pieces.</p>
        </section>
        <section>
          <p className="detail-label">Code</p>
          <h2>
            <a
              href="https://github.com/regham555"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </h2>
          <p>Projects and source for this site.</p>
        </section>
      </div>
    </article>
  )
}
