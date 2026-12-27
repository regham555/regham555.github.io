import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink } from 'react-router-dom'
import {
  ContactPreview,
  PhotosPreview,
  ResumePreview,
  WorkPreview,
} from './previews.jsx'

const LINKS = [
  { label: 'Resume', href: '/resume.pdf', Preview: ResumePreview },
  { label: 'Work', to: '/projects', Preview: WorkPreview },
  { label: 'Photography', to: '/photos', Preview: PhotosPreview },
  { label: 'Contact', to: '/contact', Preview: ContactPreview },
]

const LEAVE_MS = 40 // only enough to forgive a brush past the edge
const SETTLE_MS = 450 // the drawer slides over or off the button in this time

// A mouse opens the drawer by hovering over the button, and closes it by moving
// away to the left. Touch and keyboard use the button itself. On wide screens a
// second drawer comes out beside it with a preview of the link under the cursor.
export default function Menu() {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false) // previews load with the first opening
  const [peek, setPeek] = useState(null)
  const button = useRef(null)
  const side = useRef(null)
  const links = useRef([])
  const drawer = useRef(null)
  const changed = useRef(0)

  const show = (next) => {
    changed.current = performance.now()
    setOpen(next)
    if (next && !open) {
      setUsed(true)
      setPeek(null)
    }
  }
  const settled = () => performance.now() - changed.current > SETTLE_MS

  useEffect(() => {
    if (!open) return undefined
    let leaving = 0
    const close = () => {
      changed.current = performance.now()
      setOpen(false)
    }
    const onMove = ({ pointerType, clientX }) => {
      if (pointerType !== 'mouse') return
      const edge = Math.min(
        button.current.getBoundingClientRect().left,
        window.innerWidth -
          drawer.current.offsetWidth -
          (peek === null ? 0 : side.current.offsetWidth),
      )
      if (clientX >= edge - 24) {
        clearTimeout(leaving)
        leaving = 0
      } else if (!leaving) {
        leaving = setTimeout(close, LEAVE_MS)
      }
    }
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      close()
      button.current.focus()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(leaving)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, peek])

  return (
    <>
      <button
        ref={button}
        type="button"
        className="menu-button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="menu-drawer"
        // Only a real move opens it, not the drawer sliding off a still cursor.
        onPointerMove={({ pointerType, movementX, movementY }) => {
          if (pointerType !== 'mouse' || open || !settled()) return
          if (movementX || movementY) show(true)
        }}
        onClick={(event) => {
          show(true)
          // A keyboard click has no detail; carry the focus into the drawer.
          if (event.detail === 0) {
            requestAnimationFrame(() =>
              drawer.current.querySelector('nav a').focus(),
            )
          }
        }}
      >
        <span />
        <span />
        <span />
      </button>
      {createPortal(
        <div className={open ? 'menu is-open' : 'menu'} inert={!open}>
          <div
            className="menu-shade"
            // It covers the button, so the click after a hover may land here.
            onClick={() => settled() && show(false)}
          />
          {/* The links say the same, so this is only for the eye and the mouse. */}
          <div
            ref={side}
            className={peek === null ? 'menu-peek' : 'menu-peek is-shown'}
            aria-hidden="true"
            onClick={() => links.current[peek]?.click()}
          >
            {used &&
              LINKS.map(({ label, Preview }, i) => (
                <div
                  key={label}
                  className={i === peek ? 'preview is-active' : 'preview'}
                >
                  <Preview />
                </div>
              ))}
          </div>
          <div
            id="menu-drawer"
            className="menu-drawer"
            ref={drawer}
            onBlur={({ relatedTarget }) => {
              if (relatedTarget && !drawer.current.contains(relatedTarget)) {
                show(false)
              }
            }}
          >
            <button
              type="button"
              className="menu-button menu-close"
              aria-label="Close menu"
              onClick={(event) => {
                // The drawer opens under the cursor, so the click that follows
                // a hover may land here.
                if (event.detail && !settled()) return
                show(false)
                if (event.detail === 0) button.current.focus()
              }}
            >
              <span />
              <span />
            </button>
            <nav aria-label="Primary">
              {LINKS.map(({ label, href, to }, i) => {
                const props = {
                  ref: (el) => {
                    links.current[i] = el
                  },
                  'data-peeked': i === peek || undefined,
                  className: 'menu-link',
                  style: { '--i': i },
                  onPointerEnter: () => setPeek(i),
                  onFocus: () => setPeek(i),
                  onClick: () => show(false),
                }
                return to ? (
                  <NavLink key={label} to={to} {...props}>
                    {label}
                  </NavLink>
                ) : (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    {...props}
                  >
                    {label}
                  </a>
                )
              })}
            </nav>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
