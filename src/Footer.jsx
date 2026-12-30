import Signal from './Signal.jsx'

const LINKS = [
  ['Resume', '/resume.pdf'],
  ['GitHub', 'https://github.com/regham555'],
  ['Substack', 'https://substack.com/@ramghimire'],
]

export default function Footer({ signal }) {
  return (
    <footer className="site-footer">
      {signal && <Signal />}
      <div className="footer-call">
        <p>Looking for an RTL or verification engineer?</p>
        <a href="mailto:ramghimire@proton.me">ramghimire@proton.me</a>
      </div>
      <div className="footer-row">
        <p>
          {/* The ground symbol, where every circuit ends. */}
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="M10 2v8M3 10h14M6 13.5h8M8.5 17h3" />
          </svg>
          Ram Ghimire
        </p>
        <ul>
          {LINKS.map(([label, href]) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
