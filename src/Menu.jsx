import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { morph } from './morph.js'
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

const LEAVE_MS = 200 // forgives a slip past the edge
const INTENT_MS = 80 // a cursor only passing through changes nothing
const SETTLE_MS = 450 // a click this soon after a hover meant to open it too

// The previews wait in the order of the links, so they pass by like a strip.
function previewClass(i, peek) {
  if (i === peek) return 'preview is-active'
  if (peek === null) return 'preview'
  return i < peek ? 'preview is-before' : 'preview is-after'
}

// A mouse opens the drawer by hovering over the button, and closes it by moving
// away below it. Touch and keyboard use the button itself. On wide screens it
// grows downward to show a preview of the link under the cursor, which goes to the
// same page as the link, or to the one project or album that was clicked.
//
// It hangs from behind the header, so it goes in `host`, the header's own layer.
export default function Menu({ host }) {
  const { key, pathname } = useLocation()
  const navigate = useNavigate()
  // Open on one visit to a page, so any link closes it, the header's included.
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === key
  const [used, setUsed] = useState(false) // previews load with the first opening
  const [peek, setPeek] = useState(null)
  // Where the underline sits and how tall the preview is, once measured.
  const [spot, setSpot] = useState(null)
  const [head, setHead] = useState(0) // the header's height
  const button = useRef(null)
  const nav = useRef(null)
  const tray = useRef(null)
  const drawer = useRef(null)
  const changed = useRef(0)
  const intent = useRef(0)
  const dismissed = useRef(false) // closed by a click, with the cursor still there

  const cancel = () => {
    clearTimeout(intent.current)
    intent.current = 0
  }
  const soon = (act) => {
    cancel()
    intent.current = setTimeout(() => {
      intent.current = 0
      act()
    }, INTENT_MS)
  }
  const clearPeek = () => {
    setPeek(null)
    setSpot(null)
  }

  const show = (next) => {
    cancel()
    changed.current = performance.now()
    setOpenOn(next ? key : null)
    if (next && !open) {
      setUsed(true)
      setHead(button.current.closest('.top').offsetHeight)
      clearPeek()
    }
  }
  const settled = () => performance.now() - changed.current > SETTLE_MS

  // Grows a clicked project or album into its place on the page it goes to.
  const pick = (event) => {
    const { button: pressed, metaKey, ctrlKey, shiftKey, altKey } = event
    const item = event.target.closest('a[data-morph]')
    if (!item || pressed || metaKey || ctrlKey || shiftKey || altKey) return
    const to = item.getAttribute('href')
    const section = (path) => path.split(/[/#]/)[1]
    if (section(to) === section(pathname)) return
    const started = morph(
      item.querySelector('.morph-from'),
      item.dataset.morph,
      () => {
        flushSync(() => {
          show(false)
          clearPeek()
        })
        navigate(to)
      },
    )
    if (started) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  useEffect(() => () => clearTimeout(intent.current), [])

  useLayoutEffect(() => {
    if (peek === null) return undefined
    const link = nav.current.children[peek]
    const preview = tray.current.children[peek]
    const observer = new ResizeObserver(() =>
      setSpot({
        x: link.offsetLeft,
        width: link.offsetWidth,
        height: preview.offsetHeight,
      }),
    )
    observer.observe(nav.current)
    observer.observe(preview)
    return () => observer.disconnect()
  }, [peek])

  useEffect(() => {
    if (!open) return undefined
    let leaving = 0
    const close = () => {
      clearTimeout(intent.current)
      intent.current = 0
      changed.current = performance.now()
      setOpenOn(null)
    }
    const onMove = ({ pointerType, clientY }) => {
      if (pointerType !== 'mouse') return
      // The height it is growing to, so a quick cursor can run ahead of it.
      const edge = drawer.current.offsetHeight + (spot?.height ?? 0)
      if (clientY <= edge + 24) {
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
  }, [open, spot])

  return (
    <>
      <button
        ref={button}
        type="button"
        className="menu-button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="menu-drawer"
        onPointerMove={({ pointerType, movementX, movementY }) => {
          if (pointerType !== 'mouse' || open || dismissed.current) return
          if ((movementX || movementY) && !intent.current) {
            soon(() => show(true))
          }
        }}
        onPointerLeave={() => {
          cancel()
          dismissed.current = false
        }}
        onClick={(event) => {
          if (open) {
            if (event.detail && !settled()) return
            dismissed.current = event.detail > 0
            show(false)
            return
          }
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
      {host && createPortal(
        <div
          className={open ? 'menu is-open' : 'menu'}
          style={{ '--head': `${head}px` }}
          inert={!open}
        >
          <div
            className="menu-shade"
            onClick={() => show(false)}
          />
          <div
            className="menu-panel"
            // Fold the preview away once out of sight, ready for the next opening.
            onTransitionEnd={({ target, currentTarget, propertyName }) => {
              if (target !== currentTarget || propertyName !== 'transform') return
              if (!open) clearPeek()
            }}
          >
            <div
              id="menu-drawer"
              className="menu-drawer"
              ref={drawer}
              onBlur={({ relatedTarget }) => {
                // The button closes it by itself.
                if (!relatedTarget || relatedTarget === button.current) return
                if (!drawer.current.contains(relatedTarget)) show(false)
              }}
            >
              <nav ref={nav} aria-label="Primary">
                {LINKS.map(({ label, href, to }, i) => {
                  const props = {
                    'data-peeked': i === peek || undefined,
                    className: 'menu-link',
                    style: { '--i': i },
                    onPointerEnter: () => soon(() => setPeek(i)),
                    onPointerLeave: cancel,
                    onFocus: () => {
                      cancel()
                      setPeek(i)
                    },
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
                {spot && (
                  <span
                    className="menu-line"
                    style={{
                      transform: `translateX(${spot.x}px) scaleX(${spot.width})`,
                    }}
                  />
                )}
              </nav>
            </div>
            {/* The links say the same, so this is only for the eye and the mouse. */}
            <div
              ref={tray}
              className="menu-peek"
              style={{ height: spot?.height ?? 0 }}
              aria-hidden="true"
              // Focus moving here would close the drawer before the click lands.
              onMouseDown={(event) => event.preventDefault()}
              onClickCapture={pick}
              onClick={() => show(false)}
            >
              {used &&
                LINKS.map(({ label, href, to, Preview }, i) => {
                  const props = {
                    className: 'preview-all',
                    tabIndex: -1,
                    draggable: false,
                  }
                  return (
                    <div key={label} className={previewClass(i, peek)}>
                      {to ? (
                        <Link to={to} {...props} />
                      ) : (
                        <a href={href} target="_blank" rel="noreferrer" {...props} />
                      )}
                      <Preview />
                    </div>
                  )
                })}
            </div>
          </div>
        </div>,
        host,
      )}
    </>
  )
}
